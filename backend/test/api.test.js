import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import express from 'express'

let pool
let server
let baseUrl

before(async () => {
  const testDatabase = process.env.TEST_DB_NAME
  assert.ok(testDatabase && testDatabase !== (process.env.DB_NAME || 'course_library'),
    'Set TEST_DB_NAME to a separate MySQL database initialized with the course fixtures.')
  process.env.DB_NAME = testDatabase

  const database = await import('../src/database.js')
  const { api } = await import('../src/api.js')
  pool = database.pool
  const app = express()
  app.use('/api', api)
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseUrl = `http://127.0.0.1:${server.address().port}/api`
})

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve())
    })
  }
  if (pool) await pool.end()
})

async function request(path, expectedStatus = 200, options) {
  const response = await fetch(baseUrl + path, options)
  const text = await response.text()
  assert.equal(response.status, expectedStatus, `${path}: ${text}`)
  return text ? JSON.parse(text) : undefined
}

function search(params, expectedStatus = 200) {
  return request(`/works/search?${new URLSearchParams(params)}`, expectedStatus)
}

function setReadingStatus(workId, status, expectedStatus = 204) {
  return request(`/reading-list/${workId}`, expectedStatus, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
}

test('home, work editions and coauthor catalog are backed by the fixtures', async () => {
  assert.deepEqual(await request('/health'), { status: 'ok', database: 'ok' })
  const { items } = await request('/works')
  assert.equal(items.length, 6)
  assert.deepEqual(Object.keys(items[0]).sort(), ['description', 'id', 'title'])

  const { work } = await request('/works/1')
  assert.equal(work.title, '潮汐笔记')
  assert.deepEqual(work.editions.map(({ id, languageCode }) => [id, languageCode]), [
    [1, 'zh'],
    [2, 'en'],
  ])

  for (const id of [1, 2]) {
    const { author } = await request(`/authors/${id}`)
    assert.ok(author.works.some(work => work.id === 2))
  }
})

test('search matches a single edition for ISBN and language and paginates unique works', async () => {
  const isbn = '978-0-00-000002-6'
  const matching = await search({ field: 'isbn', q: isbn, language: 'en' })
  assert.deepEqual(matching.items.map(({ id, matchedEditionId }) => [id, matchedEditionId]), [[1, 2]])
  assert.equal(matching.total, 1)
  const wrongLanguage = await search({ q: isbn, language: 'zh' })
  assert.deepEqual(wrongLanguage, { items: [], total: 0, page: 1, pageSize: 10 })

  const multipleEditions = await search({ q: '潮汐', field: 'title' })
  assert.equal(multipleEditions.total, 1)
  assert.equal(multipleEditions.items[0].matchedEditionId, null)
  const author = await search({ q: 'alex', field: 'author' })
  assert.deepEqual(author.items.map(work => work.id), [3])
  assert.equal((await search({ q: '%' })).total, 0)

  const params = { q: '城市', field: 'title', pageSize: 2 }
  const first = await search(params)
  const second = await search({ ...params, page: 2 })
  const beyond = await search({ ...params, page: 100 })
  assert.deepEqual(first.items.map(work => work.id), [2, 4])
  assert.deepEqual(second.items.map(work => work.id), [5, 7])
  assert.equal(first.total, 6)
  assert.equal(second.total, first.total)
  assert.equal(beyond.total, first.total)
  assert.deepEqual(beyond.items, [])
})

test('concurrent adds are idempotent and preserve the current status', async () => {
  const endpoint = '/reading-list/1'
  const remove = () => request(endpoint, 204, { method: 'DELETE' })
  const add = () => request(endpoint, 204, { method: 'PUT' })
  await remove()
  try {
    await Promise.all([add(), add(), add()])
    const initial = await request('/reading-list?status=want_to_read')
    assert.equal(initial.items.filter(item => item.work.id === 1).length, 1)

    await setReadingStatus(1, 'reading')
    await setReadingStatus(1, 'reading')
    await add()
    assert.equal((await setReadingStatus(1, 'invalid', 400)).error.code, 'INVALID_INPUT')

    const { items } = await request('/reading-list?status=reading')
    const matching = items.filter(item => item.work.id === 1)
    assert.equal(matching.length, 1)
    assert.equal(matching[0].status, 'reading')
    assert.equal(new Date(matching[0].updatedAt).toISOString(), matching[0].updatedAt)
    assert.equal((await request('/works/1')).work.readingStatus, 'reading')

    await remove()
    await remove()
    assert.equal((await request('/works/1')).work.readingStatus, null)
    assert.equal((await setReadingStatus(1, 'reading', 404)).error.code, 'READING_ENTRY_NOT_FOUND')
  } finally {
    await remove()
  }
})

test('invalid input and missing resources return API errors', async () => {
  assert.equal((await search({ page: 0 }, 400)).error.code, 'INVALID_INPUT')
  assert.equal((await search({ field: 'isbn', q: 'not-isbn' }, 400)).error.code, 'INVALID_INPUT')
  assert.equal((await request('/works/search?q=a&q=b', 400)).error.code, 'INVALID_INPUT')
  assert.equal((await request('/works/word', 400)).error.code, 'INVALID_INPUT')
  assert.equal((await request('/works/%E0%A4%A', 400)).error.code, 'INVALID_INPUT')
  assert.equal((await request('/works/9999', 404)).error.code, 'WORK_NOT_FOUND')
  assert.equal((await request('/authors/9999', 404)).error.code, 'AUTHOR_NOT_FOUND')
  const unknownWork = await request('/reading-list/9999', 404, { method: 'PUT' })
  assert.equal(unknownWork.error.code, 'WORK_NOT_FOUND')
  const malformed = await request('/reading-list/1', 400, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  })
  assert.equal(malformed.error.code, 'INVALID_INPUT')
  const unsupportedCharset = await request('/reading-list/1', 415, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json; charset=iso-8859-1' },
    body: '{"status":"reading"}',
  })
  assert.equal(unsupportedCharset.error.code, 'UNSUPPORTED_MEDIA_TYPE')
  assert.equal((await request('/unknown', 404)).error.code, 'NOT_FOUND')
})
