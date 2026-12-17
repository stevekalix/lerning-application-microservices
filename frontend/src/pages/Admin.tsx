import { useState } from 'react'
import { ArrowLeft, BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCourse, useCourses } from '../hooks/queries'
import { useCategories, useInstructors, useOutline, useResource } from '../hooks/platform'
import { findCourses } from '../utils/learning'
import { Button, Empty, PageHeader, Result, SearchInput } from '../components/ui'
import { Editor, ManagementRow, type Action, type OpenEditor } from '../components/admin/Editor'
import type { Enrollment, Question, Student } from '../types/course'

function Controls({ action, name, open }: { action: Action; name: string; open: OpenEditor }) {
  return <>
    <button className="icon-button" title="Edit" aria-label={'Edit ' + name} onClick={() => open(action)}><Pencil /></button>
    <button className="icon-button destructive" title="Delete" aria-label={'Delete ' + name}
      onClick={() => open({ ...action, remove: true })}><Trash2 /></button>
  </>
}

function Pager({ page, count, change }: { page: number; count: number; change: (page: number) => void }) {
  if (count <= 1) return null
  function go(next: number) {
    change(next)
    window.scrollTo(0, 0)
  }
  return <div className="spread padded">
    <Button className="secondary" disabled={!page} onClick={() => go(page - 1)}>Previous</Button>
    <small>Page {page + 1} of {count}</small>
    <Button className="secondary" disabled={page + 1 === count} onClick={() => go(page + 1)}>Next</Button>
  </div>
}

function CourseStudio({ id, open, back }: { id: number; open: OpenEditor; back: () => void }) {
  const course = useCourse(id)
  const outline = useOutline(id)
  const quiz = useResource<Question[]>('/courses/manage/' + id + '/questions')
  return <div className="stack">
    <button className="text-link" onClick={back}><ArrowLeft /> All courses</button>
    <Result query={course}>{data => <div className="spread">
      <div><h2>{data.title}</h2><p>{data.published ? 'Published' : 'Draft'} · {data.lessonCount} lessons</p></div>
      <Button className="secondary" onClick={() => open({ kind: 'courses', item: data })}>Edit course</Button>
    </div>}</Result>
    <Result query={outline}>{plan => <Result query={quiz}>{questions => <>
      <div className="spread"><h2>Curriculum</h2>
        <Button onClick={() => open({ kind: 'modules', course: id, position: (plan.modules.at(-1)?.positionNo ?? 0) + 1 })}>
          <Plus />Create module</Button>
      </div>
      {!plan.modules.length && <Empty title="Create a module to add lessons and questions" />}
      {plan.modules.map(m => {
        const lessons = plan.lessons.filter(l => l.moduleId === m.id)
        const items = questions.filter(q => q.moduleId === m.id)
        return <section className="panel padded" key={m.id}>
          <ManagementRow actions={<Controls action={{ kind: 'modules', item: m, course: id }} name={m.title} open={open} />}>
            <h3>{m.positionNo}. {m.title}</h3><p>{lessons.length} lessons · {items.length} quiz questions</p>
          </ManagementRow>
          {lessons.map(l => <ManagementRow key={l.id}
            actions={<Controls action={{ kind: 'lessons', item: l, course: id, module: m.id }} name={l.title} open={open} />}>
            <strong>{l.positionNo}. {l.title}</strong><p>{l.minutes} min</p>
          </ManagementRow>)}
          {items.map(q => <ManagementRow key={q.id}
            actions={<Controls action={{ kind: 'questions', item: q, module: m.id }} name={q.prompt} open={open} />}>
            <small className="subject">Quiz question</small><p>{q.prompt}</p>
          </ManagementRow>)}
          <div className="actions">
            <Button className="secondary" onClick={() => open({ kind: 'lessons', course: id, module: m.id, position: (lessons.at(-1)?.positionNo ?? 0) + 1 })}>
              <Plus />Create lesson</Button>
            <Button className="secondary" onClick={() => open({ kind: 'questions', module: m.id })}><Plus />Create question</Button>
          </div>
        </section>
      })}
    </>}</Result>}</Result>
  </div>
}

function Catalog({ open }: { open: OpenEditor }) {
  const catalog = useCourses()
  const [term, setTerm] = useState('')
  const [page, setPage] = useState(0)
  const [course, setCourse] = useState<number>()
  if (course) return <CourseStudio open={open} id={course} back={() => setCourse(undefined)} />
  return <Result query={catalog}>{all => {
    const visible = findCourses(all, term)
    const count = Math.ceil(visible.length / 12)
    const index = Math.max(0, Math.min(page, count - 1))
    return <section className="panel admin">
      <div className="spread padded"><h2>Courses ({visible.length})</h2>
        <SearchInput value={term} onChange={q => { setTerm(q); setPage(0) }} label="Search the catalog" />
        <Button onClick={() => open({ kind: 'courses' })}><Plus />Create course</Button>
      </div>
      {!visible.length ? <Empty title={all.length ? 'No matching courses' : 'Your catalog is empty'} /> :
        <table><thead><tr><th>Course</th><th>Instructor</th><th>Actions</th></tr></thead>
          <tbody>{visible.slice(index * 12, index * 12 + 12).map(course => <tr key={course.courseId}>
            <td><Link to={'/courses/' + course.courseId}>{course.title}</Link>
              <p>{course.published ? 'Published' : 'Draft'} · {course.lessonCount} lessons {course.demo && '· Demo'}</p>
            </td>
            <td>{course.instructor}</td>
            <td><div className="actions">
              <button className="icon-button" aria-label={'Manage curriculum for ' + course.title} title="Manage curriculum"
                onClick={() => { setCourse(course.courseId); window.scrollTo(0, 0) }}><BookOpen /></button>
              <Controls action={{ kind: 'courses', item: course }} name={course.title} open={open} />
            </div></td>
          </tr>)}</tbody>
        </table>}
      <Pager count={count} page={index} change={setPage} />
    </section>
  }}</Result>
}

function Directory({ open, instructors }: { open: OpenEditor; instructors: boolean }) {
  const courses = useCourses()
  const people = useInstructors()
  const groups = useCategories()
  return <section className="panel padded">
    <div className="spread"><h2>{instructors ? 'Instructors' : 'Categories'}</h2>
      <Button onClick={() => open(instructors ? { kind: 'instructors' } : { kind: 'categories' })}>
        <Plus />Create {instructors ? 'instructor' : 'category'}</Button></div>
    <Result query={courses}>{all => instructors ?
      <Result query={people}>{items => !items.length ? <Empty title="No instructors yet" /> : items.map(p =>
        <ManagementRow key={p.id} actions={<Controls action={{ kind: 'instructors', item: p }} name={p.name} open={open} />}>
          <strong>{p.name}</strong> {p.demo && <span className="demo-tag">Demo instructor</span>}
          <p>{p.designation} · {all.filter(c => c.instructorId === p.id).length} courses</p>
        </ManagementRow>)}</Result> :
      <Result query={groups}>{items => !items.length ? <Empty title="No categories yet" /> : items.map(c =>
        <ManagementRow key={c.id} actions={<Controls action={{ kind: 'categories', item: c }} name={c.name} open={open} />}>
          <strong>{c.name}</strong><p>{all.filter(course => course.categoryId === c.id).length} courses</p>
        </ManagementRow>)}</Result>}</Result>
  </section>
}

function Assignments({ id, open, back }: { id: number; open: OpenEditor; back: () => void }) {
  const student = useResource<Student>('/auth/students/' + id)
  const enrollments = useResource<Enrollment[]>('/enrollments/user/' + id)
  const courses = useCourses()
  return <div className="stack">
    <button className="text-link" onClick={back}><ArrowLeft /> All students</button>
    <Result query={student}>{user => <Result query={courses}>{all => <Result query={enrollments}>{items => {
      const choices = all.filter(c => c.published && !items.some(e => e.courseId === c.courseId))
      const action = { kind: 'enrollments' as const, student: id, choices }
      return <section className="panel padded">
        <div className="spread"><div><h2>{user.fullName || user.email}</h2>
          <p>{user.demo && 'Demo learner · '}{items.length} enrollments</p></div>
          <Button disabled={!user.active || !choices.length} onClick={() => open(action)}><Plus />Add enrollment</Button>
        </div>
        {!user.active && <p>Enable sign-in before assigning courses.</p>}
        {!choices.length && <p>No more published courses to assign.</p>}
        {!items.length && <Empty title="No enrollments yet" />}
        {items.map(e => {
          const title = all.find(c => c.courseId === e.courseId)?.title ?? 'Unavailable course #' + e.courseId
          return <ManagementRow key={e.id} actions={<button className="icon-button destructive" aria-label={'Remove ' + title}
            onClick={() => open({ ...action, remove: true, item: { id: e.id, title } })}><Trash2 /></button>}>
            <strong>{title}</strong><p>{e.progress}% complete</p>
          </ManagementRow>
        })}
      </section>
    }}</Result>}</Result>}</Result>
  </div>
}

function Students({ open }: { open: OpenEditor }) {
  const [term, setTerm] = useState('')
  const [page, setPage] = useState(0)
  const [id, setId] = useState<number>()
  const query = useResource<{ items: Student[]; total: number }>('/auth/students?page=' + page + '&search=' + encodeURIComponent(term))
  if (id) return <Assignments open={open} id={id} back={() => setId(undefined)} />
  return <section className="panel padded">
    <div className="spread"><h2>Students</h2>
      <SearchInput value={term} onChange={q => { setTerm(q); setPage(0) }} label="Search by email" /></div>
    <Result query={query}>{({ items, total }) => <>
      {!items.length && <Empty title="No matching students" />}
      {items.map(u => <ManagementRow key={u.id} actions={<>
        <Button className="secondary" onClick={() => { setId(u.id); window.scrollTo(0, 0) }}>Enrollments</Button>
        <button className="icon-button" aria-label={'Edit ' + u.email} onClick={() => open({ kind: 'students', item: u })}><Pencil /></button>
      </>}>
        <strong>{u.fullName || u.email}</strong> {u.demo && <span className="demo-tag">Demo student</span>}
        <p>{u.email} · {u.active ? 'Active' : 'Sign-in disabled'}</p>
      </ManagementRow>)}
      <Pager page={page} count={Math.ceil(total / 20)} change={setPage} />
    </>}</Result>
  </section>
}

export default function Admin() {
  const [tab, setTab] = useState('Courses')
  const [action, setAction] = useState<Action>()
  return <div className="stack">
    <PageHeader title="Course management" description="Maintain the catalog, curriculum and student access." />
    <div className="tabs" role="group" aria-label="Manage">
      {['Courses', 'Categories', 'Instructors', 'Students'].map(item =>
        <button key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}
    </div>
    {tab === 'Courses' ? <Catalog open={setAction} /> : tab === 'Students' ? <Students open={setAction} /> :
      <Directory open={setAction} instructors={tab === 'Instructors'} />}
    {action && <Editor action={action} close={() => setAction(undefined)} />}
  </div>
}
