import mysql from 'mysql2/promise'

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || 'course_library',
  user: process.env.DB_USER || 'course_library',
  password: process.env.DB_PASSWORD,
  connectTimeout: 5000,
})
