import { mysqlTable, varchar, text, boolean, decimal, timestamp, time, date, mysqlEnum, int, foreignKey, uniqueIndex } from 'drizzle-orm/mysql-core'
import { sql } from 'drizzle-orm/sql'
import type { InferModel } from 'drizzle-orm'

// Images Management
export const images = mysqlTable('images', {
  id: varchar('id', { length: 36 }).primaryKey(),
  entityType: mysqlEnum('entity_type', ['venue', 'court']).notNull(),
  entityId: varchar('entity_id', { length: 36 }).notNull(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  filePath: varchar('file_path', { length: 512 }).notNull(),
  mimeType: varchar('mime_type', { length: 64 }).notNull(),
  fileSize: int('file_size').notNull(),
  displayOrder: int('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
})

export const sportTypes = mysqlTable('sport_types', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 64 }).notNull().unique(),
  description: text('description'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
})

export const venues = mysqlTable('venues', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 128 }).notNull(),
  address: text('address').notNull(),
  description: text('description'),
  contactPhone: varchar('contact_phone', { length: 32 }),
  contactEmail: varchar('contact_email', { length: 128 }),
  defaultOperatingHoursStart: time('default_operating_hours_start').notNull().default('06:00:00'),
  defaultOperatingHoursEnd: time('default_operating_hours_end').notNull().default('22:00:00'),
  defaultHourlyRate: decimal('default_hourly_rate', { precision: 10, scale: 2 }).notNull().default('0'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
})

export const courts = mysqlTable('courts', {
  id: varchar('id', { length: 36 }).primaryKey(),
  venueId: varchar('venue_id', { length: 36 }).notNull(),
  sportTypeId: varchar('sport_type_id', { length: 36 }).notNull(),
  name: varchar('name', { length: 128 }).notNull(),
  description: text('description'),
  hourlyRate: decimal('hourly_rate', { precision: 10, scale: 2 }),
  operatingHoursStart: time('operating_hours_start'),
  operatingHoursEnd: time('operating_hours_end'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
}, (table) => ({
  venueIdIdx: foreignKey({ columns: [table.venueId], foreignColumns: [venues.id] }),
  sportTypeIdIdx: foreignKey({ columns: [table.sportTypeId], foreignColumns: [sportTypes.id] }),
}))

// Facility Management
export const facilities = mysqlTable('facilities', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 128 }).notNull().unique(),
  description: text('description'),
  category: mysqlEnum('category', ['amenity', 'service', 'equipment']).notNull(),
  icon: varchar('icon', { length: 64 }),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
})

export const venueFacilities = mysqlTable('venue_facilities', {
  id: varchar('id', { length: 36 }).primaryKey(),
  venueId: varchar('venue_id', { length: 36 }).notNull(),
  facilityId: varchar('facility_id', { length: 36 }).notNull(),
  isAvailable: boolean('is_available').notNull().default(true),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
}, (table) => ({
  venueIdIdx: foreignKey({ columns: [table.venueId], foreignColumns: [venues.id] }),
  facilityIdIdx: foreignKey({ columns: [table.facilityId], foreignColumns: [facilities.id] }),
}))

export const courtFacilities = mysqlTable('court_facilities', {
  id: varchar('id', { length: 36 }).primaryKey(),
  courtId: varchar('court_id', { length: 36 }).notNull(),
  facilityId: varchar('facility_id', { length: 36 }).notNull(),
  isAvailable: boolean('is_available').notNull().default(true),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
}, (table) => ({
  courtIdIdx: foreignKey({ columns: [table.courtId], foreignColumns: [courts.id] }),
  facilityIdIdx: foreignKey({ columns: [table.facilityId], foreignColumns: [facilities.id] }),
}))

// User Management
export const users = mysqlTable('users', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 128 }).notNull(),
  email: varchar('email', { length: 128 }).notNull().unique(),
  phone: varchar('phone', { length: 32 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull().default(''),
  role: mysqlEnum('role', ['customer', 'staff', 'admin']).notNull().default('customer'),
  createdById: varchar('created_by_id', { length: 36 }),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
}, (table) => ({
  createdByIdIdx: foreignKey({ columns: [table.createdById], foreignColumns: [table.id] }),
  emailIdx: uniqueIndex('email_idx').on(table.email),
}))

// Booking Management
export const bookings = mysqlTable('bookings', {
  id: varchar('id', { length: 36 }).primaryKey(),
  userId: varchar('user_id', { length: 36 }).notNull(),
  courtId: varchar('court_id', { length: 36 }).notNull(),
  bookingDate: date('booking_date').notNull(),
  startTime: time('start_time').notNull(),
  endTime: time('end_time').notNull(),
  durationHours: int('duration_hours').notNull(),
  totalPrice: decimal('total_price', { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum('status', ['pending', 'confirmed', 'cancelled', 'completed']).notNull().default('pending'),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
}, (table) => ({
  userIdIdx: foreignKey({ columns: [table.userId], foreignColumns: [users.id] }),
  courtIdIdx: foreignKey({ columns: [table.courtId], foreignColumns: [courts.id] }),
}))

// Payment Management
export const payments = mysqlTable('payments', {
  id: varchar('id', { length: 36 }).primaryKey(),
  bookingId: varchar('booking_id', { length: 36 }).notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('IDR'),
  method: mysqlEnum('method', ['cash', 'credit_card', 'debit_card', 'e_wallet', 'bank_transfer']).notNull(),
  status: mysqlEnum('status', ['pending', 'completed', 'failed', 'refunded']).notNull().default('pending'),
  transactionId: varchar('transaction_id', { length: 128 }),
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
  updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
}, (table) => ({
  bookingIdIdx: foreignKey({ columns: [table.bookingId], foreignColumns: [bookings.id] }),
}))

// Type Exports
export type Image = InferModel<typeof images>
export type SportType = InferModel<typeof sportTypes>
export type Venue = InferModel<typeof venues>
export type Court = InferModel<typeof courts>
export type Facility = InferModel<typeof facilities>
export type VenueFacility = InferModel<typeof venueFacilities>
export type CourtFacility = InferModel<typeof courtFacilities>
export type User = InferModel<typeof users>
export type Booking = InferModel<typeof bookings>
export type Payment = InferModel<typeof payments>