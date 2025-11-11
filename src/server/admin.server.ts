import { createServerFn } from '@tanstack/react-start'
import { eq, and } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { venues, courts, facilities, venueFacilities, courtFacilities } from '../db/schema'

const getDb = async () => (await import('./db')).db

// ============== VENUE MANAGEMENT ==============

export const createVenueWithDetails = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const { name, address, description, contactPhone, contactEmail, defaultOperatingHoursStart, defaultOperatingHoursEnd, defaultHourlyRate } = ctx.data as {
    name: string
    address: string
    description?: string
    contactPhone?: string
    contactEmail?: string
    defaultOperatingHoursStart: string
    defaultOperatingHoursEnd: string
    defaultHourlyRate: number
  }
  const db = await getDb()

  const venueId = randomUUID()

  await db.insert(venues).values({
    id: venueId,
    name,
    address,
    description: description || null,
    contactPhone: contactPhone || null,
    contactEmail: contactEmail || null,
    defaultOperatingHoursStart: defaultOperatingHoursStart as any,
    defaultOperatingHoursEnd: defaultOperatingHoursEnd as any,
    defaultHourlyRate: defaultHourlyRate.toString() as any,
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

export const updateVenue = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const { venueId, name, address, description, contactPhone, contactEmail, defaultOperatingHoursStart, defaultOperatingHoursEnd, defaultHourlyRate } = ctx.data as {
    venueId: string
    name: string
    address: string
    description?: string
    contactPhone?: string
    contactEmail?: string
    defaultOperatingHoursStart?: string
    defaultOperatingHoursEnd?: string
    defaultHourlyRate?: number
  }
  const db = await getDb()

  const updates: Record<string, any> = {
    name,
    address,
    updatedAt: new Date(),
  }

  if (description !== undefined) updates.description = description || null
  if (contactPhone !== undefined) updates.contactPhone = contactPhone || null
  if (contactEmail !== undefined) updates.contactEmail = contactEmail || null
  if (defaultOperatingHoursStart !== undefined) updates.defaultOperatingHoursStart = defaultOperatingHoursStart as any
  if (defaultOperatingHoursEnd !== undefined) updates.defaultOperatingHoursEnd = defaultOperatingHoursEnd as any
  if (defaultHourlyRate !== undefined) updates.defaultHourlyRate = defaultHourlyRate.toString() as any

  await db.update(venues).set(updates).where(eq(venues.id, venueId))

  return { success: true }
})

export const getVenue = createServerFn({ method: 'GET' }).handler(async (ctx: any) => {
  const venueId = ctx.data as string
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

export const deactivateVenue = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const venueId = ctx.data as string
  const db = await getDb()

  await db.update(venues).set({ isActive: false, updatedAt: new Date() }).where(eq(venues.id, venueId))

  return { success: true }
})

// ============== COURT MANAGEMENT ==============

export const createCourt = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const { venueId, sportTypeId, name, description, hourlyRate, operatingHoursStart, operatingHoursEnd } = ctx.data as {
    venueId: string
    sportTypeId: string
    name: string
    description?: string
    hourlyRate?: number
    operatingHoursStart?: string
    operatingHoursEnd?: string
  }
  const db = await getDb()

  const courtId = randomUUID()

  await db.insert(courts).values({
    id: courtId,
    venueId,
    sportTypeId,
    name,
    description: description || null,
    hourlyRate: hourlyRate ? hourlyRate.toString() : null,
    operatingHoursStart: (operatingHoursStart as any) || null,
    operatingHoursEnd: (operatingHoursEnd as any) || null,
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

export const updateCourt = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const { courtId, name, description, hourlyRate, operatingHoursStart, operatingHoursEnd, isActive } = ctx.data as {
    courtId: string
    name?: string
    description?: string
    hourlyRate?: number
    operatingHoursStart?: string
    operatingHoursEnd?: string
    isActive?: boolean
  }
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

export const getCourt = createServerFn({ method: 'GET' }).handler(async (ctx: any) => {
  const courtId = ctx.data as string
  const db = await getDb()

  const court = await db.select().from(courts).where(eq(courts.id, courtId)).limit(1)

  if (court.length === 0) {
    throw new Error('Court not found')
  }

  return court[0]
})

export const getCourtsByVenue = createServerFn({ method: 'GET' }).handler(async (ctx: any) => {
  const venueId = ctx.data as string
  const db = await getDb()

  return db.select().from(courts).where(eq(courts.venueId, venueId)).orderBy(courts.name)
})

export const getCourtsBySport = createServerFn({ method: 'GET' }).handler(async (ctx: any) => {
  const sportTypeId = ctx.data as string
  const db = await getDb()

  return db.select().from(courts).where(eq(courts.sportTypeId, sportTypeId)).orderBy(courts.name)
})

export const deactivateCourt = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const courtId = ctx.data as string
  const db = await getDb()

  await db.update(courts).set({ isActive: false, updatedAt: new Date() }).where(eq(courts.id, courtId))

  return { success: true }
})

// ============== FACILITY MANAGEMENT ==============

export const linkFacilityToVenue = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const { venueId, facilityId, isAvailable, notes } = ctx.data as {
    venueId: string
    facilityId: string
    isAvailable?: boolean
    notes?: string
  }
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

export const linkFacilityToCourt = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const { courtId, facilityId, isAvailable, notes } = ctx.data as {
    courtId: string
    facilityId: string
    isAvailable?: boolean
    notes?: string
  }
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

export const updateFacilityAvailability = createServerFn({ method: 'POST' }).handler(async (ctx: any) => {
  const { facilityLinkId, isVenue, isAvailable } = ctx.data as {
    facilityLinkId: string
    isVenue: boolean
    isAvailable: boolean
  }
  const db = await getDb()

  const table = isVenue ? venueFacilities : courtFacilities

  await db.update(table).set({ isAvailable, updatedAt: new Date() }).where(eq(table.id, facilityLinkId))

  return { success: true }
})

export const getVenueFacilities = createServerFn({ method: 'GET' }).handler(async (ctx: any) => {
  const venueId = ctx.data as string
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

export const getCourtFacilities = createServerFn({ method: 'GET' }).handler(async (ctx: any) => {
  const courtId = ctx.data as string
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
