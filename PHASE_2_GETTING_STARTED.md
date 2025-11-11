# Phase 2: Authentication & Admin Basics - Getting Started

## Overview

Phase 2 is focused on implementing user authentication with role-based access control (RBAC) and building the admin dashboard for venue and court management. This phase has a comprehensive test suite with **141 passing tests** covering all business logic.

## What's Already Done (Phase 1)

✅ **Database Foundation**
- All 9 database tables created (SportType, Venue, Court, User, Booking, Payment, Facility, VenueFacility, CourtFacility)
- Complete schema with proper relationships and foreign keys
- 2 migration files applied successfully
- Seed data with realistic test data

✅ **Server Functions**
- Basic CRUD operations for master data
- Database connection established
- Drizzle ORM fully configured

✅ **Comprehensive Testing**
- 141 tests covering booking validation, user management, facilities, payments, and schema
- All tests passing

## Phase 2 Main Goals

### Goal 1: Authentication System
- [ ] User login/logout
- [ ] Session management
- [ ] Role-based route protection
- [ ] OAuth preparation (Google/Azure ready)

### Goal 2: Admin Dashboard
- [ ] Admin dashboard layout
- [ ] Venue CRUD operations
- [ ] Court CRUD operations
- [ ] Admin UI pages

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      React Frontend                              │
│  (TanStack Router for navigation, Tailwind CSS for styling)      │
└────────────────────┬────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────────┐
│         TanStack Start Server Functions (Phase 2 Focus)          │
│  - Authentication middleware                                     │
│  - Session management                                            │
│  - Admin CRUD operations                                         │
│  - Role-based guards                                             │
└────────────────────┬────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────────┐
│            Drizzle ORM + MySQL Database (Phase 1 ✅)             │
│  - 9 tables with relationships                                   │
│  - All queries type-safe                                         │
│  - Migrations tracked                                            │
└─────────────────────────────────────────────────────────────────┘
```

## Quick Start for Phase 2 Development

### 1. Understand Current Test Structure

The test suite demonstrates all business logic that needs to be protected:

```bash
# View test summary
pnpm test

# Run specific test file
pnpm test tests/booking-validation.test.ts
```

**Test Categories:**
- `booking-validation.test.ts` - Booking conflicts, pricing, operating hours
- `user-management.test.ts` - User roles, access control
- `facility-management.test.ts` - Facility relationships and availability
- `payment-management.test.ts` - Payment workflows
- `schema.test.ts` - Database structure verification

### 2. Review Database Schema

```bash
# View schema definitions
cat src/db/schema.ts

# Check migrations
cat drizzle/0001_sad_toad_men.sql
```

**Key Tables for Phase 2:**
- `users` - Core user table with role (customer/staff/admin)
- `bookings` - Booking records with status
- `payments` - Payment tracking

### 3. Check Existing Server Functions

```bash
# View current server functions
cat src/server/master-data.server.ts
```

**Current Functions:**
- `getMasterData()` - Retrieves all master data
- `getSportTypes()` - List sports
- `createSportType()` - Create sport
- `getCourts()` - List courts
- `createVenue()` - Create venue

## Implementation Roadmap for Phase 2

### Week 1: Authentication Foundation

#### Step 1: Create Auth Server Functions
```typescript
// src/server/auth.server.ts
export const loginUser = createServerFn({ method: 'POST' })
  .handler(async ({ email, password }: { email: string; password: string }) => {
    // Validate user credentials
    // Create session
    // Return user with role
  })

export const logoutUser = createServerFn({ method: 'POST' })
  .handler(async () => {
    // Destroy session
  })

export const getCurrentUser = createServerFn({ method: 'GET' })
  .handler(async () => {
    // Return current user from session
  })
```

#### Step 2: Create Auth Middleware
```typescript
// src/server/auth-middleware.ts
export const requireAuth = async (req: Request) => {
  // Check session exists
  // Return user or throw error
}

export const requireRole = (role: 'admin' | 'staff' | 'customer') => 
  async (req: Request) => {
    // Check user has required role
  }
```

#### Step 3: Add Tests for Auth
```typescript
// tests/auth.test.ts
describe('Authentication', () => {
  it('should login user with valid credentials', ...)
  it('should reject invalid credentials', ...)
  it('should maintain session across requests', ...)
})
```

### Week 2: Admin CRUD Operations

#### Step 1: Create Venue Management Functions
```typescript
// src/server/venue.server.ts
export const getVenues = createServerFn({ method: 'GET' })
export const createVenue = createServerFn({ method: 'POST' })
export const updateVenue = createServerFn({ method: 'POST' })
export const deleteVenue = createServerFn({ method: 'POST' })
```

#### Step 2: Create Court Management Functions
```typescript
// src/server/court.server.ts
export const getCourts = createServerFn({ method: 'GET' })
export const createCourt = createServerFn({ method: 'POST' })
export const updateCourt = createServerFn({ method: 'POST' })
export const deleteCourt = createServerFn({ method: 'POST' })
```

#### Step 3: Add Tests for Admin Operations
```typescript
// tests/admin-operations.test.ts
describe('Admin Operations', () => {
  it('should create venue with all fields', ...)
  it('should prevent duplicate venue names', ...)
  it('should link courts to venues', ...)
})
```

### Week 3: Admin UI

#### Step 1: Create Admin Layout
```tsx
// src/routes/admin/__layout.tsx
export default function AdminLayout() {
  // Check auth, redirect if not logged in
  // Check role, redirect if not admin/staff
  return (
    <div className="flex">
      <AdminSidebar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
```

#### Step 2: Create Venue Management Pages
```tsx
// src/routes/admin/venues/index.tsx
// src/routes/admin/venues/create.tsx
// src/routes/admin/venues/edit.tsx
```

#### Step 3: Create Court Management Pages
```tsx
// src/routes/admin/courts/index.tsx
// src/routes/admin/courts/create.tsx
// src/routes/admin/courts/edit.tsx
```

### Week 4: Polish & Testing

#### Step 1: Add Error Handling
- Form validation
- Error messages
- Retry logic

#### Step 2: Add Integration Tests
- Auth flow with admin operations
- Concurrent request handling
- Session expiration

#### Step 3: Performance Optimization
- Query optimization
- Caching strategies
- Response compression

## Testing Strategy

### Unit Tests (Already Done - 141 Tests)
- ✅ Business logic validation
- ✅ Database schema verification
- ✅ Role-based access patterns

### Integration Tests (To Add)
- [ ] Auth flow (login → protected route → logout)
- [ ] Admin venue creation (create venue → create courts → link facilities)
- [ ] Concurrent booking conflict detection
- [ ] Payment workflow end-to-end

### E2E Tests (Future - Phase 3)
- [ ] Full user booking flow
- [ ] Admin dashboard workflow
- [ ] Customer portal experience

## Database Query Examples

### Get User with Role Check
```typescript
const user = await db
  .select()
  .from(users)
  .where(eq(users.email, 'admin@example.com'))
  .limit(1)
```

### Get Venue with Associated Courts
```typescript
const venue = await db
  .select()
  .from(venues)
  .where(eq(venues.id, venueId))
  .limit(1)

const courts = await db
  .select()
  .from(courts)
  .where(eq(courts.venueId, venueId))
```

### Check Booking Conflicts
```typescript
const conflicts = await db
  .select()
  .from(bookings)
  .where(
    and(
      eq(bookings.courtId, courtId),
      eq(bookings.bookingDate, date),
      // Overlap logic here
    )
  )
```

## Important Notes

1. **Session Management**: TanStack Start doesn't have built-in auth. Consider:
   - Cookie-based sessions
   - JWT tokens
   - External auth provider

2. **Password Hashing**: Never store plain passwords
   - Use bcrypt or similar
   - Hash on server only

3. **Authorization**: Every admin operation needs role check
   - Add middleware to server functions
   - Test role-based access in tests

4. **Database Transactions**: For multi-step operations
   - Venue creation with courts
   - Booking creation with payment
   - Refund processing

## Performance Considerations

### Query Optimization
- Add indexes on frequently queried columns (user.email, booking.date)
- Use SELECT specific columns, not SELECT *
- Limit results with pagination

### Caching Strategy
- Cache venue/court listings (invalidate on change)
- Cache sport types (stable data)
- Don't cache user-specific data

### Connection Pooling
- Already configured in src/server/db.ts
- MySQL2 connection pool handles it

## Security Checklist

- [ ] Password hashing implemented
- [ ] CSRF protection enabled
- [ ] SQL injection prevented (using Drizzle)
- [ ] XSS protection enabled (React does this)
- [ ] Rate limiting on auth endpoints
- [ ] Session timeout implemented
- [ ] Role-based access on all admin endpoints
- [ ] Input validation on all forms
- [ ] Error messages don't leak sensitive info

## Next Steps

1. **Review Existing Code**
   - Check `src/server/master-data.server.ts` for patterns
   - Understand server function structure

2. **Implement Auth**
   - Create auth server functions
   - Add session middleware
   - Protect routes

3. **Implement Admin CRUD**
   - Create venue/court functions
   - Add authorization checks
   - Build UI components

4. **Add More Tests**
   - Auth integration tests
   - Admin operation tests
   - Error handling tests

5. **Deploy to Test**
   - Docker setup ready
   - Test in staging
   - Get feedback

## Resources

- [TanStack Start Docs](https://tanstack.com/start)
- [Drizzle ORM Docs](https://orm.drizzle.team)
- [Data Model](./data-model.md)
- [System Plan](./system-plan.md)
- [Test Files](./tests/)

## Questions?

Refer to:
- Test files for business logic examples
- Schema file for data structure
- Master data server functions for pattern examples
