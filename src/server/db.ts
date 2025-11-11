import 'dotenv/config'
import mysql from 'mysql2/promise'
import { drizzle } from 'drizzle-orm/mysql2'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL is not defined.')
}

const pool = mysql.createPool({
  uri: connectionString,
  namedPlaceholders: true,
  decimalNumbers: true,
})

export const db = drizzle(pool)
export type Db = typeof db
