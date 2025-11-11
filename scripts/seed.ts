import 'dotenv/config'
import { randomUUID } from 'crypto'
import { eq } from 'drizzle-orm'
import { db } from '../src/server/db'
import { courts, sportTypes, venues } from '../src/db/schema'

const sportSeeds = [
  { name: 'Basketball', description: 'Indoor and outdoor hoops with FIBA-standard courts.' },
  { name: 'Tennis', description: 'Hardcourt and clay surfaces with modern lighting.' },
  { name: 'Futsal', description: 'Indoor pitches with premium synthetic turf.' },
]

const venueSeeds = [
  {
    name: 'City Sports Complex',
    address: '99 Arena Avenue, Jakarta',
    description: 'Multi-sport facility with premium amenities.',
    contactPhone: '+62 21 1000 555',
    contactEmail: 'info@citysports.id',
    defaultHourlyRate: '40',
  },
  {
    name: 'Riverside Athletic Center',
    address: '8 Riverwalk Street, Bandung',
    description: 'Lights-on indoor courts with lounge access.',
    contactPhone: '+62 22 1111 888',
    contactEmail: 'hello@riverside.id',
    defaultHourlyRate: '35',
  },
]

const courtSeeds = [
  {
    venue: 'City Sports Complex',
    name: 'Basketball Court A',
    sport: 'Basketball',
    description: 'Olympic maple, LED scoreboard, sound system.',
  },
  {
    venue: 'City Sports Complex',
    name: 'Full Pitch',
    sport: 'Futsal',
    description: 'Climate-controlled futsal pitch with edge netting.',
  },
  {
    venue: 'Riverside Athletic Center',
    name: 'Tennis Court 1',
    sport: 'Tennis',
    description: 'Pro-spin surface with ball machine runs.',
  },
]

async function ensureSportTypes() {
  for (const sport of sportSeeds) {
    const existing = await db
      .select({ id: sportTypes.id })
      .from(sportTypes)
      .where(eq(sportTypes.name, sport.name))
      .limit(1)
      .execute()

    if (existing.length === 0) {
      await db.insert(sportTypes).values({
        id: randomUUID(),
        ...sport,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }
  }
}

async function ensureVenues() {
  for (const venue of venueSeeds) {
    const existing = await db
      .select({ id: venues.id })
      .from(venues)
      .where(eq(venues.name, venue.name))
      .limit(1)
      .execute()

    if (existing.length === 0) {
      await db.insert(venues).values({
        id: randomUUID(),
        ...venue,
        defaultOperatingHoursStart: '06:00:00',
        defaultOperatingHoursEnd: '22:00:00',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }
  }
}

async function ensureCourts() {
  for (const court of courtSeeds) {
    const venueRows = await db
      .select({ id: venues.id })
      .from(venues)
      .where(eq(venues.name, court.venue))
      .limit(1)
      .execute()
    const sportRows = await db
      .select({ id: sportTypes.id })
      .from(sportTypes)
      .where(eq(sportTypes.name, court.sport))
      .limit(1)
      .execute()

    const venueRow = venueRows[0]
    const sportRow = sportRows[0]

    if (!venueRow || !sportRow) {
      continue
    }

    const existingCourt = await db
      .select({ id: courts.id })
      .from(courts)
      .where(eq(courts.name, court.name))
      .limit(1)
      .execute()

    if (existingCourt.length === 0) {
      await db.insert(courts).values({
        id: randomUUID(),
        venueId: venueRow.id,
        sportTypeId: sportRow.id,
        name: court.name,
        description: court.description,
        hourlyRate: '40',
      })
    }
  }
}

async function run() {
  console.log('Seeding database...')
  await ensureSportTypes()
  await ensureVenues()
  await ensureCourts()
  console.log('Seed complete')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
