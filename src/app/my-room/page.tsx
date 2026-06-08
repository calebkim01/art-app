'use client'

import { useEffect, useState, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { getSavedArtworks, deleteArtwork } from '@/lib/storage'
import { getArtworkById } from '@/data/artworks'
import { Artwork, SavedArtwork } from '@/types'

type RoomItem = SavedArtwork & { artwork: Artwork | null }

export default function MyRoomPage() {
  const [items, setItems] = useState<RoomItem[]>([])
  const [loaded, setLoaded] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  const load = () => {
    const saved = getSavedArtworks()
    setItems(saved.map((s) => ({ ...s, artwork: getArtworkById(s.artworkId) ?? null })))
  }

  useEffect(() => {
    load()
    setLoaded(true)
  }, [])

  const handleDelete = (artworkId: string) => {
    setDeleting(artworkId)
    setTimeout(() => {
      deleteArtwork(artworkId)
      load()
      setDeleting(null)
      if (items.length <= 1) setEditMode(false)
    }, 300)
  }

  if (!loaded) return null

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="px-6 pt-12 pb-6">
          <p className="section-label mb-3">My Room</p>
          <h1 className="text-3xl font-serif text-gallery-dark">나의 컬렉션</h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
          <div className="w-16 h-16 border border-gallery-stone flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-gallery-stone">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
            </svg>
          </div>
          <div>
            <p className="font-serif text-gallery-dark text-lg">아직 저장된 작품이 없어요</p>
            <p className="text-gallery-stone text-sm font-sans mt-2">
              작품을 찍으면 감상과 함께 여기 모입니다
            </p>
          </div>
          <Link href="/scan" className="btn-primary text-center inline-block px-8 w-auto">
            첫 작품 찍기
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="px-6 pt-12 pb-6 flex items-end justify-between">
        <div>
          <p className="section-label mb-3">My Room</p>
          <h1 className="text-3xl font-serif text-gallery-dark">나의 컬렉션</h1>
          <p className="text-gallery-stone text-sm font-sans mt-1">{items.length}개의 작품</p>
        </div>
        <button
          onClick={() => setEditMode((e) => !e)}
          className="text-xs font-sans text-gallery-stone underline pb-1"
        >
          {editMode ? '완료' : '편집'}
        </button>
      </header>

      <div className="grid grid-cols-2 gap-px bg-gallery-warm mx-px">
        {items.map((item) => {
          const { artwork, artworkId, conversation, reflection, mode } = item
          const hasReflection = !!(conversation || reflection)
          const isBeingDeleted = deleting === artworkId

          return (
            <div
              key={artworkId}
              className={`relative aspect-square bg-gallery-warm overflow-hidden transition-opacity duration-300 ${
                isBeingDeleted ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {/* 이미지 */}
              {editMode ? (
                // 편집 모드: 링크 비활성화
                <div className="w-full h-full">
                  {artwork ? (
                    <Image
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gallery-warm">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-gallery-stone">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="M21 15l-5-5L5 21" />
                      </svg>
                    </div>
                  )}
                </div>
              ) : (
                <Link href={`/my-room/${artworkId}`} className="block w-full h-full">
                  {artwork ? (
                    <Image
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-300"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gallery-warm">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-gallery-stone">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="M21 15l-5-5L5 21" />
                      </svg>
                    </div>
                  )}
                </Link>
              )}

              {/* 그라디언트 + 텍스트 */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 p-3 pointer-events-none">
                <p className="text-white text-xs font-serif leading-tight line-clamp-2">
                  {artwork?.title ?? '기록된 작품'}
                </p>
                <p className="text-white/70 text-[10px] font-sans mt-0.5">
                  {artwork?.artist ?? (mode === 'contemporary' ? '현대 작품' : '')}
                </p>
              </div>

              {/* 감상 완료 점 */}
              {hasReflection && !editMode && (
                <div className="absolute top-2 right-2 w-2 h-2 bg-gallery-accent rounded-full pointer-events-none" />
              )}

              {/* 현대 작품 배지 */}
              {mode === 'contemporary' && !editMode && (
                <div className="absolute top-2 left-2 text-[9px] font-sans tracking-widest border border-white/60 text-white px-1.5 py-0.5 pointer-events-none">
                  현대
                </div>
              )}

              {/* 삭제 버튼 (편집 모드) */}
              {editMode && (
                <button
                  onClick={() => handleDelete(artworkId)}
                  className="absolute top-2 right-2 w-7 h-7 bg-red-500 flex items-center justify-center rounded-full shadow"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* 편집 모드 안내 */}
      {editMode && (
        <p className="text-center text-xs text-gallery-stone font-sans py-4">
          × 버튼을 눌러 작품을 삭제하세요
        </p>
      )}
    </div>
  )
}
