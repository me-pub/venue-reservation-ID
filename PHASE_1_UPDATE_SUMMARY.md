# Phase 1 - Epic 2 Database Update Summary

## Overview
The database structure has been successfully aligned with the complete data model specified in `data-model.md`. All required entities, relationships, and constraints have been implemented with comprehensive seed data for testing.

## ✅ Changes Made

### 1. **Schema Updates** (`src/db/schema.ts`)
Complete restructuring to match the data model specification:

#### Master Data Tables
- **sportTypes**: Sport types (Basketball, Tennis, Futsal, Badminton, Squash)
  - Added unique constraint on name
  
- **venues**: Physical locations
  - Added `is_active` boolean column
  - Corrected `default_hourly_rate` to use string default '0'
  - Proper foreign key relationships
  
- **courts**: Individual sports courts
  - Foreign keys to venues and sport_types
  - Optional hourly_rate override
  - Optional operating hours override

#### Facility Management (NEW)
- **facilities**: Master list of amenities, services, and equipment
  - Categories: 'amenity', 'service', 'equipment'
  - Examples: Parking, Showers, WiFi, Equipment Rental, Lighting, etc.
  
- **venue_facilities**: Junction table linking venues to facilities
  - Tracks facility availability per venue
  
- **court_facilities**: Junction table linking courts to facilities
  - Tracks facility availability per court

#### User Management (NEW)
- **users**: Customer, staff, and admin accounts
  - Roles: 'customer', 'staff', 'admin'
  - Support for admin-created users via `created_by_id`
  - Unique email constraint

#### Booking & Payment Management (NEW)
- **bookings**: Court reservations
  - Fields: user_id, court_id, booking_date, start_time, end_time
  - Duration in hours, total_price
  - Status: 'pending', 'confirmed', 'cancelled', 'completed'
  - Foreign keys enforcing referential integrity
  
- **payments**: Payment transactions
  - Methods: 'cash', 'credit_card', 'debit_card', 'e_wallet', 'bank_transfer'
  - Status: 'pending', 'completed', 'failed', 'refunded'
  - Optional transaction_id for payment provider integration

### 2. **Type Exports**
Added TypeScript type exports for all new entities:
```typescript
export type Facility = InferModel<typeof facilities>
export type VenueFacility = InferModel<typeof venueFacilities>
export type CourtFacility = InferModel<typeof courtFacilities>
export type User = InferModel<typeof users>
export type Booking = InferModel<typeof bookings>
export type Payment = InferModel<typeof payments>
```

### 3. **Database Migration**
Generated migration file: `drizzle/0001_sad_toad_men.sql`
- Creates all 9 tables with proper constraints
- Adds foreign key relationships
- Creates unique indexes
- Applied successfully to MySQL database

### 4. **Comprehensive Seed Data** (`scripts/seed.ts`)
Populated database with realistic test data:

#### Sport Types (5 records)
- Basketball
- Tennis
- Futsal
- Badminton
- Squash

#### Venues (3 records)
1. **City Sports Complex** (Jakarta)
   - Multiple courts: Basketball (2), Futsal, Badminton
   - 5 facilities
   
2. **Riverside Athletic Center** (Bandung)
   - Multiple courts: Tennis (2), Squash
   - 5 facilities
   
3. **Champions Arena** (Surabaya)
   - Tournament-grade facility
   - Basketball, Badminton courts
   - 5 facilities

#### Courts (9 records)
Professional quality courts with detailed descriptions and pricing (400,000 - 500,000 IDR/hour)

#### Facilities (12 records)
Across 3 categories:
- **Amenities** (6): Parking, Showers, Lockers, Cafeteria, WiFi, Restrooms, Air Conditioning
- **Services** (3): Equipment Rental, First Aid, WiFi
- **Equipment** (3): Lighting, Scoreboard, Seating

#### Users (8 records)
- 1 Admin account
- 2 Staff accounts
- 5 Customer accounts with realistic data

#### Bookings (7 records)
Sample bookings for the next 7 days with:
- Various customers and courts
- Different sports
- Confirmed and pending statuses
- Duration: 1-2 hours
- Total pricing calculated based on hourly rates

#### Payments (7 records)
- Corresponding payment records for all bookings
- Cash payment method (default)
- Mix of completed and pending statuses

## 📊 Database Schema Diagram

```
┌─────────────────────────────────────────────────────────┐
│           Master Data                                   │
├─────────────────────────────────────────────────────────┤
│ sport_types  venues  ◄──────┐                           │
└────┬──────────┬─────────────┤                           │
     │          │             │                           │
     │      courts ──────────┘                            │
     │          │                                         │
     └──────────┼─────────────────┬──────────────────┐   │
                │                 │                  │   │
         ┌──────▼─────┐   ┌───────▼──────┐  ┌──────▼──┐  │
         │ Facility   │   │ venueFacility│  │courtFac │  │
         │Management  │   │ (junction)   │  │ility   │  │
         └────────────┘   └──────────────┘  └────────┘  │
                                                         │
┌─────────────────────────────────────────────────────────┤
│           Operational Data                              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  users ─────────────┐                                  │
│    │                │                                  │
│    ▼                ▼                                  │
│  bookings ◄────── courts                              │
│    │                                                   │
│    ▼                                                   │
│  payments                                             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## 🔑 Key Features Implemented

### ✅ Data Integrity
- Foreign key constraints on all relationships
- Unique constraints on email and names
- Required fields properly marked as NOT NULL
- Auto-generated timestamps (created_at, updated_at)

### ✅ Business Logic Support
- Role-based user system (customer, staff, admin)
- Booking status tracking (pending → confirmed → completed/cancelled)
- Payment tracking with multiple methods and statuses
- Facility management per venue and per court

### ✅ Extensibility
- Support for future payment integrations via transaction_id
- Multiple payment methods pre-defined
- Facility categories for flexible amenity management
- Court-specific pricing overrides

## 📈 Seed Data Statistics

| Entity | Count | Status |
|--------|-------|--------|
| Sport Types | 5 | ✅ Created |
| Venues | 3 | ✅ Created |
| Courts | 9 | ✅ Created |
| Facilities | 12 | ✅ Created |
| Venue-Facility Links | 15 | ✅ Created |
| Court-Facility Links | 9 | ✅ Created |
| Users | 8 | ✅ Created |
| Bookings | 7 | ✅ Created |
| Payments | 7 | ✅ Created |
| **TOTAL** | **75** | ✅ **All Data Seeded** |

## 🚀 Testing the Setup

### Run Database Migrations
```bash
pnpm db:migrate
```

### Seed the Database
```bash
pnpm db:seed
```

### Verify Data (Using Prisma Studio or MySQL CLI)
```bash
# Example: Check venues
SELECT v.name, COUNT(c.id) as court_count 
FROM venues v 
LEFT JOIN courts c ON v.id = c.venue_id 
GROUP BY v.id;

# Example: Check bookings for next 7 days
SELECT b.*, u.name, c.name as court_name, v.name as venue_name
FROM bookings b
JOIN users u ON b.user_id = u.id
JOIN courts c ON b.court_id = c.id
JOIN venues v ON c.venue_id = v.id
ORDER BY b.booking_date;
```

## 📝 Data Model Alignment

### ✅ Implemented from data-model.md
- [x] SportType entity with active status
- [x] User with role-based access (customer/staff/admin)
- [x] Venue with operating hours and default pricing
- [x] Court with venue and sport type relationships
- [x] Facility management system (amenities/services/equipment)
- [x] Booking system with all required fields
- [x] Payment system with multiple methods
- [x] All foreign key relationships
- [x] All business rule constraints

### ✅ Test Data for Phase 1 Testing
- [x] Multiple venues with realistic configurations
- [x] Various sports and courts
- [x] Complete facility setup
- [x] Admin, staff, and customer accounts
- [x] Sample bookings with confirmed/pending status
- [x] Payment records

## 🔄 Next Steps (Phase 1 - Remaining Tasks)

1. **CRUD Server Functions** - Create API functions for:
   - SportType operations
   - Venue operations
   - Court operations
   - User creation/management
   - Booking creation/management

2. **Availability Check Logic** - Implement functions to:
   - Check for overlapping bookings
   - Apply operating hours restrictions
   - Calculate available time slots

3. **Integration with Frontend** - Connect to:
   - Master data display
   - Booking interface
   - Admin dashboard

## 💾 Files Modified/Created

### Modified
- `src/db/schema.ts` - Complete schema restructure with all 9 tables
- `scripts/seed.ts` - Comprehensive seed data for testing

### Generated
- `drizzle/0001_sad_toad_men.sql` - Migration file (auto-generated)
- `drizzle/meta/0001_snapshot.json` - Migration metadata (auto-generated)

## ✨ Summary

The database foundation for the venue-court booking system is now complete and fully aligned with the data model specification. All tables, relationships, and constraints are in place. Comprehensive seed data has been created to support testing and development of the booking system and admin functionality in Phase 2.

**Status**: ✅ Ready for Phase 2 (Admin Dashboard & Venue Management) or API Development
