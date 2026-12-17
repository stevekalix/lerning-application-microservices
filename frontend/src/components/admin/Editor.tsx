import { useState, type FormEvent, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button, Modal, Result } from '../ui'
import { useSingleMutation, useCourse } from '../../hooks/queries'
import { useCategories, useInstructors, useLesson } from '../../hooks/platform'
import { useToast } from '../../context/ToastContext'
import { http, message } from '../../services/api'
import type { Course, Lesson, Question, CourseModule, Student, InstructorProfile, Category } from '../../types/course'

type Entity =
  | { kind: 'courses'; item?: Course }
  | { kind: 'categories'; item?: Category }
  | { kind: 'instructors'; item?: InstructorProfile }
  | { kind: 'modules'; item?: CourseModule; course: number; position?: number }
  | { kind: 'lessons'; item?: Pick<Lesson, 'id' | 'title'>; course: number; module: number; position?: number }
  | { kind: 'questions'; item?: Question; module: number }
  | { kind: 'students'; item: Student }
  | { kind: 'enrollments'; student: number; choices: Course[]; item?: { id: number; title: string } }

export type Action = Entity & { remove?: boolean }
export type OpenEditor = (action: Action) => void
const names = { courses: 'course', categories: 'category', instructors: 'instructor', modules: 'module',
  lessons: 'lesson', questions: 'question', students: 'student', enrollments: 'enrollment' }

function Field({ label, name, initial, limit = 4000, rows, optional, url }: {
  label: string; name: string; initial?: string | null; limit?: number; rows?: number; optional?: boolean; url?: boolean
}) {
  const props = { name, defaultValue: initial ?? '', maxLength: limit, required: !optional }
  return <label className="field">{label}{optional && ' (optional)'}
    {rows ? <textarea {...props} rows={rows} /> : <input {...props} type={url ? 'url' : 'text'} pattern={url ? 'https://.+' : undefined} />}
  </label>
}

function CourseFields({ course }: { course?: Course }) {
  const instructors = useInstructors()
  const categories = useCategories()
  const [profile, setProfile] = useState(String(course?.instructorId ?? ''))
  return <Result query={categories}>{groups => <Result query={instructors}>{people => <>
    <Field label="Title" name="title" initial={course?.title} limit={255} />
    <label className="field">Category<select name="categoryId" defaultValue={course?.categoryId ?? ''}>
      <option value="">Uncategorised</option>{groups.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select></label>
    <label className="field">Instructor profile<select name="instructorId" value={profile} onChange={e => setProfile(e.target.value)}>
      <option value="">Enter a name</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}{p.demo && ' · Demo'}</option>)}
    </select></label>
    {!profile && <Field name="instructor" label="Instructor name" initial={course?.instructor} limit={255} />}
    <Field label="Short description" name="description" initial={course?.description} rows={3} limit={255} />
    <label className="field">Difficulty<select name="difficulty" defaultValue={course?.difficulty}>
      <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
    </select></label>
    <Field label="Language" name="language" initial={course?.language ?? 'English'} limit={60} />
    <Field label="Detailed description" name="details" initial={course?.details} rows={5} limit={8000} optional />
    <Field label="Learning objectives" name="objectives" initial={course?.objectives} rows={3} optional />
    <Field label="Prerequisites" name="prerequisites" initial={course?.prerequisites} rows={2} optional />
    <Field label="Target audience" name="audience" initial={course?.audience} rows={2} optional />
    <label className="check-field"><input type="checkbox" name="published" defaultChecked={course?.published} /> Published to students</label>
  </>}</Result>}</Result>
}

function ExistingCourse({ id }: { id: number }) {
  const course = useCourse(id)
  return <Result query={course}>{data => <CourseFields course={data} />}</Result>
}

function Position({ value }: { value?: number }) {
  return <label className="field">Sequence number<input type="number" min={1} max={100000} required name="positionNo" defaultValue={value} /></label>
}

function LessonFields({ lesson, position }: { lesson?: Lesson; position?: number }) {
  return <>
    <Field label="Title" name="title" initial={lesson?.title} limit={250} />
    <Position value={lesson?.positionNo ?? position} />
    <label className="field">Duration in minutes<input type="number" min={1} max={600} name="minutes" defaultValue={lesson?.minutes} required /></label>
    <Field label="Description" name="description" initial={lesson?.description} rows={3} />
    <Field label="Learning objectives" name="objectives" initial={lesson?.objectives} rows={2} />
    <Field label="Written lesson" name="material" initial={lesson?.material} rows={8} limit={15000} />
    <Field label="Worked example or code" name="example" initial={lesson?.example} rows={4} limit={10000} optional />
    <Field label="Practice exercise" name="exercise" initial={lesson?.exercise} rows={3} />
    <Field label="Authorised HTTPS video file URL" name="videoUrl" initial={lesson?.videoUrl} limit={2048} url optional />
  </>
}

function ExistingLesson({ course, id }: { course: number; id: number }) {
  const lesson = useLesson(course, id)
  return <Result query={lesson}>{data => <LessonFields lesson={data} />}</Result>
}

function Fields({ action }: { action: Action }) {
  const { kind, item } = action
  if (action.remove && item) {
    const label = 'title' in item ? item.title : 'prompt' in item ? item.prompt : 'name' in item ? item.name : item.email
    return <p>Delete “{label}”? This cannot be undone.
      {kind === 'courses' && ' All modules, lessons and quizzes will be deleted. Existing enrollment records will show an unavailable course.'}
      {kind === 'modules' && ' Its lessons and quiz questions will also be deleted.'}
      {kind === 'enrollments' && ' This also deletes the learner’s notes and progress for this enrollment.'}
      {kind === 'questions' && ' Saved answers for this question will also be deleted.'}
    </p>
  }
  switch (kind) {
    case 'courses': return item ? <ExistingCourse id={item.courseId} /> : <CourseFields />
    case 'categories': return <Field label="Name" name="name" initial={item?.name} limit={120} />
    case 'instructors': return <>
      <Field label="Full name" name="name" initial={item?.name} limit={120} />
      <Field label="Designation" name="designation" initial={item?.designation} limit={160} />
      <Field label="Expertise" name="expertise" initial={item?.expertise} limit={500} />
      <Field label="Biography" name="biography" initial={item?.biography} rows={5} />
    </>
    case 'modules': return <>
      <Field label="Title" name="title" initial={item?.title} limit={200} />
      <Position value={item?.positionNo ?? action.position} />
    </>
    case 'lessons': return item ? <ExistingLesson course={action.course} id={item.id} /> : <LessonFields position={action.position} />
    case 'questions': return <>
      <Field label="Question" name="prompt" initial={item?.prompt} limit={500} rows={3} />
      <Field label="Option A" name="optionA" initial={item?.optionA} limit={1000} rows={2} />
      <Field label="Option B" name="optionB" initial={item?.optionB} limit={1000} rows={2} />
      <label className="field">Correct option<select name="answer" defaultValue={item?.answer ?? 0}>
        <option value="0">A</option><option value="1">B</option>
      </select></label>
      <Field label="Explanation" name="explanation" initial={item?.explanation} rows={4} />
    </>
    case 'students': return <>
      <p>{item.email}</p><Field label="Full name" name="fullName" initial={item.fullName} limit={120} />
      <label className="check-field"><input type="checkbox" name="active" defaultChecked={item.active} /> Allow sign-in</label>
      <small>Existing sessions remain valid until their tokens expire.</small>
    </>
    case 'enrollments': return <label className="field">Course<select required name="courseId" defaultValue="">
      <option value="" disabled>Choose a published course</option>
      {action.choices.map(c => <option key={c.courseId} value={c.courseId}>{c.title}</option>)}
    </select></label>
  }
}

async function save(action: Action, data: FormData) {
  const { kind, item, remove } = action
  const body: Record<string, unknown> = {}
  data.forEach((value, key) => {
    body[key] = ['courseId', 'categoryId', 'instructorId', 'minutes', 'positionNo', 'answer'].includes(key)
      ? (value === '' ? null : Number(value)) : String(value).trim()
  })
  if (kind === 'courses') {
    body.published = data.has('published')
    if (!item) return http.post('/courses', body)
    const path = '/courses/' + item.courseId
    return remove ? http.delete(path) : http.put(path, body)
  }
  if (kind === 'students') return http.put('/auth/students/' + item.id, { ...body, active: data.has('active') })
  if (kind === 'enrollments') {
    const path = '/enrollments/user/' + action.student
    return item ? http.delete(path + '/' + item.id) : http.post(path, body)
  }
  const path = '/courses/manage/' + kind
  if (remove && item) return http.delete(path + '/' + item.id)
  if (kind === 'modules') body.courseId = action.course
  if (kind === 'questions' || kind === 'lessons') body.moduleId = action.module
  return http.post(path, { ...body, id: item?.id })
}

export function Editor({ action, close }: { action: Action; close: () => void }) {
  const client = useQueryClient()
  const toast = useToast()
  const [validation, setValidation] = useState('')
  const verb = action.remove ? 'Delete' : action.item ? 'Edit' : action.kind === 'enrollments' ? 'Add' : 'Create'
  const title = verb + ' ' + names[action.kind]
  const mutation = useSingleMutation(['admin', action.kind], {
    mutationFn: (data: FormData) => save(action, data),
    onSuccess: () => {
      for (const key of ['platform', 'courses', 'enrollments']) void client.invalidateQueries({ queryKey: [key] })
      close()
      toast(action.remove ? 'Deleted successfully' : 'Changes saved')
    },
  })
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    if (form.querySelector('.loading, .empty')) return
    const data = new FormData(form)
    for (const field of form.querySelectorAll<HTMLInputElement>('[required]')) {
      if (!field.value.trim()) {
        field.focus()
        return setValidation('Enter a value for each required field.')
      }
    }
    if (action.kind === 'questions' && !action.remove &&
        String(data.get('optionA')).trim().toLowerCase() === String(data.get('optionB')).trim().toLowerCase()) {
      return setValidation('Enter two different answer options.')
    }
    setValidation('')
    mutation.mutate(data)
  }
  return <Modal title={title} close={close} busy={mutation.isPending}>
    <form className="stack editor" onSubmit={submit}>
      <Fields action={action} />
      {(validation || mutation.error) && <p role="alert" className="alert">{validation || message(mutation.error)}</p>}
      <div className="actions">
        <Button className="secondary" disabled={mutation.isPending} onClick={close}>Cancel</Button>
        <Button type="submit" className={action.remove ? 'danger' : ''} busy={mutation.isPending}>
          {verb === 'Edit' ? 'Save changes' : title}
        </Button>
      </div>
    </form>
  </Modal>
}

export function ManagementRow({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return <div className="management-row spread"><div>{children}</div><div className="actions">{actions}</div></div>
}
