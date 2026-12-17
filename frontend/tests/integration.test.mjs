import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import axios from 'axios'

// Use Vite to load the same TSX and Axios modules as the application.
// Capture requests at the transport boundary without making network calls.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())

const calls = []
const originalAdapter = axios.defaults.adapter
axios.defaults.adapter = async config => {
  calls.push(config)
  return { status: 200, data: {}, headers: {}, config }
}
const api = await vite.ssrLoadModule('/src/services/api.ts')
axios.defaults.adapter = originalAdapter
const { session } = await vite.ssrLoadModule('/src/services/session.ts')

test('registration only sends student DTO fields, without a bearer token', async () => {
  const email = 'reader@example.test'
  const password = crypto.randomUUID()
  await assert.rejects(api.authenticate(true, { email, password, role: 'ADMIN', confirmation: password }), /Invalid authentication response/)
  const call = calls.at(-1)
  assert.equal(call.url, '/auth/register')
  assert.deepEqual(JSON.parse(call.data), { email, password, role: 'STUDENT' })
  assert.equal(call.headers.Authorization, undefined)
  assert.equal(session.getUser(), null)
})

test('authorized requests use courseId for enrollment and enrollment id for progress', async () => {
  const payload = { sub: '31', role: 'STUDENT', email: 'reader@example.test', exp: Math.ceil(Date.now() / 1000) + 60 }
  const token = 'header.' + Buffer.from(JSON.stringify(payload)).toString('base64url') + '.signature'
  session.start(token)
  await api.enrollments.list(session.getUser().id)
  await api.enrollments.enroll(17)
  await api.enrollments.progress(65, 39)
  const [list, enroll, update] = calls.slice(-3)
  assert.equal(list.url, '/enrollments/user/31')
  assert.equal(enroll.url, '/enrollments')
  assert.deepEqual(JSON.parse(enroll.data), { courseId: 17 })
  assert.equal(update.method, 'patch')
  assert.equal(update.url, '/enrollments/65/progress')
  assert.deepEqual(JSON.parse(update.data), { progress: 39 })
  for (const call of [list, enroll, update]) assert.equal(call.headers.Authorization, 'Bearer ' + token)
  session.end()
  await assert.rejects(api.courses.list(), /Session expired/)
})

test('diagnostic response bodies are never exposed in UI messages', () => {
  for (const status of [401, 403, 404, 409, 500, 503]) {
    const error = new axios.AxiosError('internal', undefined, {}, undefined, { status, data: { message: 'internal' } })
    const text = api.message(error)
    assert.ok(text && !text.includes('internal'))
  }
})

test('summary and progress components render accessible values from the API', async () => {
  const { Stats } = await vite.ssrLoadModule('/src/components/dashboard/Summary.tsx')
  const { ProgressBar } = await vite.ssrLoadModule('/src/components/course/CourseCard.tsx')
  const html = renderToStaticMarkup(createElement(Stats, { items: [{ progress: 0 }, { progress: 78 }] }))
  assert.match(html, /39%/)
  const progress = renderToStaticMarkup(createElement(ProgressBar, { value: 78, label: 'Course A' }))
  assert.match(progress, /aria-label="Course A"/)
  assert.match(progress, /aria-valuenow="78"/)
  assert.match(progress, /In progress/)
})

test('two immediate clicks submit only one enrollment before React rerenders', async () => {
  const { useSingleMutation } = await vite.ssrLoadModule('/src/hooks/queries.ts')
  const client = new QueryClient()
  const writes = []
  let submit
  function Enroll() {
    const mutation = useSingleMutation(['enroll', 17], {
      mutationFn: async id => { writes.push(id) },
    })
    submit = () => mutation.mutate(17)
    return null
  }
  renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Enroll)))
  submit()
  submit()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes, [17])
  submit()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes, [17, 17])
  client.clear()
})
