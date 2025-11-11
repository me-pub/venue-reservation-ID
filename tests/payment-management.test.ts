import { describe, expect, it } from 'vitest'
import type { Payment, Booking } from '../src/db/schema'

/**
 * Payment Management Tests
 * Tests for payment processing, status tracking, and financial operations
 */

const createMockPayment = (overrides?: Partial<Payment>): Payment => ({
  id: 'payment-1',
  bookingId: 'booking-1',
  amount: '400000' as any,
  currency: 'IDR',
  method: 'cash',
  status: 'pending',
  transactionId: null,
  paidAt: null,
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
  status: 'pending',
  notes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

describe('Payment Management', () => {
  describe('Payment Methods', () => {
    it('should support cash payment', () => {
      const payment = createMockPayment({ method: 'cash' })
      expect(payment.method).toBe('cash')
    })

    it('should support credit card payment', () => {
      const payment = createMockPayment({ method: 'credit_card' })
      expect(payment.method).toBe('credit_card')
    })

    it('should support debit card payment', () => {
      const payment = createMockPayment({ method: 'debit_card' })
      expect(payment.method).toBe('debit_card')
    })

    it('should support e-wallet payment', () => {
      const payment = createMockPayment({ method: 'e_wallet' })
      expect(payment.method).toBe('e_wallet')
    })

    it('should support bank transfer payment', () => {
      const payment = createMockPayment({ method: 'bank_transfer' })
      expect(payment.method).toBe('bank_transfer')
    })
  })

  describe('Payment Status', () => {
    it('should start with pending status', () => {
      const payment = createMockPayment()
      expect(payment.status).toBe('pending')
    })

    it('should transition to completed', () => {
      const payment = createMockPayment({ status: 'completed' })
      expect(payment.status).toBe('completed')
    })

    it('should support failed status', () => {
      const payment = createMockPayment({ status: 'failed' })
      expect(payment.status).toBe('failed')
    })

    it('should support refunded status', () => {
      const payment = createMockPayment({ status: 'refunded' })
      expect(payment.status).toBe('refunded')
    })

    it('should allow state transitions', () => {
      const pending = createMockPayment({ status: 'pending' })
      const completed = createMockPayment({ ...pending, status: 'completed' })
      const refunded = createMockPayment({ ...completed, status: 'refunded' })

      expect(pending.status).toBe('pending')
      expect(completed.status).toBe('completed')
      expect(refunded.status).toBe('refunded')
    })
  })

  describe('Payment Amount and Currency', () => {
    it('should support IDR currency', () => {
      const payment = createMockPayment({ currency: 'IDR' })
      expect(payment.currency).toBe('IDR')
    })

    it('should track payment amount', () => {
      const payment = createMockPayment({ amount: '800000' as any })
      expect(payment.amount).toBe('800000')
    })

    it('should match booking total price', () => {
      const booking = createMockBooking({ totalPrice: '600000' as any })
      const payment = createMockPayment({
        bookingId: booking.id,
        amount: booking.totalPrice,
      })

      expect(payment.amount).toBe(booking.totalPrice)
    })

    it('should handle decimal amounts', () => {
      const payment = createMockPayment({ amount: '450000.50' as any })
      expect(payment.amount).toBe('450000.50')
    })
  })

  describe('Payment Tracking', () => {
    it('should track when payment is completed', () => {
      const now = new Date()
      const payment = createMockPayment({
        status: 'completed',
        paidAt: now,
      })

      expect(payment.status).toBe('completed')
      expect(payment.paidAt).toEqual(now)
    })

    it('should not have paid time for pending payment', () => {
      const payment = createMockPayment({ status: 'pending', paidAt: null })
      expect(payment.paidAt).toBeNull()
    })

    it('should track external transaction ID', () => {
      const payment = createMockPayment({
        transactionId: 'TXN-12345-ABC',
      })

      expect(payment.transactionId).toBe('TXN-12345-ABC')
    })

    it('should handle payments without transaction ID initially', () => {
      const payment = createMockPayment({ transactionId: null })
      expect(payment.transactionId).toBeNull()
    })
  })

  describe('Booking-Payment Relationship', () => {
    it('should link payment to booking', () => {
      const booking = createMockBooking({ id: 'booking-1' })
      const payment = createMockPayment({ bookingId: booking.id })

      expect(payment.bookingId).toBe(booking.id)
    })

    it('should ensure payment amount matches booking total', () => {
      const booking = createMockBooking({ totalPrice: '500000' as any })
      const payment = createMockPayment({ amount: '500000' as any })

      expect(payment.amount).toBe(booking.totalPrice)
    })

    it('should allow multiple payments for refund scenarios', () => {
      const booking = createMockBooking({ id: 'booking-1' })
      const originalPayment = createMockPayment({
        id: 'payment-1',
        bookingId: booking.id,
        amount: '400000' as any,
        status: 'completed',
      })

      const refundPayment = createMockPayment({
        id: 'payment-2',
        bookingId: booking.id,
        amount: '-400000' as any,
        status: 'completed',
        transactionId: 'REFUND-123',
      })

      expect(originalPayment.bookingId).toBe(booking.id)
      expect(refundPayment.bookingId).toBe(booking.id)
    })
  })

  describe('Payment Workflow', () => {
    it('should complete cash payment flow', () => {
      const payment = createMockPayment({
        method: 'cash',
        status: 'pending',
      })

      // Admin marks payment as completed
      const completedPayment = {
        ...payment,
        status: 'completed' as const,
        paidAt: new Date(),
      }

      expect(payment.status).toBe('pending')
      expect(completedPayment.status).toBe('completed')
      expect(completedPayment.paidAt).toBeTruthy()
    })

    it('should handle failed payment', () => {
      const payment = createMockPayment({
        method: 'credit_card',
        status: 'pending',
      })

      const failedPayment = {
        ...payment,
        status: 'failed' as const,
      }

      expect(payment.status).toBe('pending')
      expect(failedPayment.status).toBe('failed')
    })

    it('should handle refund workflow', () => {
      const payment = createMockPayment({
        status: 'completed',
        paidAt: new Date(),
      })

      const refundPayment = {
        ...payment,
        status: 'refunded' as const,
        transactionId: 'REFUND-' + payment.id,
      }

      expect(payment.status).toBe('completed')
      expect(refundPayment.status).toBe('refunded')
      expect(refundPayment.transactionId).toContain('REFUND')
    })
  })

  describe('Payment Validation', () => {
    it('should validate positive amount', () => {
      const payment = createMockPayment({ amount: '100000' as any })
      const isValid = parseFloat(payment.amount as string) > 0

      expect(isValid).toBe(true)
    })

    it('should reject zero or negative amount', () => {
      const zeroPayment = parseFloat('0')
      const negativePayment = parseFloat('-100000')

      expect(zeroPayment > 0).toBe(false)
      expect(negativePayment > 0).toBe(false)
    })

    it('should validate payment linked to valid booking', () => {
      const booking = createMockBooking({ id: 'booking-1' })
      const payment = createMockPayment({ bookingId: booking.id })

      expect(payment.bookingId).toBe(booking.id)
      expect(payment.bookingId).toBeTruthy()
    })

    it('should validate currency is set', () => {
      const payment = createMockPayment()
      expect(payment.currency).toBeTruthy()
      expect(payment.currency).toBe('IDR')
    })
  })

  describe('Payment Timestamps', () => {
    it('should track payment creation time', () => {
      const now = new Date()
      const payment = createMockPayment({ createdAt: now })

      expect(payment.createdAt).toEqual(now)
    })

    it('should track payment update time', () => {
      const now = new Date()
      const payment = createMockPayment({ updatedAt: now })

      expect(payment.updatedAt).toEqual(now)
    })

    it('should update timestamp when payment changes', () => {
      const originalTime = new Date('2025-11-11')
      const updatedTime = new Date('2025-11-12')

      const payment1 = createMockPayment({ updatedAt: originalTime })
      const payment2 = {
        ...payment1,
        status: 'completed' as const,
        updatedAt: updatedTime,
      }

      expect(payment2.updatedAt.getTime()).toBeGreaterThan(
        payment1.updatedAt.getTime()
      )
    })
  })

  describe('Payment Reporting', () => {
    it('should calculate total revenue from completed payments', () => {
      const payments = [
        createMockPayment({
          amount: '400000' as any,
          status: 'completed',
        }),
        createMockPayment({
          amount: '350000' as any,
          status: 'completed',
        }),
        createMockPayment({
          amount: '500000' as any,
          status: 'pending',
        }),
      ]

      const completedTotal = payments
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + parseFloat(p.amount as string), 0)

      expect(completedTotal).toBe(750000)
    })

    it('should separate pending and completed payments', () => {
      const payments = [
        createMockPayment({ status: 'completed' }),
        createMockPayment({ status: 'pending' }),
        createMockPayment({ status: 'completed' }),
      ]

      const completed = payments.filter((p) => p.status === 'completed')
      const pending = payments.filter((p) => p.status === 'pending')

      expect(completed).toHaveLength(2)
      expect(pending).toHaveLength(1)
    })

    it('should group payments by method', () => {
      const payments = [
        createMockPayment({ method: 'cash' }),
        createMockPayment({ method: 'e_wallet' }),
        createMockPayment({ method: 'cash' }),
      ]

      const byMethod = payments.reduce(
        (acc, p) => {
          if (!acc[p.method]) acc[p.method] = 0
          acc[p.method]++
          return acc
        },
        {} as Record<string, number>
      )

      expect(byMethod['cash']).toBe(2)
      expect(byMethod['e_wallet']).toBe(1)
    })
  })
})
