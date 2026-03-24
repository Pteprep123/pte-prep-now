/**
 * Free browser-based transcription using Transformers.js (Whisper).
 * No API key required – runs entirely in your browser.
 * First load downloads the model (~40MB) and may take a minute.
 */

type Transcriber = (input: unknown) => Promise<{ text?: string }>
let transcriberPromise: Promise<Transcriber> | null = null

async function getTranscriber(): Promise<Transcriber> {
  if (!transcriberPromise) {
    transcriberPromise = (async (): Promise<Transcriber> => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const mod = await import('@huggingface/transformers')
      const pipe = await (mod as { pipeline: (t: string, m: string) => Promise<Transcriber> }).pipeline(
        'automatic-speech-recognition',
        'Xenova/whisper-tiny.en'
      )
      return pipe
    })()
  }
  return transcriberPromise
}

/** Decode audio blob to mono Float32Array at 16kHz (Whisper expects 16kHz) */
async function decodeAudioToFloat32(blob: Blob): Promise<{ array: Float32Array; sampling_rate: number }> {
  const arrayBuffer = await blob.arrayBuffer()
  const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  const decoded = await audioContext.decodeAudioData(arrayBuffer)
  const raw = decoded.getChannelData(0)
  const targetRate = 16000
  const sourceRate = decoded.sampleRate
  let resampled: Float32Array
  if (Math.abs(sourceRate - targetRate) < 100) {
    resampled = raw
  } else {
    const ratio = sourceRate / targetRate
    const newLen = Math.round(raw.length / ratio)
    resampled = new Float32Array(newLen)
    for (let i = 0; i < newLen; i++) {
      const srcIdx = i * ratio
      const lo = Math.floor(srcIdx)
      const hi = Math.min(lo + 1, raw.length - 1)
      const frac = srcIdx - lo
      resampled[i] = raw[lo] * (1 - frac) + raw[hi] * frac
    }
  }
  await audioContext.close()
  return { array: resampled, sampling_rate: targetRate }
}

/** Transcribe audio blob using free browser-based Whisper. Returns transcribed text. */
export async function transcribeFree(blob: Blob): Promise<string> {
  const transcriber = await getTranscriber()
  try {
    const { array, sampling_rate } = await decodeAudioToFloat32(blob)
    const result = await transcriber({ array, sampling_rate })
    return (result?.text || '').trim()
  } catch {
    const url = URL.createObjectURL(blob)
    try {
      const result = await transcriber(url)
      return (result?.text || '').trim()
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}
