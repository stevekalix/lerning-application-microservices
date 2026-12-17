import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCourses, useEnrollments } from '../hooks/queries'
import { useUser } from '../context/AuthContext'
import { displayName, joinCourses } from '../utils/learning'
import { Empty, Result } from '../components/ui'
import { Breakdown, Stats } from '../components/dashboard/Summary'
import { CourseCard, MissingCourse } from '../components/course/CourseCard'

export default function Dashboard() {
  const user = useUser()
  const catalog = useCourses()
  const enrolled = useEnrollments()
  return <div className="stack roomy">
    <section className="welcome">
      <div><h1>Welcome back, {(user.name || displayName(user.email)).split(' ')[0]}!</h1>
        <p>Pick up where you left off or find something new to learn.</p>
        <Link to="/courses" className="button">Explore courses <ArrowRight /></Link></div>
      <img src="/learner.webp" alt="" />
    </section>
    <Result query={enrolled}>{items => <>
      <Stats items={items} />
      <Result query={catalog}>{courses => {
        const joined = joinCourses(items, courses)
        const active = joined.filter(({ enrollment }) => enrollment.progress < 100)
          .sort((a, b) => b.enrollment.progress - a.enrollment.progress).slice(0, 2)
        const ids = new Set(items.map(item => item.courseId))
        const explore = courses.filter(c => !ids.has(c.courseId)).slice(0, 3)
        return <>
          <div className={items.length ? 'overview-grid' : ''}>
            <section className="stack"><div className="spread"><h2>Continue learning</h2>
              {!!items.length && <Link className="text-link" to="/my-learning">View all <ArrowRight /></Link>}</div>
              {active.length ? <div className="course-grid pair">
                {active.map(({ course, enrollment }) => course
                  ? <CourseCard key={enrollment.id} course={course} enrollment={enrollment} learning />
                  : <MissingCourse key={enrollment.id} item={enrollment} />)}
              </div> : <Empty title={items.length ? 'You’re all caught up' : 'Your learning space is ready'}
                text={items.length ? 'Review a completed course or start a new one.' : 'Enroll in a course to see it here.'}>
                <Link to={items.length ? '/my-learning' : '/courses'} className="button secondary">{items.length ? 'Review courses' : 'Browse courses'}</Link>
              </Empty>}
            </section>
            {!!items.length && <Breakdown items={items} />}
          </div>
          {!!explore.length && <section className="stack"><div className="spread"><h2>Courses to explore</h2>
            <Link to="/courses" className="text-link">View all <ArrowRight /></Link></div>
            <div className="course-grid">{explore.map(c => <CourseCard course={c} key={c.courseId} />)}</div>
          </section>}
        </>
      }}</Result>
    </>}</Result>
  </div>
}
