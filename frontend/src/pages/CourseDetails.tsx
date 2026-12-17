import { ArrowRight, Share2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCourses, useEnrollmentChange, useEnrollments } from '../hooks/queries'
import { Button, Result } from '../components/ui'
import { CourseCard, Cover, Instructor, ProgressBar } from '../components/course/CourseCard'
import { useToast } from '../context/ToastContext'
import { enrollments, message } from '../services/api'
import type { Course } from '../types/course'
import { CourseView } from '../components/course/CourseView'
import { studyLink } from '../utils/learning'
import { CourseFacts, Curriculum, SaveActions } from '../components/course/Library'
import { useOutline } from '../hooks/platform'

function Overview({ course }: { course: Course }) {
  const items = useEnrollments()
  const outline = useOutline(course.courseId)
  const catalog = useCourses()
  const notify = useToast()
  const enroll = useEnrollmentChange(['enroll', course.courseId], enrollments.enroll)

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: course.title, url })
      else {
        await navigator.clipboard.writeText(url)
        notify('Course link copied')
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) notify('Copy the course link from the address bar to share it.', 'error')
    }
  }

  return <div className="stack roomy">
    <div className="details-grid">
      <div className="stack">
        <Cover id={course.courseId} />
        {course.category && <span className="subject">{course.category}</span>}
        <h1>{course.title}</h1>
        <Instructor name={course.instructor} />
        <CourseFacts course={course} />
        <h2>Course overview</h2><p className="description">{course.details || course.description}</p>
        {course.objectives && <><h3>Learning objectives</h3><p>{course.objectives}</p></>}
        {course.prerequisites && <><h3>Prerequisites</h3><p>{course.prerequisites}</p></>}
        {course.audience && <><h3>Who this is for</h3><p>{course.audience}</p></>}
        <h2>Curriculum</h2>
        <Result query={outline}>{data => data.modules.length ? <Curriculum outline={data} /> : <p>No lessons published yet.</p>}</Result>
        {course.profile && <section className="panel padded stack">
          <div className="actions"><span className="avatar">{course.profile.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</span>
            <div><h3>{course.profile.name}</h3><p>{course.profile.designation} {course.profile.demo && '· Demo instructor'}</p></div></div>
          <p>{course.profile.biography}</p><small>{course.profile.expertise}</small>
        </section>}
        {!!course.reviews?.length && <section className="stack"><h2>Course reviews</h2>
          {course.reviews.map(r => <div className="panel padded" key={r.id}>
            <strong>{r.demo ? 'Demonstration review' : 'Learner review'}</strong><p>{r.body}</p></div>)}
        </section>}
      </div>
      <aside className="panel padded stack sticky">
        <h2>Enrollment</h2>
        <Result query={items}>{all => {
          const current = all.find(e => e.courseId === course.courseId)
          return current ? <>
            <span className="text-link">Enrolled</span>
            <ProgressBar value={current.progress} />
            <Link className="button" to={studyLink(current)}>{current.progress === 100 ? 'Review course' : 'Continue learning'} <ArrowRight /></Link>
          </> : <>
            <p>Enroll to add this course to My Learning.</p>
            <Button busy={enroll.isPending} disabled={items.isFetching} onClick={() => {
              if (!enroll.isPending) enroll.mutate(course.courseId, {
                onSuccess: () => notify('You’re enrolled in ' + course.title),
                onError: error => notify(message(error), 'error'),
              })
            }}>Enroll now <ArrowRight /></Button>
          </>
        }}</Result>
        <Button className="secondary" onClick={share}><Share2 />Share course</Button>
        <SaveActions id={course.courseId} />
        <small>{course.language} {course.updatedAt && '· Updated ' + new Date(course.updatedAt).toLocaleDateString()}</small>
      </aside>
    </div>
    <Result query={catalog}>{courses => {
      const others = courses.filter(c => c.courseId !== course.courseId)
      const related = others.filter(c => c.instructor === course.instructor)
      if (!others.length) return null
      return <section className="stack"><h2>{related.length ? 'More from ' + course.instructor : 'More courses to explore'}</h2>
        <div className="course-grid">{(related.length ? related : others).slice(0, 3).map(c =>
          <CourseCard key={c.courseId} course={c} enrollment={items.data?.find(e => e.courseId === c.courseId)} />)}</div>
      </section>
    }}</Result>
  </div>
}

export default function CourseDetails() {
  return <CourseView>{course => <Overview course={course} />}</CourseView>
}
