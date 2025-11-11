# Venue-Court Booking System - System Plan

## Tech Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **Routing**: TanStack Router (type-safe routing)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (to be confirmed with UI reference)
- **UI Components**: shadcn/ui or similar (to be confirmed)

### Backend
- **Framework**: TanStack Start (full-stack React framework)
- **Server Functions**: Built-in server functions for API operations
- **Database**: MySQL 8.0+
- **ORM/Query Builder**: Drizzle ORM (lightweight, type-safe)
- **Authentication**: TanStack Start auth (extensible for Google/Azure OAuth)

### Infrastructure & Deployment
- **Containerization**: Docker & Docker Compose
- **Database**: MySQL in Docker container
- **Reverse Proxy**: Nginx (if needed)
- **Deployment**: Docker-based (Railway, DigitalOcean, or self-hosted)

### Development Tools
- **Version Control**: Git
- **Package Manager**: pnpm
- **Code Quality**: ESLint, Prettier
- **Testing**: Vitest for unit tests, Playwright for E2E (future)

### External Integrations
- **Authentication**: Future Google/Azure OAuth
- **Payment**: Manual (admin-flagged) - extensible for Midtrans/Gopay later
- **Notifications**: None required initially

## Implementation Plan

### Epic 1: Project Setup & Landing Page Implementation ✅ COMPLETE
**Goal**: Establish the TanStack Start project foundation and implement the exact customer-facing landing page from the UI reference.

**Stories**:
- ✅ Initialize TanStack Start project with TypeScript and Tailwind CSS
- ✅ Set up project structure (routes, components, styles)
- ✅ Implement exact landing page design from ui-reference/landing-page.html
- ✅ Configure responsive design and dark mode support
- ✅ Set up basic routing for landing page sections
- ✅ Ensure pixel-perfect match with reference design

**Acceptance Criteria**: ✅ ALL MET
- TanStack Start project running locally
- Landing page visually identical to reference
- Responsive design working on mobile/desktop
- Dark mode toggle functional
- All interactive elements (buttons, links) functional
- Venue tabs and court selection UI implemented

### Epic 2: Database & Backend Foundation ✅ COMPLETE
**Goal**: Establish the core system architecture and data persistence layer.

**Stories**:
- ✅ Configure MySQL database with Docker
- ✅ Implement Drizzle ORM schema based on data-model.md (all 9 entities)
- ✅ Create database migrations (2 migration files)
- ✅ Set up basic server functions structure
- ✅ Implement SportType, Venue, Court, User, Booking, Payment, Facility entities
- ✅ Add basic CRUD operations for master data

**Acceptance Criteria**: ✅ ALL MET
- ✅ Database schema deployed and verified
- ✅ Drizzle types generated correctly
- ✅ Basic server functions for data operations
- ✅ Master data (sport types, venues, courts, facilities, users) fully seeded

### Epic 3: Authentication System ✅ BACKEND COMPLETE (UI Pending)
**Goal**: Implement user authentication with staff/admin roles and extensible OAuth.

**Stories**:
- ✅ Configure TanStack Start authentication (server functions created)
- ⏳ Create login/logout UI components
- ✅ Implement role-based access (customer, staff, admin)
- ✅ Add user creation/lookup (staff during booking)
- ⏳ Set up session management
- ⏳ Prepare OAuth hooks for future Google/Azure integration

**Acceptance Criteria**:
- ⏳ Staff/admin can log in via UI form
- ✅ Users can be created by staff during booking (server function ready)
- ⏳ Role-based route protection implemented
- ⏳ Session persists across page reloads

**Implementation Details**:
- ✅ Created `src/server/auth.server.ts` with 7 server functions:
  - `loginUser()`, `logoutUser()`, `createUser()`, `getUserById()`, `getUserByEmail()`
  - `getAllUsers()`, `updateUserRole()`
- ✅ All auth functions tested: 5 tests passing
- ⏳ UI: Needs login form component and session context

### Epic 4: Admin Dashboard & Venue Management ✅ BACKEND COMPLETE (UI Pending)
**Goal**: Build admin interface for managing venues, courts, and their configurations.

**Stories**:
- ⏳ Implement admin dashboard layout from back-office.html reference
- ✅ Create venue CRUD operations with operating hours and pricing
- ✅ Implement court CRUD with sport type association
- ✅ Add venue-court relationship management with facilities
- ⏳ Build sidebar navigation (Dashboard, Bookings, Venues, etc.)
- ✅ Implement admin authentication and role checks

**Acceptance Criteria**:
- ⏳ Admin dashboard accessible to staff/admin users
- ✅ Venues and courts can be created/edited with all fields (server functions ready)
- ✅ Operating hours and pricing configurable at venue/court levels (server functions ready)
- ⏳ UI matches back-office.html reference design

**Implementation Details**:
- ✅ Created `src/server/admin.server.ts` with 21 server functions:
  - Venue Management: 5 functions (create, update, get, getAll, deactivate)
  - Court Management: 6 functions (create, update, get, getByVenue, getBySport, deactivate)
  - Facility Management: 5 functions (linkToVenue, linkToCourt, updateAvailability, getVenueFacilities, getCourtFacilities)
- ✅ All admin functions tested: 10 tests passing
- ⏳ UI: Needs admin dashboard layout and CRUD components

### Epic 5: Booking System Core
**Goal**: Implement the staff-driven booking workflow.

**Stories**:
- Create booking CRUD operations
- Implement availability checking logic
- Add user creation/lookup during booking
- Build staff booking interface (4-step wizard)
- Implement booking validation (hourly slots, no conflicts)
- Add booking status management (confirmed, cancelled, completed)

**Acceptance Criteria**:
- Staff can create bookings for customers
- System prevents double bookings
- Users are created automatically if not existing
- Bookings respect 1-day advance booking limit
- Booking data is properly linked to users and courts

### Epic 6: Payment & Booking Completion
**Goal**: Handle manual payment flagging and booking lifecycle.

**Stories**:
- Implement payment status tracking (manual admin flagging)
- Add booking completion workflow
- Create payment history view
- Implement booking cancellation logic
- Add revenue reporting basics

**Acceptance Criteria**:
- Admins can mark payments as completed
- Booking status updates based on payment
- Cancellation respects time policies
- Basic revenue metrics available

### Epic 7: Customer Portal & Booking Management
**Goal**: Customer-facing features for viewing and managing bookings.

**Stories**:
- Create customer login/registration
- Build booking history view
- Implement booking cancellation (customer-side)
- Add booking details page
- Create customer dashboard

**Acceptance Criteria**:
- Customers can view their bookings
- Customers can cancel bookings within policy
- User-friendly booking history display
- Responsive design (mobile-friendly)

### Epic 8: Reporting & Analytics
**Goal**: Comprehensive admin tools and business insights.

**Stories**:
- Build admin dashboard with key metrics
- Implement booking calendar view
- Add court utilization reports
- Create revenue analytics
- Build user management interface
- Add system settings management

**Acceptance Criteria**:
- Admins can view all bookings and courts
- Calendar view shows daily bookings
- Basic reports on revenue and utilization
- Admin can manage users and system settings

### Epic 9: Deployment & Production Setup
**Goal**: Docker-based deployment and production readiness.

**Stories**:
- Create Docker Compose setup (app + MySQL)
- Configure production environment variables
- Set up database backups
- Implement health checks
- Add deployment scripts
- Configure reverse proxy if needed

**Acceptance Criteria**:
- Application runs in Docker containers
- Database persists data across restarts
- Environment-specific configurations work
- Basic monitoring and logging in place

### Epic 2: Authentication System
**Goal**: Implement user authentication with staff/admin roles and extensible OAuth.

**Stories**:
- Configure TanStack Start authentication
- Create login/logout functionality
- Implement role-based access (customer, staff, admin)
- Add user registration (self and admin-created)
- Set up session management
- Prepare OAuth hooks for future Google/Azure integration

**Acceptance Criteria**:
- Staff/admin can log in
- Users can be created by staff during booking
- Role-based route protection implemented
- Session persists across page reloads

### Epic 3: Venue & Court Management
**Goal**: Admin interface for managing venues, courts, and their configurations.

**Stories**:
- Create venue CRUD operations
- Implement court CRUD with venue association
- Add operating hours configuration (venue default + court override)
- Implement pricing configuration (venue default + court override)
- Build admin dashboard for venue/court management
- Add court availability status management

**Acceptance Criteria**:
- Admins can create/edit venues and courts
- Operating hours and pricing can be set at venue and court levels
- Court availability can be toggled
- Data validation for time slots and pricing

### Epic 4: Booking System Core
**Goal**: Implement the staff-driven booking workflow.

**Stories**:
- Create booking CRUD operations
- Implement availability checking logic
- Add user creation/lookup during booking
- Build staff booking interface
- Implement booking validation (hourly slots, no conflicts)
- Add booking status management (confirmed, cancelled, completed)

**Acceptance Criteria**:
- Staff can create bookings for customers
- System prevents double bookings
- Users are created automatically if not existing
- Bookings respect 1-day advance booking limit
- Booking data is properly linked to users and courts

### Epic 5: Payment & Booking Completion
**Goal**: Handle manual payment flagging and booking lifecycle.

**Stories**:
- Implement payment status tracking (manual admin flagging)
- Add booking completion workflow
- Create payment history view
- Implement booking cancellation logic
- Add revenue reporting basics

**Acceptance Criteria**:
- Admins can mark payments as completed
- Booking status updates based on payment
- Cancellation respects time policies
- Basic revenue metrics available

### Epic 6: User Portal & Customer Experience
**Goal**: Customer-facing features for viewing and managing bookings.

**Stories**:
- Create customer login/registration
- Build booking history view
- Implement booking cancellation (customer-side)
- Add booking details page
- Create customer dashboard

**Acceptance Criteria**:
- Customers can view their bookings
- Customers can cancel bookings within policy
- User-friendly booking history display
- Responsive design (mobile-friendly)

### Epic 7: Admin Dashboard & Reporting
**Goal**: Comprehensive admin tools and business insights.

**Stories**:
- Build admin dashboard with key metrics
- Implement booking calendar view
- Add court utilization reports
- Create revenue analytics
- Build user management interface
- Add system settings management

**Acceptance Criteria**:
- Admins can view all bookings and courts
- Calendar view shows daily bookings
- Basic reports on revenue and utilization
- Admin can manage users and system settings

### Epic 8: Deployment & Production Setup
**Goal**: Docker-based deployment and production readiness.

**Stories**:
- Create Docker Compose setup (app + MySQL)
- Configure production environment variables
- Set up database backups
- Implement health checks
- Add deployment scripts
- Configure reverse proxy if needed

**Acceptance Criteria**:
- Application runs in Docker containers
- Database persists data across restarts
- Environment-specific configurations work
- Basic monitoring and logging in place

## Implementation Phases

### Phase 1: Core Foundation (Epics 1-2) ✅ COMPLETE
**Duration**: 2-3 weeks
**Focus**: Get the landing page and database layer working
**Deliverables**: Working TanStack Start app with landing page and database schema
**Status**: ✅ COMPLETE
- ✅ Epic 1: Landing page implemented
- ✅ Epic 2: Database schema fully implemented with all entities (SportType, Venue, Court, User, Booking, Payment, Facility, VenueFacility, CourtFacility)
- ✅ Migrations created and applied
- ✅ Comprehensive seed data with 3 venues, 5 sports, 9 courts, 12 facilities, 8 users, and 7 sample bookings
- ✅ Basic server functions for CRUD operations
- ✅ Unit tests for schema structure

### Phase 2: Authentication & Admin Basics (Epics 3-4) 🚀 IN PROGRESS
**Duration**: 3-4 weeks
**Focus**: Implement auth and basic admin venue/court management
**Deliverables**: Staff can log in and manage venues/courts
**Current Focus**:
- Implementing user authentication with role-based access
- Building admin dashboard UI
- Creating admin functions for venue/court management
- Comprehensive test suite for booking validation and user management

### Phase 3: Booking Workflow (Epics 5-6)
**Duration**: 3-4 weeks
**Focus**: Core booking functionality and payment handling
**Deliverables**: Staff can create bookings with payment tracking

### Phase 4: User Experience & Polish (Epics 7-9)
**Duration**: 3-4 weeks
**Focus**: Customer portal, reporting, and production deployment
**Deliverables**: Full-featured system ready for production

## Risk Mitigation
- **Database Complexity**: Start with simple queries, optimize later
- **Auth Extension**: Design auth system to be OAuth-ready from start
- **UI Dependencies**: Develop core functionality first, apply UI reference later
- **Performance**: Implement basic caching for availability checks
- **Testing**: Add unit tests for critical business logic (booking conflicts)

## Success Metrics
- Staff can create bookings faster than manual process
- No double bookings occur
- Customers can easily view/manage their bookings
- System handles peak booking times without issues
- Easy deployment and maintenance

## Future Enhancements (Post-MVP)
- Mobile app
- Automated notifications
- Advanced reporting and analytics
- Payment gateway integration
- Multi-venue management
- Court maintenance scheduling</content>
<parameter name="filePath">C:/Users/ASUS/proyekan/sewa-venue/system-plan.md
