export interface User {
  id: number
  username: string
  email: string
  avatarUrl?: string
  createdAt: string
}

export interface Video {
  id: number
  youtubeId: string
  title: string
  thumbnailUrl: string
  channelName: string
  durationSeconds: number
  language: string
  subtitleStatus: 'pending' | 'processing' | 'done' | 'failed'
  translationLang?: string | null   // language code currently stored in DB translations
  addedBy?: number
  createdAt: string
}

export interface Subtitle {
  id: number
  videoId: number
  seqIndex: number
  startMs: number
  endMs: number
  text: string
  translation?: string
}

export interface Vocabulary {
  id: number
  userId: number
  word: string
  definition?: string
  exampleSentence?: string
  videoId?: number
  subtitleId?: number
  note?: string
  mastered: boolean
  createdAt: string
}

export interface UserProgress {
  id: number
  userId: number
  videoId: number
  lastPositionMs: number
  completed: boolean
  replayCount: number
  updatedAt: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface PaginatedVideos {
  videos: Video[]
  total: number
  page: number
  size: number
}

export interface SubtitleLanguage {
  code: string   // BCP-47 e.g. "zh-Hans"
  label: string  // display name e.g. "Chinese (Simplified)"
  flag: string   // emoji flag
}

export const SUBTITLE_LANGUAGES: SubtitleLanguage[] = [
  { code: 'zh-Hans', label: 'Chinese (Simplified)', flag: '🇨🇳' },
  { code: 'zh-Hant', label: 'Chinese (Traditional)', flag: '🇹🇼' },
  { code: 'ja',      label: 'Japanese',              flag: '🇯🇵' },
  { code: 'ko',      label: 'Korean',                flag: '🇰🇷' },
  { code: 'es',      label: 'Spanish',               flag: '🇪🇸' },
  { code: 'fr',      label: 'French',                flag: '🇫🇷' },
  { code: 'de',      label: 'German',                flag: '🇩🇪' },
  { code: 'pt',      label: 'Portuguese',            flag: '🇧🇷' },
  { code: 'ru',      label: 'Russian',               flag: '🇷🇺' },
  { code: 'ar',      label: 'Arabic',                flag: '🇸🇦' },
  { code: 'hi',      label: 'Hindi',                 flag: '🇮🇳' },
  { code: 'it',      label: 'Italian',               flag: '🇮🇹' },
]
