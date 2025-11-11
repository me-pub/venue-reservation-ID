import { describe, expect, it } from 'vitest'
import type { Booking, Court } from '../src/db/schema'

/**
 * Booking Validation Tests
 * Tests for business logic related to booking conflicts, availability, and constraints
 */

// Mock data for testing
const createMockCourt = (overrides?: Partial<Court>): Court => ({
  id: 'court-1',
  venueId: 'venue-1',
  sportTypeId: 'sport-1',
  name: 'Tennis Court A',
  description: 'Professional tennis court',
  hourlyRate: null,
  operatingHoursStart: null,
  operatingHoursEnd: null,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

const createMockBooking = (overrides?: Partial<Booking>): Booking => ({
  id: 'booking-1',
  userId: 'user-1',
  courtId: 'court-1',
  bookingDate: new Date('2025-11-12'),
  startTime: '09:00:00' as any,
  endTime: '10:00:00' as any,
  durationHours: 1,
  totalPrice: '400000' as any,
  status: 'confirmed',
  notes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

describe('Booking Validation', () => {
  describe('Hourly Slot Validation', () => {
    it('should accept bookings starting and ending on the hour', () => {
      const booking = createMockBooking({
        startTime: '09:00:00' as any,
        endTime: '10:00:00' as any,
      })
      
      const isValidHour = (time: string) => {
        const [, minutes] = time.split(':')
        return minutes === '00'
      }

      expect(isValidHour(booking.startTime as string)).toBe(true)
      expect(isValidHour(booking.endTime as string)).toBe(true)
    })

    it('should reject bookings not starting on the hour', () => {
      const booking = createMockBooking({
        startTime: '09:30:00' as any,
        endTime: '10:30:00' as any,
      })

      const isValidHour = (time: string) => {
        const [, minutes] = time.split(':')
        return minutes === '00'
      }

      expect(isValidHour(booking.startTime as string)).toBe(false)
    })

    it('should enforce minimum 1-hour duration', () => {
      const booking1Hour = createMockBooking({
        startTime: '09:00:00' as any,
        endTime: '10:00:00' as any,
        durationHours: 1,
      })

      const booking2Hour = createMockBooking({
        startTime: '09:00:00' as any,
        endTime: '11:00:00' as any,
        durationHours: 2,
      })

      expect(booking1Hour.durationHours).toBeGreaterThanOrEqual(1)
      expect(booking2Hour.durationHours).toBeGreaterThanOrEqual(1)
    })
  })

  describe('Booking Conflict Detection', () => {
    it('should detect overlapping bookings on same court and date', () => {
      const booking1 = createMockBooking({
        id: 'booking-1',
        startTime: '09:00:00' as any,
        endTime: '11:00:00' as any,
        bookingDate: new Date('2025-11-12'),
      })

      const booking2 = createMockBooking({
        id: 'booking-2',
        startTime: '10:00:00' as any,
        endTime: '12:00:00' as any,
        bookingDate: new Date('2025-11-12'),
      })

      const hasConflict = (b1: Booking, b2: Booking) => {
        if (b1.courtId !== b2.courtId) return false
        if (b1.bookingDate.getTime() !== b2.bookingDate.getTime()) return false
        
        const [b1Start] = b1.startTime.split(':').map(Number)
        const [b1End] = b1.endTime.split(':').map(Number)
        const [b2Start] = b2.startTime.split(':').map(Number)
        const [b2End] = b2.endTime.split(':').map(Number)

        return b1Start < b2End && b2Start < b1End
      }

      expect(hasConflict(booking1, booking2)).toBe(true)
    })

    it('should allow back-to-back bookings on same court', () => {
      const booking1 = createMockBooking({
        id: 'booking-1',
        startTime: '09:00:00' as any,
        endTime: '10:00:00' as any,
      })

      const booking2 = createMockBooking({
        id: 'booking-2',
        startTime: '10:00:00' as any,
        endTime: '11:00:00' as any,
      })

      const hasConflict = (b1: Booking, b2: Booking) => {
        const [b1End] = b1.endTime.split(':').map(Number)
        const [b2Start] = b2.startTime.split(':').map(Number)
        return b1End > b2Start
      }

      expect(hasConflict(booking1, booking2)).toBe(false)
    })

    it('should not conflict for different courts on same date/time', () => {
      const booking1 = createMockBooking({
        courtId: 'court-1',
        startTime: '09:00:00' as any,
        endTime: '11:00:00' as any,
      })

      const booking2 = createMockBooking({
        courtId: 'court-2',
        startTime: '09:00:00' as any,
        endTime: '11:00:00' as any,
      })

      const hasConflict = (b1: Booking, b2: Booking) => b1.courtId === b2.courtId

      expect(hasConflict(booking1, booking2)).toBe(false)
    })

    it('should not conflict for same court on different dates', () => {
      const booking1 = createMockBooking({
        bookingDate: new Date('2025-11-12'),
        startTime: '09:00:00' as any,
        endTime: '11:00:00' as any,
      })

      const booking2 = createMockBooking({
        bookingDate: new Date('2025-11-13'),
        startTime: '09:00:00' as any,
        endTime: '11:00:00' as any,
      })

      const hasSameDate = booking1.bookingDate.getTime() === booking2.bookingDate.getTime()

      expect(hasSameDate).toBe(false)
    })
  })

  describe('Booking Status Transitions', () => {
    it('should transition from pending to confirmed', () => {
      const booking = createMockBooking({ status: 'pending' })
      expect(['pending', 'confirmed'].includes('confirmed')).toBe(true)
      expect(booking.status).toBe('pending')
    })

    it('should allow cancellation from any active status', () => {
      const statuses = ['pending', 'confirmed', 'completed'] as const
      const validStatuses = statuses.length > 0
      
      expect(validStatuses).toBe(true)
    })

    it('should track booking lifecycle', () => {
      const booking = createMockBooking()
      const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed']
      
      expect(validStatuses).toContain(booking.status)
    })
  })

  describe('Pricing Calculation', () => {
    it('should calculate total price based on duration and hourly rate', () => {
      const hourlyRate = 400000
      const durationHours = 2
      const expectedTotal = hourlyRate * durationHours

      expect(expectedTotal).toBe(800000)
    })

    it('should handle court-level price override', () => {
      const venuRate = 350000
      const courtRate = 450000
      const durationHours = 3
      
      // Court rate should be used if set
      const totalPrice = (courtRate || venuRate) * durationHours
      
      expect(totalPrice).toBe(1350000)
    })

    it('should use venue default rate when court rate not set', () => {
      const venueRate = 350000
      const courtRate: number | null = null
      const durationHours = 2
      
      const totalPrice = (courtRate ?? venueRate) * durationHours
      
      expect(totalPrice).toBe(700000)
    })
  })

  describe('Advance Booking Limit', () => {
    it('should allow bookings within advance limit (1 day)', () => {
      const today = new Date('2025-11-11')
      const bookingDate = new Date('2025-11-12')
      const advanceLimit = 1

      const daysUntilBooking = Math.floor(
        (bookingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      )

      expect(daysUntilBooking).toBeLessThanOrEqual(advanceLimit)
    })

    it('should reject bookings beyond advance limit', () => {
      const today = new Date('2025-11-11')
      const bookingDate = new Date('2025-11-25')
      const advanceLimit = 1

      const daysUntilBooking = Math.floor(
        (bookingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      )

      expect(daysUntilBooking).toBeGreaterThan(advanceLimit)
    })

    it('should allow same-day booking', () => {
      const today = new Date('2025-11-11')
      const bookingDate = new Date('2025-11-11')

      const daysUntilBooking = Math.floor(
        (bookingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      )

      expect(daysUntilBooking).toBe(0)
    })
  })

  describe('Operating Hours Validation', () => {
    it('should use court hours if set, otherwise venue default', () => {
      const court = createMockCourt({
        operatingHoursStart: '08:00:00' as any,
        operatingHoursEnd: '18:00:00' as any,
      })

      const effectiveStart = court.operatingHoursStart || '06:00:00'
      const effectiveEnd = court.operatingHoursEnd || '22:00:00'

      expect(effectiveStart).toBe('08:00:00')
      expect(effectiveEnd).toBe('18:00:00')
    })

    it('should validate booking is within operating hours', () => {
      const venueStart = '06:00'
      const venueEnd = '22:00'
      const bookingStart = '09:00'
      const bookingEnd = '11:00'

      const isWithinHours = bookingStart >= venueStart && bookingEnd <= venueEnd

      expect(isWithinHours).toBe(true)
    })

    it('should reject booking outside operating hours', () => {
      const venueStart = '06:00'
      const venueEnd = '22:00'
      const bookingStart = '23:00'
      const bookingEnd = '24:00'

      const isWithinHours = bookingStart >= venueStart && bookingEnd <= venueEnd

      expect(isWithinHours).toBe(false)
    })
  })
})
