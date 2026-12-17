import { Link } from 'react-router-dom'
import { useCourses, useEnrollments } from '../hooks/queries'
import { Empty, PageHeader, Result } from '../components/ui'
import { ProgressBar } from '../components/course/CourseCard'
import { Breakdown, Stats } from '../components/dashboard/Summary'
import { joinCourses, studyLink } from '../utils/learning'

export default function MyProgress() {
  const catalog = useCourses()
  const enrolled = useEnrollments()
  return <div className="stack roomy">
    <PageHeader title="My progress" description="See your completion across enrolled courses." />
    <Result query={enrolled}>{items => <>
      <Stats items={items} />
      {!items.length ? <Empty title="No progress to show yet" text="Your course progress will appear here once you enroll.">
        <Link to="/courses" className="button">Explore courses</Link></Empty> :
        <div className="overview-grid">
          <section className="panel padded stack">
            <h2>Course completion</h2>
            <Result query={catalog}>{courses => joinCourses(items, courses).map(({ course, enrollment }) =>
              <div className="progress-row" key={enrollment.id}>
                {course ? <Link to={studyLink(enrollment)}>{course.title}</Link> :
                  <span>Course #{enrollment.courseId} is unavailable</span>}
                <ProgressBar value={enrollment.progress} label={course?.title} />
              </div>)}</Result>
          </section>
          <Breakdown items={items} />
        </div>}
    </>}</Result>
  </div>
}
