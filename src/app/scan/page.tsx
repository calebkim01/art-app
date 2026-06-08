'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { artworks, getRandomArtwork } from '@/data/artworks'
import { saveArtwork, saveConversation } from '@/lib/storage'
import { Artwork, ArtworkMode, ConversationTurn, FeelingTag } from '@/types'
import ConversationFlow from '@/components/ConversationFlow'

type Stage =
  | 'idle'
  | 'scanning'
  | 'confirm'      // "이 작품이 맞나요?"
  | 'search'       // 직접 검색
  | 'info'         // 고전 작품 정보
  | 'conversation'
  | 'saved'

export default function ScanPage() {
  const router = useRouter()
  const [stage, setStage] = useState<Stage>('idle')
  const [candidate, setCandidate] = useState<Artwork | null>(null)   // 자동 인식 후보
  const [confirmed, setConfirmed] = useState<Artwork | null>(null)   // 최종 확정 작품
  const [mode, setMode] = useState<ArtworkMode>('classic')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [activePoint, setActivePoint] = useState(0)
  const [savedId, setSavedId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((file: File) => {
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    setStage('scanning')

    setTimeout(() => {
      // 80% 확률로 고전 후보 제시, 20% 현대(매칭 없음)
      if (Math.random() < 0.8) {
        setCandidate(getRandomArtwork())
        setMode('classic')
        setStage('confirm')
      } else {
        setCandidate(null)
        setMode('contemporary')
        // 현대 작품: 바로 저장 후 대화
        const id = `contemporary-${Date.now()}`
        saveArtwork(id, 'contemporary')
        setSavedId(id)
        setStage('conversation')
      }
    }, 2000)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileSelect(file)
  }

  const handleConfirm = (artwork: Artwork) => {
    setConfirmed(artwork)
    saveArtwork(artwork.id, 'classic')
    setSavedId(artwork.id)
    setStage('info')
  }

  const handleNotMatch = () => {
    setSearchQuery('')
    setStage('search')
  }

  const handleConversationComplete = (result: {
    turns: ConversationTurn[]
    feelingTags: FeelingTag[]
    summary: string
  }) => {
    if (savedId) saveConversation(savedId, result)
    setStage('saved')
    setTimeout(() => router.push('/my-room'), 1800)
  }

  const reset = () => {
    setStage('idle')
    setCandidate(null)
    setConfirmed(null)
    setPreviewUrl(null)
    setActivePoint(0)
    setSavedId(null)
    setSearchQuery('')
    if (cameraInputRef.current) cameraInputRef.current.value = ''
    if (galleryInputRef.current) galleryInputRef.current.value = ''
  }

  const searchResults = searchQuery.trim().length > 0
    ? artworks.filter((a) =>
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.artist.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : artworks

  // ── 대기 화면 ─────────────────────────────────────────────
  if (stage === 'idle') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="px-6 pt-12 pb-6">
          <p className="section-label mb-3">Artly</p>
          <h1 className="text-3xl font-serif text-gallery-dark leading-tight">
            작품을 찍고<br />감상을 시작하세요.
          </h1>
        </header>

        <div className="flex-1 flex flex-col justify-center px-6 gap-4">
          <div
            onClick={() => cameraInputRef.current?.click()}
            className="aspect-[4/3] border border-dashed border-gallery-stone flex flex-col items-center justify-center gap-4 cursor-pointer active:opacity-70 transition-opacity bg-gallery-warm"
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-gallery-stone">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <div className="text-center">
              <p className="text-gallery-dark font-serif text-lg">작품 촬영하기</p>
              <p className="text-gallery-stone text-xs mt-1 font-sans">카메라로 마음에 드는 작품을 찍어주세요</p>
            </div>
          </div>

          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleInputChange} />
          <input ref={galleryInputRef} type="file" accept="image/*" className="hidden" onChange={handleInputChange} />

          <button onClick={() => galleryInputRef.current?.click()} className="btn-secondary">
            갤러리에서 업로드
          </button>

          <button
            onClick={() => { setPreviewUrl(null); setStage('search') }}
            className="text-center text-xs text-gallery-stone font-sans underline py-1"
          >
            작품 제목·작가로 직접 찾기
          </button>
        </div>

        <div className="px-6 pb-8">
          <p className="text-center text-xs text-gallery-stone font-sans">
            고전 작품은 자동 인식 · 현대 작품도 감상 가능
          </p>
        </div>
      </div>
    )
  }

  // ── 스캔 중 ───────────────────────────────────────────────
  if (stage === 'scanning') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 gap-6">
        {previewUrl && (
          <div className="w-full aspect-square relative overflow-hidden bg-gallery-warm">
            <img src={previewUrl} alt="Scanning" className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="border-2 border-gallery-dark w-16 h-16 animate-pulse" />
            </div>
          </div>
        )}
        <div className="text-center">
          <p className="font-serif text-gallery-dark text-xl">작품을 인식하는 중…</p>
          <p className="text-gallery-stone text-xs font-sans mt-2">데이터베이스를 검색하고 있어요</p>
        </div>
      </div>
    )
  }

  // ── 매칭 확인 화면 ────────────────────────────────────────
  if (stage === 'confirm' && candidate) {
    return (
      <div className="min-h-screen flex flex-col">
        {/* 업로드한 사진 + 인식된 작품 나란히 */}
        <div className="grid grid-cols-2 gap-px bg-gallery-warm">
          {previewUrl && (
            <div className="aspect-square relative overflow-hidden bg-gallery-warm">
              <img src={previewUrl} alt="찍은 사진" className="w-full h-full object-cover" />
              <div className="absolute bottom-0 left-0 right-0 bg-black/40 py-1 px-2">
                <p className="text-white text-[10px] font-sans">내가 찍은 사진</p>
              </div>
            </div>
          )}
          <div className="aspect-square relative overflow-hidden bg-gallery-warm">
            <Image src={candidate.imageUrl} alt={candidate.title} fill className="object-cover" unoptimized />
            <div className="absolute bottom-0 left-0 right-0 bg-black/40 py-1 px-2">
              <p className="text-white text-[10px] font-sans">인식된 작품</p>
            </div>
          </div>
        </div>

        <div className="px-6 pt-5 pb-3">
          <p className="section-label mb-1">이 작품이 맞나요?</p>
          <p className="font-serif text-gallery-dark text-xl leading-tight">{candidate.title}</p>
          <p className="text-gallery-stone text-sm font-sans mt-1">
            {candidate.artist} · {candidate.year}
          </p>
          <p className="text-gallery-stone text-xs font-sans mt-0.5">{candidate.museum}</p>
        </div>

        <div className="px-6 flex flex-col gap-3 mt-2">
          <button onClick={() => handleConfirm(candidate)} className="btn-primary">
            맞아요, 이 작품이에요
          </button>
          <button onClick={handleNotMatch} className="btn-secondary">
            아니에요, 직접 찾을게요
          </button>
          <button onClick={reset} className="text-center text-xs text-gallery-stone font-sans underline py-1">
            다시 촬영하기
          </button>
        </div>
      </div>
    )
  }

  // ── 검색 화면 ─────────────────────────────────────────────
  if (stage === 'search') {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="px-6 pt-10 pb-4 border-b border-gallery-warm">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={reset}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <p className="font-serif text-gallery-dark text-lg">작품 찾기</p>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="제목 또는 작가 이름으로 검색…"
            className="w-full bg-gallery-warm px-4 py-3 text-sm font-serif text-gallery-dark placeholder:text-gallery-stone focus:outline-none focus:ring-1 focus:ring-gallery-stone"
            autoFocus
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          {searchResults.map((artwork) => (
            <button
              key={artwork.id}
              onClick={() => handleConfirm(artwork)}
              className="w-full flex items-center gap-4 px-6 py-4 border-b border-gallery-warm active:bg-gallery-warm text-left"
            >
              <div className="w-14 h-14 relative flex-shrink-0 overflow-hidden bg-gallery-warm">
                <Image src={artwork.imageUrl} alt={artwork.title} fill className="object-cover" unoptimized />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-serif text-gallery-dark text-sm leading-tight line-clamp-2">
                  {artwork.title}
                </p>
                <p className="text-gallery-stone text-xs font-sans mt-1">
                  {artwork.artist} · {artwork.year}
                </p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gallery-stone flex-shrink-0">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          ))}

          {/* 목록에 없는 현대 작품 */}
          <button
            onClick={() => {
              const id = `contemporary-${Date.now()}`
              setMode('contemporary')
              saveArtwork(id, 'contemporary')
              setSavedId(id)
              setStage('conversation')
            }}
            className="w-full flex items-center gap-4 px-6 py-4 active:bg-gallery-warm text-left"
          >
            <div className="w-14 h-14 flex-shrink-0 border border-dashed border-gallery-stone flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-gallery-stone">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>
            <div>
              <p className="font-serif text-gallery-dark text-sm">목록에 없는 작품이에요</p>
              <p className="text-gallery-stone text-xs font-sans mt-1">현대 작품으로 감상 시작하기</p>
            </div>
          </button>
        </div>
      </div>
    )
  }

  // ── 고전 작품 정보 화면 ───────────────────────────────────
  if (stage === 'info' && confirmed) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="relative w-full aspect-square bg-gallery-warm overflow-hidden">
          <Image src={confirmed.imageUrl} alt={confirmed.title} fill className="object-cover" unoptimized />
          <button onClick={reset} className="absolute top-4 left-4 bg-gallery-cream/90 p-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="absolute top-4 right-4 bg-gallery-dark text-gallery-cream text-[10px] font-sans tracking-widest px-3 py-1">
            매칭 완료 ✓
          </div>
        </div>

        <div className="px-6 pt-6 pb-4 border-b border-gallery-warm">
          <p className="section-label mb-1">{confirmed.museum}</p>
          <h2 className="font-serif text-2xl text-gallery-dark leading-tight">{confirmed.title}</h2>
          <p className="text-gallery-stone text-sm font-sans mt-1">
            {confirmed.artist} · {confirmed.year}
          </p>
        </div>

        <div className="px-6 py-5 border-b border-gallery-warm">
          <p className="section-label mb-3">작품 소개</p>
          <p className="text-gallery-dark text-sm font-serif leading-relaxed">
            {confirmed.shortExplanation}
          </p>
        </div>

        <div className="px-6 py-5 border-b border-gallery-warm">
          <p className="section-label mb-4">감상 포인트</p>
          <div className="flex gap-2 mb-4">
            {confirmed.viewingPoints.map((_, i) => (
              <button
                key={i}
                onClick={() => setActivePoint(i)}
                className={`w-7 h-7 text-xs font-sans border transition-colors ${
                  activePoint === i
                    ? 'bg-gallery-dark text-gallery-cream border-gallery-dark'
                    : 'text-gallery-stone border-gallery-stone'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p className="text-gallery-dark text-sm font-serif leading-relaxed">
            {confirmed.viewingPoints[activePoint]}
          </p>
        </div>

        <div className="px-6 py-6 flex flex-col gap-3">
          <button onClick={() => setStage('conversation')} className="btn-primary">
            감상 대화 시작하기
          </button>
          <button onClick={reset} className="btn-secondary">
            다른 작품 찍기
          </button>
        </div>
      </div>
    )
  }

  // ── 대화 화면 ─────────────────────────────────────────────
  if (stage === 'conversation') {
    const artwork = confirmed ?? candidate
    const imageUrl = artwork?.imageUrl ?? previewUrl ?? ''
    const title = artwork?.title ?? '이 작품'

    return (
      <div className="min-h-screen flex flex-col">
        <div className="relative w-full aspect-[3/1] bg-gallery-warm overflow-hidden flex-shrink-0">
          {imageUrl && (
            <img src={imageUrl} alt={title} className="w-full h-full object-cover opacity-60" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gallery-cream/80" />
          <div className="absolute bottom-3 left-6 right-6">
            {mode === 'contemporary' && (
              <span className="inline-block text-[10px] font-sans tracking-widest border border-gallery-stone text-gallery-stone px-2 py-0.5 mb-1">
                현대 작품 · 매칭 없음
              </span>
            )}
            <p className="font-serif text-gallery-dark text-base leading-tight">{title}</p>
            {artwork && (
              <p className="text-gallery-stone text-xs font-sans">{artwork.artist}</p>
            )}
          </div>
        </div>

        <ConversationFlow
          mode={mode}
          artworkTitle={title}
          onComplete={handleConversationComplete}
          onCancel={() => setStage(artwork ? 'info' : 'idle')}
        />
      </div>
    )
  }

  // ── 저장 완료 ─────────────────────────────────────────────
  if (stage === 'saved') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 gap-4 text-center">
        <div className="w-12 h-12 bg-gallery-dark flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <p className="font-serif text-gallery-dark text-xl">My Room에 저장됐어요</p>
        <p className="text-gallery-stone text-sm font-sans">감상 기록을 확인해볼게요</p>
      </div>
    )
  }

  return null
}
