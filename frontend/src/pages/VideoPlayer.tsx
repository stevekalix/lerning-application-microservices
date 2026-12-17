import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Check, Download, NotebookPen, VideoOff } from 'lucide-react'
import { CourseView } from '../components/course/CourseView'
import { Curriculum } from '../components/course/Library'
import { useUser } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useEnrollments, useEnrollmentChange, useSingleMutation } from '../hooks/queries'
import { useLesson, useOutline, useQuiz, useStateOfStudy } from '../hooks/platform'
import { enrollments, http, message } from '../services/api'
import { Button, Empty, PageHeader, Result } from '../components/ui'
import { ProgressBar } from '../components/course/CourseCard'
import type { Course, Enrollment, Lesson, Outline, Question, Study } from '../types/course'

function Notes({ item, note }: { item: Enrollment; note: string }) {
  const key = `lms_notes:${useUser().id}:${item.courseId}`
  const [draft, setDraft] = useState(() => {
    try { return note || localStorage.getItem(key) || '' } catch { return note }
  })
  const notify = useToast()
  const client = useQueryClient()
  const mutation = useSingleMutation(['note', item.id], {
    mutationFn: async (body: string) => {
      await http.put(`/enrollments/${item.id}/note`, { body })
      return body
    },
    onSuccess: body => {
      client.setQueryData<Study>(['platform', `/enrollments/${item.id}/study`], old => old && { ...old, note: body })
      try { localStorage.removeItem(key) } catch { /* Legacy notes may be unavailable */ }
      notify('Notes saved to your account')
    },
    onError: error => notify(message(error), 'error'),
  })
  return <section className="panel padded stack">
    <h2><NotebookPen /> Personal notes</h2>
    <p>Your notes for this course sync with your account.</p>
    <textarea aria-label="Personal notes" rows={5} maxLength={12000} placeholder="Capture ideas and questions…" value={draft} onChange={e => setDraft(e.target.value)} />
    <div className="spread"><span>{note !== draft && 'Unsaved changes'}</span>
      <Button className="secondary" busy={mutation.isPending} disabled={draft === note} onClick={() => mutation.mutate(draft)}>Save notes</Button></div>
  </section>
}

function ProgressEditor({ item }: { item: Enrollment }) {
  const [value, setValue] = useState(String(item.progress))
  const notify = useToast()
  const mutation = useEnrollmentChange(['progress', item.id], (progress: number) => enrollments.progress(item.id, progress))
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (mutation.isPending) return
    mutation.mutate(Number(value), {
      onSuccess: () => notify('Course progress saved'),
      onError: error => notify(message(error), 'error'),
    })
  }
  return <form className="panel padded stack" onSubmit={save}>
    <h2>Course progress</h2><ProgressBar value={item.progress} />
    <p>Manually record how much of the course you’ve completed.</p>
    <label className="field">Completion (%)
      <input type="number" min={0} max={100} step={1} value={value} required onChange={e => setValue(e.target.value)} />
    </label>
    <Button type="submit" busy={mutation.isPending} disabled={!value || Number(value) === item.progress}>
      {value === '100' ? <><Check />Mark course complete</> : 'Save progress'}
    </Button>
  </form>
}


function Quiz({ id }: { id: number }) {
  const quiz = useQuiz(id)
  const notify = useToast()
  const client = useQueryClient()
  const [index, setIndex] = useState(0)
  const url = '/courses/' + id + '/quiz'
  const submit = useSingleMutation(['answer', id], {
    mutationFn: async ({ question, selection }: {question: number; selection: number}) =>
      (await http.post<Question>(url + '/' + question, { selection })).data,
    onSuccess: data => client.setQueryData<Question[]>(['platform', url], old => old?.map(q => q.id === data.id ? data : q)),
    onError: error => notify(message(error), 'error'),
  })
  return <Result query={quiz}>{items => {
    const q = items[index]
    if (!q) return <Empty title="No quiz questions yet" />
    const answered = items.filter(item => item.selection != null).length
    const correct = items.filter(item => item.correct).length
    return <section className="panel padded stack">
      <div className="spread"><h2>Practice quiz</h2><strong>{answered} of {items.length} answered · {correct} correct</strong></div>
      <ProgressBar value={Math.floor(100 * answered / items.length)} label="Quiz completion" />
      <h3>{index + 1}. {q.prompt}</h3>
      {[q.optionA, q.optionB].map((value, i) => <Button className="secondary option" key={i}
        aria-pressed={q.selection === i} disabled={submit.isPending || q.selection === i}
        onClick={() => submit.mutate({question: q.id, selection: i})}>{i === 0 ? 'A' : 'B'}. {value}</Button>)}
      {q.selection != null && <div role="status" className="answer">
        <strong>{q.correct ? 'Correct' : 'Review your answer'} · {q.answer === 0 ? q.optionA : q.optionB}</strong>
        <p>{q.explanation}</p>
      </div>}
      {answered === items.length && <h3>Quiz result · {correct}/{items.length} ({Math.round(100 * correct / items.length)}%)</h3>}
      <div className="spread">
        <Button className="secondary" disabled={!index || submit.isPending} onClick={() => setIndex(index - 1)}>Previous question</Button>
        <Button disabled={index === items.length - 1 || submit.isPending} onClick={() => setIndex(index + 1)}>Next question</Button>
      </div>
      <small>Practice answers are saved. Select a different answer to try again.</small>
    </section>
  }}</Result>
}

function WrittenLesson({ data }: { data: Lesson }) {
  const [failed, setFailed] = useState(false)
  const text = [data.title, data.description, data.objectives, data.material, data.example, data.exercise].filter(Boolean).join('\n\n')
  return <article className="panel padded stack reading">
    <div className="spread"><span className="subject">{data.minutes} min read</span>
      <a download={`lesson-${data.id}.txt`} className="text-link" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}><Download /> Download lesson</a>
    </div>
    <h2>{data.title}</h2>
    <p>{data.description}</p>
    {data.videoUrl && !failed ? <video className="player" controls preload="metadata" src={data.videoUrl} onError={() => setFailed(true)} aria-label={data.title} /> :
      <small><VideoOff size={16} /> {failed ? 'Video could not be loaded.' : 'Video unavailable · Written lesson'}</small>}
    <div className="answer"><strong>Learning objective</strong><p>{data.objectives}</p></div>
    <div className="description">{data.material}</div>
    {data.example && <><h3>Worked example</h3><pre>{data.example}</pre></>}
    <h3>Try it yourself</h3><p>{data.exercise}</p>
  </article>
}

function LessonPanel({ enrollment, outline, study }: { enrollment: Enrollment; outline: Outline; study: Study }) {
  const { lessons } = outline
  const [selected, setSelected] = useState(enrollment.lastLessonId)
  const index = Math.max(0, lessons.findIndex(l => l.id === selected))
  const active = lessons[index]
  const lesson = useLesson(enrollment.courseId, active.id)
  const client = useQueryClient()
  const notify = useToast()
  const update = useEnrollmentChange(['lesson', enrollment.id], async ({ id, complete }: {id: number; complete: boolean}) =>
    (await http.put<Enrollment>(`/enrollments/${enrollment.id}/lessons/${id}`, { complete })).data)
  function visit(id: number, complete = false) {
    if (update.isPending) return
    update.mutate({ id, complete }, {
      onSuccess: () => {
        setSelected(id)
        if (complete) {
          client.setQueryData<Study>(['platform', `/enrollments/${enrollment.id}/study`], old =>
            old && { ...old, completed: [...new Set([...old.completed, id])] })
          notify('Lesson completed')
        } else document.getElementById('lesson-content')?.scrollIntoView()
      },
      onError: error => notify(message(error), 'error'),
    })
  }
  const done = study.completed.includes(active.id)
  return <div className="details-grid study" id="lesson-content">
    <div className="stack">
      <Result query={lesson}>{data => <>
        <WrittenLesson data={data} key={data.id} />
        <div className="spread lesson-controls">
          <Button className="secondary" disabled={!index || update.isPending} onClick={() => visit(lessons[index-1].id)}>Previous lesson</Button>
          <Button disabled={done || update.isPending} onClick={() => visit(active.id, true)}><Check />{done ? 'Completed' : 'Mark complete'}</Button>
          <Button className="secondary" disabled={index === lessons.length-1 || update.isPending} onClick={() => visit(lessons[index+1].id)}>Next lesson</Button>
        </div>
      </>}</Result>
    </div>
    <aside className="panel padded stack sticky curriculum">
      <div className="spread"><h2>Curriculum</h2><small>Lesson {index+1} of {lessons.length}</small></div>
      <ProgressBar value={enrollment.progress} />
      <Curriculum outline={outline} current={active.id} completed={study.completed} choose={visit} />
    </aside>
  </div>
}

function StudySpace({ course, enrollment }: { course: Course; enrollment: Enrollment }) {
  const [quiz, setQuiz] = useState(false)
  const outline = useOutline(course.courseId)
  const study = useStateOfStudy(enrollment.id)
  return <>
    <div className="tabs" role="group" aria-label="Study mode">
      <button aria-pressed={!quiz} onClick={() => setQuiz(false)}>Lessons</button>
      <button aria-pressed={quiz} onClick={() => setQuiz(true)}>Practice quiz</button>
    </div>
    <Result query={study}>{state => <>
      {quiz ? <Quiz id={course.courseId} /> :
        <Result query={outline}>{plan => plan.lessons.length ?
          <LessonPanel enrollment={enrollment} outline={plan} study={state} /> :
          <div className="details-grid study"><Empty title="Learning content is not available yet" text="No lessons have been published." />
            <ProgressEditor item={enrollment} key={enrollment.progress} /></div>
        }</Result>}
      <Notes item={enrollment} note={state.note} />
    </>}</Result>
  </>
}

export default function VideoPlayer() {
  const enrolled = useEnrollments()
  const [params] = useSearchParams()
  const selected = params.get('enrollment')
  return <CourseView>{course => <div className="stack">
    <PageHeader title={course.title} description={course.instructor} />
    <Result query={enrolled}>{items => {
      const enrollment = items.find(e => e.courseId === course.courseId && (!selected || String(e.id) === selected))
      if (selected && !enrollment) return <Empty title="Enrollment unavailable">
        <Link className="button" to="/my-learning">Back to My Learning</Link>
      </Empty>
      return enrollment ? <StudySpace key={enrollment.id} enrollment={enrollment} course={course} /> :
        <Empty title="Enroll to access this course"><Link className="button" to={`/courses/${course.courseId}`}>View course</Link></Empty>
    }}</Result>
  </div>}</CourseView>
}
