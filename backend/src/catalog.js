import { pool } from './database.js'

const workColumns = 'w.id, w.title, w.description, w.cover_path AS coverPath'
const authorMatch = `EXISTS (
  SELECT 1
  FROM work_authors AS wa
  JOIN authors AS a ON a.id = wa.author_id
  WHERE wa.work_id = w.id AND a.name LIKE ? ESCAPE '!'
)`
const titleMatch = "w.title LIKE ? ESCAPE '!'"
const titleAndAuthorMatch = {
  all: [titleMatch, authorMatch],
  title: [titleMatch],
  author: [authorMatch],
}

async function authorsByWorkId(ids) {
  if (ids.length === 0) return new Map()

  const placeholders = ids.map(() => '?').join(', ')
  const [rows] = await pool.execute(
    `SELECT wa.work_id AS workId, a.id, a.name
     FROM work_authors AS wa
     JOIN authors AS a ON a.id = wa.author_id
     WHERE wa.work_id IN (${placeholders})
     ORDER BY wa.work_id, a.id`,
    ids,
  )

  const authors = new Map(ids.map(id => [id, []]))
  for (const { workId, id, name } of rows) {
    authors.get(workId).push({ id, name })
  }
  return authors
}

export async function searchWorks({ q, field, isbn, language, page, pageSize }) {
  const conditions = []
  const parameters = []
  let editionJoin = ''
  let matchedEdition = 'NULL'

  if (isbn) {
    editionJoin = 'JOIN editions AS e ON e.work_id = w.id AND e.isbn = ?'
    matchedEdition = 'e.id'
    parameters.push(isbn)
  } else if (q) {
    const predicates = titleAndAuthorMatch[field]
    const pattern = `%${q.replace(/[!%_]/g, '!$&')}%`
    conditions.push(`(${predicates.join(' OR ')})`)
    parameters.push(...predicates.map(() => pattern))
  }

  if (language) {
    conditions.push(isbn
      ? 'e.language_code = ?'
      : 'EXISTS (SELECT 1 FROM editions AS e WHERE e.work_id = w.id AND e.language_code = ?)')
    parameters.push(language)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const matchingWorks = `FROM works AS w ${editionJoin} ${where}`
  const [itemsResult, countResult] = await Promise.all([
    pool.execute(
      `SELECT ${workColumns}, ${matchedEdition} AS matchedEditionId
       ${matchingWorks}
       ORDER BY w.id
       LIMIT ? OFFSET ?`,
      [...parameters, pageSize, (page - 1) * pageSize],
    ),
    pool.execute(`SELECT COUNT(*) AS total ${matchingWorks}`, parameters),
  ])

  const [works] = itemsResult
  const [[{ total }]] = countResult
  const authors = await authorsByWorkId(works.map(work => work.id))
  const items = works.map(work => ({ ...work, authors: authors.get(work.id) }))
  return { items, total: Number(total), page, pageSize }
}

export async function getWork(id, readerId) {
  const [[work]] = await pool.execute(
    `SELECT ${workColumns}, r.status AS readingStatus
     FROM works AS w
     LEFT JOIN reading_entries AS r ON r.work_id = w.id AND r.reader_id = ?
     WHERE w.id = ?`,
    [readerId, id],
  )
  if (!work) return null

  const [[editions], authors] = await Promise.all([
    pool.execute(
      `SELECT id, isbn, publisher, publication_year AS publicationYear, language_code AS languageCode
       FROM editions
       WHERE work_id = ?
       ORDER BY id`,
      [id],
    ),
    authorsByWorkId([id]),
  ])

  return { ...work, authors: authors.get(id), editions }
}

export async function getAuthor(id) {
  const [[author]] = await pool.execute(
    'SELECT id, name, biography FROM authors WHERE id = ?',
    [id],
  )
  if (!author) return null

  const [works] = await pool.execute(
    `SELECT ${workColumns}
     FROM work_authors AS wa
     JOIN works AS w ON w.id = wa.work_id
     WHERE wa.author_id = ?
     ORDER BY w.id`,
    [id],
  )
  return { ...author, works }
}
