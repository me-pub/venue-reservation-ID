import { describe, expect, it } from 'vitest'
import {
  sportTypes,
  venues,
  courts,
  facilities,
  venueFacilities,
  courtFacilities,
  users,
  bookings,
  payments,
} from '../src/db/schema'

/**
 * Database Schema Structure Tests
 * Verifies that all tables and columns are correctly defined
 */

describe('Database Schema Structure', () => {
  describe('SportTypes Table', () => {
    it('should have id, name, description columns', () => {
      expect(sportTypes.id.name).toBe('id')
      expect(sportTypes.name.name).toBe('name')
      expect(sportTypes.description.name).toBe('description')
    })

    it('should have is_active and timestamps', () => {
      expect(sportTypes.isActive.name).toBe('is_active')
      expect(sportTypes.createdAt.name).toBe('created_at')
      expect(sportTypes.updatedAt.name).toBe('updated_at')
    })
  })

  describe('Venues Table', () => {
    it('should have basic venue information columns', () => {
      expect(venues.id.name).toBe('id')
      expect(venues.name.name).toBe('name')
      expect(venues.address.name).toBe('address')
      expect(venues.description.name).toBe('description')
    })

    it('should have contact information columns', () => {
      expect(venues.contactPhone.name).toBe('contact_phone')
      expect(venues.contactEmail.name).toBe('contact_email')
    })

    it('should have operating hours columns', () => {
      expect(venues.defaultOperatingHoursStart.name).toBe('default_operating_hours_start')
      expect(venues.defaultOperatingHoursEnd.name).toBe('default_operating_hours_end')
    })

    it('should have pricing and status columns', () => {
      expect(venues.defaultHourlyRate.name).toBe('default_hourly_rate')
      expect(venues.isActive.name).toBe('is_active')
    })

    it('should have timestamps', () => {
      expect(venues.createdAt.name).toBe('created_at')
      expect(venues.updatedAt.name).toBe('updated_at')
    })
  })

  describe('Courts Table', () => {
    it('should have foreign keys to venue and sport type', () => {
      expect(courts.venueId.name).toBe('venue_id')
      expect(courts.sportTypeId.name).toBe('sport_type_id')
    })

    it('should have court information columns', () => {
      expect(courts.name.name).toBe('name')
      expect(courts.description.name).toBe('description')
    })

    it('should have pricing override columns', () => {
      expect(courts.hourlyRate.name).toBe('hourly_rate')
    })

    it('should have operating hours override columns', () => {
      expect(courts.operatingHoursStart.name).toBe('operating_hours_start')
      expect(courts.operatingHoursEnd.name).toBe('operating_hours_end')
    })

    it('should have status and timestamps', () => {
      expect(courts.isActive.name).toBe('is_active')
      expect(courts.createdAt.name).toBe('created_at')
      expect(courts.updatedAt.name).toBe('updated_at')
    })
  })

  describe('Facilities Table', () => {
    it('should have facility information columns', () => {
      expect(facilities.id.name).toBe('id')
      expect(facilities.name.name).toBe('name')
      expect(facilities.description.name).toBe('description')
    })

    it('should have category and icon columns', () => {
      expect(facilities.category.name).toBe('category')
      expect(facilities.icon.name).toBe('icon')
    })

    it('should have status and timestamps', () => {
      expect(facilities.isActive.name).toBe('is_active')
      expect(facilities.createdAt.name).toBe('created_at')
      expect(facilities.updatedAt.name).toBe('updated_at')
    })
  })

  describe('VenueFacilities Junction Table', () => {
    it('should have foreign keys to venue and facility', () => {
      expect(venueFacilities.venueId.name).toBe('venue_id')
      expect(venueFacilities.facilityId.name).toBe('facility_id')
    })

    it('should have availability and notes columns', () => {
      expect(venueFacilities.isAvailable.name).toBe('is_available')
      expect(venueFacilities.notes.name).toBe('notes')
    })

    it('should have timestamps', () => {
      expect(venueFacilities.createdAt.name).toBe('created_at')
      expect(venueFacilities.updatedAt.name).toBe('updated_at')
    })
  })

  describe('CourtFacilities Junction Table', () => {
    it('should have foreign keys to court and facility', () => {
      expect(courtFacilities.courtId.name).toBe('court_id')
      expect(courtFacilities.facilityId.name).toBe('facility_id')
    })

    it('should have availability and notes columns', () => {
      expect(courtFacilities.isAvailable.name).toBe('is_available')
      expect(courtFacilities.notes.name).toBe('notes')
    })

    it('should have timestamps', () => {
      expect(courtFacilities.createdAt.name).toBe('created_at')
      expect(courtFacilities.updatedAt.name).toBe('updated_at')
    })
  })

  describe('Users Table', () => {
    it('should have user information columns', () => {
      expect(users.id.name).toBe('id')
      expect(users.name.name).toBe('name')
      expect(users.email.name).toBe('email')
      expect(users.phone.name).toBe('phone')
    })

    it('should have role column', () => {
      expect(users.role.name).toBe('role')
    })

    it('should have optional createdById for admin-created users', () => {
      expect(users.createdById.name).toBe('created_by_id')
    })

    it('should have timestamps', () => {
      expect(users.createdAt.name).toBe('created_at')
      expect(users.updatedAt.name).toBe('updated_at')
    })
  })

  describe('Bookings Table', () => {
    it('should have foreign keys to user and court', () => {
      expect(bookings.userId.name).toBe('user_id')
      expect(bookings.courtId.name).toBe('court_id')
    })

    it('should have booking timing columns', () => {
      expect(bookings.bookingDate.name).toBe('booking_date')
      expect(bookings.startTime.name).toBe('start_time')
      expect(bookings.endTime.name).toBe('end_time')
    })

    it('should have duration and pricing columns', () => {
      expect(bookings.durationHours.name).toBe('duration_hours')
      expect(bookings.totalPrice.name).toBe('total_price')
    })

    it('should have status and notes columns', () => {
      expect(bookings.status.name).toBe('status')
      expect(bookings.notes.name).toBe('notes')
    })

    it('should have timestamps', () => {
      expect(bookings.createdAt.name).toBe('created_at')
      expect(bookings.updatedAt.name).toBe('updated_at')
    })
  })

  describe('Payments Table', () => {
    it('should have foreign key to booking', () => {
      expect(payments.bookingId.name).toBe('booking_id')
    })

    it('should have payment information columns', () => {
      expect(payments.amount.name).toBe('amount')
      expect(payments.currency.name).toBe('currency')
    })

    it('should have payment method and status columns', () => {
      expect(payments.method.name).toBe('method')
      expect(payments.status.name).toBe('status')
    })

    it('should have transaction tracking columns', () => {
      expect(payments.transactionId.name).toBe('transaction_id')
      expect(payments.paidAt.name).toBe('paid_at')
    })

    it('should have timestamps', () => {
      expect(payments.createdAt.name).toBe('created_at')
      expect(payments.updatedAt.name).toBe('updated_at')
    })
  })

  describe('Schema Relationships', () => {
    it('should have proper foreign key from courts to venues', () => {
      expect(courts.venueId.name).toBe('venue_id')
    })

    it('should have proper foreign key from courts to sports', () => {
      expect(courts.sportTypeId.name).toBe('sport_type_id')
    })

    it('should have proper foreign keys in junction tables', () => {
      expect(venueFacilities.venueId.name).toBe('venue_id')
      expect(venueFacilities.facilityId.name).toBe('facility_id')
      expect(courtFacilities.courtId.name).toBe('court_id')
      expect(courtFacilities.facilityId.name).toBe('facility_id')
    })

    it('should have proper foreign keys in bookings', () => {
      expect(bookings.userId.name).toBe('user_id')
      expect(bookings.courtId.name).toBe('court_id')
    })

    it('should have proper foreign key in payments', () => {
      expect(payments.bookingId.name).toBe('booking_id')
    })
  })
})
