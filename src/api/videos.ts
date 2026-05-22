import api from '.'
import type { ApiResponse, PaginatedVideos, Subtitle, Video } from '../types'

export const fetchVideos = (page = 1, size = 20) =>
  api.get<never, ApiResponse<PaginatedVideos>>(`/videos?page=${page}&size=${size}`)

export const fetchVideo = (id: number) =>
  api.get<never, ApiResponse<Video>>(`/videos/${id}`)

export const fetchSubtitles = (videoId: number, lang?: string | null) =>
  api.get<never, ApiResponse<Subtitle[]>>(
    `/videos/${videoId}/subtitles${lang ? `?lang=${encodeURIComponent(lang)}` : ''}`
  )

export const addVideo = (youtubeUrl: string, language = 'en') =>
  api.post<never, ApiResponse<Video>>('/videos', { youtubeUrl, language })

export const refreshSubtitles = (videoId: number) =>
  api.post(`/videos/${videoId}/refresh-subtitles`)

export const saveProgress = (videoId: number, positionMs: number, completed = false) =>
  api.post('/progress', { videoId, positionMs, completed })

/** lang = BCP-47 code e.g. "zh-Hans". Returns { cached: boolean }. */
export const setTranslation = (videoId: number, lang: string) =>
  api.post<never, ApiResponse<{ cached: boolean }>>(`/videos/${videoId}/translation?lang=${encodeURIComponent(lang)}`)
