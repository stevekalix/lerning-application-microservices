import type { Course, Enrollment } from '../types/course'

export const states = ['All courses', 'In progress', 'Completed', 'Not started'] as const

export function courseStatus(progress: number) {
  return progress === 100 ? 'Completed' : progress === 0 ? 'Not started' : 'In progress'
}

export function summarize(items: Enrollment[]) {
  const total = items.length
  const completed = items.filter(item => item.progress === 100).length
  const unstarted = items.filter(item => item.progress === 0).length
  const ongoing = total - completed - unstarted
  const average = total ? Math.round(items.reduce((sum, e) => sum + e.progress, 0) / total) : 0
  return { total, completed, unstarted, ongoing, average }
}

export function joinCourses(items: Enrollment[], courses: Course[]) {
  const byId = new Map(courses.map(course => [course.courseId, course]))
  return items.map(enrollment => ({ enrollment, course: byId.get(enrollment.courseId) }))
}

export function studyLink(item: Enrollment) {
  return `/courses/${item.courseId}/video?enrollment=${item.id}`
}

export function findCourses(courses: Course[], term: string, sort: 'title' | 'instructor' = 'title') {
  const query = term.trim().toLowerCase()
  return courses.filter(c => [c.title, c.instructor, c.description, c.category ?? ''].some(s => s.toLowerCase().includes(query)))
    .sort((a, b) => a[sort].localeCompare(b[sort], undefined, { sensitivity: 'base', numeric: true }))
}

export function displayName(email: string) {
  return email.split('@')[0].split(/[.+_-]/).filter(Boolean).slice(0, 2)
    .map(s => s[0].toUpperCase() + s.slice(1)).join(' ') || email
}
