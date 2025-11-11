import { describe, it, expect, afterAll, beforeEach } from 'vitest'
import { randomUUID } from 'crypto'
import { eq } from 'drizzle-orm'
import { db } from '../src/server/db'
import { users, venues, courts, sportTypes, facilities, venueFacilities, courtFacilities, bookings, payments } from '../src/db/schema'
import { hashPassword } from '../src/server/password.server'

// Helper to create user data with password hash
function createUserData(userData: any) {
  return {
    id: userData.id,
    name: userData.name,
    email: userData.email,
    phone: userData.phone,
    passwordHash: hashPassword(userData.email),
    role: userData.role,
    createdById: userData.createdById,
    createdAt: userData.createdAt,
    updatedAt: userData.updatedAt,
  }
}

// Cleanup function
const cleanup = async () => {
  try {
    // Delete in order of foreign key dependencies
    await db.delete(courtFacilities)
    await db.delete(venueFacilities)
    await db.delete(facilities)
    await db.delete(bookings)
    await db.delete(payments)
    await db.delete(courts)
    await db.delete(venues)
    await db.delete(users)
    await db.delete(sportTypes)
  } catch (e) {
    // Ignore errors during cleanup
  }
}

// ============== AUTH TESTS ==============

describe('Authentication Server Functions', () => {
  afterAll(cleanup)

  it('should create a user with valid data', async () => {
    const userId = randomUUID()
    const uniqueEmail = `admin${Date.now()}@test.com`
    const userData = createUserData({
      id: userId,
      name: 'Test Admin',
      email: uniqueEmail,
      phone: '+62 812 345 6789',
      role: 'admin' as const,
      createdById: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    await db.insert(users).values(userData)

    const created = await db.select().from(users).where(eq(users.id, userId))
    expect(created).toHaveLength(1)
    expect(created[0].email).toBe(uniqueEmail)
    expect(created[0].role).toBe('admin')
  })

  it('should prevent duplicate email addresses', async () => {
    const uniqueEmail = `duplicate${Date.now()}@test.com`
    const userData = {
      id: randomUUID(),
      name: 'Test User',
      email: uniqueEmail,
      phone: '+62 812 345 6789',
      role: 'customer' as const,
      createdById: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.insert(users).values(userData)

    const duplicate = {
      ...userData,
      id: randomUUID(),
    }

    // Should throw due to unique constraint on email
    await expect(db.insert(users).values(duplicate)).rejects.toThrow()
  })

  it('should support all user roles', async () => {
    const roles: Array<'customer' | 'staff' | 'admin'> = ['customer', 'staff', 'admin']
    const timestamp = Date.now()

    for (let i = 0; i < roles.length; i++) {
      const role = roles[i]
      const userId = randomUUID()
      await db.insert(users).values({
        id: userId,
        name: `${role} user ${i}`,
        email: `${role}${i}${timestamp}@test.com`,
        phone: '+62 812 345 6789',
        role,
        createdById: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      const created = await db.select().from(users).where(eq(users.id, userId))
      expect(created[0].role).toBe(role)
    }
  })

  it('should track user creation relationships', async () => {
    const adminId = randomUUID()
    const customerId = randomUUID()
    const timestamp = Date.now()

    // Create admin
    await db.insert(users).values({
      id: adminId,
      name: 'Admin User Rel',
      email: `admin.rel${timestamp}@test.com`,
      phone: '+62 812 345 6789',
      role: 'admin',
      createdById: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Create customer by admin
    await db.insert(users).values({
      id: customerId,
      name: 'Created Customer Rel',
      email: `customer.rel${timestamp}@test.com`,
      phone: '+62 812 345 6790',
      role: 'customer',
      createdById: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const customer = await db.select().from(users).where(eq(users.id, customerId))
    expect(customer[0].createdById).toBe(adminId)
  })

  it('should allow updating user roles', async () => {
    const userId = randomUUID()
    const uniqueEmail = `roletest${Date.now()}@test.com`

    // Create as customer
    await db.insert(users).values({
      id: userId,
      name: 'Role Test User',
      email: uniqueEmail,
      phone: '+62 812 345 6789',
      role: 'customer',
      createdById: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Update to staff
    await db.update(users).set({ role: 'staff' }).where(eq(users.id, userId))

    const updated = await db.select().from(users).where(eq(users.id, userId))
    expect(updated[0].role).toBe('staff')
  })
})

// ============== ADMIN VENUE TESTS ==============

describe('Admin Venue Management', () => {
  afterAll(cleanup)

  it('should create venue with all details', async () => {
    const venueId = randomUUID()
    const venueData = {
      id: venueId,
      name: 'Premium Sports Complex',
      address: '123 Main St, Jakarta',
      description: 'World-class sports facility',
      contactPhone: '+62 21 1000 555',
      contactEmail: 'info@complex.id',
      defaultOperatingHoursStart: '06:00:00' as any,
      defaultOperatingHoursEnd: '22:00:00' as any,
      defaultHourlyRate: '500000' as any,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.insert(venues).values(venueData)

    const created = await db.select().from(venues).where(eq(venues.id, venueId))
    expect(created).toHaveLength(1)
    expect(created[0].name).toBe('Premium Sports Complex')
    expect(created[0].isActive).toBe(true)
  })

  it('should support venue deactivation', async () => {
    const venueId = randomUUID()
    const venueData = {
      id: venueId,
      name: 'Deactivate Test',
      address: '456 Test Ave',
      description: null,
      contactPhone: null,
      contactEmail: null,
      defaultOperatingHoursStart: '06:00:00' as any,
      defaultOperatingHoursEnd: '22:00:00' as any,
      defaultHourlyRate: '400000' as any,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.insert(venues).values(venueData)

    // Deactivate
    await db.update(venues).set({ isActive: false }).where(eq(venues.id, venueId))

    const deactivated = await db.select().from(venues).where(eq(venues.id, venueId))
    expect(deactivated[0].isActive).toBe(false)
  })

  it('should allow venue operating hours configuration', async () => {
    const venueId = randomUUID()

    // Create venue with default hours
    await db.insert(venues).values({
      id: venueId,
      name: 'Hours Test Venue',
      address: '789 Hour St',
      description: null,
      contactPhone: null,
      contactEmail: null,
      defaultOperatingHoursStart: '07:00:00' as any,
      defaultOperatingHoursEnd: '21:00:00' as any,
      defaultHourlyRate: '350000' as any,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const venue = await db.select().from(venues).where(eq(venues.id, venueId))
    expect(venue[0].defaultOperatingHoursStart).toBe('07:00:00')
    expect(venue[0].defaultOperatingHoursEnd).toBe('21:00:00')
  })
})

// ============== ADMIN COURT TESTS ==============

describe('Admin Court Management', () => {
  let venueId: string
  let sportTypeId: string

  afterAll(cleanup)

  beforeEach(async () => {
    // Create prerequisite venue and sport type
    venueId = randomUUID()
    await db.insert(venues).values({
      id: venueId,
      name: 'Test Venue Court',
      address: '123 Test St',
      description: null,
      contactPhone: null,
      contactEmail: null,
      defaultOperatingHoursStart: '06:00:00' as any,
      defaultOperatingHoursEnd: '22:00:00' as any,
      defaultHourlyRate: '400000' as any,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    sportTypeId = randomUUID()
    const uniqueSportName = `TestSport${Date.now()}`
    await db.insert(sportTypes).values({
      id: sportTypeId,
      name: uniqueSportName,
      description: 'A test sport',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  })

  it('should create court with venue and sport association', async () => {
    const courtId = randomUUID()

    await db.insert(courts).values({
      id: courtId,
      venueId,
      sportTypeId,
      name: 'Court A',
      description: 'Professional court',
      hourlyRate: null,
      operatingHoursStart: null,
      operatingHoursEnd: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const created = await db.select().from(courts).where(eq(courts.id, courtId))
    expect(created).toHaveLength(1)
    expect(created[0].venueId).toBe(venueId)
    expect(created[0].sportTypeId).toBe(sportTypeId)
  })

  it('should allow court-level operating hours override', async () => {
    const courtId = randomUUID()

    await db.insert(courts).values({
      id: courtId,
      venueId,
      sportTypeId,
      name: 'Court B',
      description: null,
      hourlyRate: null,
      operatingHoursStart: '08:00:00' as any,
      operatingHoursEnd: '20:00:00' as any,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const court = await db.select().from(courts).where(eq(courts.id, courtId))
    expect(court[0].operatingHoursStart).toBe('08:00:00')
    expect(court[0].operatingHoursEnd).toBe('20:00:00')
  })

  it('should allow court-level pricing override', async () => {
    const courtId = randomUUID()

    await db.insert(courts).values({
      id: courtId,
      venueId,
      sportTypeId,
      name: 'Court C',
      description: null,
      hourlyRate: '500000' as any,
      operatingHoursStart: null,
      operatingHoursEnd: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const court = await db.select().from(courts).where(eq(courts.id, courtId))
    expect(court[0].hourlyRate).toBe('500000')
  })

  it('should support court deactivation', async () => {
    const courtId = randomUUID()

    await db.insert(courts).values({
      id: courtId,
      venueId,
      sportTypeId,
      name: 'Court D',
      description: null,
      hourlyRate: null,
      operatingHoursStart: null,
      operatingHoursEnd: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Deactivate
    await db.update(courts).set({ isActive: false }).where(eq(courts.id, courtId))

    const deactivated = await db.select().from(courts).where(eq(courts.id, courtId))
    expect(deactivated[0].isActive).toBe(false)
  })
})

// ============== FACILITY LINKING TESTS ==============

describe('Facility Management', () => {
  let venueId: string
  let courtId: string
  let facilityId: string
  let sportTypeId: string

  afterAll(cleanup)

  beforeEach(async () => {
    // Create prerequisites
    venueId = randomUUID()
    await db.insert(venues).values({
      id: venueId,
      name: 'Test Venue Facility',
      address: '123 Test St',
      description: null,
      contactPhone: null,
      contactEmail: null,
      defaultOperatingHoursStart: '06:00:00' as any,
      defaultOperatingHoursEnd: '22:00:00' as any,
      defaultHourlyRate: '400000' as any,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    sportTypeId = randomUUID()
    const uniqueSportNameFac = `TestSportFac${Date.now()}`
    await db.insert(sportTypes).values({
      id: sportTypeId,
      name: uniqueSportNameFac,
      description: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    courtId = randomUUID()
    await db.insert(courts).values({
      id: courtId,
      venueId,
      sportTypeId,
      name: 'Test Court',
      description: null,
      hourlyRate: null,
      operatingHoursStart: null,
      operatingHoursEnd: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    facilityId = randomUUID()
    await db.insert(facilities).values({
      id: facilityId,
      name: `Parking${Date.now()}`,
      description: 'Free parking',
      category: 'amenity',
      icon: 'parking',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  })

  it('should link facility to venue', async () => {
    const linkId = randomUUID()

    await db.insert(venueFacilities).values({
      id: linkId,
      venueId,
      facilityId,
      isAvailable: true,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const linked = await db.select().from(venueFacilities).where(eq(venueFacilities.id, linkId))
    expect(linked).toHaveLength(1)
    expect(linked[0].venueId).toBe(venueId)
    expect(linked[0].facilityId).toBe(facilityId)
  })

  it('should link facility to court', async () => {
    const linkId = randomUUID()

    await db.insert(courtFacilities).values({
      id: linkId,
      courtId,
      facilityId,
      isAvailable: true,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const linked = await db.select().from(courtFacilities).where(eq(courtFacilities.id, linkId))
    expect(linked).toHaveLength(1)
    expect(linked[0].courtId).toBe(courtId)
    expect(linked[0].facilityId).toBe(facilityId)
  })

  it('should support facility availability toggling', async () => {
    const linkId = randomUUID()

    await db.insert(venueFacilities).values({
      id: linkId,
      venueId,
      facilityId,
      isAvailable: true,
      notes: 'Available',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Toggle availability
    await db.update(venueFacilities).set({ isAvailable: false }).where(eq(venueFacilities.id, linkId))

    const updated = await db.select().from(venueFacilities).where(eq(venueFacilities.id, linkId))
    expect(updated[0].isAvailable).toBe(false)
  })
})
