import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { courts, sportTypes, venues } from '../db/schema'

const getDb = async () => (await import('./db')).db

export const getMasterData = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  const [sportList, venueList, courtList] = await Promise.all([
    db.select().from(sportTypes).orderBy(sportTypes.name).limit(20),
    db.select().from(venues).orderBy(venues.name).limit(20),
    db.select().from(courts).orderBy(courts.name).limit(20),
  ])
  return {
    sportTypes: sportList,
    venues: venueList,
    courts: courtList,
  }
})

export const getSportTypes = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  return db.select().from(sportTypes).orderBy(sportTypes.name)
})

export const createSportType = createServerFn({ method: 'POST' }).handler(async ({ data }: { data: { name: string; description?: string } }) => {
  const db = await getDb()
  await db.insert(sportTypes).values({
    name: data.name,
    description: data.description ?? null,
  })
  return db.select({ id: sportTypes.id }).from(sportTypes).where(eq(sportTypes.name, data.name)).limit(1)
})

export const getCourts = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  return db.select().from(courts).orderBy(courts.name)
})

export const createVenue = createServerFn({ method: 'POST' }).handler(async ({ data }: { data: { name: string; address: string; description?: string; defaultHourlyRate: number } }) => {
  const db = await getDb()
  await db.insert(venues).values({
    name: data.name,
    address: data.address,
    description: data.description ?? null,
    defaultHourlyRate: data.defaultHourlyRate,
  })
  return { success: true }
})
