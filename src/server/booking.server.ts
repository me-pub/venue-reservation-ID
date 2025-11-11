import { createServerFn } from '@tanstack/react-start'
import { eq, and } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { bookings, payments, courts, venues, users } from '../db/schema'
import { hashPassword } from './password.server'

const getDb = async () => (await import('./db')).db

// ============== BOOKING MANAGEMENT ==============

export const createBooking = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: any): {
      userId?: string
      customerName?: string
      customerEmail?: string
      customerPhone?: string
      courtId: string
      bookingDate: string | Date
      startTime: string
      endTime: string
      durationHours: number
      totalPrice: string | number
      notes?: string | null
      paymentMethod?: string
    } => data
  )
  .handler(async ({ data }: any) => {
    const db = await getDb()
    let { userId, customerName, customerEmail, customerPhone, courtId, bookingDate, startTime, endTime, durationHours, totalPrice, notes, paymentMethod } = data

    // If no userId provided, find or create user from customer details
    if (!userId) {
      if (!customerEmail || !customerPhone) {
        throw new Error('Either userId or customer email/phone must be provided')
      }

      // Try to find existing user by email
      const existingUsers = await db
        .select()
        .from(users)
        .where(eq(users.email, customerEmail))

      if (existingUsers.length > 0) {
        userId = existingUsers[0].id
      } else {
        // Create new user
        userId = randomUUID()
        await db.insert(users).values({
          id: userId,
          name: customerName || 'Walk-in Customer',
          email: customerEmail,
          phone: customerPhone,
          passwordHash: hashPassword(customerEmail), // Password defaults to email
          role: 'customer',
          createdById: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      }
    }

    // Normalize bookingDate
    const normalizedDate = typeof bookingDate === 'string' ? bookingDate : bookingDate.toISOString().split('T')[0]

    // Check for conflicts
    const conflicts = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.courtId, courtId),
          eq(bookings.bookingDate, normalizedDate as any),
          eq(bookings.status, 'confirmed' as any)
        )
      )

    // Simple conflict check - verify no overlapping times
    for (const existing of conflicts) {
      const existingStart = existing.startTime
      const existingEnd = existing.endTime
      if (startTime < existingEnd && endTime > existingStart) {
        throw new Error('Court already booked for this time slot')
      }
    }

    const bookingId = randomUUID()
    await db.insert(bookings).values({
      id: bookingId,
      userId,
      courtId,
      bookingDate: normalizedDate as any,
      startTime: startTime as any,
      endTime: endTime as any,
      durationHours,
      totalPrice: totalPrice.toString() as any,
      status: 'confirmed', // Staff-created bookings are confirmed
      notes: notes || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Create payment if payment method provided
    if (paymentMethod) {
      const paymentId = randomUUID()
      await db.insert(payments).values({
        id: paymentId,
        bookingId,
        amount: totalPrice.toString() as any,
        currency: 'IDR',
        method: paymentMethod as any,
        status: 'pending',
        transactionId: null,
        paidAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }

    return {
      id: bookingId,
      userId,
      status: 'confirmed',
      totalPrice,
    }
  })

export const getBooking = createServerFn({ method: 'GET' })
  .inputValidator((data: any): string => data)
  .handler(async ({ data: bookingId }: any) => {
    const db = await getDb()

    const booking = await db
      .select({
        id: bookings.id,
        userId: bookings.userId,
        courtId: bookings.courtId,
        bookingDate: bookings.bookingDate,
        startTime: bookings.startTime,
        endTime: bookings.endTime,
        durationHours: bookings.durationHours,
        totalPrice: bookings.totalPrice,
        status: bookings.status,
        notes: bookings.notes,
        createdAt: bookings.createdAt,
        courtName: courts.name,
        venueName: venues.name,
        userName: users.name,
        userEmail: users.email,
      })
      .from(bookings)
      .leftJoin(courts, eq(bookings.courtId, courts.id))
      .leftJoin(venues, eq(courts.venueId, venues.id))
      .leftJoin(users, eq(bookings.userId, users.id))
      .where(eq(bookings.id, bookingId))
      .limit(1)

    if (!booking || booking.length === 0) {
      throw new Error('Booking not found')
    }

    return booking[0]
  })

export const getBookingsByUser = createServerFn({ method: 'GET' })
  .inputValidator((data: any) => data)
  .handler(async ({ data }: any) => {
    const { userId, status } = data
    const db = await getDb()

    let whereConditions: any = eq(bookings.userId, userId)

    if (status) {
      whereConditions = and(whereConditions, eq(bookings.status, status as any))
    }

    return db
      .select({
        id: bookings.id,
        courtId: bookings.courtId,
        bookingDate: bookings.bookingDate,
        startTime: bookings.startTime,
        endTime: bookings.endTime,
        durationHours: bookings.durationHours,
        totalPrice: bookings.totalPrice,
        status: bookings.status,
        courtName: courts.name,
        venueName: venues.name,
      })
      .from(bookings)
      .leftJoin(courts, eq(bookings.courtId, courts.id))
      .leftJoin(venues, eq(courts.venueId, venues.id))
      .where(whereConditions)
      .orderBy(bookings.bookingDate)
  })

export const getBookingsByDate = createServerFn({ method: 'GET' })
  .inputValidator((data: any): { date: string; courtId?: string } => data)
  .handler(async ({ data }: any) => {
    const { date, courtId } = data
    const db = await getDb()

    let whereClause: any = and(eq(bookings.bookingDate, date as any), eq(bookings.status, 'confirmed' as any))

    if (courtId) {
      whereClause = and(whereClause, eq(bookings.courtId, courtId))
    }

    return db
      .select({
        id: bookings.id,
        courtId: bookings.courtId,
        userId: bookings.userId,
        startTime: bookings.startTime,
        endTime: bookings.endTime,
        status: bookings.status,
        userName: users.name,
        courtName: courts.name,
      })
      .from(bookings)
      .leftJoin(courts, eq(bookings.courtId, courts.id))
      .leftJoin(users, eq(bookings.userId, users.id))
      .where(whereClause)
      .orderBy(bookings.startTime)
  })

export const getAvailableSlots = createServerFn({ method: 'GET' })
  .inputValidator(
    (data: any): {
      courtId: string
      bookingDate: string
      operatingStart: string // HH:MM
      operatingEnd: string // HH:MM
      slotDuration: number // minutes
    } => data
  )
  .handler(async ({ data }: any) => {
    const { courtId, bookingDate, operatingStart, operatingEnd, slotDuration } = data
    const db = await getDb()

    // Get all confirmed bookings for this court on this date
    const bookedSlots = await db
      .select({
        startTime: bookings.startTime,
        endTime: bookings.endTime,
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.courtId, courtId),
          eq(bookings.bookingDate, bookingDate as any),
          eq(bookings.status, 'confirmed' as any)
        )
      )

    // Generate available slots
    const slots: { startTime: string; endTime: string; available: boolean }[] = []
    let currentTime = operatingStart
    const endTime = operatingEnd

    while (currentTime < endTime) {
      const nextTime = addMinutes(currentTime, slotDuration)
      if (nextTime > endTime) break

      // Check if this slot overlaps with any booking
      const isBooked = bookedSlots.some(
        (booking: any) => currentTime < booking.endTime && nextTime > booking.startTime
      )

      slots.push({
        startTime: currentTime,
        endTime: nextTime,
        available: !isBooked,
      })

      currentTime = nextTime
    }

    return slots
  })

export const updateBooking = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: any): {
      id: string
      status?: string
      startTime?: string
      endTime?: string
      notes?: string
    } => data
  )
  .handler(async ({ data }: any) => {
    const { id, status, startTime, endTime, notes } = data
    const db = await getDb()

    const updates: Record<string, any> = {
      updatedAt: new Date(),
    }

    if (status) updates.status = status
    if (startTime) updates.startTime = startTime
    if (endTime) updates.endTime = endTime
    if (notes !== undefined) updates.notes = notes || null

    await db.update(bookings).set(updates).where(eq(bookings.id, id))

    return { success: true }
  })

export const confirmBooking = createServerFn({ method: 'POST' })
  .inputValidator((data: any): string => data)
  .handler(async ({ data: bookingId }: any) => {
    const db = await getDb()

    await db
      .update(bookings)
      .set({ status: 'confirmed', updatedAt: new Date() })
      .where(eq(bookings.id, bookingId))

    return { success: true }
  })

export const cancelBooking = createServerFn({ method: 'POST' })
  .inputValidator((data: any): string => data)
  .handler(async ({ data: bookingId }: any) => {
    const db = await getDb()

    // Check if already cancelled or completed
    const booking = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1)

    if (booking.length === 0) {
      throw new Error('Booking not found')
    }

    if (booking[0].status === 'completed' || booking[0].status === 'cancelled') {
      throw new Error(`Cannot cancel a ${booking[0].status} booking`)
    }

    await db
      .update(bookings)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(bookings.id, bookingId))

    return { success: true }
  })

export const getAllBookings = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()

  return db
    .select({
      id: bookings.id,
      userId: bookings.userId,
      courtId: bookings.courtId,
      bookingDate: bookings.bookingDate,
      startTime: bookings.startTime,
      endTime: bookings.endTime,
      status: bookings.status,
      totalPrice: bookings.totalPrice,
      courtName: courts.name,
      venueName: venues.name,
      userName: users.name,
    })
    .from(bookings)
    .leftJoin(courts, eq(bookings.courtId, courts.id))
    .leftJoin(venues, eq(courts.venueId, venues.id))
    .leftJoin(users, eq(bookings.userId, users.id))
    .orderBy(bookings.bookingDate)
})

// ============== PAYMENT MANAGEMENT ==============

export const createPayment = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: any): {
      bookingId: string
      amount: number
      currency?: string
      method: 'cash' | 'credit_card' | 'debit_card' | 'e_wallet' | 'bank_transfer'
      status?: string
      transactionId?: string
    } => data
  )
  .handler(async ({ data }: any) => {
    const { bookingId, amount, currency = 'IDR', method, status = 'pending', transactionId } = data
    const db = await getDb()

    const paymentId = randomUUID()
    await db.insert(payments).values({
      id: paymentId,
      bookingId,
      amount: amount.toString() as any,
      currency,
      method: method as any,
      status: status as any,
      transactionId: transactionId || null,
      paidAt: status === 'completed' ? new Date() : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return { id: paymentId, status }
  })

export const getPayment = createServerFn({ method: 'GET' })
  .inputValidator((data: any): string => data)
  .handler(async ({ data: paymentId }: any) => {
    const db = await getDb()

    const payment = await db.select().from(payments).where(eq(payments.id, paymentId)).limit(1)

    if (payment.length === 0) {
      throw new Error('Payment not found')
    }

    return payment[0]
  })

export const getPaymentsByBooking = createServerFn({ method: 'GET' })
  .inputValidator((data: any): string => data)
  .handler(async ({ data: bookingId }: any) => {
    const db = await getDb()

    return db.select().from(payments).where(eq(payments.bookingId, bookingId)).orderBy(payments.createdAt)
  })

export const updatePaymentStatus = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: any): {
      id: string
      status: 'pending' | 'completed' | 'failed' | 'refunded'
    } => data
  )
  .handler(async ({ data }: any) => {
    const { id, status } = data
    const db = await getDb()

    const updates: Record<string, any> = {
      status,
      updatedAt: new Date(),
    }

    if (status === 'completed') {
      updates.paidAt = new Date()
    }

    await db.update(payments).set(updates).where(eq(payments.id, id))

    return { success: true }
  })

export const getAllPayments = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()

  return db
    .select()
    .from(payments)
    .orderBy(payments.createdAt)
})

// ============== HELPER FUNCTIONS ==============

function addMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(':').map(Number)
  const date = new Date(0, 0, 0, hours, mins + minutes)
  return date.getHours().toString().padStart(2, '0') + ':' + date.getMinutes().toString().padStart(2, '0')
}
