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
import { useMemo, useState, useEffect } from 'react'
import { getMasterData } from '../server/master-data.server'
import { getEntityImages } from '../server/image.server'
import { getAvailableSlots } from '../server/booking.server'

const steps: {
  title: string
  description: string
  icon: LucideIcon
}[] = [
  {
    title: 'Periksa Ketersediaan',
    description:
      'Gulir melalui kalender langsung dan pilih lapangan yang sesuai dengan kebutuhan Anda.',
    icon: ShieldCheck,
  },
  {
    title: 'Hubungi Kami untuk Memesan',
    description:
      'Ketuk kartu kontak untuk menghubungi meja layanan untuk grup atau turnamen.',
    icon: MessageCircle,
  },
  {
    title: 'Bayar Di Tempat & Bermain',
    description:
      'Tiba 10 menit sebelum waktu Anda, bayar tarif di tempat, dan mulai bermain.',
    icon: CreditCard,
  },
]

export const Route = createFileRoute('/')({ component: LandingPage })

function LandingPage() {
  const heroImage =
    'https://images.unsplash.com/photo-1506956193162-9e2d05d9b1e0?auto=format&fit=crop&w=1600&q=80'

  const [venues, setVenues] = useState<any[]>([])
  const [courts, setCourts] = useState<any[]>([])
  const [venueImages, setVenueImages] = useState<Record<string, string>>({})
  const [courtImages, setCourtImages] = useState<Record<string, any[]>>({})
  const [timeSlots, setTimeSlots] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [showImageCarousel, setShowImageCarousel] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [selectedVenue, setSelectedVenue] = useState<any>(null)
  const [selectedCourt, setSelectedCourt] = useState<any>(null)
  
  // Date management - start from today
  const baseDate = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today
  }, [])
  
  const upcomingDates = useMemo(() => {
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(baseDate)
      date.setDate(baseDate.getDate() + index)
      return date
    })
  }, [baseDate])
  
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getMasterData()
        setVenues(data.venues)
        setCourts(data.courts)
        
        if (data.venues.length > 0) {
          setSelectedVenue(data.venues[0])
        }
        if (data.courts.length > 0) {
          setSelectedCourt(data.courts[0])
        }
        
        // Set initial date to today
        setSelectedDate(upcomingDates[0])
        
        // Load images for venues and courts
        const venueImageMap: Record<string, string> = {}
        const courtImageMap: Record<string, any[]> = {}
        
        for (const venue of data.venues) {
          try {
            const images = await getEntityImages({ data: venue.id })
            if (images.length > 0) {
              venueImageMap[venue.id] = images[0].filePath
            }
          } catch (error) {
            console.error('Failed to load images for venue:', venue.id)
          }
        }
        
        for (const court of data.courts) {
          try {
            const images = await getEntityImages({ data: court.id })
            if (images.length > 0) {
              courtImageMap[court.id] = images
            }
          } catch (error) {
            console.error('Failed to load images for court:', court.id)
          }
        }
        
        setVenueImages(venueImageMap)
        setCourtImages(courtImageMap)
      } catch (error) {
        console.error('Failed to load master data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [upcomingDates])

  // Fetch available time slots when court or date changes
  useEffect(() => {
    if (!selectedCourt || !selectedDate || !selectedVenue) return

    const fetchSlots = async () => {
      setSlotsLoading(true)
      try {
        const dateStr = selectedDate.toISOString().split('T')[0] // YYYY-MM-DD format
        const slots = await getAvailableSlots({
          data: {
            courtId: selectedCourt.id,
            bookingDate: dateStr,
            operatingStart: selectedVenue.defaultOperatingHoursStart,
            operatingEnd: selectedVenue.defaultOperatingHoursEnd,
            slotDuration: 60, // 1 hour slots
          },
        })
        
        // Convert time format and mark as available/booked
        const formattedSlots = slots.map((slot: any) => ({
          time: convertTo12Hour(slot.startTime),
          isAvailable: slot.available,
          isBooked: !slot.available,
          startTime: slot.startTime,
          endTime: slot.endTime,
        }))
        setTimeSlots(formattedSlots)
      } catch (error) {
        console.error('Failed to load time slots:', error)
        setTimeSlots([])
      } finally {
        setSlotsLoading(false)
      }
    }

    fetchSlots()
  }, [selectedCourt, selectedDate, selectedVenue])

  const weekday = selectedDate?.toLocaleDateString('en-US', {
    weekday: 'long',
  })

  if (isLoading || !selectedVenue || !selectedCourt || !selectedDate) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-lg text-gray-600">Memuat venues dan courts...</p>
      </div>
    )
  }

  const convertTo12Hour = (timeStr: string): string => {
    const [hours, minutes] = timeStr.split(':')
    const hour = parseInt(hours, 10)
    const isPM = hour >= 12
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
    return `${displayHour}:${minutes} ${isPM ? 'PM' : 'AM'}`
  }

  const formatTimeString = (timeStr: string): string => {
    const [hours, minutes] = timeStr.split(':')
    const hour = parseInt(hours, 10)
    const isPM = hour >= 12
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
    return `${displayHour}:${minutes} ${isPM ? 'PM' : 'AM'}`
  }

  const selectedVenueImage = venueImages[selectedVenue.id] || heroImage

  return (
    <div className="bg-[#f8fafc]">
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-20 px-4 pb-24 pt-10">
        <section className="space-y-8">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <div
              className="h-[360px] rounded-[2.5rem] bg-cover bg-center"
              style={{
                backgroundImage: `linear-gradient(180deg, rgba(20, 72, 158, 0.5), rgba(59, 130, 246, 0.85)), url('${selectedVenueImage}')`,
              }}
            />
            <div className="absolute inset-0 flex flex-col items-start justify-end gap-6 rounded-[2.5rem] px-6 pb-10 text-left text-white">
              <p className="text-sm font-medium uppercase tracking-[0.5em] text-white/70">
                Sport Venues
              </p>
              <h1 className="text-4xl font-black leading-tight tracking-[-0.03em] sm:text-5xl">
                Lapangan Anda Menunggu.
              </h1>
              <p className="max-w-2xl text-base font-light text-white/80 sm:text-lg">
                Periksa ketersediaan langsung, pesan dengan tim Anda, dan pesan setiap jam dengan konser

je khusus kami.
              </p>
              <div className="flex flex-wrap gap-4">
                <a
                  href="#availability"
                  className="rounded-full bg-[#137fec] px-6 py-3 text-sm font-semibold tracking-wide text-white transition hover:bg-[#137fec]/90"
                >
                  Lihat Jadwal
                </a>
                <button className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold tracking-wide text-white transition hover:border-white">
                  Simpan ke Kalender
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
                Venues Kami
              </p>
              <h2 className="text-3xl font-bold text-[#0d141b]">
                Lapangan pilihan, dikurasi untuk tim Anda.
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
                  src={venueImages[selectedVenue.id] || selectedVenueImage}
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
                    {selectedVenue.description || 'Premium sports venue with modern facilities.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {/* Placeholder for sports types */}
                  <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                    Sports Venue
                  </span>
                </div>
                <div className="grid gap-4 text-sm text-slate-600 md:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      Location
                    </p>
                    <p className="font-semibold text-slate-900">
                      {selectedVenue.address}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      Hours
                    </p>
                    <p className="font-semibold text-slate-900">
                      {formatTimeString(selectedVenue.defaultOperatingHoursStart)} — {formatTimeString(selectedVenue.defaultOperatingHoursEnd)}
                    </p>
                  </div>
                </div>
                <div className="grid gap-2 text-sm text-slate-500">
                  <p className="font-semibold text-slate-900">
                    Rp {parseInt(selectedVenue.defaultHourlyRate).toLocaleString('id-ID')} / hour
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
                  Premium sports facility.
                </p>
                <p>
                  Professional courts · Modern amenities · Full service booking.
                </p>
              </div>
              <div className="grid gap-3 text-sm text-slate-600">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <p>Available Courts</p>
                  <p className="font-semibold text-slate-900">{courts.filter((c) => c.venueId === selectedVenue.id).length}</p>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <p>Venue Status</p>
                  <p className="font-semibold text-slate-900">{selectedVenue.isActive ? 'Active' : 'Inactive'}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p>Contact Phone</p>
                  <p className="font-semibold text-slate-900">{selectedVenue.contactPhone || 'N/A'}</p>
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
              {courts.filter((c) => c.venueId === selectedVenue.id).map((court) => (
                <button
                  key={court.id}
                  onClick={() => setSelectedCourt(court)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    court.id === selectedCourt.id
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
                  Court
                </p>
              </div>
              <p className="text-sm text-slate-700">
                {selectedCourt.description || 'Professional sports court with modern amenities.'}
              </p>
              
              {/* Court Images Thumbnails */}
              {courtImages[selectedCourt.id] && courtImages[selectedCourt.id].length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-500">
                    Gallery
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {courtImages[selectedCourt.id].map((image, index) => (
                      <button
                        key={image.id}
                        onClick={() => {
                          setCurrentImageIndex(index)
                          setShowImageCarousel(true)
                        }}
                        className="relative overflow-hidden rounded-lg hover:ring-2 hover:ring-[#137fec] transition"
                        title="Click to view carousel"
                      >
                        <img
                          src={image.filePath}
                          alt={`Court image ${index + 1}`}
                          className="h-16 w-16 object-cover"
                        />
                        {index === 0 && (
                          <span className="absolute top-1 right-1 text-xs bg-[#137fec] text-white rounded px-2 py-0.5">
                            {courtImages[selectedCourt.id].length}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-500">
                  Features
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">
                    Professional Court
                  </span>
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
                  {selectedCourt.name}
                </p>
                <p className="text-sm text-slate-500">
                  {weekday}, {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </p>
              </div>
              {slotsLoading ? (
                <div className="text-center py-8 text-gray-500">Memuat slot tersedia...</div>
              ) : timeSlots.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No available slots for this date</div>
              ) : (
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
              )}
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
              Contact {selectedVenue.name}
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
                    {selectedVenue.contactPhone || '+62 (pending)'}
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
                    {selectedVenue.address}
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
                    {formatTimeString(selectedVenue.defaultOperatingHoursStart)} — {formatTimeString(selectedVenue.defaultOperatingHoursEnd)}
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
                    href={`mailto:${selectedVenue.contactEmail || 'info@sportvenues.com'}`}
                    className="font-semibold text-slate-900 underline-offset-2 hover:underline"
                  >
                    {selectedVenue.contactEmail || 'info@sportvenues.com'}
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200">
            <img
              src={selectedVenueImage}
              alt="Map preview of venue"
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        {/* Image Carousel Modal */}
        {showImageCarousel && courtImages[selectedCourt.id] && courtImages[selectedCourt.id].length > 0 && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full overflow-hidden">
              {/* Close Button */}
              <button
                onClick={() => setShowImageCarousel(false)}
                className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
                title="Close"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Image Display */}
              <div className="relative bg-black">
                <img
                  src={courtImages[selectedCourt.id][currentImageIndex].filePath}
                  alt={`Court image ${currentImageIndex + 1}`}
                  className="w-full h-96 object-contain"
                />

                {/* Image Counter */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/60 text-white px-4 py-2 rounded-full text-sm">
                  {currentImageIndex + 1} / {courtImages[selectedCourt.id].length}
                </div>

                {/* Navigation Buttons */}
                {courtImages[selectedCourt.id].length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setCurrentImageIndex(
                          currentImageIndex === 0
                            ? courtImages[selectedCourt.id].length - 1
                            : currentImageIndex - 1
                        )
                      }
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition"
                      title="Previous image"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    <button
                      onClick={() =>
                        setCurrentImageIndex(
                          currentImageIndex === courtImages[selectedCourt.id].length - 1
                            ? 0
                            : currentImageIndex + 1
                        )
                      }
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition"
                      title="Next image"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails */}
              {courtImages[selectedCourt.id].length > 1 && (
                <div className="p-4 bg-slate-50">
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {courtImages[selectedCourt.id].map((image, index) => (
                      <button
                        key={image.id}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`flex-shrink-0 rounded-lg overflow-hidden transition ${
                          currentImageIndex === index
                            ? 'ring-2 ring-[#137fec]'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={image.filePath}
                          alt={`Thumbnail ${index + 1}`}
                          className="h-12 w-12 object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
