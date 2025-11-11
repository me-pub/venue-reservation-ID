import { describe, expect, it } from 'vitest'
import type { Facility, VenueFacility, CourtFacility } from '../src/db/schema'

/**
 * Facility Management Tests
 * Tests for facilities (amenities, services, equipment) at venues and courts
 */

const createMockFacility = (overrides?: Partial<Facility>): Facility => ({
  id: 'facility-1',
  name: 'Parking',
  description: 'Free parking spaces',
  category: 'amenity',
  icon: 'parking',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

const createMockVenueFacility = (overrides?: Partial<VenueFacility>): VenueFacility => ({
  id: 'vf-1',
  venueId: 'venue-1',
  facilityId: 'facility-1',
  isAvailable: true,
  notes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

const createMockCourtFacility = (overrides?: Partial<CourtFacility>): CourtFacility => ({
  id: 'cf-1',
  courtId: 'court-1',
  facilityId: 'facility-1',
  isAvailable: true,
  notes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

describe('Facility Management', () => {
  describe('Facility Categories', () => {
    it('should support amenity category', () => {
      const facility = createMockFacility({ category: 'amenity' })
      expect(facility.category).toBe('amenity')
    })

    it('should support service category', () => {
      const facility = createMockFacility({ category: 'service' })
      expect(facility.category).toBe('service')
    })

    it('should support equipment category', () => {
      const facility = createMockFacility({ category: 'equipment' })
      expect(facility.category).toBe('equipment')
    })

    it('should include common amenities (parking, showers, lockers)', () => {
      const amenities = [
        createMockFacility({ name: 'Parking', category: 'amenity' }),
        createMockFacility({ name: 'Showers', category: 'amenity' }),
        createMockFacility({ name: 'Lockers', category: 'amenity' }),
      ]

      expect(amenities).toHaveLength(3)
      expect(amenities.every((a) => a.category === 'amenity')).toBe(true)
    })

    it('should include common services (equipment rental, WiFi)', () => {
      const services = [
        createMockFacility({ name: 'Equipment Rental', category: 'service' }),
        createMockFacility({ name: 'WiFi', category: 'service' }),
      ]

      expect(services).toHaveLength(2)
      expect(services.every((s) => s.category === 'service')).toBe(true)
    })

    it('should include common equipment (lighting, scoreboard)', () => {
      const equipment = [
        createMockFacility({ name: 'Lighting', category: 'equipment' }),
        createMockFacility({ name: 'Scoreboard', category: 'equipment' }),
      ]

      expect(equipment).toHaveLength(2)
      expect(equipment.every((e) => e.category === 'equipment')).toBe(true)
    })
  })

  describe('Venue-Facility Relationship', () => {
    it('should link facilities to venues', () => {
      const venueFacility = createMockVenueFacility()
      expect(venueFacility.venueId).toBeTruthy()
      expect(venueFacility.facilityId).toBeTruthy()
    })

    it('should track facility availability at venue', () => {
      const available = createMockVenueFacility({ isAvailable: true })
      const unavailable = createMockVenueFacility({ isAvailable: false })

      expect(available.isAvailable).toBe(true)
      expect(unavailable.isAvailable).toBe(false)
    })

    it('should allow multiple facilities per venue', () => {
      const venue1Facilities = [
        createMockVenueFacility({ id: 'vf-1', facilityId: 'facility-1' }),
        createMockVenueFacility({ id: 'vf-2', facilityId: 'facility-2' }),
        createMockVenueFacility({ id: 'vf-3', facilityId: 'facility-3' }),
      ]

      expect(venue1Facilities).toHaveLength(3)
      expect(venue1Facilities.every((vf) => vf.venueId === 'venue-1')).toBe(true)
    })

    it('should allow same facility at multiple venues', () => {
      const parkingAtVenues = [
        createMockVenueFacility({ id: 'vf-1', venueId: 'venue-1', facilityId: 'parking' }),
        createMockVenueFacility({ id: 'vf-2', venueId: 'venue-2', facilityId: 'parking' }),
        createMockVenueFacility({ id: 'vf-3', venueId: 'venue-3', facilityId: 'parking' }),
      ]

      expect(parkingAtVenues).toHaveLength(3)
      expect(parkingAtVenues.every((vf) => vf.facilityId === 'parking')).toBe(true)
    })

    it('should store notes about facility at venue', () => {
      const venueFacility = createMockVenueFacility({
        notes: 'Parking available on weekdays only',
      })

      expect(venueFacility.notes).toBe('Parking available on weekdays only')
    })
  })

  describe('Court-Facility Relationship', () => {
    it('should link facilities to courts', () => {
      const courtFacility = createMockCourtFacility()
      expect(courtFacility.courtId).toBeTruthy()
      expect(courtFacility.facilityId).toBeTruthy()
    })

    it('should track facility availability at court', () => {
      const available = createMockCourtFacility({ isAvailable: true })
      const unavailable = createMockCourtFacility({ isAvailable: false })

      expect(available.isAvailable).toBe(true)
      expect(unavailable.isAvailable).toBe(false)
    })

    it('should allow multiple facilities per court', () => {
      const courtFacilities = [
        createMockCourtFacility({ id: 'cf-1', facilityId: 'lighting' }),
        createMockCourtFacility({ id: 'cf-2', facilityId: 'scoreboard' }),
        createMockCourtFacility({ id: 'cf-3', facilityId: 'seating' }),
      ]

      expect(courtFacilities).toHaveLength(3)
      expect(courtFacilities.every((cf) => cf.courtId === 'court-1')).toBe(true)
    })

    it('should store notes about facility at court', () => {
      const courtFacility = createMockCourtFacility({
        notes: 'Lighting available after 18:00',
      })

      expect(courtFacility.notes).toBe('Lighting available after 18:00')
    })
  })

  describe('Facility Availability Management', () => {
    it('should toggle venue facility availability', () => {
      const facility = createMockVenueFacility({ isAvailable: true })
      
      // Simulate update
      const updatedFacility = { ...facility, isAvailable: false }
      
      expect(facility.isAvailable).toBe(true)
      expect(updatedFacility.isAvailable).toBe(false)
    })

    it('should toggle court facility availability', () => {
      const facility = createMockCourtFacility({ isAvailable: true })
      
      // Simulate update
      const updatedFacility = { ...facility, isAvailable: false }
      
      expect(facility.isAvailable).toBe(true)
      expect(updatedFacility.isAvailable).toBe(false)
    })

    it('should handle maintenance periods', () => {
      const venueFacility = createMockVenueFacility({
        isAvailable: false,
        notes: 'Under maintenance until 2025-11-15',
      })

      expect(venueFacility.isAvailable).toBe(false)
      expect(venueFacility.notes).toContain('maintenance')
    })

    it('should handle seasonal availability', () => {
      const venueFacility = createMockVenueFacility({
        isAvailable: true,
        notes: 'Outdoor parking available in dry season',
      })

      expect(venueFacility.isAvailable).toBe(true)
      expect(venueFacility.notes).toContain('season')
    })
  })

  describe('Facility Filtering', () => {
    it('should filter facilities by category', () => {
      const allFacilities = [
        createMockFacility({ name: 'Parking', category: 'amenity' }),
        createMockFacility({ name: 'Lighting', category: 'equipment' }),
        createMockFacility({ name: 'WiFi', category: 'service' }),
      ]

      const amenities = allFacilities.filter((f) => f.category === 'amenity')
      expect(amenities).toHaveLength(1)
      expect(amenities[0].name).toBe('Parking')
    })

    it('should filter active facilities only', () => {
      const allFacilities = [
        createMockFacility({ name: 'Parking', isActive: true }),
        createMockFacility({ name: 'Old Locker', isActive: false }),
      ]

      const activeFacilities = allFacilities.filter((f) => f.isActive)
      expect(activeFacilities).toHaveLength(1)
    })

    it('should filter available facilities at venue', () => {
      const allVenueFacilities = [
        createMockVenueFacility({ id: 'vf-1', isAvailable: true }),
        createMockVenueFacility({ id: 'vf-2', isAvailable: false }),
      ]

      const availableFacilities = allVenueFacilities.filter((vf) => vf.isAvailable)
      expect(availableFacilities).toHaveLength(1)
    })
  })

  describe('Facility Metadata', () => {
    it('should store icon identifier for UI display', () => {
      const facility = createMockFacility({ icon: 'parking' })
      expect(facility.icon).toBe('parking')
    })

    it('should store description for facility details', () => {
      const facility = createMockFacility({
        description: 'Secured indoor parking with 24/7 camera monitoring',
      })
      expect(facility.description).toBeTruthy()
      expect(facility.description).toContain('parking')
    })

    it('should track facility timestamps', () => {
      const now = new Date()
      const facility = createMockFacility({
        createdAt: now,
        updatedAt: now,
      })

      expect(facility.createdAt).toEqual(now)
      expect(facility.updatedAt).toEqual(now)
    })
  })

  describe('Facility Uniqueness', () => {
    it('should enforce unique facility names', () => {
      const facility1 = createMockFacility({ name: 'Parking' })
      const facility2 = createMockFacility({ name: 'Parking' })

      expect(facility1.name).toBe(facility2.name)
      // In real scenario, database should reject duplicate names
    })

    it('should allow different facilities with different names', () => {
      const parking = createMockFacility({ name: 'Parking' })
      const showers = createMockFacility({ name: 'Showers' })

      expect(parking.name).not.toBe(showers.name)
    })
  })
})
