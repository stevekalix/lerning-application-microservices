import { LayoutGrid, List } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCourses, useEnrollments } from '../hooks/queries'
import { useSaved } from '../hooks/platform'
import { Button, Empty, Failure, PageHeader, Result, SearchInput } from '../components/ui'
import { CourseCard } from '../components/course/CourseCard'
import { findCourses } from '../utils/learning'

export default function Courses() {
  const catalog = useCourses()
  const enrolled = useEnrollments()
  const saved = useSaved()
  const [params, setParams] = useSearchParams()
  const [list, setList] = useState(false)
  const term = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const level = params.get('difficulty') ?? ''
  const filter = params.get('saved') ?? ''
  const sort = params.get('sort') === 'instructor' ? 'instructor' : 'title'
  const categories = Array.from(new Set(catalog.data?.map(c => c.category).filter(Boolean))).sort()
  const change = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const byCourse = new Map(enrolled.data?.map(item => [item.courseId, item]))
  const flags = new Map(saved.data?.map(s => [s.courseId, s]))
  return <div className="stack">
    <PageHeader title="Explore courses" description="Find a course by title, instructor, category or topic." />
    <div className="toolbar">
      <SearchInput value={term} onChange={q => change('q', q)} label="Search courses and instructors" />
      <select aria-label="Sort courses" value={sort} onChange={e => change('sort', e.target.value)}>
        <option value="title">Title A–Z</option><option value="instructor">Instructor A–Z</option>
      </select>
      <div className="switcher"><button aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid /></button>
        <button aria-label="List view" aria-pressed={list} onClick={() => setList(true)}><List /></button></div>
    </div>
    <div className="toolbar filters">
      <select aria-label="Category" value={category} onChange={e => change('category', e.target.value)}>
        <option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}
      </select>
      <select aria-label="Difficulty" value={level} onChange={e => change('difficulty', e.target.value)}>
        <option value="">All levels</option>{['Beginner','Intermediate','Advanced'].map(l => <option key={l}>{l}</option>)}
      </select>
      <select aria-label="Saved courses" value={filter} onChange={e => change('saved', e.target.value)}>
        <option value="">All courses</option><option value="bookmarked">Bookmarks</option><option value="favourite">Favourites</option>
      </select>
      {params.size > 0 && <button className="text-link" onClick={() => setParams({})}>Clear filters</button>}
    </div>
    {saved.isError && <Failure {...saved} />}
    <Result query={catalog}>{courses => {
      const results = findCourses(courses, term, sort).filter(c => (!category || category === c.category) &&
        (!level || level === c.difficulty) && (!filter || flags.get(c.courseId)?.[filter === 'favourite' ? 'favourite' : 'bookmarked']))
      const pages = Math.ceil(results.length / 12)
      const page = Math.max(1, Math.min(pages, parseInt(params.get('page') ?? '1', 10) || 1))
      function move(n: number) {
        change('page', String(n))
        window.scrollTo(0, 0)
      }
      return <>
        <p role="status">{results.length} {results.length === 1 ? 'course' : 'courses'}</p>
        {enrolled.isError && <Failure {...enrolled} />}
        {!courses.length ? <Empty title="No courses yet" text="Check back when new courses have been published." /> :
          !results.length ? <Empty title="No matching courses" text="Try a different search or clear the filters.">
            <Button onClick={() => setParams({})}>Show all courses</Button></Empty> :
            <div className={list ? 'course-grid list' : 'course-grid'}>{results.slice((page - 1) * 12, page * 12).map(c =>
              <CourseCard key={c.courseId} course={c} enrollment={byCourse.get(c.courseId)} />)}</div>}
        {pages > 1 && <div className="spread">
          <Button className="secondary" disabled={page === 1} onClick={() => move(page - 1)}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button className="secondary" disabled={page === pages} onClick={() => move(page + 1)}>Next</Button>
        </div>}
      </>
    }}</Result>
  </div>
}
