export type Role = 'user' | 'admin'

export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  role: Role
}

export interface Vacation {
  id: number
  destination: string
  country: string
  description: string
  startDate: string
  endDate: string
  price: number
  imageName: string
  likesCount: number
  likedByMe: boolean
}

export type VacationFilter = 'all' | 'liked' | 'active' | 'upcoming'

export interface VacationPage {
  items: Vacation[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export interface ReportRow {
  vacationId: number
  destination: string
  likes: number
}

export type FieldErrors = Record<string, string>
