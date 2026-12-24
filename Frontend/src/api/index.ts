import type { ReportRow, User, Vacation, VacationFilter, VacationPage } from '../types'
import { request, requestJson } from './client'

export interface Session {
  token: string
  user: User
}

export const register = (body: { firstName: string; lastName: string; email: string; password: string }) =>
  requestJson<Session>('/auth/register', { method: 'POST', body })
export const login = (body: { email: string; password: string }) => requestJson<Session>('/auth/login', { method: 'POST', body })
export const getMe = () => requestJson<User>('/auth/me')

export const getVacations = (filter: VacationFilter, page: number, signal?: AbortSignal) =>
  requestJson<VacationPage>(`/vacations?${new URLSearchParams({ filter, page: String(page) })}`, { signal })
export const getVacation = (id: string, signal?: AbortSignal) =>
  requestJson<Vacation>(`/vacations/${encodeURIComponent(id)}`, { signal })
export const createVacation = (body: FormData) => requestJson<Vacation>('/vacations', { method: 'POST', body })
export const updateVacation = (id: number, body: FormData) => requestJson<Vacation>(`/vacations/${id}`, { method: 'PUT', body })
export const deleteVacation = (id: number) => request(`/vacations/${id}`, { method: 'DELETE' })
export const setLike = (id: number, liked: boolean) =>
  requestJson<Vacation>(`/vacations/${id}/like`, { method: liked ? 'PUT' : 'DELETE' })

export const getReport = (signal?: AbortSignal) => requestJson<ReportRow[]>('/reports/likes', { signal })
export const getReportCsv = async () => (await request('/reports/likes.csv')).blob()

export const getRecommendation = (destination: string) =>
  requestJson<{ destination: string; recommendation: string }>('/ai/recommendation', { method: 'POST', body: { destination } })
export const askQuestion = (question: string) =>
  requestJson<{ answer: string; toolsUsed: string[] }>('/ai/question', { method: 'POST', body: { question } })

export const imageUrl = (imageName: string) => `/api/images/${encodeURIComponent(imageName)}`
