import { createServerFn } from '@tanstack/react-start'
import { eq, and } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { venues, courts, facilities, venueFacilities, courtFacilities, users } from '../db/schema'
import { hashPassword } from './password.server'

const getDb = async () => (await import('./db')).db

// ============== VENUE MANAGEMENT ==============

export const createVenueWithDetails = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: {
      name: string
      address: string
      city: string
      phone: string
      hourlyRate: number
      operatingHoursOpen: string
      operatingHoursClose: string
    }) => data
  )
  .handler(async ({ data }) => {
    const { name, address, city, phone, hourlyRate, operatingHoursOpen, operatingHoursClose } = data
    const db = await getDb()

    const venueId = randomUUID()

    await db.insert(venues).values({
      id: venueId,
      name,
      address,
      description: city || null,
      contactPhone: phone || null,
      contactEmail: null,
      defaultOperatingHoursStart: operatingHoursOpen as any,
      defaultOperatingHoursEnd: operatingHoursClose as any,
      defaultHourlyRate: hourlyRate.toString() as any,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return {
      id: venueId,
      name,
      address,
    }
  })

export const updateVenue = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: {
      id: string
      name?: string
      address?: string
      city?: string
      phone?: string
      hourlyRate?: number
      operatingHoursOpen?: string
      operatingHoursClose?: string
    }) => data
  )
  .handler(async ({ data }) => {
    const { id, name, address, hourlyRate, operatingHoursOpen, operatingHoursClose } = data
    const db = await getDb()

    const updates: Record<string, any> = {
      updatedAt: new Date(),
    }

    if (name !== undefined) updates.name = name
    if (address !== undefined) updates.address = address
    if (hourlyRate !== undefined) updates.defaultHourlyRate = hourlyRate.toString() as any
    if (operatingHoursOpen !== undefined) updates.defaultOperatingHoursStart = operatingHoursOpen as any
    if (operatingHoursClose !== undefined) updates.defaultOperatingHoursEnd = operatingHoursClose as any

    await db.update(venues).set(updates).where(eq(venues.id, id))

    return { success: true }
  })

export const getVenue = createServerFn({ method: 'GET' })
  .inputValidator((data: string) => data)
  .handler(async ({ data: venueId }) => {
    const db = await getDb()
    const venue = await db.select().from(venues).where(eq(venues.id, venueId)).limit(1)

    if (venue.length === 0) {
      throw new Error('Venue not found')
    }

    return venue[0]
  })

export const getAllVenues = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  return db.select().from(venues).orderBy(venues.name)
})

export const deactivateVenue = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const db = await getDb()
    await db.update(venues).set({ isActive: false, updatedAt: new Date() }).where(eq(venues.id, data.id))
    return { success: true }
  })

// ============== COURT MANAGEMENT ==============

export const createCourt = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: {
      name: string
      venueId: string
      sportTypeId: string
      hourlyRate?: number
      operatingHoursOpen?: string
      operatingHoursClose?: string
    }) => data
  )
  .handler(async ({ data }) => {
    const { venueId, sportTypeId, name, hourlyRate, operatingHoursOpen, operatingHoursClose } = data
    const db = await getDb()

    const courtId = randomUUID()

    await db.insert(courts).values({
      id: courtId,
      venueId,
      sportTypeId,
      name,
      description: null,
      hourlyRate: hourlyRate ? hourlyRate.toString() : null,
      operatingHoursStart: (operatingHoursOpen as any) || null,
      operatingHoursEnd: (operatingHoursClose as any) || null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return {
      id: courtId,
      name,
      venueId,
      sportTypeId,
  }
})

export const updateCourt = createServerFn({ method: 'POST' })
  .inputValidator((data: {
    courtId: string
    name?: string
    description?: string
    hourlyRate?: number
    operatingHoursStart?: string
    operatingHoursEnd?: string
    isActive?: boolean
  }) => data)
  .handler(async ({ data }) => {
  const { courtId, name, description, hourlyRate, operatingHoursStart, operatingHoursEnd, isActive } = data
  const db = await getDb()

  const updates: Record<string, any> = {
    updatedAt: new Date(),
  }

  if (name !== undefined) updates.name = name
  if (description !== undefined) updates.description = description || null
  if (hourlyRate !== undefined) updates.hourlyRate = hourlyRate ? hourlyRate.toString() : null
  if (operatingHoursStart !== undefined) updates.operatingHoursStart = operatingHoursStart || null
  if (operatingHoursEnd !== undefined) updates.operatingHoursEnd = operatingHoursEnd || null
  if (isActive !== undefined) updates.isActive = isActive

  await db.update(courts).set(updates).where(eq(courts.id, courtId))

  return { success: true }
})

export const getCourt = createServerFn({ method: 'GET' })
  .inputValidator((data: string) => data)
  .handler(async ({ data: courtId }) => {
  const db = await getDb()

  const court = await db.select().from(courts).where(eq(courts.id, courtId)).limit(1)

  if (court.length === 0) {
    throw new Error('Court not found')
  }

  return court[0]
})

export const getCourtsByVenue = createServerFn({ method: 'GET' })
  .inputValidator((data: { venueId: string }) => data)
  .handler(async ({ data }) => {
  const venueId = data.venueId
  const db = await getDb()

  return db.select().from(courts).where(eq(courts.venueId, venueId)).orderBy(courts.name)
})

export const getCourtsBySport = createServerFn({ method: 'GET' })
  .inputValidator((data: string) => data)
  .handler(async ({ data: sportTypeId }) => {
  const db = await getDb()

  return db.select().from(courts).where(eq(courts.sportTypeId, sportTypeId)).orderBy(courts.name)
})

export const deactivateCourt = createServerFn({ method: 'POST' })
  .inputValidator((data: string) => data)
  .handler(async ({ data: courtId }) => {
  const db = await getDb()

  await db.update(courts).set({ isActive: false, updatedAt: new Date() }).where(eq(courts.id, courtId))

  return { success: true }
})

// ============== FACILITY MANAGEMENT ==============

export const linkFacilityToVenue = createServerFn({ method: 'POST' })
  .inputValidator((data: {
    venueId: string
    facilityId: string
    isAvailable?: boolean
    notes?: string
  }) => data)
  .handler(async ({ data }) => {
  const { venueId, facilityId, isAvailable, notes } = data
  const db = await getDb()

  // Check if already linked
  const existing = await db
    .select()
    .from(venueFacilities)
    .where(and(eq(venueFacilities.venueId, venueId), eq(venueFacilities.facilityId, facilityId)))
    .limit(1)

  if (existing.length > 0) {
    throw new Error('Facility already linked to this venue')
  }

  const linkId = randomUUID()

  await db.insert(venueFacilities).values({
    id: linkId,
    venueId,
    facilityId,
    isAvailable: isAvailable !== false,
    notes: notes || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  return { id: linkId, success: true }
})

export const linkFacilityToCourt = createServerFn({ method: 'POST' })
  .inputValidator((data: {
    courtId: string
    facilityId: string
    isAvailable?: boolean
    notes?: string
  }) => data)
  .handler(async ({ data }) => {
  const { courtId, facilityId, isAvailable, notes } = data
  const db = await getDb()

  // Check if already linked
  const existing = await db
    .select()
    .from(courtFacilities)
    .where(and(eq(courtFacilities.courtId, courtId), eq(courtFacilities.facilityId, facilityId)))
    .limit(1)

  if (existing.length > 0) {
    throw new Error('Facility already linked to this court')
  }

  const linkId = randomUUID()

  await db.insert(courtFacilities).values({
    id: linkId,
    courtId,
    facilityId,
    isAvailable: isAvailable !== false,
    notes: notes || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  return { id: linkId, success: true }
})

export const updateFacilityAvailability = createServerFn({ method: 'POST' })
  .inputValidator((data: {
    facilityLinkId: string
    isVenue: boolean
    isAvailable: boolean
  }) => data)
  .handler(async ({ data }) => {
  const { facilityLinkId, isVenue, isAvailable } = data
  const db = await getDb()

  const table = isVenue ? venueFacilities : courtFacilities

  await db.update(table).set({ isAvailable, updatedAt: new Date() }).where(eq(table.id, facilityLinkId))

  return { success: true }
})

export const getVenueFacilities = createServerFn({ method: 'GET' })
  .inputValidator((data: { venueId: string }) => data)
  .handler(async ({ data }) => {
  const venueId = data.venueId
  const db = await getDb()

  const result = await db
    .select({
      id: venueFacilities.id,
      facilityId: venueFacilities.facilityId,
      name: facilities.name,
      category: facilities.category,
      isAvailable: venueFacilities.isAvailable,
      notes: venueFacilities.notes,
    })
    .from(venueFacilities)
    .innerJoin(facilities, eq(venueFacilities.facilityId, facilities.id))
    .where(eq(venueFacilities.venueId, venueId))

  return result
})

export const getCourtFacilities = createServerFn({ method: 'GET' })
  .inputValidator((data: { courtId: string }) => data)
  .handler(async ({ data }) => {
  const courtId = data.courtId
  const db = await getDb()

  const result = await db
    .select({
      id: courtFacilities.id,
      facilityId: courtFacilities.facilityId,
      name: facilities.name,
      category: facilities.category,
      isAvailable: courtFacilities.isAvailable,
      notes: courtFacilities.notes,
    })
    .from(courtFacilities)
    .innerJoin(facilities, eq(courtFacilities.facilityId, facilities.id))
    .where(eq(courtFacilities.courtId, courtId))

  return result
})

export const getAllFacilities = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  return db.select().from(facilities).orderBy(facilities.name)
})

export const unlinkFacilityFromVenue = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const { id } = data
    const db = await getDb()

    await db.delete(venueFacilities).where(eq(venueFacilities.id, id))

    return { success: true }
  })

export const unlinkFacilityFromCourt = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const { id } = data
    const db = await getDb()

    await db.delete(courtFacilities).where(eq(courtFacilities.id, id))

    return { success: true }
  })

export const updateFacilityVenueLink = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: string; isAvailable?: boolean }) => data)
  .handler(async ({ data }) => {
    const { id, isAvailable } = data
    const db = await getDb()

    const updates: Record<string, any> = { updatedAt: new Date() }
    if (isAvailable !== undefined) updates.isAvailable = isAvailable

    await db.update(venueFacilities).set(updates).where(eq(venueFacilities.id, id))

    return { success: true }
  })

export const updateFacilityCourtLink = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: string; isAvailable?: boolean }) => data)
  .handler(async ({ data }) => {
    const { id, isAvailable } = data
    const db = await getDb()

    const updates: Record<string, any> = { updatedAt: new Date() }
    if (isAvailable !== undefined) updates.isAvailable = isAvailable

    await db.update(courtFacilities).set(updates).where(eq(courtFacilities.id, id))

    return { success: true }
  })

// ============== USER MANAGEMENT ==============

export const getUsers = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  return db.select().from(users).orderBy(users.createdAt).execute()
})

export const createUserFn = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: {
      name: string
      email: string
      phone: string
      role?: 'customer' | 'staff' | 'admin'
      password?: string
    }) => data
  )
  .handler(async ({ data }) => {
    const { name, email, phone, role = 'customer', password } = data
    const db = await getDb()

    // Check if email already exists
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
      .execute()

    if (existing.length > 0) {
      throw new Error('User with this email already exists')
    }

    const userId = randomUUID()
    const passwordHash = hashPassword(password || email)

    await db.insert(users).values({
      id: userId,
      name,
      email,
      phone,
      passwordHash,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return {
      id: userId,
      name,
      email,
      phone,
      role,
    }
  })

export const updateUserFn = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: {
      id: string
      name?: string
      phone?: string
      role?: 'customer' | 'staff' | 'admin'
      password?: string
    }) => data
  )
  .handler(async ({ data }) => {
    const { id, name, phone, role, password } = data
    const db = await getDb()

    const updates: Record<string, any> = { updatedAt: new Date() }
    if (name !== undefined) updates.name = name
    if (phone !== undefined) updates.phone = phone
    if (role !== undefined) updates.role = role
    if (password !== undefined) updates.passwordHash = hashPassword(password)

    await db.update(users).set(updates).where(eq(users.id, id)).execute()

    return { success: true }
  })

export const deleteUserFn = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const { id } = data
    const db = await getDb()

    await db.delete(users).where(eq(users.id, id)).execute()

    return { success: true }
  })
