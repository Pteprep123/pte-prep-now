/**
 * Simple waveform visualization during recording using Web Audio API.
 */

let audioContext: AudioContext | null = null
let analyser: AnalyserNode | null = null
let animationId: number | null = null

export function startWaveform(stream: MediaStream, canvas: HTMLCanvasElement): void {
  stopWaveform()
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    audioContext = ctx
    const source = ctx.createMediaStreamSource(stream)
    const a = ctx.createAnalyser()
    a.fftSize = 256
    a.smoothingTimeConstant = 0.8
    source.connect(a)
    analyser = a

    const canvasCtx = canvas.getContext('2d')
    if (!canvasCtx) return

    const barCount = 24
    const gap = 2
    const dataArray = new Uint8Array(a.frequencyBinCount)

    const draw = () => {
      if (!analyser || !canvasCtx) return
      analyser.getByteFrequencyData(dataArray)
      const w = canvas.width
      const h = canvas.height
      const barWidth = (w - gap * (barCount - 1)) / barCount

      canvasCtx.fillStyle = 'rgba(37, 99, 235, 0.15)'
      canvasCtx.fillRect(0, 0, w, h)

      for (let i = 0; i < barCount; i++) {
        const idx = Math.floor((i / barCount) * dataArray.length)
        const val = dataArray[idx] || 0
        const barH = Math.max(4, (val / 255) * (h * 0.9))
        const x = i * (barWidth + gap)
        const y = (h - barH) / 2

        canvasCtx.fillStyle = '#2563eb'
        canvasCtx.fillRect(x, y, barWidth, barH)
      }

      animationId = requestAnimationFrame(draw)
    }
    draw()
  } catch {
    /* Web Audio not supported */
  }
}

export function stopWaveform(): void {
  if (animationId !== null) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
  if (audioContext?.state !== 'closed') {
    audioContext?.close().catch(() => {})
    audioContext = null
  }
  analyser = null
}
