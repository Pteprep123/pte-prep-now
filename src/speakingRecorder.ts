/**
 * Browser microphone recording for Read aloud / Repeat sentence (exam-style practice).
 * Uses MediaRecorder when available; clears blob URLs when discarding.
 */

export type RecorderStatus = 'idle' | 'requesting' | 'recording' | 'stopped' | 'error'

let mediaStream: MediaStream | null = null
let mediaRecorder: MediaRecorder | null = null
const chunks: Blob[] = []
let recordedBlob: Blob | null = null
let recordedUrl: string | null = null
const pendingBlobResolvers: Array<(blob: Blob | null) => void> = []

export function getRecordedBlob(): Blob | null {
  return recordedBlob
}

export function hasRecording(): boolean {
  return recordedBlob !== null && recordedBlob.size > 0
}

export function revokeRecordingUrl(): void {
  if (recordedUrl) {
    URL.revokeObjectURL(recordedUrl)
    recordedUrl = null
  }
}

/** Clear recording and stop any active capture (call when changing task). */
export function resetRecorder(): void {
  revokeRecordingUrl()
  recordedBlob = null
  chunks.length = 0
  const mr = mediaRecorder
  mediaRecorder = null
  if (mr) {
    mr.ondataavailable = null
    // Discard in-progress capture without saving a blob
    mr.onstop = () => {
      stopTracks()
    }
    if (mr.state !== 'inactive') {
      try {
        mr.stop()
      } catch {
        /* ignore */
      }
    }
  }
  stopTracks()
  while (pendingBlobResolvers.length) {
    const resolve = pendingBlobResolvers.shift()
    if (resolve) resolve(null)
  }
}

function stopTracks(): void {
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop())
    mediaStream = null
  }
}

function pickMimeType(): string | undefined {
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
  for (const t of types) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) return t
  }
  return undefined
}

export async function startRecording(onError: (msg: string) => void): Promise<boolean> {
  resetRecorder()
  if (!navigator.mediaDevices?.getUserMedia) {
    onError('Microphone is not supported in this browser. Use Chrome, Edge, or Firefox, or type your answer below.')
    return false
  }
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
  } catch (e) {
    const err = e as Error
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      onError('Microphone permission denied. Allow the mic for this site, or type your answer below.')
    } else {
      onError('Could not access microphone. Check your device settings.')
    }
    return false
  }

  const mime = pickMimeType()
  try {
    mediaRecorder = mime ? new MediaRecorder(mediaStream, { mimeType: mime }) : new MediaRecorder(mediaStream)
  } catch {
    stopTracks()
    onError('Recording is not supported. Type your answer below instead.')
    return false
  }

  chunks.length = 0
  const mr = mediaRecorder
  mr.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data)
  }
  mr.onstop = () => {
    stopTracks()
    const type = mr.mimeType || 'audio/webm'
    recordedBlob = new Blob(chunks, { type })
    revokeRecordingUrl()
    recordedUrl = URL.createObjectURL(recordedBlob)
    chunks.length = 0
    mediaRecorder = null
    while (pendingBlobResolvers.length) {
      const resolve = pendingBlobResolvers.shift()
      if (resolve) resolve(recordedBlob)
    }
  }

  mr.start(200)
  return true
}

export function stopRecording(): void {
  const mr = mediaRecorder
  if (mr && (mr.state === 'recording' || mr.state === 'paused')) {
    try {
      mr.requestData()
    } catch {
      /* ignore */
    }
    mr.stop()
  } else {
    stopTracks()
    mediaRecorder = null
  }
}

/** Wait until a finalized recording blob is available after stopping. */
export async function waitForRecordingBlob(timeoutMs = 1400): Promise<Blob | null> {
  if (recordedBlob && recordedBlob.size > 0) return recordedBlob
  if (!isRecordingActive()) return recordedBlob
  return await new Promise<Blob | null>((resolve) => {
    const timer = window.setTimeout(() => resolve(recordedBlob), timeoutMs)
    pendingBlobResolvers.push((blob) => {
      clearTimeout(timer)
      resolve(blob)
    })
  })
}

export function pauseRecording(): void {
  const mr = mediaRecorder
  if (mr && mr.state === 'recording') {
    try {
      mr.pause()
    } catch {
      /* ignore */
    }
  }
}

export function resumeRecording(): void {
  const mr = mediaRecorder
  if (mr && mr.state === 'paused') {
    try {
      mr.resume()
    } catch {
      /* ignore */
    }
  }
}

export function isRecordingPaused(): boolean {
  return mediaRecorder?.state === 'paused'
}

export function isRecordingActive(): boolean {
  return mediaRecorder?.state === 'recording' || mediaRecorder?.state === 'paused'
}

export function getPlaybackUrl(): string | null {
  return recordedUrl
}

/** Returns the active MediaStream when recording (for waveform visualization). */
export function getActiveMediaStream(): MediaStream | null {
  return mediaStream
}
