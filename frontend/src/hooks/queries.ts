import { useQuery, useQueryClient, useMutation, useIsMutating, type MutationKey, type UseMutationOptions } from '@tanstack/react-query'
import { courses, enrollments } from '../services/api'
import { useUser } from '../context/AuthContext'
import type { Enrollment } from '../types/course'

export function useCourses() {
  return useQuery({ queryKey: ['courses'], queryFn: courses.list })
}

export function useCourse(id: number) {
  return useQuery({ queryKey: ['courses', id], queryFn: () => courses.get(id) })
}

export function useEnrollments() {
  const { id } = useUser()
  return useQuery({ queryKey: ['enrollments', id], queryFn: () => enrollments.list(id) })
}

// React Query schedules the UI update after a mutation starts. Also check its
// cache at click time so two events before the next render can't submit twice.
export function useSingleMutation<Result, Input>(mutationKey: MutationKey, options: UseMutationOptions<Result, Error, Input>) {
  const client = useQueryClient()
  const { mutate, ...result } = useMutation({ ...options, mutationKey })
  const pending = useIsMutating({ mutationKey, exact: true })
  function submit(...args: Parameters<typeof mutate>) {
    if (!client.isMutating({ mutationKey, exact: true })) mutate(...args)
  }
  return { ...result, isPending: pending > 0, mutate: submit }
}

export function useEnrollmentChange<T>(action: MutationKey, save: (input: T) => Promise<Enrollment>) {
  const client = useQueryClient()
  const key = ['enrollments', useUser().id]
  return useSingleMutation(action, {
    mutationFn: save,
    onSuccess: async saved => {
      await client.cancelQueries({ queryKey: key })
      client.setQueryData<Enrollment[]>(key, (items = []) =>
        items.some(item => item.id === saved.id)
          ? items.map(item => item.id === saved.id ? saved : item)
          : [...items, saved])
      void client.invalidateQueries({ queryKey: key })
    },
    onError: () => { void client.invalidateQueries({ queryKey: key }) },
  })
}
