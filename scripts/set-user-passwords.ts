import 'dotenv/config'
import { eq } from 'drizzle-orm'
import { db } from '../src/server/db'
import { users } from '../src/db/schema'
import { hashPassword } from '../src/server/password.server'

/**
 * This script sets passwords for all existing users to match their email.
 * Run this once to migrate existing users: pnpm tsx scripts/set-user-passwords.ts
 */
async function run() {
  console.log('Setting user passwords to match emails...')
  
  try {
    const allUsers = await db.select().from(users).execute()
    
    if (allUsers.length === 0) {
      console.log('No users found.')
      return
    }

    for (const user of allUsers) {
      const passwordHash = hashPassword(user.email)
      await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, user.id)).execute()
      console.log(`✓ Set password for ${user.email}`)
    }

    console.log(`✅ Updated ${allUsers.length} user(s)`)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

run()
