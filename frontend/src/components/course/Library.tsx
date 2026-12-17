import { Bookmark, Heart, Clock, Layers } from 'lucide-react'
import { useChangeSaved, useSaved } from '../../hooks/platform'
import type { Course, Outline } from '../../types/course'
import { Result } from '../ui'

export function SaveActions({ id }: { id: number }) {
  const saved = useSaved()
  const mutation = useChangeSaved(id)
  return <Result query={saved}>{all => {
    const flags = all.find(s => s.courseId === id) ?? { courseId: id, bookmarked: false, favourite: false }
    return <div className="actions save-actions">
      {([['bookmarked', Bookmark, 'Bookmark'], ['favourite', Heart, 'Favourite']] as const).map(([field, Icon, label]) =>
        <button className="button secondary" key={field} disabled={mutation.isPending} aria-pressed={flags[field]}
          onClick={() => mutation.mutate({ ...flags, [field]: !flags[field] })}><Icon /> {label}</button>)}
    </div>
  }}</Result>
}

export function CourseFacts({ course }: { course: Course }) {
  return <div className="facts">
    {course.demo && <span className="demo-tag">Demo course</span>}
    {course.published === false && <span className="demo-tag">Draft</span>}
    {course.difficulty && <span>{course.difficulty}</span>}
    {!!course.minutes && <span><Clock /> {Math.floor(course.minutes / 60)}h {course.minutes % 60}m</span>}
    {!!course.lessonCount && <span><Layers /> {course.lessonCount} lessons</span>}
  </div>
}

export function Curriculum({ outline, current, completed, choose }: {
  outline: Outline; current?: number; completed?: number[]; choose?: (id: number) => void
}) {
  return <div className="modules">{outline.modules.map(m => {
    const lessons = outline.lessons.filter(l => l.moduleId === m.id)
    return <details key={m.id} open={lessons.some(l => l.id === current)}>
      <summary>{m.positionNo}. {m.title} <small>({lessons.length})</small></summary>
      {lessons.map(l => {
        const label = <><span>{completed?.includes(l.id) ? '✓ ' : ''}{l.title}</span><small>{l.minutes} min</small></>
        return choose ? <button type="button" key={l.id} className="lesson-link" aria-current={current === l.id ? 'step' : undefined}
          onClick={() => choose(l.id)}>{label}</button> : <div key={l.id} className="lesson-link">{label}</div>
      })}
      {!lessons.length && <p>No lessons in this module yet.</p>}
    </details>
  })}</div>
}
