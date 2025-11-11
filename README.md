# Sewa Venue - Sports Court Booking Platform 🏸

![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19.2.0-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178C6?logo=typescript)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-00758F?logo=mysql)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.0.6-06B6D4?logo=tailwindcss)

Sewa Venue is a comprehensive web application for managing and booking sports courts and venues. Built with modern web technologies, it provides an intuitive interface for customers to browse and book courts, while offering a powerful admin dashboard for venue management, booking oversight, and revenue analytics.

🌍 **UI Available in Indonesian** | 📱 **Fully Responsive** | 📊 **Real-time Analytics** | 🔐 **Role-based Access Control**

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [User Roles](#user-roles)
- [Key Features Guide](#key-features-guide)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)
- [Support](#support)

---

## ✨ Features

### For Customers
- 🏟️ **Browse Courts & Venues** - Explore available sports facilities with real-time images
- 📅 **Live Calendar System** - View availability with 30-day rolling calendar starting from today
- 🎯 **Smart Booking** - Multi-step booking process with time slot validation
- 🖼️ **Court Gallery** - Interactive carousel gallery showing court images and details
- 💳 **Payment Tracking** - View booking history and payment status
- 📱 **Mobile Responsive** - Seamless experience on all devices

### For Admin/Staff
- 🎮 **Comprehensive Dashboard** - Executive summary with KPIs and real-time analytics
- 📊 **Advanced Analytics**
  - 30-day booking trends
  - Revenue analytics with daily trends
  - Booking status breakdown (pending/confirmed/cancelled/completed)
  - Payment method distribution
  - Top courts and venues by bookings
- 🏢 **Venue Management** - Create, edit, and manage venues with images
- 🎾 **Court Management** - Manage courts, operating hours, and hourly rates
- 📸 **Image Gallery** - Upload and manage images for courts and venues with drag-and-drop reordering
- 👥 **User Management** - Create and manage user accounts with role-based access
- 📝 **Booking Management** - View, create, and manage all bookings with conflict detection
- 💰 **Payment Management** - Track payment status and revenue
- 🔧 **Facility Management** - Link facilities and amenities to venues

### For System
- 🔐 **Role-Based Access Control** - Admin, Staff, and Customer roles with granular permissions
- 🗄️ **Database Migrations** - Drizzle ORM with managed migrations
- 🔄 **Real-time Data** - Server functions for immediate data fetching and updates
- 📸 **Image Management** - Local file storage with base64 encoding for uploads
- 🚀 **Performance Optimized** - Vite for fast development and optimized production builds
- 🌐 **Internationalization** - Full Indonesian UI translation while preserving data integrity

---

## 🛠 Tech Stack

### Frontend
- **React** 19.2.0 - UI library
- **TanStack Router** 1.132.0 - File-based routing
- **TanStack React Start** 1.132.0 - Full-stack React framework
- **TypeScript** 5.7.2 - Type safety
- **Tailwind CSS** 4.0.6 - Utility-first CSS framework
- **Recharts** 3.4.1 - Data visualization and charts
- **Lucide React** 0.544.0 - Icon library
- **Vite** 7.1.7 - Build tool

### Backend
- **TanStack React Start** - Server functions for backend logic
- **Drizzle ORM** 0.44.7 - TypeScript ORM
- **MySQL2** 3.15.3 - Database driver

### Database
- **MySQL** 8.0+ - Relational database

### Development & Testing
- **Vitest** 3.0.5 - Unit testing framework
- **@testing-library** - Component testing utilities
- **Drizzle Kit** 0.31.6 - Schema management and migrations
- **TSX** 4.20.6 - TypeScript execution

---

## 📁 Project Structure

```
sewa-venue/
├── src/
│   ├── routes/                 # TanStack Router file-based routes
│   │   ├── __root.tsx         # Root layout component
│   │   ├── index.tsx          # Landing page
│   │   ├── login.tsx          # Login page
│   │   ├── admin.tsx          # Admin dashboard
│   │   ├── booking.tsx        # Booking page
│   │   ├── my-bookings.tsx    # User bookings
│   │   └── admin/             # Admin sub-routes
│   │       └── bookings/
│   │           └── create.tsx # Create booking from admin
│   ├── components/            # React components
│   │   ├── Header.tsx         # Main navigation header
│   │   ├── LoginForm.tsx      # Login form
│   │   ├── BookingForm.tsx    # Multi-step booking form
│   │   ├── ProtectedRoute.tsx # Route protection wrapper
│   │   ├── AdminDashboard.tsx # Admin layout & nav
│   │   ├── admin/             # Admin dashboard components
│   │   │   ├── OverviewDashboard.tsx      # Analytics & KPIs
│   │   │   ├── VenueDashboard.tsx         # Venue CRUD & images
│   │   │   ├── CourtDashboard.tsx         # Court CRUD & images
│   │   │   ├── FacilityDashboard.tsx      # Facility management
│   │   │   ├── BookingDashboard.tsx       # Booking management
│   │   │   ├── PaymentDashboard.tsx       # Payment tracking
│   │   │   └── UserDashboard.tsx          # User management
│   │   ├── ImageUpload.tsx    # Reusable image upload component
│   │   └── UserBookings.tsx   # User booking history
│   ├── server/                # Server-side functions
│   │   ├── db.ts              # Database connection
│   │   ├── auth.server.ts     # Authentication logic
│   │   ├── admin.server.ts    # Admin operations
│   │   ├── booking.server.ts  # Booking operations
│   │   ├── payment.server.ts  # Payment operations
│   │   ├── image.server.ts    # Image upload & management
│   │   ├── dashboard.server.ts # Analytics & dashboard data
│   │   ├── master-data.server.ts # Venues, courts, sports types
│   │   └── password.server.ts # Password hashing
│   ├── contexts/              # React context providers
│   │   └── AuthContext.tsx    # Authentication state
│   ├── db/                    # Database schema
│   │   └── schema.ts          # Drizzle ORM schema definitions
│   ├── styles.css             # Global styles
│   └── router.tsx             # Router configuration
├── drizzle/                   # Database migrations
│   ├── 0000_init.sql          # Initial schema
│   ├── 0001_sad_toad_men.sql  # Password hash addition
│   ├── 0002_add_password_hash.sql
│   ├── 0003_minor_vanisher.sql # Images table
│   └── meta/                  # Migration metadata
├── scripts/                   # Utility scripts
│   ├── seed.ts               # Database seeding
│   └── set-user-passwords.ts # Utility for password setup
├── tests/                     # Test files
│   ├── schema.test.ts         # Schema validation tests
│   ├── booking-system.test.ts # Booking logic tests
│   ├── facility-management.test.ts
│   ├── payment-management.test.ts
│   ├── user-management.test.ts
│   ├── admin-functions.test.ts
│   └── booking-validation.test.ts
├── public/                    # Static assets
│   ├── uploads/              # User-uploaded images
│   ├── manifest.json         # PWA manifest
│   └── robots.txt            # SEO robots directive
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
├── vite.config.ts            # Vite configuration
├── vitest.config.ts          # Vitest configuration
├── drizzle-kit.config.ts     # Drizzle configuration
└── README.md                 # This file
```

---

## 📋 Prerequisites

- **Node.js** 18.0+ or higher
- **npm** 8.0+ or **pnpm** 8.0+
- **MySQL** 8.0+ running locally or remotely
- **Git** for version control

### Verify Prerequisites

```bash
node --version    # Should be 18.0+
npm --version     # or pnpm --version
mysql --version   # Should be 8.0+
```

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/sewa-venue.git
cd sewa-venue
```

### 2. Install Dependencies

Using pnpm (recommended):
```bash
pnpm install
```

Or using npm:
```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database Configuration
DATABASE_URL="mysql://username:password@localhost:3306/sewa_venue"

# Server Configuration (optional)
PORT=3000
NODE_ENV=development
```

**Important:** Never commit `.env` to version control. Add it to `.gitignore`.

---

## 🗄️ Database Setup

### 1. Create MySQL Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE sewa_venue;
USE sewa_venue;
EXIT;
```

### 2. Run Migrations

```bash
pnpm db:migrate
```

This will:
- Create all tables (venues, courts, bookings, payments, users, facilities, images)
- Set up indexes and foreign keys
- Apply all migration files

### 3. Seed Initial Data (Optional)

```bash
pnpm db:seed
```

This will populate demo data including:
- Sample venues and courts
- Sport types (Badminton, Tennis, etc.)
- Demo admin account
- Sample facilities and amenities

---

## ▶️ Running the Application

### Development Mode

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

#### Features in Development:
- Hot Module Replacement (HMR) for instant updates
- React DevTools enabled
- TanStack Router DevTools
- Source maps for debugging

### Production Build

```bash
pnpm build
```

This creates an optimized build in the `dist/` directory.

### Preview Production Build

```bash
pnpm serve
```

---

## 📡 API Documentation

All backend operations use **TanStack React Start Server Functions**. These are type-safe, full-stack functions that bridge the gap between frontend and backend.

### Key Server Functions

#### Authentication (`auth.server.ts`)
- `login(email, password)` - Authenticate user
- `logout()` - Clear session
- `getCurrentUser()` - Get authenticated user info

#### Bookings (`booking.server.ts`)
- `createBooking(data)` - Create new booking
- `getBookings()` - Fetch all bookings
- `getAvailableSlots(courtId, date)` - Get available time slots
- `updateBookingStatus(bookingId, status)` - Update booking status
- `cancelBooking(bookingId)` - Cancel a booking

#### Master Data (`master-data.server.ts`)
- `getMasterData()` - Fetch venues, courts, sport types
- `getSportTypes()` - List all sport types
- `getCourts()` - List all courts
- `createVenue(data)` - Create new venue
- `createSportType(data)` - Create new sport type

#### Images (`image.server.ts`)
- `uploadImage(data)` - Upload and save image
- `getEntityImages(entityType, entityId)` - Get images for venue/court
- `deleteImage(imageId)` - Delete image
- `reorderImages(images)` - Update image display order

#### Dashboard (`dashboard.server.ts`)
- `getDashboardStats()` - Get KPI metrics
- `getBookingsTrendData()` - 30-day booking trends
- `getRevenueTrendData()` - Revenue analytics
- `getBookingStatusBreakdown()` - Booking status distribution
- `getPaymentMethodBreakdown()` - Payment method stats
- `getTopCourtsByBookings()` - Top courts by booking count
- `getTopVenuesByBookings()` - Top venues by booking count

---

## 🗃️ Database Schema

### Core Tables

#### `venues`
- Represents sports facilities/complexes
- Stores location, contact info, operating hours
- Default hourly rates

#### `courts`
- Individual courts within venues
- Sport type association
- Court-specific operating hours and rates

#### `sport_types`
- Available sports (Badminton, Tennis, etc.)
- Category information

#### `bookings`
- Reservation records
- Date, time, duration tracking
- Status: pending, confirmed, cancelled, completed
- User and court association

#### `payments`
- Payment records linked to bookings
- Payment methods: cash, credit_card, debit_card, e_wallet, bank_transfer
- Status tracking: pending, completed, failed, refunded

#### `users`
- User accounts
- Roles: customer, staff, admin
- Authentication credentials

#### `facilities` & `venue_facilities` & `court_facilities`
- Amenities and equipment management
- Categories: amenity, service, equipment
- Linking to venues and courts

#### `images`
- Court and venue images
- File metadata (size, MIME type)
- Display ordering
- Soft deletion support

---

## 👥 User Roles

### Customer
- Browse venues and courts
- Check real-time availability
- Create and manage personal bookings
- View booking history
- Process payments
- **Access:** Landing page, booking page, my bookings

### Staff
- Access all admin features
- Manage venues and courts
- View and manage bookings
- Process bookings on behalf of customers
- **Access:** Full admin panel

### Admin
- Full system control
- All staff permissions plus:
- User account management
- System settings
- Revenue and analytics dashboard
- **Access:** Full admin panel with elevated permissions

---

## 🎯 Key Features Guide

### 1. Landing Page
- Hero section with venue showcase
- Live calendar for selecting dates
- Real-time availability for each date
- Court information with image gallery
- Step-by-step booking guide
- Multi-language support (Indonesian)

### 2. Booking System
- **Step 1:** Select venue and court
- **Step 2:** Choose booking date
- **Step 3:** Select time slot and duration
- **Step 4:** Review and confirm booking
- Automatic conflict detection
- Available slots calculated based on:
  - Court operating hours
  - Existing confirmed bookings
  - User-selected duration

### 3. Admin Dashboard
- **Overview Tab:** KPIs, trends, analytics
- **Venues Tab:** CRUD operations, image management
- **Courts Tab:** CRUD operations, image gallery
- **Bookings Tab:** View, create, manage bookings
- **Payments Tab:** Track payments and revenue
- **Users Tab:** Manage user accounts
- **Facilities Tab:** Link amenities to venues

### 4. Image Management
- Drag-and-drop upload
- Multiple images per venue/court
- Reorder images via drag handles
- Delete individual images
- Display order persistence
- Optimized file storage in `public/uploads/`

### 5. Analytics Dashboard
- Real-time KPI cards
- 30-day booking trend visualization
- Revenue trends with daily breakdown
- Booking status breakdown (pie chart)
- Payment method analysis
- Top courts and venues ranking
- All charts update automatically with new data

---

## 🔧 Development

### Code Style & Standards
- **TypeScript** - Strict mode enabled for type safety
- **React Best Practices** - Functional components with hooks
- **Tailwind CSS** - Utility-first styling
- **Component Organization** - Clear separation of concerns

### Adding New Routes

1. Create a new file in `src/routes/`
2. Export a React component
3. Use `createFileRoute` from TanStack Router

Example:
```tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/new-page')({
  component: NewPage,
})

function NewPage() {
  return <div>New Page Content</div>
}
```

### Adding New Server Functions

1. Create or edit file in `src/server/`
2. Use `createServerFn` from TanStack React Start

Example:
```tsx
import { createServerFn } from '@tanstack/react-start'

export const fetchData = createServerFn({ method: 'GET' })
  .handler(async () => {
    const db = await getDb()
    return db.select().from(yourTable)
  })
```

### Adding Components

1. Create file in `src/components/`
2. Follow React best practices
3. Use Tailwind for styling
4. Export as named export

Example:
```tsx
export function MyComponent() {
  return <div className="...">Content</div>
}
```

---

## 🧪 Testing

### Run All Tests

```bash
pnpm test
```

### Run Tests in Watch Mode

```bash
pnpm test --watch
```

### Test Coverage

Tests are located in `tests/` directory and cover:
- Booking system logic
- Facility management
- Payment management
- User management
- Admin functions
- Booking validation
- Database schema validation

### Example Test

```tsx
import { describe, it, expect } from 'vitest'

describe('Booking System', () => {
  it('should create a booking', () => {
    // Test implementation
  })
})
```

---

## 🚀 Deployment

### Prerequisites for Deployment
- MySQL database (managed service recommended)
- Node.js 18+ hosting environment
- SSL certificate for HTTPS
- Environment variables configured

### Build for Production

```bash
pnpm build
pnpm serve
```

### Deploy to Vercel

Sewa Venue is optimized for Vercel deployment:

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Deploy to Other Platforms

**Docker Support:**
Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN pnpm install
COPY . .
RUN pnpm build
EXPOSE 3000
CMD ["pnpm", "serve"]
```

Build and deploy:
```bash
docker build -t sewa-venue .
docker run -p 3000:3000 sewa-venue
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/sewa-venue.git
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```

4. **Push to branch**
   ```bash
   git push origin feature/amazing-feature
   ```

5. **Open a Pull Request**

### Contribution Guidelines
- Follow existing code style
- Add tests for new features
- Update documentation as needed
- Keep commits atomic and descriptive
- Reference any related issues

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software to use, modify, and distribute it, subject to the license conditions.

---

## 💬 Support

### Getting Help

- **Issues:** [Open an issue](https://github.com/yourusername/sewa-venue/issues) on GitHub
- **Discussions:** Use GitHub Discussions for questions
- **Email:** support@sewa-venue.com

### Common Issues

#### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution:** Ensure MySQL is running and `DATABASE_URL` is correct in `.env`

#### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution:** 
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
# Or use different port
pnpm dev -- --port 3001
```

#### Migration Failures
```bash
# Reset migrations (development only)
pnpm db:migrate --force

# Generate new migration after schema changes
pnpm db:generate
```

---

## 📊 Project Statistics

- **Total Components:** 15+
- **Server Functions:** 20+
- **Database Tables:** 9
- **Test Coverage:** Comprehensive test suite included
- **Lines of Code:** 5,000+
- **Supported Languages:** English, Indonesian

---

## 🔮 Roadmap

### Planned Features
- [ ] Email notifications for bookings
- [ ] SMS reminders for upcoming bookings
- [ ] Social login (Google, Facebook)
- [ ] Multi-currency payment support
- [ ] Advanced recurring bookings
- [ ] QR code check-in system
- [ ] Mobile app (React Native)
- [ ] Real-time notifications
- [ ] Advanced reporting and analytics

---

## 🙏 Acknowledgments

- Built with [TanStack](https://tanstack.com/) ecosystem
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Database powered by [Drizzle ORM](https://orm.drizzle.team/) and [MySQL](https://www.mysql.com/)
- Icons from [Lucide React](https://lucide.dev/)
- Charts powered by [Recharts](https://recharts.org/)

---

## 📞 Contact

**Project Maintainer:** Your Name  
**Email:** your.email@example.com  
**GitHub:** [@yourusername](https://github.com/yourusername)  
**Website:** https://sewa-venue.com

---

## 📌 Latest Updates

**v1.0.0** (Current Release)
- ✅ Core booking system
- ✅ Admin dashboard with analytics
- ✅ Image management and gallery
- ✅ Real-time availability checking
- ✅ Indonesian UI translation
- ✅ Role-based access control
- ✅ Payment tracking
- ✅ Comprehensive test suite

---

**Made with ❤️ by the Sewa Venue Team**

⭐ If you find this project useful, please consider giving it a star on GitHub!

---

*Last updated: November 11, 2025*
