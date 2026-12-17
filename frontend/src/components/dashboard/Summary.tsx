import { BookOpen, CheckCheck, ChartPie, CirclePlay } from 'lucide-react'
import { summarize } from '../../utils/learning'
import type { Enrollment } from '../../types/course'

export function Stats({ items }: { items: Enrollment[] }) {
  const { total, ongoing, completed, average } = summarize(items)
  const stats = [
    { label: 'Enrolled courses', value: total, Icon: BookOpen },
    { label: 'In progress', value: ongoing, Icon: CirclePlay },
    { label: 'Completed', value: completed, Icon: CheckCheck },
    { label: 'Avg. completion', value: total ? average + '%' : '—', Icon: ChartPie },
  ]
  return <div className="stats">{stats.map(({ label, value, Icon }) =>
    <div key={label} className="panel stat"><span className="tile"><Icon /></span>
      <div><p>{label}</p><strong>{value}</strong></div>
    </div>)}</div>
}

export function Breakdown({ items }: { items: Enrollment[] }) {
  const { total, ongoing, completed, unstarted, average } = summarize(items)
  const end = completed / total * 100
  const mid = (completed + ongoing) / total * 100
  return <section className="panel breakdown padded">
    <h2>Learning overview</h2>
    <div className="ring" aria-hidden="true" style={{background: `conic-gradient(var(--success) ${end}%, var(--primary) ${end}% ${mid}%, var(--unstarted) ${mid}%)`}}>
      <div><strong>{average}%</strong><span>Average</span></div>
    </div>
    <ul>{[['Completed', completed], ['In progress', ongoing], ['Not started', unstarted]].map(([label, value]) =>
      <li key={label}><i />{label}<strong>{value}</strong></li>)}</ul>
    <p>{completed} of {total} {total === 1 ? 'course' : 'courses'} completed</p>
  </section>
}
