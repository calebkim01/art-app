import { ArtworkMode, ConversationTurn, FeelingTag, Question } from '@/types'

// ─── 질문 풀 ───────────────────────────────────────────────

// 고전 모드: 작품 포인트를 "짚어주는" 질문
export const classicQuestions: Question[] = [
  {
    id: 'c-open',
    text: '이 작품 앞에 서서 가장 먼저 눈길이 간 곳은 어디인가요?',
    followUpCategories: ['color', 'figure', 'composition', 'light'],
  },
  {
    id: 'c-color',
    text: '색의 대비가 눈에 띄시나요? 어떤 색이 가장 강하게 느껴졌나요?',
    followUpCategories: ['emotion', 'memory'],
  },
  {
    id: 'c-light',
    text: '빛이 어디서 오고 있는지 따라가 보셨나요? 빛과 그림자가 만드는 느낌이 어떤가요?',
    followUpCategories: ['emotion', 'atmosphere'],
  },
  {
    id: 'c-figure',
    text: '그림 속 인물(혹은 형태)의 표정이나 자세에서 어떤 이야기가 느껴지나요?',
    followUpCategories: ['emotion', 'story', 'memory'],
  },
  {
    id: 'c-composition',
    text: '화면 전체를 보면 무게감이 어느 쪽에 쏠려 있나요? 균형이 잡혀 있나요, 아니면 긴장감이 있나요?',
    followUpCategories: ['atmosphere', 'emotion'],
  },
  {
    id: 'c-emotion',
    text: '지금 이 작품이 주는 감정을 한 단어로 표현한다면 무엇일까요?',
    followUpCategories: ['memory', 'personal'],
  },
  {
    id: 'c-atmosphere',
    text: '이 작품이 만들어내는 분위기를 날씨나 시간대로 표현한다면 어떨까요?',
    followUpCategories: ['memory', 'personal'],
  },
  {
    id: 'c-memory',
    text: '이 작품을 보면서 떠오르는 장면이나 기억이 있나요?',
    followUpCategories: ['personal'],
  },
  {
    id: 'c-personal',
    text: '이 작품이 지금 나에게 어떤 말을 건네고 있는 것 같나요?',
    followUpCategories: [],
  },
  {
    id: 'c-story',
    text: '이 그림이 한 장면을 포착한 거라면, 직전과 직후에는 어떤 일이 있었을 것 같나요?',
    followUpCategories: ['emotion', 'personal'],
  },
]

// 현대 모드: 스스로 감상을 "끌어내는" 질문
export const contemporaryQuestions: Question[] = [
  {
    id: 'm-open',
    text: '이 작품 앞에서 멈추게 된 이유가 뭘까요?',
    followUpCategories: ['feeling', 'visual', 'question'],
  },
  {
    id: 'm-visual',
    text: '가장 먼저 눈에 들어온 것이 무엇인지 말해볼 수 있나요?',
    followUpCategories: ['feeling', 'question', 'personal'],
  },
  {
    id: 'm-feeling',
    text: '지금 몸 어딘가에서 느껴지는 감각이 있나요? 가슴, 위, 어깨 같은 곳에서요.',
    followUpCategories: ['question', 'personal'],
  },
  {
    id: 'm-question',
    text: '이 작품이 품고 있는 질문이 있다면 뭐라고 생각하나요?',
    followUpCategories: ['personal', 'story'],
  },
  {
    id: 'm-story',
    text: '이 작품 안에 이야기가 있다면, 그 이야기는 어디쯤 와 있는 것 같나요?',
    followUpCategories: ['personal'],
  },
  {
    id: 'm-personal',
    text: '이 작품이 당신의 삶에서 어떤 순간과 닮아 있나요?',
    followUpCategories: [],
  },
  {
    id: 'm-discomfort',
    text: '불편하거나 낯선 부분이 있나요? 그게 왜 그런지 생각해본 적 있나요?',
    followUpCategories: ['feeling', 'question'],
  },
  {
    id: 'm-time',
    text: '이 작품을 얼마나 더 보고 싶은가요? 왜 그런 것 같나요?',
    followUpCategories: ['personal'],
  },
]

// ─── 키워드 → 카테고리 매핑 ────────────────────────────────

const keywordMap: Record<string, string> = {
  // 색/색감
  색: 'color', 색깔: 'color', 컬러: 'color', 빨강: 'color', 파랑: 'color',
  노랑: 'color', 초록: 'color', 어둡: 'color', 밝: 'color', 대비: 'color',

  // 빛/그림자
  빛: 'light', 그림자: 'light', 햇빛: 'light', 어둠: 'light', 밝음: 'light',
  조명: 'light', 반짝: 'light',

  // 인물/형태
  인물: 'figure', 사람: 'figure', 얼굴: 'figure', 표정: 'figure', 손: 'figure',
  눈: 'figure', 몸: 'figure', 자세: 'figure', 형태: 'figure', 형상: 'figure',

  // 구도/구성
  구도: 'composition', 균형: 'composition', 중심: 'composition', 배치: 'composition',
  공간: 'composition', 여백: 'composition', 구성: 'composition',

  // 감정/느낌
  느낌: 'emotion', 감정: 'emotion', 기분: 'emotion', 슬프: 'emotion', 기쁘: 'emotion',
  따뜻: 'emotion', 차갑: 'emotion', 외롭: 'emotion', 평화: 'emotion', 불안: 'emotion',
  설레: 'emotion', 무서: 'emotion', 신기: 'emotion',

  // 분위기
  분위기: 'atmosphere', 고요: 'atmosphere', 적막: 'atmosphere', 소란: 'atmosphere',
  조용: 'atmosphere', 활기: 'atmosphere',

  // 기억/연상
  기억: 'memory', 떠오르: 'memory', 생각나: 'memory', 연상: 'memory', 추억: 'memory',

  // 개인적/의미
  나: 'personal', 내: 'personal', 삶: 'personal', 의미: 'personal', 나에게: 'personal',
  경험: 'personal', 닮: 'personal',

  // 이야기/서사
  이야기: 'story', 스토리: 'story', 장면: 'story', 순간: 'story', 사건: 'story',

  // 현대 모드 전용
  왜: 'question', 모르: 'question', 이해: 'question', 궁금: 'question',
  낯설: 'question', 이상: 'question',
  불편: 'visual', 먼저: 'visual', 튀: 'visual',
  가슴: 'feeling', 어깨: 'feeling',
}

// ─── 핵심 함수들 ───────────────────────────────────────────

// 텍스트에서 카테고리 키워드 추출
export function extractKeywords(text: string): string[] {
  const found = new Set<string>()
  for (const [keyword, category] of Object.entries(keywordMap)) {
    if (text.includes(keyword)) {
      found.add(category)
    }
  }
  return Array.from(found)
}

// 대화 히스토리와 모드를 보고 다음 질문 선택
export function pickNextQuestion(
  mode: ArtworkMode,
  turns: ConversationTurn[],
  lastKeywords: string[]
): Question | null {
  const pool = mode === 'classic' ? classicQuestions : contemporaryQuestions
  const usedIds = new Set(turns.map((t) => {
    // question 텍스트로 id를 역추적
    return pool.find((q) => q.text === t.question)?.id
  }).filter(Boolean))

  // 마지막 답변의 키워드와 매칭되는 followUpCategories를 가진 질문 우선
  const prioritized = pool.filter((q) => {
    if (usedIds.has(q.id)) return false
    const prev = turns[turns.length - 1]
    if (!prev) return true
    const prevQ = pool.find((p) => p.text === prev.question)
    if (!prevQ) return true
    return prevQ.followUpCategories.some((cat) => lastKeywords.includes(cat))
  })

  // 우선 후보가 있으면 거기서, 없으면 미사용 질문 중 랜덤
  const candidates = prioritized.length > 0
    ? prioritized
    : pool.filter((q) => !usedIds.has(q.id))

  if (candidates.length === 0) return null
  return candidates[Math.floor(Math.random() * candidates.length)]
}

// 오프닝 질문 (첫 번째 질문)
export function getOpeningQuestion(mode: ArtworkMode): Question {
  return mode === 'classic' ? classicQuestions[0] : contemporaryQuestions[0]
}

// 대화 종료 판단: 3턴 이상이면 마무리 가능
export const MAX_TURNS = 3

// 답변 키워드로 감정 태그 자동 추출
const tagKeywords: Record<FeelingTag, string[]> = {
  Calm: ['평화', '고요', '조용', '안정', '차분', '잔잔', '편안', '따뜻'],
  Strange: ['이상', '낯설', '신기', '독특', '이해', '모르', '묘한', '기묘'],
  Beautiful: ['아름답', '예쁘', '멋있', '감동', '황홀', '빛나', '아름다'],
  Uncomfortable: ['불편', '불안', '무서', '두렵', '거북', '불쾌', '무겁', '어둡'],
  'Want to revisit': ['또', '다시', '다음', '오래', '계속', '머물', '남'],
}

export function extractFeelingTags(turns: ConversationTurn[]): FeelingTag[] {
  const allText = turns.map((t) => t.answer).join(' ')
  const found: FeelingTag[] = []

  for (const [tag, keywords] of Object.entries(tagKeywords)) {
    if (keywords.some((kw) => allText.includes(kw))) {
      found.push(tag as FeelingTag)
    }
  }

  return found.length > 0 ? found : []
}

// 대화 → 요약 생성 (1단계: 템플릿 기반)
export function generateConversationSummary(
  turns: ConversationTurn[],
  tags: FeelingTag[]
): string {
  const answers = turns.map((t) => t.answer).filter(Boolean)
  if (answers.length === 0) return ''

  const tagPhrase = tags.length > 0
    ? `이 작품은 나에게 ${tags.join(', ')} 느낌을 남겼다.`
    : ''

  const firstAnswer = answers[0]
  const lastAnswer = answers[answers.length - 1]

  const parts = [
    firstAnswer.length > 5 ? `처음엔 "${firstAnswer}"는 생각이 들었다.` : '',
    answers.length > 1 && lastAnswer.length > 5
      ? `감상을 이어가며 "${lastAnswer}"는 감각이 남았다.`
      : '',
    tagPhrase,
  ]

  return parts.filter(Boolean).join(' ')
}
