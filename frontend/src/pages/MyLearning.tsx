import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCourses, useEnrollments } from '../hooks/queries'
import { Empty, PageHeader, Result } from '../components/ui'
import { CourseCard, MissingCourse } from '../components/course/CourseCard'
import { joinCourses, states, courseStatus } from '../utils/learning'

export default function MyLearning() {
  const catalog = useCourses()
  const enrolled = useEnrollments()
  const [tab, setTab] = useState<typeof states[number]>('All courses')
  return <div className="stack">
    <PageHeader title="My learning" description="All your enrolled courses, ready when you are." />
    <div className="tabs" role="group" aria-label="Filter by progress">
      {states.map(value => <button key={value} aria-pressed={tab === value} onClick={() => setTab(value)}>{value}</button>)}
    </div>
    <Result query={enrolled}>{items => <Result query={catalog}>{courses => {
      const matches = items.filter(e => tab === 'All courses' || courseStatus(e.progress) === tab)
      if (!matches.length) return <Empty title={items.length ? 'No courses in this view' : 'No enrollments yet'}
        text={items.length ? 'Choose another progress filter.' : 'Find a course to start learning.'}>
        <Link className="button" to="/courses">Explore courses</Link></Empty>
      return <div className="course-grid">
        {joinCourses(matches, courses).map(({ enrollment, course }) => course
          ? <CourseCard key={enrollment.id} course={course} enrollment={enrollment} learning />
          : <MissingCourse key={enrollment.id} item={enrollment} />)}
      </div>
    }}</Result>}</Result>
  </div>
}
