import test from 'node:test'
import assert from 'node:assert/strict'
import { readUser } from '../src/utils/token.ts'
import { courseStatus, displayName, findCourses, joinCourses, studyLink, summarize } from '../src/utils/learning.ts'

const course = { courseId: 7, title: 'Algorithms', instructor: 'Chen', description: 'Sorting arrays' }
const other = { courseId: 21, title: 'Java', instructor: 'Baker', description: 'Building services' }
const items = [
  { id: 111, courseId: 7, userId: 10, progress: 45 },
  { id: 112, courseId: 14, userId: 10, progress: 100 },
  { id: 113, courseId: 21, userId: 10, progress: 0 },
]

test('joins on courseId, keeps the enrollment ID and preserves missing records', () => {
  const joined = joinCourses(items, [other, course])
  assert.equal(joined[0].course, course)
  assert.equal(joined[1].course, undefined)
  assert.equal(joined[2].enrollment.id, 113)
  assert.equal(studyLink(joined[2].enrollment), '/courses/21/video?enrollment=113')
  assert.equal(joined[2].course, other)
})

test('computes completion from all enrollment records, including zeroes', () => {
  assert.deepEqual(summarize(items), { total: 3, completed: 1, ongoing: 1, unstarted: 1, average: 48 })
  assert.deepEqual(summarize([]), { total: 0, completed: 0, ongoing: 0, unstarted: 0, average: 0 })
  assert.deepEqual([0, 1, 99, 100].map(courseStatus), ['Not started', 'In progress', 'In progress', 'Completed'])
})

test('matches topic, title and instructor, sorts without changing cached input', () => {
  const data = [other, course]
  for (const query of ['  CHEN ', 'arrays', 'algo']) assert.deepEqual(findCourses(data, query), [course])
  assert.deepEqual(findCourses(data, ''), [course, other])
  assert.deepEqual(findCourses(data, '', 'instructor'), [other, course])
  assert.deepEqual(findCourses(data, 'absent'), [])
  assert.equal(data[0], other)
})

test('reads UTF-8 JWT identity, numeric subject and exact role, rejects invalid or expired claims', () => {
  const claims = { sub: '10', role: 'STUDENT', email: 'zoë.wang@example.test', exp: 60 }
  const encode = extra => 'header.' + Buffer.from(JSON.stringify({ ...claims, ...extra })).toString('base64url') + '.signature'
  assert.deepEqual(readUser(encode({}), 1), { id: 10, email: claims.email, role: 'STUDENT', expiresAt: 60000 })
  assert.equal(displayName(claims.email), 'Zoë Wang')
  assert.equal(readUser(encode({ role: 'ADMIN' }), 0).role, 'ADMIN')
  assert.equal(readUser(encode({}), 60000), null)
  for (const invalid of [{ sub: 'abc' }, { sub: '0' }, { role: 'OTHER' }, { exp: null }, { email: undefined }]) {
    assert.equal(readUser(encode(invalid), 0), null)
  }
  for (const invalid of ['invalid', 'a.??.c', null]) assert.equal(readUser(invalid), null)
})
