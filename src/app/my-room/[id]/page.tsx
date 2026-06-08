'use client'

import { useEffect, useState, Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { getArtworkById } from '@/data/artworks'
import { getSavedArtwork, saveConversation, deleteArtwork } from '@/lib/storage'
import { Artwork, FeelingTag, SavedArtwork, ConversationTurn } from '@/types'
import ConversationFlow from '@/components/ConversationFlow'

function ArtworkDetail() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()
  const startReflect = searchParams.get('reflect') === '1'

  const [artwork, setArtwork] = useState<Artwork | null>(null)
  const [saved, setSaved] = useState<SavedArtwork | null>(null)
  const [reflectMode, setReflectMode] = useState(startReflect)

  useEffect(() => {
    const aw = getArtworkById(id)
    const sv = getSavedArtwork(id)
    setArtwork(aw || null)
    setSaved(sv || null)
  }, [id])

  const handleConversationComplete = (result: {
    turns: ConversationTurn[]
    feelingTags: FeelingTag[]
    summary: string
  }) => {
    saveConversation(id, result)
    setSaved((prev) =>
      prev
        ? {
            ...prev,
            conversation: {
              ...result,
              completedAt: new Date().toISOString(),
            },
          }
        : null
    )
    setReflectMode(false)
    router.replace(`/my-room/${id}`)
  }

  if (!artwork) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gallery-stone font-sans text-sm">Artwork not found</p>
      </div>
    )
  }

  // 감상 대화 모드
  if (reflectMode) {
    return (
      <div className="min-h-screen flex flex-col">
        {/* 작품 이미지 (소형) */}
        <div className="relative w-full aspect-[3/1] bg-gallery-warm overflow-hidden">
          <Image
            src={artwork.imageUrl}
            alt={artwork.title}
            fill
            className="object-cover opacity-60"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gallery-cream/80" />
          <div className="absolute bottom-3 left-6">
            <p className="font-serif text-gallery-dark text-base leading-tight">{artwork.title}</p>
            <p className="text-gallery-stone text-xs font-sans">{artwork.artist}</p>
          </div>
        </div>

        {/* 대화 플로우 */}
        <ConversationFlow
          mode={saved?.mode ?? 'classic'}
          artworkTitle={artwork.title}
          onComplete={handleConversationComplete}
          onCancel={() => setReflectMode(false)}
        />
      </div>
    )
  }

  // 상세 페이지
  const conversation = saved?.conversation

  return (
    <div className="min-h-screen flex flex-col">
      {/* 작품 이미지 */}
      <div className="relative w-full aspect-square bg-gallery-warm overflow-hidden">
        <Image
          src={artwork.imageUrl}
          alt={artwork.title}
          fill
          className="object-cover"
          unoptimized
        />
        <Link href="/my-room" className="absolute top-4 left-4 bg-gallery-cream/90 p-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </Link>
        <button
          onClick={() => {
            if (confirm('이 작품을 My Room에서 삭제할까요?')) {
              deleteArtwork(id)
              router.replace('/my-room')
            }
          }}
          className="absolute top-4 right-4 bg-gallery-cream/90 p-2"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </button>
        <div className="absolute top-4 right-4">
          <span className={`text-[10px] font-sans tracking-widest px-2 py-1 ${
            saved?.mode === 'contemporary'
              ? 'border border-white/70 text-white'
              : 'bg-white/90 text-gallery-dark'
          }`}>
            {saved?.mode === 'contemporary' ? '현대 작품' : '고전 작품'}
          </span>
        </div>
      </div>

      {/* 작품 정보 */}
      <div className="px-6 pt-6 pb-4 border-b border-gallery-warm">
        <p className="section-label mb-1">{artwork.museum}</p>
        <h1 className="font-serif text-2xl text-gallery-dark leading-tight">{artwork.title}</h1>
        <p className="text-gallery-stone text-sm font-sans mt-1">
          {artwork.artist} · {artwork.year}
        </p>
      </div>

      {/* 작품 설명 */}
      <div className="px-6 py-5 border-b border-gallery-warm">
        <p className="section-label mb-3">작품 소개</p>
        <p className="text-gallery-dark text-sm font-serif leading-relaxed">
          {artwork.shortExplanation}
        </p>
      </div>

      {/* 감상 기록 */}
      {conversation ? (
        <div className="px-6 py-5 border-b border-gallery-warm">
          <div className="flex items-center justify-between mb-4">
            <p className="section-label">나의 감상</p>
            <button
              onClick={() => setReflectMode(true)}
              className="text-xs text-gallery-stone font-sans underline"
            >
              다시 대화하기
            </button>
          </div>

          {/* 감정 태그 */}
          {conversation.feelingTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {conversation.feelingTags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-gallery-dark text-gallery-cream text-xs font-sans"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* 요약 */}
          {conversation.summary && (
            <div className="bg-gallery-warm p-4 mb-4">
              <p className="font-serif text-gallery-dark text-sm leading-relaxed italic">
                {conversation.summary}
              </p>
            </div>
          )}

          {/* 대화 기록 펼치기 */}
          <ConversationLog turns={conversation.turns} />
        </div>
      ) : (
        <div className="px-6 py-5 border-b border-gallery-warm">
          <button
            onClick={() => setReflectMode(true)}
            className="w-full flex items-center justify-between text-left"
          >
            <div>
              <p className="section-label mb-1">감상 대화</p>
              <p className="font-serif text-gallery-stone text-sm">
                이 작품에 대해 이야기해볼까요?
              </p>
            </div>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-gallery-stone flex-shrink-0"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      )}

      <div className="px-6 py-5">
        <Link
          href={`/explore?from=${artwork.id}`}
          className="btn-primary text-center block"
        >
          비슷한 작품 탐색하기
        </Link>
      </div>
    </div>
  )
}

// 대화 기록 토글 컴포넌트
function ConversationLog({ turns }: { turns: ConversationTurn[] }) {
  const [open, setOpen] = useState(false)

  if (turns.length === 0) return null

  return (
    <div>
      <button
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-2 text-xs text-gallery-stone font-sans"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={`transition-transform ${open ? 'rotate-90' : ''}`}
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
        대화 기록 {open ? '접기' : '보기'} ({turns.length}턴)
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-3">
          {turns.map((turn, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <div className="flex items-start gap-2">
                <span className="text-[10px] font-sans text-gallery-stone mt-0.5 w-3 flex-shrink-0">Q</span>
                <p className="text-xs font-serif text-gallery-stone leading-relaxed">
                  {turn.question}
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[10px] font-sans text-gallery-dark mt-0.5 w-3 flex-shrink-0">A</span>
                <p className="text-xs font-serif text-gallery-dark leading-relaxed">
                  {turn.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ArtworkDetailPage() {
  return (
    <Suspense>
      <ArtworkDetail />
    </Suspense>
  )
}
