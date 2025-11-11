import { createServerFn } from '@tanstack/react-start'
import { eq, and, gte, lte, sql, count } from 'drizzle-orm'
import { bookings, payments, courts, venues, users } from '../db/schema'

const getDb = async () => (await import('./db')).db

// ============== DASHBOARD STATISTICS ==============

export const getDashboardStats = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const endOfToday = new Date(today)
  endOfToday.setHours(23, 59, 59, 999)

  try {
    // Get total counts
    const [
      venueStats,
      courtStats,
      userStats,
      bookingStats,
      paymentStats,
      todayBookings,
      pendingPayments,
      completedPayments,
    ] = await Promise.all([
      db.select({ count: count() }).from(venues).where(eq(venues.isActive, true)),
      db.select({ count: count() }).from(courts).where(eq(courts.isActive, true)),
      db.select({ count: count() }).from(users).where(eq(users.role, 'customer')),
      db.select({ count: count() }).from(bookings).where(eq(bookings.status, 'confirmed')),
      db.select({ count: count() }).from(payments).where(eq(payments.status, 'completed')),
      db.select({ count: count() })
        .from(bookings)
        .where(
          and(
            eq(bookings.status, 'confirmed'),
            gte(bookings.bookingDate, today.toISOString().split('T')[0] as any),
            lte(bookings.bookingDate, endOfToday.toISOString().split('T')[0] as any)
          )
        ),
      db.select({ count: count() }).from(payments).where(eq(payments.status, 'pending')),
      db.select({ totalAmount: sql<string>`SUM(CAST(amount AS DECIMAL(10,2)))` })
        .from(payments)
        .where(eq(payments.status, 'completed')),
    ])

    return {
      totalVenues: venueStats[0]?.count || 0,
      totalCourts: courtStats[0]?.count || 0,
      totalCustomers: userStats[0]?.count || 0,
      confirmedBookings: bookingStats[0]?.count || 0,
      completedPayments: paymentStats[0]?.count || 0,
      todayBookings: todayBookings[0]?.count || 0,
      pendingPayments: pendingPayments[0]?.count || 0,
      totalRevenue: completedPayments[0]?.totalAmount ? parseFloat(completedPayments[0].totalAmount) : 0,
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return {
      totalVenues: 0,
      totalCourts: 0,
      totalCustomers: 0,
      confirmedBookings: 0,
      completedPayments: 0,
      todayBookings: 0,
      pendingPayments: 0,
      totalRevenue: 0,
    }
  }
})

// Get bookings per day for the last 30 days
export const getBookingsTrendData = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  const today = new Date()
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  try {
    const result = await db
      .select({
        date: bookings.bookingDate,
        count: count(),
      })
      .from(bookings)
      .where(
        and(
          gte(bookings.bookingDate, thirtyDaysAgo.toISOString().split('T')[0] as any),
          lte(bookings.bookingDate, today.toISOString().split('T')[0] as any),
          eq(bookings.status, 'confirmed')
        )
      )
      .groupBy(bookings.bookingDate)
      .orderBy(bookings.bookingDate)

    return result.map((row: any) => ({
      date: row.date,
      bookings: row.count,
    }))
  } catch (error) {
    console.error('Error fetching bookings trend:', error)
    return []
  }
})

// Get revenue trend data for the last 30 days
export const getRevenueTrendData = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  const today = new Date()
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  try {
    const result = await db
      .select({
        date: sql<string>`DATE(${payments.createdAt})`,
        revenue: sql<string>`SUM(CAST(amount AS DECIMAL(10,2)))`,
      })
      .from(payments)
      .where(
        and(
          gte(payments.createdAt, thirtyDaysAgo),
          lte(payments.createdAt, today),
          eq(payments.status, 'completed')
        )
      )
      .groupBy(sql<string>`DATE(${payments.createdAt})`)
      .orderBy(sql<string>`DATE(${payments.createdAt})`)

    return result.map((row: any) => ({
      date: row.date,
      revenue: parseFloat(row.revenue || 0),
    }))
  } catch (error) {
    console.error('Error fetching revenue trend:', error)
    return []
  }
})

// Get booking status breakdown
export const getBookingStatusBreakdown = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()

  try {
    const result = await db
      .select({
        status: bookings.status,
        count: count(),
      })
      .from(bookings)
      .groupBy(bookings.status)

    return result.map((row: any) => ({
      status: row.status || 'unknown',
      count: row.count,
    }))
  } catch (error) {
    console.error('Error fetching booking status breakdown:', error)
    return []
  }
})

// Get payment method breakdown
export const getPaymentMethodBreakdown = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()

  try {
    const result = await db
      .select({
        method: payments.method,
        count: count(),
        total: sql<string>`SUM(CAST(amount AS DECIMAL(10,2)))`,
      })
      .from(payments)
      .where(eq(payments.status, 'completed'))
      .groupBy(payments.method)

    return result.map((row: any) => ({
      method: row.method || 'unknown',
      count: row.count,
      total: parseFloat(row.total || 0),
    }))
  } catch (error) {
    console.error('Error fetching payment method breakdown:', error)
    return []
  }
})

// Get top courts by bookings
export const getTopCourtsByBookings = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()

  try {
    const result = await db
      .select({
        courtId: bookings.courtId,
        courtName: courts.name,
        venueName: venues.name,
        bookingCount: count(),
      })
      .from(bookings)
      .innerJoin(courts, eq(bookings.courtId, courts.id))
      .innerJoin(venues, eq(courts.venueId, venues.id))
      .where(eq(bookings.status, 'confirmed'))
      .groupBy(bookings.courtId, courts.name, venues.name)
      .orderBy(sql`count(*) DESC`)
      .limit(5)

    return result.map((row: any) => ({
      courtId: row.courtId,
      courtName: row.courtName,
      venueName: row.venueName,
      bookingCount: row.bookingCount,
    }))
  } catch (error) {
    console.error('Error fetching top courts:', error)
    return []
  }
})

// Get top venues by bookings
export const getTopVenuesByBookings = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()

  try {
    const result = await db
      .select({
        venueId: venues.id,
        venueName: venues.name,
        bookingCount: count(),
      })
      .from(bookings)
      .innerJoin(courts, eq(bookings.courtId, courts.id))
      .innerJoin(venues, eq(courts.venueId, venues.id))
      .where(eq(bookings.status, 'confirmed'))
      .groupBy(venues.id, venues.name)
      .orderBy(sql`count(*) DESC`)
      .limit(5)

    return result.map((row: any) => ({
      venueId: row.venueId,
      venueName: row.venueName,
      bookingCount: row.bookingCount,
    }))
  } catch (error) {
    console.error('Error fetching top venues:', error)
    return []
  }
})
