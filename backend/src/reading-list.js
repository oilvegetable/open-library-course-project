import { pool } from './database.js'

export const demoReaderId = 1
export const readingStatuses = new Set(['want_to_read', 'reading', 'read'])

export async function getReadingList(status) {
  const statusFilter = status ? 'AND r.status = ?' : ''
  const parameters = status ? [demoReaderId, status] : [demoReaderId]
  const [rows] = await pool.execute(
    `SELECT w.id, w.title, w.description, w.cover_path AS coverPath, r.status,
            UNIX_TIMESTAMP(r.updated_at) AS updatedAtSeconds
     FROM reading_entries AS r
     JOIN works AS w ON w.id = r.work_id
     WHERE r.reader_id = ? ${statusFilter}
     ORDER BY r.updated_at DESC, r.work_id`,
    parameters,
  )

  return rows.map(({ status, updatedAtSeconds, ...work }) => ({
    work,
    status,
    updatedAt: new Date(Number(updatedAtSeconds) * 1000).toISOString(),
  }))
}

export async function addToReadingList(workId) {
  const [result] = await pool.execute(
    `INSERT INTO reading_entries (reader_id, work_id)
     SELECT ?, id FROM works WHERE id = ?
     ON DUPLICATE KEY UPDATE work_id = reading_entries.work_id`,
    [demoReaderId, workId],
  )
  // MySQL2 enables FOUND_ROWS, so a duplicate already in the list counts as a match.
  return result.affectedRows > 0
}

export async function updateReadingStatus(workId, status) {
  const [result] = await pool.execute(
    'UPDATE reading_entries SET status = ? WHERE reader_id = ? AND work_id = ?',
    [status, demoReaderId, workId],
  )
  return result.affectedRows > 0
}

export async function removeFromReadingList(workId) {
  await pool.execute(
    'DELETE FROM reading_entries WHERE reader_id = ? AND work_id = ?',
    [demoReaderId, workId],
  )
}
