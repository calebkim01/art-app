'use client'

import { useEffect, useState, Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { getSavedArtworks } from '@/lib/storage'
import { getArtworkById, getArtworksByIds, artworks } from '@/data/artworks'
import { Artwork } from '@/types'

const LEARNING_CARDS = [
  {
    icon: '🎨',
    label: '3-min artist intro',
    description: "A quick portrait of the artist's life and vision.",
  },
  {
    icon: '🔑',
    label: 'Keywords to understand this work',
    description: 'The key terms that unlock deeper meaning.',
  },
  {
    icon: '🌈',
    label: 'Similar visual moods',
    description: 'Artworks with a similar emotional atmosphere.',
  },
]

function ExploreContent() {
  const searchParams = useSearchParams()
  const fromId = searchParams.get('from')

  const [focusArtwork, setFocusArtwork] = useState<Artwork | null>(null)
  const [similar, setSimilar] = useState<Artwork[]>([])
  const [byArtist, setByArtist] = useState<Artwork[]>([])
  const [allSaved, setAllSaved] = useState<Artwork[]>([])

  useEffect(() => {
    const saved = getSavedArtworks()
    const savedArtworks = saved
      .map((s) => getArtworkById(s.artworkId))
      .filter(Boolean) as Artwork[]
    setAllSaved(savedArtworks)

    const focus = fromId ? getArtworkById(fromId) : savedArtworks[0]
    if (!focus) return

    setFocusArtwork(focus)
    setSimilar(getArtworksByIds(focus.similarArtworkIds).slice(0, 4))
    setByArtist(getArtworksByIds(focus.artistOtherWorkIds))
  }, [fromId])

  if (allSaved.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="px-6 pt-12 pb-6">
          <p className="section-label mb-3">Explore</p>
          <h1 className="text-3xl font-serif text-gallery-dark">Discover more</h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
          <p className="font-serif text-gallery-dark text-lg">Save artworks first</p>
          <p className="text-gallery-stone text-sm font-sans">
            Scan artworks and we'll recommend similar works based on your taste.
          </p>
          <Link href="/scan" className="btn-primary inline-block px-8 w-auto text-center">
            Scan an artwork
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="px-6 pt-12 pb-6">
        <p className="section-label mb-3">Explore</p>
        <h1 className="text-3xl font-serif text-gallery-dark">Discover more</h1>
        {focusArtwork && (
          <p className="text-gallery-stone text-sm font-sans mt-1">
            Based on <em>{focusArtwork.title}</em>
          </p>
        )}
      </header>

      {focusArtwork && allSaved.length > 1 && (
        <div className="px-6 mb-6">
          <p className="section-label mb-3">Your saved artworks</p>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-0">
            {allSaved.map((aw) => (
              <Link
                key={aw.id}
                href={`/explore?from=${aw.id}`}
                className={`flex-shrink-0 w-16 h-16 relative overflow-hidden border-2 transition-colors ${
                  focusArtwork?.id === aw.id ? 'border-gallery-dark' : 'border-transparent'
                }`}
              >
                <Image src={aw.imageUrl} alt={aw.title} fill className="object-cover" unoptimized />
              </Link>
            ))}
          </div>
        </div>
      )}

      {similar.length > 0 && (
        <section className="mb-8">
          <div className="px-6 mb-4">
            <p className="section-label">Similar artworks</p>
          </div>
          <div className="grid grid-cols-2 gap-px bg-gallery-warm mx-px">
            {similar.map((aw) => (
              <ArtworkTile key={aw.id} artwork={aw} />
            ))}
          </div>
        </section>
      )}

      {byArtist.length > 0 && focusArtwork && (
        <section className="mb-8">
          <div className="px-6 mb-4">
            <p className="section-label">More by {focusArtwork.artist}</p>
          </div>
          <div className="flex gap-px overflow-x-auto bg-gallery-warm mx-px">
            {byArtist.map((aw) => (
              <div key={aw.id} className="flex-shrink-0 w-48 relative aspect-square bg-gallery-warm overflow-hidden">
                <Image src={aw.imageUrl} alt={aw.title} fill className="object-cover" unoptimized />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p className="text-white text-xs font-serif leading-tight line-clamp-2">{aw.title}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="px-6 mb-8">
        <p className="section-label mb-4">Learn more</p>
        <div className="flex flex-col gap-3">
          {LEARNING_CARDS.map((card) => (
            <div key={card.label} className="bg-gallery-warm p-4 flex items-start gap-4">
              <span className="text-2xl">{card.icon}</span>
              <div>
                <p className="font-serif text-gallery-dark text-sm">{card.label}</p>
                <p className="text-gallery-stone text-xs font-sans mt-1">{card.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 mb-8">
        <p className="section-label mb-4">You might also like</p>
        <div className="grid grid-cols-2 gap-px bg-gallery-warm mx-px">
          {artworks
            .filter((aw) => !allSaved.find((s) => s.id === aw.id))
            .slice(0, 4)
            .map((aw) => (
              <ArtworkTile key={aw.id} artwork={aw} />
            ))}
        </div>
      </section>
    </div>
  )
}

function ArtworkTile({ artwork }: { artwork: Artwork }) {
  return (
    <div className="relative aspect-square bg-gallery-warm overflow-hidden">
      <Image src={artwork.imageUrl} alt={artwork.title} fill className="object-cover" unoptimized />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <p className="text-white text-xs font-serif leading-tight line-clamp-2">{artwork.title}</p>
        <p className="text-white/70 text-[10px] font-sans mt-0.5">{artwork.artist}</p>
      </div>
    </div>
  )
}

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreContent />
    </Suspense>
  )
}
