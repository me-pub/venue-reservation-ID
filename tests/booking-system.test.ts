import { describe, expect, it, afterAll } from 'vitest'
import { randomUUID } from 'crypto'
import { eq, and } from 'drizzle-orm'
import { db } from '../src/server/db'
import { bookings, payments, users, courts, venues, sportTypes } from '../src/db/schema'

/**
 * Booking System Integration Tests
 * Tests for booking creation, conflict detection, and payment processing
 */

// Cleanup helper - runs ONLY at the end after ALL tests
const cleanup = async () => {
  try {
    await db.delete(payments)
    await db.delete(bookings)
    await db.delete(courts)
    await db.delete(venues)
    await db.delete(users)
    await db.delete(sportTypes)
  } catch (e) {
    // Ignore cleanup errors
  }
}

// Test data setup
const createTestData = async () => {
  const userId = randomUUID()
  const venueId = randomUUID()
  const sportTypeId = randomUUID()
  const courtId = randomUUID()

  // Create sport type
  await db.insert(sportTypes).values({
    id: sportTypeId,
    name: `Sport${Date.now()}`,
    description: 'Test sport type',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  // Create test user
  await db.insert(users).values({
    id: userId,
    name: 'Test User',
    email: `user${Date.now()}@test.com`,
    phone: '+62812345',
    role: 'customer',
    createdById: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  // Create test venue
  await db.insert(venues).values({
    id: venueId,
    name: 'Test Venue',
    address: 'Test Address',
    description: null,
    contactPhone: null,
    contactEmail: null,
    defaultOperatingHoursStart: '07:00' as any,
    defaultOperatingHoursEnd: '22:00' as any,
    defaultHourlyRate: '500000' as any,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  // Create test court
  await db.insert(courts).values({
    id: courtId,
    venueId,
    sportTypeId,
    name: 'Test Court',
    description: null,
    hourlyRate: '500000' as any,
    operatingHoursStart: '07:00' as any,
    operatingHoursEnd: '22:00' as any,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  return { userId, venueId, courtId, sportTypeId }
}

describe('Booking System', () => {
  // Cleanup after ALL booking tests complete
  afterAll(cleanup)

  describe('Booking Creation', () => {
    it('should create a valid booking', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId = randomUUID()

      // Create booking
      await db.insert(bookings).values({
        id: bookingId,
        userId,
        courtId,
        bookingDate: new Date('2025-12-15') as any,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'pending',
        notes: 'Test booking',
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Verify
      const result = await db.select().from(bookings).where(eq(bookings.id, bookingId))
      expect(result).toHaveLength(1)
      expect(result[0].status).toBe('pending')
      expect(result[0].durationHours).toBe(1)
      expect(result[0].totalPrice).toBe('500000')
    })

    it('should store booking with all required fields', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId = randomUUID()

      await db.insert(bookings).values({
        id: bookingId,
        userId,
        courtId,
        bookingDate: new Date('2025-12-20') as any,
        startTime: '14:00' as any,
        endTime: '16:00' as any,
        durationHours: 2,
        totalPrice: '1000000' as any,
        status: 'confirmed',
        notes: 'Special request: extra balls needed',
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      const result = await db.select().from(bookings).where(eq(bookings.id, bookingId))
      expect(result[0]).toMatchObject({
        id: bookingId,
        userId,
        courtId,
        durationHours: 2,
        totalPrice: '1000000',
        status: 'confirmed',
        notes: 'Special request: extra balls needed',
      })
    })
  })

  describe('Booking Status Management', () => {
    it('should update booking status from pending to confirmed', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId = randomUUID()

      // Create pending booking
      await db.insert(bookings).values({
        id: bookingId,
        userId,
        courtId,
        bookingDate: new Date('2025-12-15') as any,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'pending',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Update to confirmed
      await db.update(bookings).set({ status: 'confirmed' as any }).where(eq(bookings.id, bookingId))

      const result = await db.select().from(bookings).where(eq(bookings.id, bookingId))
      expect(result[0].status).toBe('confirmed')
    })

    it('should support all booking status values', async () => {
      const { userId, courtId } = await createTestData()
      const statuses: Array<'pending' | 'confirmed' | 'cancelled' | 'completed'> = [
        'pending',
        'confirmed',
        'cancelled',
        'completed',
      ]

      for (const status of statuses) {
        const bookingId = randomUUID()
        await db.insert(bookings).values({
          id: bookingId,
          userId,
          courtId,
          bookingDate: new Date('2025-12-15') as any,
          startTime: '09:00' as any,
          endTime: '10:00' as any,
          durationHours: 1,
          totalPrice: '500000' as any,
          status,
          notes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })

        const result = await db.select().from(bookings).where(eq(bookings.id, bookingId))
        expect(result[0].status).toBe(status)
      }
    })

    it('should update booking notes', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId = randomUUID()
      const originalNote = 'Initial note'
      const updatedNote = 'Updated note'

      await db.insert(bookings).values({
        id: bookingId,
        userId,
        courtId,
        bookingDate: new Date('2025-12-15') as any,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'pending',
        notes: originalNote,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      await db.update(bookings).set({ notes: updatedNote }).where(eq(bookings.id, bookingId))

      const result = await db.select().from(bookings).where(eq(bookings.id, bookingId))
      expect(result[0].notes).toBe(updatedNote)
    })
  })

  describe('Booking Conflict Detection', () => {
    it('should query bookings by court and status', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId1 = randomUUID()
      const bookingId2 = randomUUID()

      // Create two confirmed bookings
      await db.insert(bookings).values({
        id: bookingId1,
        userId,
        courtId,
        bookingDate: new Date('2025-12-15') as any,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'confirmed',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      await db.insert(bookings).values({
        id: bookingId2,
        userId,
        courtId,
        bookingDate: new Date('2025-12-16') as any,
        startTime: '11:00' as any,
        endTime: '12:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'confirmed',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Query all confirmed bookings for this court
      const confirmedBookings = await db
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.courtId, courtId),
            eq(bookings.status, 'confirmed' as any)
          )
        )

      // Should find both bookings
      expect(confirmedBookings.length).toBe(2)
    })

    it('should allow back-to-back bookings on same court', async () => {
      const { userId, courtId } = await createTestData()
      const bookingDate = new Date('2025-12-15') as any

      // First booking: 09:00-10:00
      const booking1 = randomUUID()
      await db.insert(bookings).values({
        id: booking1,
        userId,
        courtId,
        bookingDate,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'confirmed',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Second booking: 10:00-11:00 (immediately after)
      const booking2 = randomUUID()
      await db.insert(bookings).values({
        id: booking2,
        userId,
        courtId,
        bookingDate,
        startTime: '10:00' as any,
        endTime: '11:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'confirmed',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Query both bookings
      const allBookings = await db.select().from(bookings).where(eq(bookings.courtId, courtId))
      expect(allBookings).toHaveLength(2)
    })

    it('should allow multiple courts to be created', async () => {
      const { venueId, sportTypeId } = await createTestData()

      // Create second court
      const courtId2 = randomUUID()
      await db.insert(courts).values({
        id: courtId2,
        venueId,
        sportTypeId,
        name: 'Test Court 2',
        description: null,
        hourlyRate: '500000' as any,
        operatingHoursStart: '07:00' as any,
        operatingHoursEnd: '22:00' as any,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Verify both courts exist for this venue
      const venueCount = await db.select().from(courts).where(eq(courts.venueId, venueId))
      expect(venueCount.length).toBe(2)
    })
  })

  describe('Payment Processing', () => {
    it('should create payment for booking', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId = randomUUID()
      const paymentId = randomUUID()

      // Create booking first
      await db.insert(bookings).values({
        id: bookingId,
        userId,
        courtId,
        bookingDate: new Date('2025-12-15') as any,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'pending',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Create payment
      await db.insert(payments).values({
        id: paymentId,
        bookingId,
        amount: '500000' as any,
        currency: 'IDR',
        method: 'credit_card',
        status: 'pending',
        transactionId: null,
        paidAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      const result = await db.select().from(payments).where(eq(payments.id, paymentId))
      expect(result).toHaveLength(1)
      expect(result[0].amount).toBe('500000')
      expect(result[0].method).toBe('credit_card')
    })

    it('should update payment status to completed', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId = randomUUID()
      const paymentId = randomUUID()

      // Create booking first
      await db.insert(bookings).values({
        id: bookingId,
        userId,
        courtId,
        bookingDate: new Date('2025-12-15') as any,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'pending',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Create payment
      await db.insert(payments).values({
        id: paymentId,
        bookingId,
        amount: '500000' as any,
        currency: 'IDR',
        method: 'credit_card',
        status: 'pending',
        transactionId: null,
        paidAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Update to completed
      const now = new Date()
      await db.update(payments).set({ status: 'completed' as any, paidAt: now }).where(eq(payments.id, paymentId))

      const result = await db.select().from(payments).where(eq(payments.id, paymentId))
      expect(result[0].status).toBe('completed')
      expect(result[0].paidAt).toBeDefined()
    })

    it('should support all payment methods', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId = randomUUID()
      const methods = ['cash', 'credit_card', 'debit_card', 'e_wallet', 'bank_transfer']

      // Create booking first
      await db.insert(bookings).values({
        id: bookingId,
        userId,
        courtId,
        bookingDate: new Date('2025-12-15') as any,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'pending',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      for (const method of methods) {
        const paymentId = randomUUID()
        await db.insert(payments).values({
          id: paymentId,
          bookingId,
          amount: '500000' as any,
          currency: 'IDR',
          method: method as any,
          status: 'pending',
          transactionId: null,
          paidAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })

        const result = await db.select().from(payments).where(eq(payments.id, paymentId))
        expect(result[0].method).toBe(method)
      }
    })

    it('should support all payment statuses', async () => {
      const { userId, courtId } = await createTestData()
      const bookingId = randomUUID()
      const statuses = ['pending', 'completed', 'failed', 'refunded']

      // Create booking first
      await db.insert(bookings).values({
        id: bookingId,
        userId,
        courtId,
        bookingDate: new Date('2025-12-15') as any,
        startTime: '09:00' as any,
        endTime: '10:00' as any,
        durationHours: 1,
        totalPrice: '500000' as any,
        status: 'pending',
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      for (const status of statuses) {
        const paymentId = randomUUID()
        await db.insert(payments).values({
          id: paymentId,
          bookingId,
          amount: '500000' as any,
          currency: 'IDR',
          method: 'credit_card',
          status: status as any,
          transactionId: null,
          paidAt: status === 'completed' ? new Date() : null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })

        const result = await db.select().from(payments).where(eq(payments.id, paymentId))
        expect(result[0].status).toBe(status)
      }
    })
  })

  describe('Booking Price Calculation', () => {
    it('should calculate total price correctly', async () => {
      const { userId, courtId } = await createTestData()

      // Test different durations (only whole hours since DB stores as int)
      const testCases = [
        { duration: 1, hourlyRate: 500000, expected: '500000' },
        { duration: 2, hourlyRate: 500000, expected: '1000000' },
        { duration: 3, hourlyRate: 500000, expected: '1500000' },
      ]

      for (const testCase of testCases) {
        const bookingId = randomUUID()
        const totalPrice = (testCase.duration * testCase.hourlyRate).toString()

        await db.insert(bookings).values({
          id: bookingId,
          userId,
          courtId,
          bookingDate: new Date('2025-12-15') as any,
          startTime: '09:00' as any,
          endTime: '10:00' as any,
          durationHours: testCase.duration,
          totalPrice: totalPrice as any,
          status: 'pending',
          notes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })

        const result = await db.select().from(bookings).where(eq(bookings.id, bookingId))
        expect(result[0].durationHours).toBe(testCase.duration)
        expect(result[0].totalPrice).toBe(testCase.expected)
      }
    })
  })

  describe('Booking Duration Variations', () => {
    it('should support various booking durations', async () => {
      const { userId, courtId } = await createTestData()
      const durations = [1, 2, 3, 4]  // Only test whole hour durations since DB stores as int

      for (let i = 0; i < durations.length; i++) {
        const duration = durations[i]
        const bookingId = randomUUID()
        const startHour = 9 + i
        const endHour = startHour + duration
        const startTime = `${startHour.toString().padStart(2, '0')}:00` as any
        const endTime = `${endHour.toString().padStart(2, '0')}:00` as any

        await db.insert(bookings).values({
          id: bookingId,
          userId,
          courtId,
          bookingDate: new Date('2025-12-15') as any,
          startTime,
          endTime,
          durationHours: duration,
          totalPrice: '500000' as any,
          status: 'pending',
          notes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })

        const result = await db.select().from(bookings).where(eq(bookings.id, bookingId))
        expect(result[0].durationHours).toBe(duration)
      }
    })
  })
})
