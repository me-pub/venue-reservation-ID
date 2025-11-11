# Venue-Court Booking System Data Model

## Overview
This data model outlines the core entities and relationships for a venue-court booking system. The system allows users to book sports courts (e.g., tennis, basketball) on an hourly basis. Currently, bookings are handled manually via phone/WhatsApp or walk-in, but this digital system will automate the process.

## Key Assumptions
- Courts are booked in hourly slots
- Users can be customers or admins/staff
- Bookings can be confirmed, pending, or cancelled
- Payments are integrated for completed bookings
- The system supports multiple venues (for scalability)
- Sport types are managed as master data and associated with venues and courts

## Entities

### 1. SportType
Master data for different sports available at venues.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| name | String | Sport name (e.g., "Tennis", "Basketball") | Required, Unique |
| description | Text | Sport details | Optional |
| is_active | Boolean | Whether sport is available for booking | Default: true |
| created_at | DateTime | Creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |

### 2. User
Represents customers and staff/administrators. Users can register themselves or be automatically created by staff/admin during the booking process.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| name | String | Full name | Required |
| email | String | Email address | Required, Unique |
| phone | String | Phone number | Required |
| role | Enum | 'customer', 'admin', 'staff' | Required, Default: 'customer' |
| created_at | DateTime | Account creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |
| created_by | UUID/String | Foreign key to User (who created this account, if admin-created) | Optional |

### 3. Venue
Represents physical locations with multiple courts.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| name | String | Venue name | Required |
| address | String | Full address | Required |
| description | Text | Venue details | Optional |
| contact_phone | String | Venue contact number | Optional |
| contact_email | String | Venue contact email | Optional |
| default_operating_hours_start | Time | Default opening time (e.g., 06:00) | Required |
| default_operating_hours_end | Time | Default closing time (e.g., 22:00) | Required |
| default_hourly_rate | Decimal | Default price per hour for courts | Required |
| created_at | DateTime | Creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |

### 4. Court
Represents individual courts within a venue.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| venue_id | UUID/String | Foreign key to Venue | Required |
| sport_type_id | UUID/String | Foreign key to SportType | Required |
| name | String | Court name (e.g., "Court 1") | Required |
| description | Text | Court details | Optional |
| hourly_rate | Decimal | Price per hour (overrides venue default if set) | Optional |
| operating_hours_start | Time | Opening time override (uses venue default if null) | Optional |
| operating_hours_end | Time | Closing time override (uses venue default if null) | Optional |
| is_active | Boolean | Whether court is available for booking | Default: true |
| created_at | DateTime | Creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |

### 5. Booking
Represents reservations made by users.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| user_id | UUID/String | Foreign key to User | Required |
| court_id | UUID/String | Foreign key to Court | Required |
| date | Date | Booking date | Required |
| start_time | Time | Start time (must be on the hour, e.g., 10:00) | Required |
| end_time | Time | End time (must be on the hour, e.g., 11:00) | Required |
| duration_hours | Integer | Number of hours booked | Required, Calculated from start/end |
| total_price | Decimal | Total cost | Required, Calculated |
| status | Enum | 'pending', 'confirmed', 'cancelled', 'completed' | Required, Default: 'pending' |
| notes | Text | Special requests or notes | Optional |
| created_at | DateTime | Booking creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |

### 6. Payment
Represents payment transactions for bookings.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| booking_id | UUID/String | Foreign key to Booking | Required |
| amount | Decimal | Payment amount | Required |
| currency | String | Currency code (e.g., 'IDR') | Required, Default: 'IDR' |
| method | Enum | 'cash', 'credit_card', 'debit_card', 'e_wallet', 'bank_transfer' | Required |
| status | Enum | 'pending', 'completed', 'failed', 'refunded' | Required, Default: 'pending' |
| transaction_id | String | External payment provider ID | Optional |
| paid_at | DateTime | Payment completion timestamp | Optional |
| created_at | DateTime | Payment creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |

## Relationships

### One-to-Many Relationships
- **SportType → Courts**: One sport type can have multiple courts
- **Venue → Courts**: One venue can have multiple courts
- **User → Bookings**: One user can have multiple bookings
- **Court → Bookings**: One court can have multiple bookings over time
- **Booking → Payment**: One booking can have one payment (1:1 in practice, but modeled as 1:1)

### Many-to-Many Relationships
- **Venue ↔ SportType**: Venues can offer multiple sport types, sport types can be at multiple venues (junction table: venue_sport_types)

### Business Rules
1. **No Double Bookings**: A court cannot have overlapping bookings on the same date/time
2. **Hourly Slots**: Bookings must start and end exactly on the hour (e.g., 9:00-10:00, not 9:30-10:30 or 9:00-10:15)
3. **Minimum Duration**: Bookings must be at least 1 hour long
4. **Staff-Created Bookings**: All bookings are created by staff/admin; users can view/manage their own bookings but cannot create new ones directly
5. **User Creation**: Users can self-register or be auto-created by staff during booking; admin-created users have created_by field set
6. **Booking Status**: Staff-created bookings start as 'confirmed'; self-managed bookings may start as 'pending' if payment required
7. **Advance Booking**: Users can book up to X days in advance (configurable)
8. **Cancellation Policy**: Bookings can be cancelled up to Y hours before start time
9. **Payment Required**: Confirmed bookings require payment completion
10. **Role-Based Access**: Admins can manage all bookings; customers can only manage their own

## Additional Considerations
- **Time Zones**: All times should be stored in UTC with proper conversion for display
- **Availability**: Courts have operating hours (venue default + court override); bookings only allowed within operating hours
- **Pricing**: Courts have hourly rates (venue default + court override); use court rate if set, otherwise venue default
- **Maintenance**: Courts can be marked as unavailable for maintenance
- **Sport Types**: Venues offer multiple sport types; courts are assigned to specific sport types
- **Notifications**: Email/SMS reminders for upcoming bookings
- **Reporting**: Analytics on court usage, revenue, etc.

## Data Flow

This section outlines the key data flows and processes within the venue-court booking system.

### 1. User Registration and Authentication
```
Self-Registration: User Input → Validate → Create User Record → Send Confirmation
Admin Creation: Staff Input (during booking) → Check Existing → Create/Update User → Link to Booking
```

- **Self-Registration Steps**:
  1. User provides registration details via app/website
  2. System validates email uniqueness and format
  3. User record created with default 'customer' role
  4. Welcome email sent with account details
  5. User can now log in and manage bookings

- **Admin-Created Users**:
  1. Staff receives booking request via phone/in-person
  2. Staff enters customer details (name, phone, email) in system
  3. System checks if user exists by email/phone
  4. If exists: Updates contact info if needed
  5. If new: Creates user record with 'customer' role, sets created_by to staff ID
  6. User record linked to booking (no password initially - can be set later if user registers)

### 2. Court Availability Check
```
User Request (date, court_id) → Query Bookings → Check Operating Hours → Return Available Slots
```

- **Steps**:
  1. User selects date and court
  2. System queries existing bookings for that date/court
  3. Filters out booked time slots
  4. Applies venue operating hours (e.g., 6 AM - 10 PM)
  5. Returns list of available hourly slots

### 3. Booking Creation
```
Staff Input (customer details + booking info) → Check/Create User → Validate Availability → Calculate Price → Create Booking Record → Process Payment
```

- **Steps**:
  1. Staff enters customer details (name, phone, email) and booking preferences
  2. System checks if user exists; creates new user if not (with created_by = staff ID)
  3. Staff selects court, date, and time slots
  4. System validates no conflicts and slots are on the hour
  5. Calculates total price (hours × hourly_rate)
  6. Creates booking with 'confirmed' status (since staff-approved)
  7. Processes payment (cash for walk-ins, or initiates digital payment)
  8. Sends booking confirmation to customer via email/SMS

### 4. Payment Processing
```
Booking ID → Payment Gateway → Update Payment Status → Update Booking Status → Send Confirmation
```

- **Steps**:
  1. User selects payment method
  2. System sends payment request to gateway (e.g., Midtrans, Stripe)
  3. Gateway processes payment
  4. System updates payment and booking status
  5. Sends booking confirmation to user

### 5. Booking Management (View/Cancel)
```
User Request → Authenticate → Query Bookings → Display/List → Handle Cancellation
```

- **Steps**:
  1. User requests booking list or details
  2. System authenticates user and filters by user_id
  3. Displays bookings with status and actions
  4. For cancellation: Check policy → Update status → Send notification

### 6. Admin Court Management
```
Admin Input → Validate → Update Court Record → Log Changes
```

- **Steps**:
  1. Admin adds/edits court details
  2. System validates venue association
  3. Updates court record (rate, availability, etc.)
  4. Logs changes for audit trail

### 7. Reporting and Analytics
```
Scheduled Query → Aggregate Data → Generate Reports → Store/Email Results
```

- **Steps**:
  1. System runs daily/weekly queries on bookings/payments
  2. Aggregates revenue, usage statistics
  3. Generates reports (court utilization, revenue by period)
  4. Stores reports or emails to admins

### Key Data Flow Principles
- **Real-time Validation**: All booking requests validated against current data
- **Atomic Transactions**: Payment and booking status updates happen together
- **Audit Trail**: All changes logged with timestamps and user context
- **Asynchronous Processing**: Email notifications and report generation can be queued
- **Caching**: Frequently accessed data (court availability) cached for performance

## Next Steps
1. Choose database technology (e.g., PostgreSQL, MySQL)
2. Implement the schema using migrations
3. Add validation rules and constraints
4. Design API endpoints for CRUD operations
5. Implement booking conflict detection logic</content>
<parameter name="filePath">C:/Users/ASUS/proyekan/sewa-venue/data-model.md