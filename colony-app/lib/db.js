import mysql from 'mysql2/promise'

let pool

function getDbConfig() {
  const host = process.env.DB_HOST
  const user = process.env.DB_USER
  const password = process.env.DB_PASSWORD
  const database = process.env.DB_NAME
  const port = Number(process.env.DB_PORT || 3306)

  if (!host || !user || !database) {
    throw new Error('Missing MySQL env vars. Set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, and DB_PORT.')
  }

  return { host, user, password, database, port }
}

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      ...getDbConfig(),
      waitForConnections: true,
      connectionLimit: 10,
    })
  }

  return pool
}

export async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params)
  return rows
}
