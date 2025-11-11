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

### 5. Facility
Represents amenities and features available at venues or courts.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| name | String | Facility name (e.g., "Parking", "Showers", "Equipment Rental") | Required |
| description | Text | Facility details | Optional |
| category | Enum | 'amenity', 'service', 'equipment' | Required |
| icon | String | Icon identifier for UI display | Optional |
| is_active | Boolean | Whether facility is available | Default: true |
| created_at | DateTime | Creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |

### 6. VenueFacility
Junction table linking venues to their available facilities.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| venue_id | UUID/String | Foreign key to Venue | Required |
| facility_id | UUID/String | Foreign key to Facility | Required |
| is_available | Boolean | Whether facility is currently available at this venue | Default: true |
| notes | Text | Additional notes about the facility at this venue | Optional |
| created_at | DateTime | Creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |

### 7. CourtFacility
Junction table linking courts to their available facilities.

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| id | UUID/String | Primary key | Unique, Auto-generated |
| court_id | UUID/String | Foreign key to Court | Required |
| facility_id | UUID/String | Foreign key to Facility | Required |
| is_available | Boolean | Whether facility is currently available at this court | Default: true |
| notes | Text | Additional notes about the facility at this court | Optional |
| created_at | DateTime | Creation timestamp | Auto-generated |
| updated_at | DateTime | Last update timestamp | Auto-generated |

### 8. Booking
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

### 9. Payment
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

## Example Facilities

### Common Venue Facilities (Amenities)
- **Parking**: Free or paid parking spaces
- **Showers**: Changing facilities with showers
- **Lockers**: Secure storage for personal belongings
- **Cafeteria**: On-site food and beverage service
- **WiFi**: Free wireless internet access
- **Restrooms**: Public restroom facilities

### Common Court Facilities (Equipment & Services)
- **Equipment Rental**: Ball rental, racket rental, etc.
- **Lighting**: Floodlights for evening play
- **Scoreboard**: Electronic or manual scoring display
- **Seating**: Spectator seating areas
- **Storage**: Equipment storage facilities
- **Maintenance Tools**: On-site maintenance equipment

### Facility Categories
- **Amenity**: Physical infrastructure (parking, showers, restrooms)
- **Service**: Operational services (equipment rental, WiFi)
- **Equipment**: Sports-specific gear (balls, rackets, scoreboards)

## Relationships

### One-to-Many Relationships
- **SportType → Courts**: One sport type can have multiple courts
- **Venue → Courts**: One venue can have multiple courts
- **Venue → VenueFacilities**: One venue can have multiple facilities
- **Court → CourtFacilities**: One court can have multiple facilities
- **Facility → VenueFacilities**: One facility can be at multiple venues
- **Facility → CourtFacilities**: One facility can be at multiple courts
- **User → Bookings**: One user can have multiple bookings
- **Court → Bookings**: One court can have multiple bookings over time
- **Booking → Payment**: One booking can have one payment (1:1 in practice, but modeled as 1:1)

### Many-to-Many Relationships
- **Venue ↔ SportType**: Venues can offer multiple sport types, sport types can be at multiple venues (junction table: venue_sport_types)
- **Venue ↔ Facility**: Venues can have multiple facilities, facilities can be at multiple venues (junction table: venue_facilities)
- **Court ↔ Facility**: Courts can have multiple facilities, facilities can be at multiple courts (junction table: court_facilities)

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
11. **Facility Management**: Facilities can be venue-wide or court-specific; availability can be toggled per location
12. **Facility Categories**: Facilities are categorized as amenities (parking, showers), services (equipment rental), or equipment (balls, rackets)

## Additional Considerations
- **Time Zones**: All times should be stored in UTC with proper conversion for display
- **Availability**: Courts have operating hours (venue default + court override); bookings only allowed within operating hours
- **Pricing**: Courts have hourly rates (venue default + court override); use court rate if set, otherwise venue default
- **Maintenance**: Courts can be marked as unavailable for maintenance
- **Sport Types**: Venues offer multiple sport types; courts are assigned to specific sport types
- **Facilities**: Venues and courts can have associated facilities (amenities, services, equipment) for better user experience
- **Facility Availability**: Facilities can be temporarily unavailable (maintenance, seasonal) and marked accordingly
- **Notifications**: Email/SMS reminders for upcoming bookings
- **Reporting**: Analytics on court usage, revenue, and facility utilization

## System Flow

The venue-court booking system follows this primary user journey:

```
1. (Optional) User Registration
   ↓
2. User Browses Courts (Registered or Guest)
   ↓
3. User Confirms Booking via Phone/In-Person
   ↓
4. Staff Creates Booking (Auto-Registers User if Needed)
   ↓
5. Booking Reflects in Court Availability
```

### Key Characteristics:
- **Registration is Optional**: Users can browse and inquire without creating an account
- **Phone/In-Person Confirmation**: All bookings require direct contact with staff
- **Staff-Driven Booking Creation**: Only staff can create confirmed bookings
- **Automatic User Creation**: Unregistered users are auto-created during booking
- **Real-time Availability**: Bookings immediately update court availability

## Data Flow

This section outlines the detailed data flows and processes within the system.

### 1. User Registration (Optional)
```
User Input → Validate → Create User Record → Send Confirmation Email → User Dashboard
```

- **Optional Self-Registration**:
  1. User provides registration details via website/app
  2. System validates email uniqueness and format
  3. User record created with 'customer' role
  4. Welcome email sent (if notifications enabled)
  5. User gains access to booking history and management

- **Automatic Registration During Booking**:
  1. Staff enters customer details during booking process
  2. System checks for existing user by email/phone
  3. If not found: Creates new user record with 'customer' role
  4. Links user to booking with created_by = staff ID

### 2. Court Browsing & Availability Check
```
User Request (venue/court/date) → Query Database → Apply Business Rules → Display Available Slots
```

- **Guest/Registered User Access**:
  1. User browses venues and courts (no authentication required)
  2. User selects specific court and date
  3. System queries existing bookings for selected court/date
  4. Applies operating hours (venue default or court override)
  5. Filters available hourly slots (excludes booked times)
  6. Displays real-time availability to user

- **Business Rules Applied**:
  - Only show slots within operating hours
  - Exclude already booked time slots
  - Respect 1-day advance booking limit
  - Show pricing information

### 3. Booking Confirmation (Phone/In-Person)
```
User Contact → Staff Verification → Confirm Details → Proceed to Booking Creation
```

- **Phone/In-Person Confirmation**:
  1. User contacts venue via phone or visits in-person
  2. Staff verifies court availability (real-time check)
  3. Staff confirms booking details (court, date, time, duration)
  4. User provides personal details (name, phone, email)
  5. Staff proceeds to create booking in system

### 4. Staff Booking Creation
```
Staff Input → User Lookup/Creation → Availability Validation → Price Calculation → Booking Record → Payment Processing
```

- **Staff-Driven Process**:
  1. Staff enters customer details (name, phone, email)
  2. System searches for existing user or creates new one
  3. Staff selects court, date, start time, duration
  4. System validates availability and business rules
  5. Calculates total price (duration × hourly rate)
  6. Creates booking record with 'confirmed' status
  7. Processes payment (cash or digital)
  8. Updates court availability immediately

### 5. Availability Reflection
```
New Booking → Update Database → Refresh Availability Views → Notify Stakeholders
```

- **Immediate Updates**:
  1. Booking creation updates court availability in real-time
  2. All availability views refresh automatically
  3. Prevents double bookings for the same time slots
  4. Staff can see updated availability instantly
  5. Future bookings respect the new unavailability

### Additional Flows

### 6. Payment Processing
```
Booking Confirmed → Payment Method → Status Update → Booking Completion
```

- **Manual Payment Handling**:
  1. Staff marks payment as completed (cash transactions)
  2. System updates payment and booking status
  3. Generates receipt/confirmation
  4. Updates revenue tracking

### 7. Booking Management
```
User/Staff Request → Authentication → Query Bookings → Display/Actions
```

- **Customer Access** (if registered):
  1. View booking history
  2. Cancel bookings (within policy)
  3. Update contact information

- **Staff/Admin Access**:
  1. View all bookings
  2. Modify booking details
  3. Cancel bookings
  4. Manage payments and status

### Key Data Flow Principles
- **Real-time Validation**: All booking requests validated against current data
- **Atomic Transactions**: User creation and booking happen together
- **Immediate Availability Updates**: No caching delays for availability
- **Staff Authorization**: Only staff can create confirmed bookings
- **Guest-Friendly Browsing**: No registration required for viewing availability

## Next Steps
1. Choose database technology (e.g., PostgreSQL, MySQL)
2. Implement the schema using migrations
3. Add validation rules and constraints
4. Design API endpoints for CRUD operations
5. Implement booking conflict detection logic</content>
<parameter name="filePath">C:/Users/ASUS/proyekan/sewa-venue/data-model.md