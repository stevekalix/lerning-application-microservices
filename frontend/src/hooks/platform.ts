import { useQuery, useQueryClient } from '@tanstack/react-query'
import { http, message } from '../services/api'
import { useSingleMutation } from './queries'
import { useToast } from '../context/ToastContext'
import type { Category, InstructorProfile, Lesson, Outline, Question, Saved, Study } from '../types/course'

export async function read<T>(url: string) {
  return (await http.get<T>(url)).data
}

export function useResource<T>(url: string) {
  return useQuery({ queryKey: ['platform', url], queryFn: () => read<T>(url) })
}
export const useOutline = (id: number) => useResource<Outline>(`/courses/${id}/outline`)
export const useCategories = () => useResource<Category[]>('/courses/categories')
export const useInstructors = () => useResource<InstructorProfile[]>('/courses/instructors')
export const useSaved = () => useResource<Saved[]>('/enrollments/saved')
export const useStateOfStudy = (id: number) => useResource<Study>(`/enrollments/${id}/study`)
export const useQuiz = (id: number) => useResource<Question[]>(`/courses/${id}/quiz`)
export const useLesson = (course: number, lesson: number) => useResource<Lesson>(`/courses/${course}/lessons/${lesson}`)

export function useChangeSaved(course: number) {
  const client = useQueryClient()
  const toast = useToast()
  return useSingleMutation(['saved', course], {
    mutationFn: async (flags: Saved) => {
      await http.put('/enrollments/saved/' + course, { bookmarked: flags.bookmarked, favourite: flags.favourite })
      return flags
    },
    onSuccess: flags => {
      client.setQueryData<Saved[]>(['platform', '/enrollments/saved'], (all = []) => {
        const other = all.filter(s => s.courseId !== course)
        return flags.bookmarked || flags.favourite ? [...other, flags] : other
      })
    },
    onError: error => toast(message(error), 'error'),
  })
}
