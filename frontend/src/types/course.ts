export interface Category { id: number; name: string }
export interface InstructorProfile extends Category {
  designation: string
  biography: string
  expertise: string
  demo: boolean
}
export interface CourseFields {
  title: string
  instructor: string
  description: string
  instructorId?: number | null
  categoryId?: number | null
  difficulty?: string
  language?: string
  details?: string
  objectives?: string
  prerequisites?: string
  audience?: string
  published?: boolean
}
export interface Course extends CourseFields {
  courseId: number
  demo?: boolean
  category?: string
  minutes?: number
  lessonCount?: number
  profile?: InstructorProfile
  reviews?: {id: number; body: string; demo: boolean}[]
  createdAt?: string
  updatedAt?: string
}
export interface Enrollment {
  id: number
  userId: number
  courseId: number
  progress: number
  demo?: boolean
  lastLessonId?: number
  completedAt?: string
}
export interface Saved { courseId: number; bookmarked: boolean; favourite: boolean }
export interface CourseModule { id: number; courseId: number; title: string; positionNo: number }
export interface LessonHeader { id: number; moduleId: number; title: string; positionNo: number; minutes: number }
export interface Lesson extends LessonHeader {
  description: string
  objectives: string
  material: string
  example?: string
  exercise: string
  videoUrl?: string
}
export interface Outline { modules: CourseModule[]; lessons: LessonHeader[] }
export interface Study { completed: number[]; note: string }
export interface Question {
  id: number
  moduleId: number
  prompt: string
  optionA: string
  optionB: string
  answer: number | null
  explanation: string | null
  correct?: boolean | null
  selection?: number | null
}
export interface Student {
  id: number
  fullName: string | null
  email: string
  demo: boolean
  active: boolean
  createdAt: string
}
