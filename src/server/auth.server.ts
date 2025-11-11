import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { users } from '../db/schema'
import { hashPassword, verifyPassword } from './password.server'

const getDb = async () => (await import('./db')).db

// Get current user (mock for now - would be replaced with real session logic)
export const getCurrentUser = createServerFn({ method: 'GET' }).handler(async () => {
  // This would typically check the session
  // For now, return null (not authenticated)
  return null
})

// Login user
export const loginUser = createServerFn({ method: 'POST' })
  .inputValidator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const { email, password } = data
    const db = await getDb()
    
    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
      .execute()

    if (user.length === 0) {
      throw new Error('Invalid email or password')
    }

    const foundUser = user[0]
    
    // Verify password
    if (!verifyPassword(password, foundUser.passwordHash)) {
      throw new Error('Invalid email or password')
    }

    // Only staff and admin can login
    if (foundUser.role !== 'admin' && foundUser.role !== 'staff') {
      throw new Error('Unauthorized: only staff and admin can login')
    }

    // Return user data (without password)
    return {
      id: foundUser.id,
      name: foundUser.name,
      email: foundUser.email,
      role: foundUser.role,
    }
  }
)

// Logout user
export const logoutUser = createServerFn({ method: 'POST' }).handler(async () => {
  // Would clear session in production
  return { success: true }
})

// Create user (staff only)
export const createUser = createServerFn({ method: 'POST' }).handler(
  async (ctx: any) => {
    const { name, email, phone, password, role, createdById } = ctx.data as {
      name: string
      email: string
      phone: string
      password?: string
      role?: 'customer' | 'staff' | 'admin'
      createdById?: string
    }
    const db = await getDb()

    // Check if user already exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
      .execute()

    if (existing.length > 0) {
      throw new Error('User with this email already exists')
    }

    const userId = randomUUID()
    // Password defaults to email if not provided
    const passwordHash = hashPassword(password || email)
    
    await db.insert(users).values({
      id: userId,
      name,
      email,
      phone,
      passwordHash,
      role: role || 'customer',
      createdById: createdById || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return {
      id: userId,
      name,
      email,
      role: role || 'customer',
    }
  }
)

// Get user by ID
export const getUserById = createServerFn({ method: 'GET' }).handler(
  async (ctx: any) => {
    const userId = ctx.data as string
    const db = await getDb()

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)
      .execute()

    if (user.length === 0) {
      throw new Error('User not found')
    }

    return user[0]
  }
)

// Get user by email
export const getUserByEmail = createServerFn({ method: 'GET' }).handler(
  async (ctx: any) => {
    const email = ctx.data as string
    const db = await getDb()

    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
      .execute()

    if (user.length === 0) {
      return null
    }

    return user[0]
  }
)

// Get all users (admin only)
export const getAllUsers = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  return db.select().from(users).orderBy(users.name)
})

// Update user role (admin only)
export const updateUserRole = createServerFn({ method: 'POST' }).handler(
  async (ctx: any) => {
    const { userId, role } = ctx.data as { userId: string; role: 'customer' | 'staff' | 'admin' }
    const db = await getDb()

    await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, userId))

    return { success: true }
  }
)
