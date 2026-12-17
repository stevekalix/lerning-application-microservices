import { ArrowRight, BookOpen, CircleUserRound, CodeXml, Layers, Lightbulb, PenTool, Shapes, Telescope } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Course, Enrollment } from '../../types/course'
import { courseStatus, studyLink } from '../../utils/learning'
import { CourseFacts } from './Library'

const artwork = [BookOpen, CodeXml, PenTool, Telescope, Shapes, Layers, Lightbulb]

export function Cover({ id }: { id: number }) {
  const Icon = artwork[id % artwork.length]
  return <div className={`cover cover-${id % 5}`} aria-hidden="true">
    <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice">
      <circle cx="3" cy="5" r="95" fill="currentColor" opacity=".16" />
      <circle cx="340" cy="146" r="95" fill="currentColor" opacity=".18" />
      <path d="M-10 132Q62 45 150 100T379 52M-10 147Q62 60 150 115T379 67M-10 162Q62 75 150 130T379 82" stroke="currentColor" opacity=".35" fill="none" />
      <g fill="#fff"><path d="M89 49q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10M265 80q0 14 14 14-14 0-14 14 0-14-14-14 14 0 14-14" />
      <circle cx="108" cy="118" r="3"/><circle cx="245" cy="37" r="3"/></g>
    </svg>
    <span><Icon size={42} strokeWidth={1.7} /></span>
  </div>
}

export function ProgressBar({ value, label = 'Course progress' }: { value: number; label?: string }) {
  return <div className="progress-block">
    <div className="spread"><span>{courseStatus(value)}</span><strong>{value}%</strong></div>
    <div className="track" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: value + '%' }} className={value === 100 ? 'finished' : ''} />
    </div>
  </div>
}

export function Instructor({ name }: { name: string }) {
  return <div className="instructor"><CircleUserRound size={17} />{name}</div>
}

export function CourseCard({ course, enrollment, learning = false }: { course: Course; enrollment?: Enrollment; learning?: boolean }) {
  const url = '/courses/' + course.courseId
  const action = learning ? (enrollment?.progress === 100 ? 'Review course' : 'Continue learning') : 'View course'
  return <article className="panel course-card">
    <div className="cover-wrap"><Cover id={course.courseId} />
      {enrollment && <span className="badge">Enrolled</span>}
    </div>
    <div className="course-copy">
      {course.category && <span className="subject">{course.category}</span>}
      <h3><Link to={url}>{course.title}</Link></h3><Instructor name={course.instructor} />
      <CourseFacts course={course} />
      {!learning && <p>{course.description}</p>}
      <div className="course-tail">
        {enrollment && <ProgressBar value={enrollment.progress} label={course.title} />}
        {enrollment?.completedAt && <small>Completed {new Date(enrollment.completedAt).toLocaleDateString()}</small>}
        <Link className={learning ? 'button' : 'button secondary'} to={learning && enrollment ? studyLink(enrollment) : url}>{action}<ArrowRight /></Link>
      </div>
    </div>
  </article>
}

export function MissingCourse({ item }: { item: Enrollment }) {
  return <article className="panel padded stack">
    <h3>Course #{item.courseId} is unavailable</h3><p>It may have been removed from the catalog.</p>
    <ProgressBar value={item.progress} />
  </article>
}
