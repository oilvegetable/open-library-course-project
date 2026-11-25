import { existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { api } from './api.js'

const app = express()
const frontend = fileURLToPath(new URL('../../frontend/dist/', import.meta.url))
const index = join(frontend, 'index.html')
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3000)

app.disable('x-powered-by')
app.use('/api', api)

if (existsSync(index)) {
  app.use(express.static(frontend))
  app.get('/{*path}', (request, response, next) => {
    if (extname(request.path) || !request.accepts('html')) {
      return next()
    }
    response.sendFile(index)
  })
}

app.listen(port, host, () => {
  console.log(`Course library listening on http://${host}:${port}`)
})
