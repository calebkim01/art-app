import { SavedArtwork, FeelingTag, ConversationTurn, ArtworkMode } from '@/types'

const STORAGE_KEY = 'art-app-saved'

export function getSavedArtworks(): SavedArtwork[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveArtwork(artworkId: string, mode: ArtworkMode = 'classic'): SavedArtwork {
  const saved = getSavedArtworks()
  const existing = saved.find((s) => s.artworkId === artworkId)
  if (existing) return existing

  const newEntry: SavedArtwork = {
    artworkId,
    mode,
    savedAt: new Date().toISOString(),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify([newEntry, ...saved]))
  return newEntry
}

export function isArtworkSaved(artworkId: string): boolean {
  return getSavedArtworks().some((s) => s.artworkId === artworkId)
}

export function updateReflection(
  artworkId: string,
  reflection: SavedArtwork['reflection']
): void {
  const saved = getSavedArtworks()
  const updated = saved.map((s) =>
    s.artworkId === artworkId ? { ...s, reflection } : s
  )
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
}

export function getSavedArtwork(artworkId: string): SavedArtwork | undefined {
  return getSavedArtworks().find((s) => s.artworkId === artworkId)
}

export function deleteArtwork(artworkId: string): void {
  const saved = getSavedArtworks()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved.filter((s) => s.artworkId !== artworkId)))
}

export function saveConversation(
  artworkId: string,
  conversation: {
    turns: ConversationTurn[]
    feelingTags: FeelingTag[]
    summary: string
  }
): void {
  const saved = getSavedArtworks()
  const updated = saved.map((s) =>
    s.artworkId === artworkId
      ? {
          ...s,
          conversation: {
            ...conversation,
            completedAt: new Date().toISOString(),
          },
        }
      : s
  )
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
}

export function generateReflectionSummary(
  feelingTags: FeelingTag[],
  oneLiner: string,
  guidedAnswers: { firstCaught: string; feelingStayed: string; madeItMemorable: string }
): string {
  const tagPhrase = feelingTags.length > 0
    ? `This work left me feeling ${feelingTags.join(' and ').toLowerCase()}.`
    : ''

  const firstLine = oneLiner ? `"${oneLiner}"` : ''

  const parts = [firstLine, tagPhrase]

  if (guidedAnswers.firstCaught) {
    parts.push(`What first caught my eye was ${guidedAnswers.firstCaught.toLowerCase().replace(/\.$/, '')}.`)
  }
  if (guidedAnswers.feelingStayed) {
    parts.push(`The feeling that stayed with me was ${guidedAnswers.feelingStayed.toLowerCase().replace(/\.$/, '')}.`)
  }
  if (guidedAnswers.madeItMemorable) {
    parts.push(`What made this artwork memorable was ${guidedAnswers.madeItMemorable.toLowerCase().replace(/\.$/, '')}.`)
  }

  return parts.filter(Boolean).join(' ')
}
