import { Link, useParams } from 'react-router-dom'
import { useCourse } from '../../hooks/queries'
import type { Course } from '../../types/course'
import { Empty, Result } from '../ui'

export function CourseView({ children }: { children: (course: Course) => React.ReactNode }) {
  const { courseId } = useParams()
  if (!courseId || !/^\d+$/.test(courseId) || !Number.isSafeInteger(+courseId) || +courseId < 1) {
    return <Empty title="Invalid course link"><Link className="text-link" to="/courses">Explore courses</Link></Empty>
  }
  return <CourseResult id={+courseId}>{children}</CourseResult>
}

function CourseResult({ id, children }: { id: number; children: (course: Course) => React.ReactNode }) {
  const query = useCourse(id)
  return <Result query={query}>{children}</Result>
}
