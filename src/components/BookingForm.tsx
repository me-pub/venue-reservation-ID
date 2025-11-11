import React, { useState, useEffect } from 'react'
import { Calendar, Clock, DollarSign, AlertCircle, CheckCircle } from 'lucide-react'
import { createBooking, getAvailableSlots } from '../server/booking.server'

interface Venue {
  id: string
  name: string
  courts: Court[]
}

interface Court {
  id: string
  name: string
  hourlyRate: number | null
  operatingHoursOpen: string
  operatingHoursClose: string
}

interface TimeSlot {
  startTime: string
  endTime: string
  available: boolean
}

export const BookingForm: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Form state
  const [selectedVenue, setSelectedVenue] = useState<string>('')
  const [selectedCourt, setSelectedCourt] = useState<string>('')
  const [bookingDate, setBookingDate] = useState<string>('')
  const [durationHours, setDurationHours] = useState<number>(1)
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null)
  const [notes, setNotes] = useState<string>('')

  // Computed state
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([])
  const [totalPrice, setTotalPrice] = useState<number>(0)

  // Mock venues data - in real app, would fetch from server
  const venues: Venue[] = [
    {
      id: 'venue-1',
      name: 'Badminton Court Premium',
      courts: [
        {
          id: 'court-1',
          name: 'Court A',
          hourlyRate: 400000,
          operatingHoursOpen: '07:00',
          operatingHoursClose: '22:00',
        },
        {
          id: 'court-2',
          name: 'Court B',
          hourlyRate: 400000,
          operatingHoursOpen: '07:00',
          operatingHoursClose: '22:00',
        },
      ],
    },
    {
      id: 'venue-2',
      name: 'Tennis Complex',
      courts: [
        {
          id: 'court-3',
          name: 'Court 1',
          hourlyRate: 500000,
          operatingHoursOpen: '06:00',
          operatingHoursClose: '21:00',
        },
        {
          id: 'court-4',
          name: 'Court 2',
          hourlyRate: 500000,
          operatingHoursOpen: '06:00',
          operatingHoursClose: '21:00',
        },
      ],
    },
  ]

  // Get selected court info
  const venue = venues.find((v) => v.id === selectedVenue)
  const court = venue?.courts.find((c) => c.id === selectedCourt)

  // Load available slots when date or court changes
  useEffect(() => {
    if (selectedCourt && bookingDate && court) {
      const loadSlots = async () => {
        try {
          setLoading(true)
          setError(null)

          const slots = await getAvailableSlots({
            data: {
              courtId: selectedCourt,
              bookingDate,
              operatingStart: court.operatingHoursOpen,
              operatingEnd: court.operatingHoursClose,
              slotDuration: 60, // 1-hour slots
            },
          })

          setAvailableSlots(slots as TimeSlot[])
          setSelectedSlot(null)
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load available slots')
        } finally {
          setLoading(false)
        }
      }

      loadSlots()
    }
  }, [selectedCourt, bookingDate, court])

  // Calculate total price when slot or duration changes
  useEffect(() => {
    if (selectedSlot && court?.hourlyRate) {
      const price = court.hourlyRate * durationHours
      setTotalPrice(price)
    }
  }, [selectedSlot, durationHours, court?.hourlyRate])

  // Get minimum booking date (today or tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split('T')[0]
  }

  // Handle booking submission
  const handleBooking = async () => {
    if (!selectedSlot || !selectedCourt || !bookingDate) {
      setError('Harap lengkapi semua bidang yang diperlukan')
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Calculate end time based on duration
      const endTime = addHours(selectedSlot.startTime, durationHours)

      // Get user ID from localStorage (from AuthContext)
      const userStr = localStorage.getItem('user')
      const user = userStr ? JSON.parse(userStr) : null
      const userId = user?.id

      if (!userId) {
        setError('Pengguna tidak terautentikasi')
        return
      }

      const result = await createBooking({
        data: {
          userId,
          courtId: selectedCourt,
          bookingDate,
          startTime: selectedSlot.startTime,
          endTime: endTime,
          durationHours,
          totalPrice,
          notes: notes || undefined,
        },
      })

      setSuccess(`Pemesanan berhasil dibuat! ID Pemesanan: ${result.id}`)

      // Reset form
      setTimeout(() => {
        setStep(1)
        setSelectedVenue('')
        setSelectedCourt('')
        setBookingDate('')
        setDurationHours(1)
        setSelectedSlot(null)
        setNotes('')
        setSuccess(null)
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  // Helper function to add hours to time string
  const addHours = (time: string, hours: number): string => {
    const [h, m] = time.split(':').map(Number)
    const newHour = (h + hours) % 24
    return newHour.toString().padStart(2, '0') + ':' + m.toString().padStart(2, '0')
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-8 h-8 text-blue-600" />
          Pesan Lapangan
        </h1>
        <p className="text-gray-600 mt-2">Pesan lapangan olahraga pilihan Anda dalam beberapa langkah mudah</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Success Alert */}
      {success && (
        <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
          <p className="text-green-700">{success}</p>
        </div>
      )}

      {/* Progress Indicator */}
      <div className="mb-8 flex justify-between">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition ${
                step >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {s}
            </div>
            {s < 4 && (
              <div
                className={`h-1 w-12 mx-2 transition ${
                  step > s ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Labels */}
      <div className="mb-8 grid grid-cols-4 gap-2 text-xs text-center text-gray-600">
        <span className={step === 1 ? 'font-semibold text-blue-600' : ''}>Venue & Court</span>
        <span className={step === 2 ? 'font-semibold text-blue-600' : ''}>Tanggal</span>
        <span className={step === 3 ? 'font-semibold text-blue-600' : ''}>Waktu</span>
        <span className={step === 4 ? 'font-semibold text-blue-600' : ''}>Konfirmasi</span>
      </div>

      {/* Step 1: Venue & Court Selection */}
      {step === 1 && (
        <div className="space-y-6 bg-white rounded-lg shadow-md p-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Pilih Venue</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {venues.map((v) => (
                <button
                  key={v.id}
                  onClick={() => {
                    setSelectedVenue(v.id)
                    setSelectedCourt('')
                  }}
                  className={`p-4 rounded-lg border-2 transition text-left ${
                    selectedVenue === v.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <p className="font-semibold text-gray-900">{v.name}</p>
                  <p className="text-sm text-gray-600">{v.courts.length} courts tersedia</p>
                </button>
              ))}
            </div>
          </div>

          {venue && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Pilih Court</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {venue.courts.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCourt(c.id)}
                    className={`p-4 rounded-lg border-2 transition text-left ${
                      selectedCourt === c.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <p className="font-semibold text-gray-900">{c.name}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <DollarSign className="w-4 h-4" />
                      Rp {(c.hourlyRate ?? 0).toLocaleString('id-ID')}/hour
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <Clock className="w-4 h-4" />
                      {c.operatingHoursOpen} - {c.operatingHoursClose}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => setStep(2)}
            disabled={!selectedCourt}
            className="w-full mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition font-semibold"
          >
            Berikutnya: Pilih Tanggal
          </button>
        </div>
      )}

      {/* Step 2: Date Selection */}
      {step === 2 && (
        <div className="space-y-6 bg-white rounded-lg shadow-md p-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Pilih Tanggal</label>
            <input
              type="date"
              value={bookingDate}
              onChange={(e) => {
                setBookingDate(e.target.value)
                setSelectedSlot(null)
                setAvailableSlots([])
              }}
              min={getMinDate()}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
            <p className="text-sm text-gray-600 mt-2">Pilih minimal 1 hari sebelumnya</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition font-semibold"
            >
              Kembali
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!bookingDate}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition font-semibold"
            >
              Berikutnya: Pilih Waktu
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Time & Duration Selection */}
      {step === 3 && (
        <div className="space-y-6 bg-white rounded-lg shadow-md p-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Durasi (jam)</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((d) => (
                <button
                  key={d}
                  onClick={() => setDurationHours(d)}
                  className={`flex-1 px-3 py-2 rounded-lg border-2 transition font-semibold ${
                    durationHours === d
                      ? 'border-blue-600 bg-blue-50 text-blue-600'
                      : 'border-gray-300 hover:border-blue-300'
                  }`}
                >
                  {d}h
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Slot Waktu Tersedia</label>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="text-gray-600 mt-2">Memuat slot tersedia...</p>
              </div>
            ) : availableSlots.length === 0 ? (
              <p className="text-center py-8 text-gray-500">Tidak ada slot tersedia untuk tanggal ini</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                {availableSlots.map((slot, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSlot(slot)}
                    disabled={!slot.available}
                    className={`p-3 rounded-lg border-2 transition text-sm font-semibold ${
                      selectedSlot === slot
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : !slot.available
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-blue-300'
                    }`}
                  >
                    {slot.startTime}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition font-semibold"
            >
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              disabled={!selectedSlot}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition font-semibold"
            >
              Next: Confirm
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Review & Confirm */}
      {step === 4 && (
        <div className="space-y-6 bg-white rounded-lg shadow-md p-6">
          <div className="space-y-4">
            <div className="pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600">Venue & Court</p>
              <p className="text-lg font-semibold text-gray-900">
                {venue?.name} - {court?.name}
              </p>
            </div>

            <div className="pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600">Date & Time</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(bookingDate).toLocaleDateString('id-ID', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}{' '}
                at {selectedSlot?.startTime}
              </p>
            </div>

            <div className="pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600">Duration</p>
              <p className="text-lg font-semibold text-gray-900">{durationHours} hour(s)</p>
            </div>

            <div className="pb-4 border-b border-gray-200">
              <label className="block text-sm text-gray-600 mb-2">Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any special requests or notes..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-600 focus:outline-none text-sm"
                rows={3}
              />
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-gray-600">Total Price</p>
              <p className="text-3xl font-bold text-blue-600">
                Rp {totalPrice.toLocaleString('id-ID')}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(3)}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition font-semibold"
            >
              Back
            </button>
            <button
              onClick={handleBooking}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition font-semibold"
            >
              {loading ? 'Processing...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
