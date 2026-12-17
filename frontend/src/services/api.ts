import axios from 'axios'
import { gateway } from '../config'
import { session } from './session'
import type { Credentials } from '../types/auth'
import type { Course, CourseFields, Enrollment } from '../types/course'

export const http = axios.create({ baseURL: gateway, timeout: 15000 })

http.interceptors.request.use(config => {
  if (config.url !== '/auth/login' && config.url !== '/auth/register') {
    const token = session.getToken()
    if (!token) {
      session.end()
      throw new Error('Session expired')
    }
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(result => result, (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401 &&
      error.config?.headers.Authorization === `Bearer ${session.getToken()}`) session.end()
  return Promise.reject(error)
})

// Spring may send an empty body or internal diagnostics. Only show known messages.
export function message(error: unknown): string {
  if (!axios.isAxiosError(error)) return 'Unexpected response. Please try again.'
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
  const url = error.config?.url
  switch (error.response?.status) {
    case 400: return 'Some details were rejected. Check the fields and try again.'
    case 401: return url === '/auth/login' ? 'Incorrect email or password.' : 'Your session has ended. Please log in again.'
    case 403: return 'Access denied. Check your permissions or log in again.'
    case 404: return 'This item is no longer available.'
    case 409: return url === '/auth/register' ? 'This email is already registered. Try logging in.' : 'This record has changed or already exists. Refresh and try again.'
    case 500: return 'The server couldn’t complete your request. Please try again.'
    case 502:
    case 503:
    case 504: return 'The service is temporarily unavailable. Please try again shortly.'
    case undefined: return 'Can’t reach the learning platform. Check your connection and try again.'
    default: return 'The request failed. Please try again.'
  }
}

export async function authenticate(register: boolean, { email, password }: Credentials) {
  const credentials = { email: email.trim().toLowerCase(), password }
  const { data } = await http.post<{token: string}>(register ? '/auth/register' : '/auth/login',
    register ? { ...credentials, role: 'STUDENT' } : credentials)
  session.start(data.token)
}

export const courses = {
  list: async () => (await http.get<Course[]>('/courses')).data,
  get: async (id: number) => (await http.get<Course>(`/courses/${id}`)).data,
  create: async (fields: CourseFields) => (await http.post<Course>('/courses', fields)).data,
  update: async (id: number, fields: CourseFields) => (await http.put<Course>(`/courses/${id}`, fields)).data,
  remove: async (id: number) => { await http.delete(`/courses/${id}`) },
}

export const enrollments = {
  list: async (userId: number) => (await http.get<Enrollment[]>(`/enrollments/user/${userId}`)).data,
  enroll: async (courseId: number) => (await http.post<Enrollment>('/enrollments', { courseId })).data,
  progress: async (id: number, progress: number) =>
    (await http.patch<Enrollment>(`/enrollments/${id}/progress`, { progress })).data,
}
