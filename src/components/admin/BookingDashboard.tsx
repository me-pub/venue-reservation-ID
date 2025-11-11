import React, { useState, useEffect } from 'react'
import { Calendar, Clock, User, MapPin, DollarSign, Trash2, Check, X, Plus } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { getAllBookings, cancelBooking, confirmBooking } from '../../server/booking.server'

interface BookingRecord {
  id: string
  userId: string
  courtId: string
  bookingDate: Date
  startTime: string
  endTime: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  totalPrice: string
  courtName: string | null
  venueName: string | null
  userName: string | null
}

export const BookingDashboard: React.FC = () => {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [filteredBookings, setFilteredBookings] = useState<BookingRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filter state
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterVenue, setFilterVenue] = useState<string>('all')
  const [filterDate, setFilterDate] = useState<string>('')

  // Load bookings
  useEffect(() => {
    const loadBookings = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getAllBookings()
        setBookings(data as BookingRecord[])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load bookings')
      } finally {
        setLoading(false)
      }
    }

    loadBookings()
  }, [])

  // Apply filters
  useEffect(() => {
    let filtered = [...bookings]

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter((b) => b.status === filterStatus)
    }

    // Filter by venue
    if (filterVenue !== 'all') {
      filtered = filtered.filter((b) => b.venueName === filterVenue)
    }

    // Filter by date
    if (filterDate) {
      filtered = filtered.filter((b) => {
        const bookingDate = new Date(b.bookingDate).toISOString().split('T')[0]
        return bookingDate === filterDate
      })
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime())

    setFilteredBookings(filtered)
  }, [bookings, filterStatus, filterVenue, filterDate])

  // Get unique venues for filter
  const venues = Array.from(new Set(bookings.map((b) => b.venueName).filter((v): v is string => v !== null)))

  // Status badge styles
  const getStatusBadgeClass = (status: string): string => {
    const classes = 'px-3 py-1 rounded-full text-xs font-semibold'
    switch (status) {
      case 'pending':
        return `${classes} bg-yellow-100 text-yellow-800`
      case 'confirmed':
        return `${classes} bg-blue-100 text-blue-800`
      case 'completed':
        return `${classes} bg-green-100 text-green-800`
      case 'cancelled':
        return `${classes} bg-red-100 text-red-800`
      default:
        return `${classes} bg-gray-100 text-gray-800`
    }
  }

  // Handle confirm booking
  const handleConfirmBooking = async (bookingId: string) => {
    try {
      await confirmBooking({ data: bookingId })
      // Update local state
      setBookings(
        bookings.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'confirmed' as const }
            : b
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm booking')
    }
  }

  // Handle cancel booking
  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return
    }

    try {
      await cancelBooking({ data: bookingId })
      // Update local state
      setBookings(
        bookings.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'cancelled' as const }
            : b
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel booking')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-8 h-8 text-blue-600" />
          Bookings Management
        </h1>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            Total: <span className="font-semibold">{filteredBookings.length}</span> bookings
          </div>
          <button
            onClick={async () => {
              try {
                await navigate({ to: '/admin/bookings/create' })
              } catch (err) {
                console.error('Navigation error:', err)
              }
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Booking
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Filter Section */}
      <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
        <h2 className="font-semibold text-gray-700">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Venue Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Venue</label>
            <select
              value={filterVenue}
              onChange={(e) => setFilterVenue(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Venues</option>
              {venues.map((venue) => (
                <option key={venue} value={venue}>
                  {venue}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Clear Filters Button */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setFilterStatus('all')
                setFilterVenue('all')
                setFilterDate('')
              }}
              className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No bookings found matching your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">User</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Court</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Venue</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Time</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Price</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900">{booking.userName || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{booking.courtName || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-900">{booking.venueName || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{new Date(booking.bookingDate).toLocaleDateString()}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">
                          {booking.startTime} - {booking.endTime}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <p className="font-semibold text-gray-900">
                          Rp {Number(booking.totalPrice).toLocaleString('id-ID')}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={getStatusBadgeClass(booking.status)}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {booking.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleConfirmBooking(booking.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition"
                            title="Confirm booking"
                          >
                            <Check className="w-4 h-4" />
                            <span className="text-xs">Confirm</span>
                          </button>
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                            title="Cancel booking"
                          >
                            <X className="w-4 h-4" />
                            <span className="text-xs">Cancel</span>
                          </button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                          title="Cancel booking"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="text-xs">Cancel</span>
                        </button>
                      )}
                      {booking.status === 'cancelled' || booking.status === 'completed' ? (
                        <span className="text-xs text-gray-500">-</span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <p className="text-sm text-blue-600 font-medium">Pending</p>
          <p className="text-2xl font-bold text-blue-900">
            {filteredBookings.filter((b) => b.status === 'pending').length}
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <p className="text-sm text-green-600 font-medium">Confirmed</p>
          <p className="text-2xl font-bold text-green-900">
            {filteredBookings.filter((b) => b.status === 'confirmed').length}
          </p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <p className="text-sm text-purple-600 font-medium">Completed</p>
          <p className="text-2xl font-bold text-purple-900">
            {filteredBookings.filter((b) => b.status === 'completed').length}
          </p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
          <p className="text-sm text-red-600 font-medium">Cancelled</p>
          <p className="text-2xl font-bold text-red-900">
            {filteredBookings.filter((b) => b.status === 'cancelled').length}
          </p>
        </div>
      </div>
    </div>
  )
}
