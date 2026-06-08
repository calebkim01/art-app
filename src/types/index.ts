export interface Artwork {
  id: string
  title: string
  artist: string
  year: string
  imageUrl: string
  museum: string
  shortExplanation: string
  viewingPoints: string[]
  audioScript: string
  tags: string[]
  similarArtworkIds: string[]
  artistOtherWorkIds: string[]
}

export type FeelingTag = 'Calm' | 'Strange' | 'Beautiful' | 'Uncomfortable' | 'Want to revisit'

// 고전(매칭 성공) vs 현대(매칭 실패)
export type ArtworkMode = 'classic' | 'contemporary'

// 대화 한 턴
export interface ConversationTurn {
  question: string
  answer: string
  keywords: string[] // 추출된 키워드
}

// 저장된 작품 (대화 기록 포함)
export interface SavedArtwork {
  artworkId: string
  // contemporary 모드면 업로드한 이미지를 base64로 저장
  uploadedImageUrl?: string
  mode: ArtworkMode
  savedAt: string
  conversation?: {
    turns: ConversationTurn[]
    feelingTags: FeelingTag[]
    summary: string
    completedAt: string
  }
  // 하위 호환: 기존 reflection 구조 유지
  reflection?: {
    feelingTags: FeelingTag[]
    oneLiner: string
    guidedAnswers: {
      firstCaught: string
      feelingStayed: string
      madeItMemorable: string
    }
    summary: string
    completedAt: string
  }
}

export interface Question {
  id: string
  text: string
  // 이 질문 다음에 올 수 있는 후속 질문 키워드 카테고리
  followUpCategories: string[]
}
