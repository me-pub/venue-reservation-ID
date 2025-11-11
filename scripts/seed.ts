import 'dotenv/config'
import { randomUUID } from 'crypto'
import { eq } from 'drizzle-orm'
import { db } from '../src/server/db'
import { courts, sportTypes, venues, facilities, venueFacilities, courtFacilities, users } from '../src/db/schema'
import { hashPassword } from '../src/server/password.server'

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

const facilitySeeds = [
  // Amenities
  { name: 'Free WiFi', description: 'High-speed internet access throughout the venue', category: 'amenity' as const, icon: '📡' },
  { name: 'Lounge Area', description: 'Comfortable waiting and relaxation area', category: 'amenity' as const, icon: '🛋️' },
  { name: 'Air Conditioning', description: 'Climate-controlled environment', category: 'amenity' as const, icon: '❄️' },
  { name: 'Parking', description: 'Ample free parking available', category: 'amenity' as const, icon: '🅿️' },
  { name: 'Changing Rooms', description: 'Clean and spacious changing facilities', category: 'amenity' as const, icon: '🚪' },
  
  // Services
  { name: 'Coach Available', description: 'Professional coaching services', category: 'service' as const, icon: '👨‍🏫' },
  { name: 'Food & Beverage', description: 'Cafe and refreshment station', category: 'service' as const, icon: '🍕' },
  { name: 'Equipment Rental', description: 'Sports equipment rental available', category: 'service' as const, icon: '🎽' },
  { name: 'Pro Shop', description: 'On-site sports shop', category: 'service' as const, icon: '🛍️' },
  
  // Equipment
  { name: 'Scoreboard', description: 'Electronic scoreboard with timers', category: 'equipment' as const, icon: '📊' },
  { name: 'Sound System', description: 'Professional audio setup', category: 'equipment' as const, icon: '🔊' },
  { name: 'Lighting System', description: 'LED lighting for night play', category: 'equipment' as const, icon: '💡' },
  { name: 'Ball Machine', description: 'Automated ball serving machine', category: 'equipment' as const, icon: '⚙️' },
  { name: 'Training Equipment', description: 'Various training tools and gear', category: 'equipment' as const, icon: '🏋️' },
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

async function ensureFacilities() {
  for (const facility of facilitySeeds) {
    const existing = await db
      .select({ id: facilities.id })
      .from(facilities)
      .where(eq(facilities.name, facility.name))
      .limit(1)
      .execute()

    if (existing.length === 0) {
      await db.insert(facilities).values({
        id: randomUUID(),
        name: facility.name,
        description: facility.description,
        category: facility.category,
        icon: facility.icon,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      console.log(`✓ Created facility: ${facility.name}`)
    }
  }
}

async function ensureVenueFacilities() {
  // Get all venues and facilities
  const allVenues = await db.select().from(venues).execute()
  const allFacilities = await db.select().from(facilities).execute()

  // For each venue, add some facilities
  for (const venue of allVenues) {
    // Add: WiFi, Lounge, AC, Parking, Changing Rooms (amenities)
    const amenityFacilities = allFacilities.filter(f => f.category === 'amenity')
    for (const facility of amenityFacilities) {
      const existing = await db
        .select()
        .from(venueFacilities)
        .where(eq(venueFacilities.venueId, venue.id))
        .execute()

      const alreadyLinked = existing.some(vf => vf.facilityId === facility.id)
      if (!alreadyLinked) {
        await db.insert(venueFacilities).values({
          id: randomUUID(),
          venueId: venue.id,
          facilityId: facility.id,
          isAvailable: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      }
    }
    
    // Add some service facilities
    const serviceFacilities = allFacilities.filter(f => f.category === 'service').slice(0, 3)
    for (const facility of serviceFacilities) {
      const existing = await db
        .select()
        .from(venueFacilities)
        .where(eq(venueFacilities.venueId, venue.id))
        .execute()

      const alreadyLinked = existing.some(vf => vf.facilityId === facility.id)
      if (!alreadyLinked) {
        await db.insert(venueFacilities).values({
          id: randomUUID(),
          venueId: venue.id,
          facilityId: facility.id,
          isAvailable: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      }
    }
  }
  console.log('✓ Added facilities to venues')
}

async function ensureCourtFacilities() {
  // Get all courts and facilities
  const allCourts = await db.select().from(courts).execute()
  const allFacilities = await db.select().from(facilities).execute()

  // For each court, add some equipment facilities
  for (const court of allCourts) {
    const equipmentFacilities = allFacilities.filter(f => f.category === 'equipment').slice(0, 3)
    for (const facility of equipmentFacilities) {
      const existing = await db
        .select()
        .from(courtFacilities)
        .where(eq(courtFacilities.courtId, court.id))
        .execute()

      const alreadyLinked = existing.some(cf => cf.facilityId === facility.id)
      if (!alreadyLinked) {
        await db.insert(courtFacilities).values({
          id: randomUUID(),
          courtId: court.id,
          facilityId: facility.id,
          isAvailable: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      }
    }
  }
  console.log('✓ Added facilities to courts')
}

async function ensureUsers() {
  const testUsers = [
    { name: 'Admin User', email: 'admin@example.com', phone: '+62 812 0000 0001', role: 'admin' as const },
    { name: 'Staff User', email: 'staff@example.com', phone: '+62 812 0000 0002', role: 'staff' as const },
    { name: 'John Doe', email: 'john@example.com', phone: '+62 812 0000 0003', role: 'customer' as const },
    { name: 'Jane Smith', email: 'jane@example.com', phone: '+62 812 0000 0004', role: 'customer' as const },
  ]

  for (const user of testUsers) {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, user.email))
      .limit(1)
      .execute()

    if (existing.length === 0) {
      await db.insert(users).values({
        id: randomUUID(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        passwordHash: hashPassword(user.email), // Password defaults to email
        role: user.role,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      console.log(`✓ Created user: ${user.email}`)
    }
  }
}

async function run() {
  console.log('Seeding database...')
  await ensureSportTypes()
  await ensureVenues()
  await ensureCourts()
  await ensureFacilities()
  await ensureVenueFacilities()
  await ensureCourtFacilities()
  await ensureUsers()
  console.log('✅ Seed complete!')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
