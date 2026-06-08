'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { ArtworkMode, ConversationTurn, FeelingTag } from '@/types'
import {
  getOpeningQuestion,
  pickNextQuestion,
  extractKeywords,
  extractFeelingTags,
  generateConversationSummary,
  MAX_TURNS,
} from '@/lib/conversation'
import { createSpeechInput, isSpeechSupported, SpeechStatus } from '@/lib/speechInput'

interface ConversationFlowProps {
  mode: ArtworkMode
  artworkTitle: string
  onComplete: (result: {
    turns: ConversationTurn[]
    feelingTags: FeelingTag[]
    summary: string
  }) => void
  onCancel: () => void
}

type FlowStep = 'question' | 'answering' | 'confirm' | 'done'

export default function ConversationFlow({
  mode,
  artworkTitle,
  onComplete,
  onCancel,
}: ConversationFlowProps) {
  const [turns, setTurns] = useState<ConversationTurn[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(() => getOpeningQuestion(mode))
  const [step, setStep] = useState<FlowStep>('question')
  const [inputText, setInputText] = useState('')
  const [speechStatus, setSpeechStatus] = useState<SpeechStatus>('idle')
  const [speechSupported, setSpeechSupported] = useState(false)
  const [showTextInput, setShowTextInput] = useState(false)

  const speechRef = useRef<ReturnType<typeof createSpeechInput> | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSpeechSupported(isSpeechSupported())
  }, [])

  // 새 질문이 올 때마다 하단으로 스크롤
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [turns, step])

  const startListening = useCallback(() => {
    setInputText('')
    setSpeechStatus('listening')
    setStep('answering')

    const handle = createSpeechInput({
      onResult: (text) => {
        setInputText(text)
        setStep('confirm')
      },
      onStatusChange: (status) => {
        setSpeechStatus(status)
        if (status === 'error') {
          setStep('question')
        }
      },
    })
    speechRef.current = handle
    handle.start()
  }, [])

  const stopListening = useCallback(() => {
    speechRef.current?.stop()
    setSpeechStatus('idle')
    setStep('confirm')
  }, [])

  const submitAnswer = useCallback(() => {
    if (!inputText.trim()) return

    const keywords = extractKeywords(inputText)
    const newTurn: ConversationTurn = {
      question: currentQuestion.text,
      answer: inputText.trim(),
      keywords,
    }
    const newTurns = [...turns, newTurn]
    setTurns(newTurns)
    setInputText('')
    setShowTextInput(false)

    if (newTurns.length >= MAX_TURNS) {
      // 대화 종료
      const tags = extractFeelingTags(newTurns)
      const summary = generateConversationSummary(newTurns, tags)
      setStep('done')
      setTimeout(() => onComplete({ turns: newTurns, feelingTags: tags, summary }), 800)
      return
    }

    // 다음 질문 선택
    const next = pickNextQuestion(mode, newTurns, keywords)
    if (!next) {
      const tags = extractFeelingTags(newTurns)
      const summary = generateConversationSummary(newTurns, tags)
      setStep('done')
      setTimeout(() => onComplete({ turns: newTurns, feelingTags: tags, summary }), 800)
      return
    }

    setCurrentQuestion(next)
    setStep('question')
  }, [inputText, turns, currentQuestion, mode, onComplete])

  const turnCount = turns.length
  const isLastTurn = turnCount >= MAX_TURNS - 1

  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gallery-warm">
        <div>
          <p className="section-label">감상 대화</p>
          <p className="text-xs text-gallery-stone font-sans mt-0.5">
            {artworkTitle} · {turnCount}/{MAX_TURNS}턴
          </p>
        </div>
        <button onClick={onCancel} className="text-gallery-stone p-1">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* 모드 배지 */}
      <div className="px-6 pt-4">
        <span className={`text-[10px] font-sans tracking-widest px-2 py-1 ${
          mode === 'classic'
            ? 'bg-gallery-dark text-gallery-cream'
            : 'border border-gallery-stone text-gallery-stone'
        }`}>
          {mode === 'classic' ? '고전 작품 · 짚어주기' : '현대 작품 · 끌어내기'}
        </span>
      </div>

      {/* 대화 히스토리 */}
      <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-5">
        {turns.map((turn, i) => (
          <div key={i} className="flex flex-col gap-2">
            {/* 질문 버블 */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 flex-shrink-0 bg-gallery-dark flex items-center justify-center mt-0.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                  <circle cx="12" cy="12" r="10" />
                </svg>
              </div>
              <div className="bg-gallery-warm px-4 py-3 flex-1">
                <p className="text-gallery-dark text-sm font-serif leading-relaxed">
                  {turn.question}
                </p>
              </div>
            </div>
            {/* 답변 버블 */}
            <div className="flex items-start gap-3 flex-row-reverse">
              <div className="w-6 h-6 flex-shrink-0 border border-gallery-stone flex items-center justify-center mt-0.5">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div className="bg-white border border-gallery-warm px-4 py-3 flex-1">
                <p className="text-gallery-dark text-sm font-serif leading-relaxed">
                  {turn.answer}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* 현재 질문 */}
        {step !== 'done' && (
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 flex-shrink-0 bg-gallery-dark flex items-center justify-center mt-0.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>
            <div className="bg-gallery-warm px-4 py-3 flex-1">
              <p className="text-gallery-dark text-sm font-serif leading-relaxed">
                {currentQuestion.text}
              </p>
              {isLastTurn && (
                <p className="text-gallery-stone text-[11px] font-sans mt-2">
                  마지막 질문입니다
                </p>
              )}
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="flex items-center justify-center py-6">
            <p className="text-gallery-stone font-sans text-sm">감상을 저장하고 있어요…</p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* 입력 영역 */}
      {step !== 'done' && (
        <div className="border-t border-gallery-warm px-6 py-4 flex flex-col gap-3">

          {/* 녹음 중 */}
          {step === 'answering' && (
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="relative">
                <div className="w-14 h-14 rounded-full bg-gallery-dark flex items-center justify-center animate-pulse">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="white" strokeWidth="2" fill="none" />
                    <line x1="12" y1="19" x2="12" y2="23" stroke="white" strokeWidth="2" />
                    <line x1="8" y1="23" x2="16" y2="23" stroke="white" strokeWidth="2" />
                  </svg>
                </div>
              </div>
              <p className="text-gallery-stone text-xs font-sans">듣고 있어요… 말씀을 마치면 멈춰주세요</p>
              <button onClick={stopListening} className="text-xs text-gallery-dark font-sans underline">
                멈추기
              </button>
            </div>
          )}

          {/* 답변 확인 / 수정 */}
          {step === 'confirm' && (
            <div className="flex flex-col gap-3">
              <p className="section-label">답변을 확인해주세요</p>
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full bg-gallery-warm p-3 text-sm font-serif text-gallery-dark resize-none focus:outline-none focus:ring-1 focus:ring-gallery-stone min-h-[80px]"
                rows={3}
              />
              <div className="flex gap-2">
                <button onClick={submitAnswer} className="btn-primary flex-1 py-3 text-xs">
                  이대로 저장
                </button>
                <button
                  onClick={() => { setInputText(''); setStep('question') }}
                  className="btn-secondary flex-none px-4 py-3 text-xs"
                >
                  다시
                </button>
              </div>
            </div>
          )}

          {/* 기본 입력 버튼들 */}
          {step === 'question' && (
            <div className="flex flex-col gap-3">
              {speechSupported && !showTextInput && (
                <button
                  onClick={startListening}
                  className="btn-primary flex items-center justify-center gap-2 py-4"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="currentColor" strokeWidth="2" fill="none" />
                    <line x1="12" y1="19" x2="12" y2="23" stroke="currentColor" strokeWidth="2" />
                    <line x1="8" y1="23" x2="16" y2="23" stroke="currentColor" strokeWidth="2" />
                  </svg>
                  음성으로 답하기
                </button>
              )}

              {!showTextInput ? (
                <button
                  onClick={() => { setShowTextInput(true); setTimeout(() => textareaRef.current?.focus(), 50) }}
                  className={speechSupported ? 'btn-secondary py-3 text-xs' : 'btn-primary py-4'}
                >
                  텍스트로 입력하기
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <textarea
                    ref={textareaRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="자유롭게 답해주세요…"
                    className="w-full bg-gallery-warm p-3 text-sm font-serif text-gallery-dark placeholder:text-gallery-stone resize-none focus:outline-none focus:ring-1 focus:ring-gallery-stone min-h-[80px]"
                    rows={3}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        submitAnswer()
                      }
                    }}
                  />
                  <button
                    onClick={submitAnswer}
                    disabled={!inputText.trim()}
                    className="btn-primary py-3 text-xs disabled:opacity-40"
                  >
                    답변 제출
                  </button>
                </div>
              )}

              <button
                onClick={() => {
                  const tags = extractFeelingTags(turns)
                  const summary = generateConversationSummary(turns, tags)
                  onComplete({ turns, feelingTags: tags, summary })
                }}
                className="text-center text-xs text-gallery-stone font-sans underline py-1"
              >
                대화 건너뛰고 저장
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
