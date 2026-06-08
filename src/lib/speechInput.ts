// Web Speech API 래퍼
// 나중에 Whisper API로 교체 시 이 파일만 수정하면 됨

export type SpeechStatus = 'idle' | 'listening' | 'done' | 'error' | 'unsupported'

export interface SpeechInputHandle {
  start: () => void
  stop: () => void
}

interface SpeechInputOptions {
  onResult: (text: string) => void
  onStatusChange: (status: SpeechStatus) => void
  lang?: string
}

export function createSpeechInput(options: SpeechInputOptions): SpeechInputHandle {
  const { onResult, onStatusChange, lang = 'ko-KR' } = options

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null

  if (!SpeechRecognition) {
    onStatusChange('unsupported')
    return { start: () => {}, stop: () => {} }
  }

  const recognition = new SpeechRecognition()
  recognition.lang = lang
  recognition.continuous = false
  recognition.interimResults = false

  recognition.onstart = () => onStatusChange('listening')

  recognition.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript
    onResult(transcript)
    onStatusChange('done')
  }

  recognition.onerror = () => onStatusChange('error')
  recognition.onend = () => {
    // done이나 error가 아직 안 왔으면 idle로
    onStatusChange('idle')
  }

  return {
    start: () => {
      try {
        recognition.start()
      } catch {
        onStatusChange('error')
      }
    },
    stop: () => {
      try {
        recognition.stop()
      } catch {}
    },
  }
}

export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false
  return !!(
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  )
}
