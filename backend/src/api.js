import { Router, json } from 'express'
import { getAuthor, getWork, searchWorks } from './catalog.js'
import { pool } from './database.js'
import {
  addToReadingList,
  demoReaderId,
  getReadingList,
  readingStatuses,
  removeFromReadingList,
  updateReadingStatus,
} from './reading-list.js'

export const api = Router()
const searchFields = new Set(['all', 'title', 'author', 'isbn'])
const databaseConnectionErrors = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'EPIPE',
  'EHOSTUNREACH',
  'EAI_AGAIN',
  'ENETUNREACH',
  'ENOTFOUND',
  'ETIMEDOUT',
  'PROTOCOL_CONNECTION_LOST',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'ER_CON_COUNT_ERROR',
  'ER_DBACCESS_DENIED_ERROR',
  'ER_SERVER_SHUTDOWN',
])

class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

function invalidInput(message) {
  throw new HttpError(400, 'INVALID_INPUT', message)
}

function positiveInteger(value, label, maximum = 4294967295) {
  const number = Number(value)
  if (!/^[1-9]\d*$/.test(value) || number > maximum) {
    invalidInput(`${label} 必须是 1 到 ${maximum} 之间的整数。`)
  }
  return number
}

function queryValue(query, key, fallback) {
  const value = query[key]
  if (value === undefined) return fallback
  if (typeof value !== 'string') invalidInput(`请只提供一个 ${key} 参数。`)
  return value.trim()
}

function searchParameters(query) {
  const q = queryValue(query, 'q', '')
  const field = queryValue(query, 'field', 'all')
  const language = queryValue(query, 'language', '').toLowerCase()
  const page = positiveInteger(queryValue(query, 'page', '1'), '页码')
  const pageSize = positiveInteger(queryValue(query, 'pageSize', '10'), '每页条数', 50)

  if (q.length > 200) invalidInput('搜索词最多 200 个字符。')
  if (!searchFields.has(field)) invalidInput('请选择有效的搜索字段。')
  if (language && (language.length > 16 || !/^[a-z]{2,3}(?:-[a-z0-9]+)*$/.test(language))) {
    invalidInput('请提供有效的出版语言代码。')
  }

  const normalizedIsbn = q.replace(/[\s-]/g, '').toUpperCase()
  const isIsbn = /^(?:\d{13}|\d{9}[\dX])$/.test(normalizedIsbn)
  if (field === 'isbn' && q && !isIsbn) invalidInput('请提供 10 位或 13 位 ISBN。')
  const isbn = isIsbn && (field === 'isbn' || field === 'all') ? normalizedIsbn : null

  return { q, field, isbn, language, page, pageSize }
}

function readingStatus(value) {
  if (!readingStatuses.has(value)) {
    invalidInput('请选择想读、在读或已读状态。')
  }
  return value
}

api.use((_request, response, next) => {
  response.set('Cache-Control', 'no-store')
  next()
})

api.get('/health', async (_request, response) => {
  await pool.query('SELECT 1')
  response.json({ status: 'ok', database: 'ok' })
})

api.get('/works', async (_request, response) => {
  const [items] = await pool.query(
    'SELECT id, title, description FROM works ORDER BY id LIMIT 6',
  )
  response.json({ items })
})

api.get('/works/search', async (request, response) => {
  response.json(await searchWorks(searchParameters(request.query)))
})

api.get('/works/:id', async (request, response) => {
  const id = positiveInteger(request.params.id, '作品 ID')
  const work = await getWork(id, demoReaderId)
  if (!work) throw new HttpError(404, 'WORK_NOT_FOUND', '找不到该作品。')
  response.json({ work })
})

api.get('/authors/:id', async (request, response) => {
  const id = positiveInteger(request.params.id, '作者 ID')
  const author = await getAuthor(id)
  if (!author) throw new HttpError(404, 'AUTHOR_NOT_FOUND', '找不到该作者。')
  response.json({ author })
})

api.get('/reading-list', async (request, response) => {
  const filter = queryValue(request.query, 'status')
  const status = filter === undefined ? undefined : readingStatus(filter)
  response.json({ items: await getReadingList(status) })
})

api.put('/reading-list/:workId', async (request, response) => {
  const workId = positiveInteger(request.params.workId, '作品 ID')
  if (!await addToReadingList(workId)) {
    throw new HttpError(404, 'WORK_NOT_FOUND', '找不到该作品。')
  }
  response.status(204).end()
})

api.patch('/reading-list/:workId', json(), async (request, response) => {
  const workId = positiveInteger(request.params.workId, '作品 ID')
  const status = readingStatus(request.body?.status)
  if (!await updateReadingStatus(workId, status)) {
    throw new HttpError(404, 'READING_ENTRY_NOT_FOUND', '该作品尚未加入阅读清单。')
  }
  response.status(204).end()
})

api.delete('/reading-list/:workId', async (request, response) => {
  const workId = positiveInteger(request.params.workId, '作品 ID')
  await removeFromReadingList(workId)
  response.status(204).end()
})

api.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: '此 API 不存在。' },
  })
})

api.use((error, _request, response, _next) => {
  if (error instanceof HttpError) {
    return response.status(error.status).json({
      error: { code: error.code, message: error.message },
    })
  }
  if (error instanceof URIError && error.status === 400) {
    return response.status(400).json({
      error: { code: 'INVALID_INPUT', message: '请求路径编码无效。' },
    })
  }
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    return response.status(400).json({
      error: { code: 'INVALID_INPUT', message: '请提供有效的 JSON 请求。' },
    })
  }
  if (error.type === 'charset.unsupported' || error.type === 'encoding.unsupported') {
    return response.status(415).json({
      error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: '此 JSON 请求的字符集或编码不受支持。' },
    })
  }

  console.error('API request failed:', error.code || error.name)
  if (databaseConnectionErrors.has(error.code)) {
    return response.status(503).json({
      error: { code: 'DATABASE_UNAVAILABLE', message: '书目数据库暂时不可用。' },
    })
  }
  response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: '服务器暂时无法处理请求。' },
  })
})
