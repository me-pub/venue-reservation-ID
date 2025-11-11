import { createFileRoute, useNavigate } from '@tanstack/react-router'import { createFileRoute } from '@tanstack/react-router'

import { useState, useEffect } from 'react'

import { Calendar, Clock, MapPin, DollarSign, User, ArrowLeft } from 'lucide-react'export const Route = createFileRoute('/admin/bookings/create')({

import { db } from '../server/db'  component: RouteComponent,

import { createBooking } from '../server/booking.server'})

import { ProtectedRoute } from '../components/ProtectedRoute'

import { courts, venues, users, sportTypes } from '../db/schema'function RouteComponent() {

  return <div>Hello "/admin/bookings/create"!</div>

export const Route = createFileRoute('/admin/bookings/create')({}

  component: CreateBookingPage,
})

interface FormData {
  customerName: string
  customerEmail: string
  customerPhone: string
  courtId: string
  bookingDate: string
  startTime: string
  duration: number
  notes: string
  paymentMethod: 'cash' | 'credit_card' | 'debit_card' | 'e_wallet' | 'bank_transfer'
}

interface VenueWithCourts {
  id: string
  name: string
  courts: {
    id: string
    name: string
    hourlyRate: string
  }[]
}

function CreateBookingPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [venuesData, setVenuesData] = useState<VenueWithCourts[]>([])
  const [selectedVenue, setSelectedVenue] = useState<string>('')
  const [courtHourlyRate, setCourtHourlyRate] = useState<number>(0)

  const [formData, setFormData] = useState<FormData>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    courtId: '',
    bookingDate: '',
    startTime: '',
    duration: 1,
    notes: '',
    paymentMethod: 'cash',
  })

  // Load venues and courts
  useEffect(() => {
    const loadVenues = async () => {
      try {
        // This would typically come from a server function
        // For now, we'll show a placeholder
        setError('Note: Venue and court selection requires server-side data loading')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load venues')
      }
    }

    loadVenues()
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'duration' ? parseInt(value) : value,
    }))
  }

  const handleCourtChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const courtId = e.target.value
    setFormData((prev) => ({ ...prev, courtId }))

    // Find court and set hourly rate
    if (selectedVenue) {
      const venue = venuesData.find((v) => v.id === selectedVenue)
      const court = venue?.courts.find((c) => c.id === courtId)
      if (court) {
        setCourtHourlyRate(parseInt(court.hourlyRate))
      }
    }
  }

  const calculateTotal = () => {
    return courtHourlyRate * formData.duration
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (!formData.customerName || !formData.customerEmail || !formData.customerPhone) {
        throw new Error('Please fill in all customer information')
      }

      if (!formData.courtId || !formData.bookingDate || !formData.startTime) {
        throw new Error('Please select court, date, and time')
      }

      // Calculate end time
      const [hours, minutes] = formData.startTime.split(':')
      const startHour = parseInt(hours)
      const endHour = startHour + formData.duration
      const endTime = `${String(endHour).padStart(2, '0')}:${minutes}`

      // Create booking via server function
      const result = await createBooking({
        data: {
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          customerPhone: formData.customerPhone,
          courtId: formData.courtId,
          bookingDate: new Date(formData.bookingDate),
          startTime: formData.startTime as any,
          endTime: endTime as any,
          durationHours: formData.duration,
          totalPrice: calculateTotal().toString() as any,
          notes: formData.notes || null,
          paymentMethod: formData.paymentMethod,
        },
      })

      // Success - navigate back to bookings
      await navigate({ to: '/admin' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <button
            onClick={() => navigate({ to: '/admin' })}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Bookings
          </button>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Calendar className="w-8 h-8 text-blue-600" />
              Create New Booking
            </h1>
            <p className="text-gray-600 mb-8">Fill in the form below to create a new court booking</p>

            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <p className="text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Information */}
              <fieldset className="border border-gray-200 rounded-lg p-6">
                <legend className="text-lg font-semibold text-gray-900 px-2">Customer Information</legend>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4 inline mr-2" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      placeholder="Enter customer name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={formData.customerEmail}
                      onChange={handleInputChange}
                      placeholder="customer@example.com"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={formData.customerPhone}
                      onChange={handleInputChange}
                      placeholder="+62 812 3456 7890"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              </fieldset>

              {/* Booking Details */}
              <fieldset className="border border-gray-200 rounded-lg p-6">
                <legend className="text-lg font-semibold text-gray-900 px-2">Booking Details</legend>

                <div className="space-y-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin className="w-4 h-4 inline mr-2" />
                        Court
                      </label>
                      <select
                        name="courtId"
                        value={formData.courtId}
                        onChange={handleCourtChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="">Select a court</option>
                        {/* Courts would be loaded from server */}
                        <option value="">Loading courts...</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Booking Date
                      </label>
                      <input
                        type="date"
                        name="bookingDate"
                        value={formData.bookingDate}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Clock className="w-4 h-4 inline mr-2" />
                        Start Time
                      </label>
                      <input
                        type="time"
                        name="startTime"
                        value={formData.startTime}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Duration (hours)</label>
                      <select
                        name="duration"
                        value={formData.duration}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {[1, 2, 3, 4, 5, 6].map((h) => (
                          <option key={h} value={h}>
                            {h} hour{h > 1 ? 's' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <DollarSign className="w-4 h-4 inline mr-2" />
                        Total Price
                      </label>
                      <input
                        type="text"
                        value={`IDR ${calculateTotal().toLocaleString()}`}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Any special requests or notes"
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </fieldset>

              {/* Payment */}
              <fieldset className="border border-gray-200 rounded-lg p-6">
                <legend className="text-lg font-semibold text-gray-900 px-2">Payment</legend>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="cash">Cash</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="debit_card">Debit Card</option>
                    <option value="e_wallet">E-Wallet</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
              </fieldset>

              {/* Form Actions */}
              <div className="flex gap-4 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => navigate({ to: '/admin' })}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition-colors"
                >
                  {loading ? 'Creating...' : 'Create Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
