import { Router } from 'express'
import { pool } from './database.js'

export const api = Router()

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

api.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: '此 API 不存在。' },
  })
})

api.use((error, _request, response, _next) => {
  console.error('Database request failed:', error.code || error.name)
  response.status(503).json({
    error: { code: 'DATABASE_UNAVAILABLE', message: '暂时无法读取书目数据库。' },
  })
})
