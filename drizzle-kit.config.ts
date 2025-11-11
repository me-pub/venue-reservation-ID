import type { Config } from 'drizzle-kit'
import 'dotenv/config'

const config: Config = {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'mysql',
  dbCredentials: (() => {
    const url =
      process.env.DATABASE_URL ||
      'mysql://root:rootpassword@127.0.0.1:3306/sewa_venue_dev'
    const parsed = new URL(url)
    return {
      host: parsed.hostname,
      port: parseInt(parsed.port || '3306', 10),
      user: parsed.username,
      password: parsed.password,
      database: parsed.pathname.replace(/^\//, ''),
    }
  })(),
}

export default config
