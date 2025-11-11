import { createFileRoute } from '@tanstack/react-router'
import {
  CalendarDays,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'

const venues = [
  {
    name: 'City Sports Complex',
    description:
      'Our premier multi-sport facility with exception lighting, court lines for every major game, and community court attendants ready to assist.',
    location: 'Jakarta, Indonesia',
    hours: 'Mon — Sun · 6:00 AM — 10:00 PM',
    pricing: '$40 / hour per court',
    image:
      'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80',
    availableSports: ['Basketball', 'Futsal', 'Volleyball', 'Badminton'],
    operatingHours: [
      { label: 'Mon — Fri', time: '6:00 AM — 10:00 PM' },
      { label: 'Sat — Sun', time: '7:00 AM — 9:00 PM' },
      { label: 'Private events', time: '5:00 AM — 1:00 AM' },
    ],
  },
  {
    name: 'Riverside Athletic Center',
    description:
      'Light-drenched courts beside the river with dedicated locker rooms, wifi lounges, and infrared temperature checks.',
    location: 'Bandung, Indonesia',
    hours: 'Mon — Sat · 6:00 AM — 9:00 PM',
    pricing: '$35 / hour per court',
    image:
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80',
    availableSports: ['Basketball', 'Futsal', 'Pickleball'],
    operatingHours: [
      { label: 'Mon — Fri', time: '6:00 AM — 9:00 PM' },
      { label: 'Sat — Sun', time: '7:00 AM — 8:00 PM' },
      { label: 'League nights', time: '5:00 PM — 11:00 PM' },
    ],
  },
  {
    name: 'Mountain View Rec Park',
    description:
      'Outdoor courts with premium scoreboard displays, fresh air filtration, and scenic mountain views.',
    location: 'Bogor, Indonesia',
    hours: 'Tue — Sun · 7:00 AM — 11:00 PM',
    pricing: '$32 / hour per court',
    image:
      'https://images.unsplash.com/photo-1454817699696-438ac2f1c6f5?auto=format&fit=crop&w=1400&q=80',
    availableSports: ['Tennis', 'Basketball', 'Volleyball', 'Soccer'],
    operatingHours: [
      { label: 'Daily', time: '7:00 AM — 10:00 PM' },
      { label: 'Sunrise sessions', time: '5:30 AM — 7:00 AM' },
      { label: 'Night lights', time: '8:00 PM — 12:00 AM' },
    ],
  },
]

const courts = [
  {
    name: 'Basketball Court A',
    type: 'Basketball',
    description: 'Premium maple floor, LED scoreboard, and professional hoops.',
    features: ['Maple flooring', 'LED scoreboard', 'Sound system'],
  },
  {
    name: 'Basketball Court B',
    type: 'Basketball',
    description: 'Open layout with adjustable hoops and tinted viewing gallery.',
    features: ['Adjustable hoops', 'Gallery seating', 'Air filtration'],
  },
  {
    name: 'Full Pitch',
    type: 'Futsal',
    description: 'Indoor futsal pitch with edge netting and climate control.',
    features: ['Climate control', 'Pitch netting', 'Team benches'],
  },
  {
    name: 'Tenis Court 1',
    type: 'Tennis',
    description: 'All-weather hard court with Pro-spin surface lighting.',
    features: ['Pro-spin surface', 'Floodlights', 'Ball machine'],
  },
]

const generateTimeSlots = () => {
  const slots = []
  for (let hour = 5; hour < 22; hour++) {
    const isPM = hour >= 12
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
    const timeString = `${displayHour}:00 ${isPM ? 'PM' : 'AM'}`
    
    // Mark some slots as booked for demo
    const bookedSlots = ['9:00 AM', '11:00 AM', '3:00 PM', '4:00 PM', '7:00 PM']
    const isBooked = bookedSlots.includes(timeString)
    
    slots.push({
      time: timeString,
      isAvailable: !isBooked,
      isBooked: isBooked,
    })
  }
  return slots
}

const timeSlots = generateTimeSlots()

const steps: {
  title: string
  description: string
  icon: LucideIcon
}[] = [
  {
    title: 'Check Availability',
    description:
      'Scroll through the live calendar and pick a court that fits your squad.',
    icon: ShieldCheck,
  },
  {
    title: 'Contact Us to Book',
    description:
      'Tap the contact card to reach the front desk for groups or tournaments.',
    icon: MessageCircle,
  },
  {
    title: 'Pay In-Person & Play',
    description:
      'Arrive 10 minutes before your slot, pay the in-person fee, and warm up.',
    icon: CreditCard,
  },
]

const contactInfo = {
  phone: '+62 21 2920 555',
  email: 'contact@sportvenues.com',
  location: '129 Sporty Lane, Jakarta, ID',
  hours: 'Mon — Sun · 6:00 AM — 10:00 PM',
  map:
    'https://images.unsplash.com/photo-1482192597420-4813f5b4c1c0?auto=format&fit=crop&w=1200&q=80',
}

const heroImage =
  'https://images.unsplash.com/photo-1506956193162-9e2d05d9b1e0?auto=format&fit=crop&w=1600&q=80'

export const Route = createFileRoute('/')({ component: LandingPage })

function LandingPage() {
  const [selectedVenue, setSelectedVenue] = useState(venues[0])
  const [selectedCourt, setSelectedCourt] = useState(courts[0])
  const baseDate = useMemo(() => {
    const seed = new Date(2025, 0, 10)
    seed.setHours(0, 0, 0, 0)
    return seed
  }, [])
  const upcomingDates = useMemo(() => {
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(baseDate)
      date.setDate(baseDate.getDate() + index)
      return date
    })
  }, [baseDate])
  const [selectedDate, setSelectedDate] = useState(upcomingDates[0])

  const weekday = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
  })
  const dateListRef = useRef<HTMLDivElement>(null)
  const scrollDates = (direction: 'left' | 'right') => {
    const el = dateListRef.current
    if (!el) return
    el.scrollBy({
      left: direction === 'left' ? -220 : 220,
      behavior: 'smooth',
    })
  }

  return (
    <div className="bg-[#f8fafc]">
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-20 px-4 pb-24 pt-10">
        <section className="space-y-8">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <div
              className="h-[360px] rounded-[2.5rem] bg-cover bg-center"
              style={{
                backgroundImage: `linear-gradient(180deg, rgba(20, 72, 158, 0.5), rgba(59, 130, 246, 0.85)), url('${heroImage}')`,
              }}
            />
            <div className="absolute inset-0 flex flex-col items-start justify-end gap-6 rounded-[2.5rem] px-6 pb-10 text-left text-white">
              <p className="text-sm font-medium uppercase tracking-[0.5em] text-white/70">
                Sport Venues
              </p>
              <h1 className="text-4xl font-black leading-tight tracking-[-0.03em] sm:text-5xl">
                Your Court Awaits.
              </h1>
              <p className="max-w-2xl text-base font-light text-white/80 sm:text-lg">
                Easily check live availability, book with your team, and reserve
                every hour with our dedicated concierge.
              </p>
              <div className="flex flex-wrap gap-4">
                <a
                  href="#availability"
                  className="rounded-full bg-[#137fec] px-6 py-3 text-sm font-semibold tracking-wide text-white transition hover:bg-[#137fec]/90"
                >
                  View Schedule
                </a>
                <button className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold tracking-wide text-white transition hover:border-white">
                  Save to Calendar
                </button>
              </div>
            </div>
          </div>
        </section>

        <section
          id="venues"
          className="space-y-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_10px_60px_rgba(15,23,42,0.08)]"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                Our Venues
              </p>
              <h2 className="text-3xl font-bold text-[#0d141b]">
                Handpicked courts, curated for your squad.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {venues.map((venue) => (
                <button
                  key={venue.name}
                  onClick={() => setSelectedVenue(venue)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    venue.name === selectedVenue.name
                      ? 'border-[#137fec] bg-[#137fec]/10 text-[#137fec]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                  }`}
                >
                  {venue.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src={selectedVenue.image}
                  alt={selectedVenue.name}
                  className="h-64 w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="mt-6 flex flex-col gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.4em] text-slate-500">
                    Featured Venue
                  </p>
                  <h3 className="text-2xl font-bold text-[#0d141b]">
                    {selectedVenue.name}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {selectedVenue.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {selectedVenue.availableSports.map((sport) => (
                    <span
                      key={sport}
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-500"
                    >
                      {sport}
                    </span>
                  ))}
                </div>
                <div className="grid gap-4 text-sm text-slate-600 md:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      Location
                    </p>
                    <p className="font-semibold text-slate-900">
                      {selectedVenue.location}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      Hours
                    </p>
                    <p className="font-semibold text-slate-900">
                      {selectedVenue.hours}
                    </p>
                  </div>
                </div>
                <div className="grid gap-2 text-sm text-slate-500">
                  <p className="font-semibold text-slate-900">
                    {selectedVenue.pricing}
                  </p>
                  <p>Private concierge & group pricing available.</p>
                </div>
                <a
                  href="#availability"
                  className="inline-flex max-w-fit items-center justify-center rounded-full bg-[#137fec] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#137fec]/90"
                >
                  View Court Schedules
                </a>
              </div>
            </div>

            <div className="space-y-4 rounded-[1.5rem] border border-slate-200 bg-white p-6">
              <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                Venue Snapshot
              </p>
              <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">
                  All courts sanitized every 30 minutes.
                </p>
                <p>
                  Private lockers · Digital keycards · Live chat with venue staff.
                </p>
              </div>
              <div className="grid gap-3 text-sm text-slate-600">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <p>Available Courts</p>
                  <p className="font-semibold text-slate-900">24</p>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <p>Coaching Staff</p>
                  <p className="font-semibold text-slate-900">12</p>
                </div>
                <div className="flex items-center justify-between">
                  <p>Avg. Booking Time</p>
                  <p className="font-semibold text-slate-900">45 min</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="availability"
          className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                Find a Time
              </p>
              <h2 className="text-3xl font-bold text-[#0d141b]">
                Play at {selectedVenue.name}
              </h2>
              <p className="text-sm text-slate-600">
                Select a court, choose a date, and reserve the slot instantly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {courts.map((court) => (
                <button
                  key={court.name}
                  onClick={() => setSelectedCourt(court)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    court.name === selectedCourt.name
                      ? 'border-[#137fec] bg-[#137fec]/10 text-[#137fec]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                  }`}
                >
                  {court.name}
                </button>
              ))}
            </div>
          </div>

          {/* Date Selector - Full Width */}
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                  Select a date
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  Operating hours: {selectedVenue.hours}
                </p>
              </div>
            </div>
            <div className="mt-4 -mx-2 flex flex-nowrap gap-3 overflow-x-auto px-2 pb-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600">
              {upcomingDates.map((date) => {
                const isSelected =
                  date.toDateString() === selectedDate.toDateString()
                const dayNumber = date.getDate()
                const dayLabel = date.toLocaleDateString('en-US', {
                  weekday: 'short',
                })
                const monthLabel = date.toLocaleDateString('en-US', {
                  month: 'short',
                })
                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`flex min-w-[80px] flex-col items-center gap-1 rounded-2xl border px-4 py-2 text-center text-sm font-semibold transition ${
                      isSelected
                        ? 'border-[#137fec] bg-[#137fec]/10 text-[#137fec]'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-xs uppercase tracking-[0.3em] text-slate-400">
                      {dayLabel}
                    </span>
                    <span className="text-2xl font-bold text-slate-900">
                      {dayNumber}
                    </span>
                    <span className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      {monthLabel}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Court Info and Time Selection - 2 Column Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Court Information */}
            <div className="space-y-4 rounded-[1.5rem] border border-slate-200 bg-white p-6">
              <div className="text-xs uppercase tracking-[0.4em] text-slate-500">
                <span>Court Information</span>
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900">
                  {selectedCourt.name}
                </p>
                <p className="text-sm text-slate-600">
                  {selectedCourt.type}
                </p>
              </div>
              <p className="text-sm text-slate-700">
                {selectedCourt.description}
              </p>
              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-500">
                  Features
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedCourt.features?.map((feature) => (
                    <span
                      key={feature}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Schedule and Time Selection */}
            <div className="space-y-4 rounded-[1.5rem] border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.4em] text-slate-500">
                <span>Schedule</span>
                <span>{weekday}, {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {selectedCourt.name} · {selectedCourt.type}
                </p>
                <p className="text-sm text-slate-500">
                  {weekday}, {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm sm:grid-cols-4">
                {timeSlots.map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={slot.isBooked}
                    className={`flex flex-col items-center rounded-lg border px-2 py-2 text-center font-semibold transition ${
                      slot.isBooked
                        ? 'border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100 hover:border-green-400'
                    }`}
                  >
                    <span className="text-xs">{slot.time}</span>
                    <span className="text-xs font-normal mt-1">
                      {slot.isBooked ? '✕ Booked' : '✓ Free'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-6"
        >
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
              Booking is Easy
            </p>
            <h2 className="text-3xl font-bold text-[#0d141b]">
              Three steps to get you on the court
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon
              return (
                <div
                  key={step.title}
                  className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-6 text-sm shadow-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#137fec]/10 text-[#137fec]">
                    <Icon />
                  </div>
                  <h3 className="text-lg font-semibold text-[#0d141b]">
                    {step.title}
                  </h3>
                  <p className="text-slate-600">
                    {step.description}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        <section
          id="contact"
          className="grid gap-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_10px_40px_rgba(15,23,42,0.08)] lg:grid-cols-[1fr_1fr]"
        >
          <div className="space-y-6">
            <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
              Ready to Book?
            </p>
            <h2 className="text-3xl font-bold text-[#0d141b]">
              Contact the City Sports Complex
            </h2>
            <p className="text-sm text-slate-600">
              Booking is done in person or over the phone. Please call to secure
              your preferred slot, or pop by the front desk.
            </p>
            <div className="rounded-[1.5rem] border border-slate-100 bg-white/80 p-5 text-sm">
              <div className="flex items-center gap-3">
                <Phone className="text-[#137fec]" size={20} />
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                    Call
                  </p>
                  <p className="font-semibold text-slate-900">
                    {contactInfo.phone}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <MapPin className="text-[#137fec]" size={20} />
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                    Address
                  </p>
                  <p className="font-semibold text-slate-900">
                    {contactInfo.location}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Clock className="text-[#137fec]" size={20} />
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                    Hours
                  </p>
                  <p className="font-semibold text-slate-900">
                    {contactInfo.hours}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <CalendarDays className="text-[#137fec]" size={20} />
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                    Email
                  </p>
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="font-semibold text-slate-900 underline-offset-2 hover:underline"
                  >
                    {contactInfo.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200">
            <img
              src={contactInfo.map}
              alt="Map preview of City Sports Complex"
              className="h-full w-full object-cover"
            />
          </div>
        </section>
      </main>
    </div>
  )
}
