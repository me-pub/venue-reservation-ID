import React, { useState, useEffect } from 'react'
import { Calendar, Clock, MapPin, Trash2, RefreshCw, AlertCircle } from 'lucide-react'
import { getBookingsByUser, cancelBooking } from '../server/booking.server'
import { useAuth } from '../contexts/AuthContext'

interface UserBooking {
  id: string
  courtId: string
  bookingDate: Date
  startTime: string
  endTime: string
  durationHours: number
  totalPrice: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  courtName: string | null
  venueName: string | null
}

export const UserBookings: React.FC = () => {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<UserBooking[]>([])
  const [filteredBookings, setFilteredBookings] = useState<UserBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [refreshing, setRefreshing] = useState(false)

  // Load bookings on mount
  useEffect(() => {
    loadBookings()
  }, [user?.id])

  // Apply filters
  useEffect(() => {
    let filtered = [...bookings]

    if (filterStatus !== 'all') {
      filtered = filtered.filter((b) => b.status === filterStatus)
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime())

    setFilteredBookings(filtered)
  }, [bookings, filterStatus])

  const loadBookings = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      setError(null)

      const data = await getBookingsByUser({
        data: {
          userId: user.id,
        },
      })

      setBookings(data as UserBooking[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadBookings()
    setRefreshing(false)
  }

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return
    }

    try {
      await cancelBooking({
        data: bookingId,
      })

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

  // Status badge text
  const getStatusText = (status: string): string => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-8 h-8 text-blue-600" />
          My Bookings
        </h1>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-3 font-medium border-b-2 transition ${
              filterStatus === status
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {status === 'all' ? 'All Bookings' : getStatusText(status)}
            {' '}
            <span className="text-sm text-gray-500">
              ({filteredBookings.length})
            </span>
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50 text-gray-400" />
          <p className="text-gray-600 mb-2">No {filterStatus !== 'all' ? filterStatus : ''} bookings found</p>
          <p className="text-sm text-gray-500">
            {filterStatus === 'all' ? 'Create a new booking to get started!' : 'Try selecting a different status'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition overflow-hidden"
            >
              <div className="p-6 space-y-4">
                {/* Header Row */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{booking.courtName || 'N/A'}</h3>
                      <span className={getStatusBadgeClass(booking.status)}>
                        {getStatusText(booking.status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {booking.venueName || 'N/A'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">
                      Rp {Number(booking.totalPrice).toLocaleString('id-ID')}
                    </p>
                    <p className="text-xs text-gray-500">Total price</p>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xs text-gray-600 uppercase font-semibold">Date</p>
                    <p className="text-sm text-gray-900 font-medium">
                      {new Date(booking.bookingDate).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase font-semibold flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Time
                    </p>
                    <p className="text-sm text-gray-900 font-medium">
                      {booking.startTime} - {booking.endTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase font-semibold">Duration</p>
                    <p className="text-sm text-gray-900 font-medium">{booking.durationHours} hour(s)</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-between pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
                    Booking ID: <span className="font-mono">{booking.id.substring(0, 8)}...</span>
                  </div>
                  <div className="flex gap-2">
                    {booking.status === 'pending' && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="flex items-center gap-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        Cancel
                      </button>
                    )}
                    {booking.status === 'confirmed' && (
                      <>
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          className="flex items-center gap-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                        >
                          <Trash2 className="w-4 h-4" />
                          Cancel
                        </button>
                        <button className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm font-medium">
                          <RefreshCw className="w-4 h-4" />
                          Reschedule
                        </button>
                      </>
                    )}
                    {booking.status === 'completed' && (
                      <button className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium cursor-not-allowed">
                        Completed
                      </button>
                    )}
                    {booking.status === 'cancelled' && (
                      <button className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium cursor-not-allowed">
                        Cancelled
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Stats */}
      {bookings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6 border-t border-gray-200">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-sm text-blue-600 font-medium">Total Bookings</p>
            <p className="text-2xl font-bold text-blue-900">{bookings.length}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
            <p className="text-sm text-yellow-600 font-medium">Pending</p>
            <p className="text-2xl font-bold text-yellow-900">
              {bookings.filter((b) => b.status === 'pending').length}
            </p>
          </div>
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <p className="text-sm text-green-600 font-medium">Confirmed</p>
            <p className="text-2xl font-bold text-green-900">
              {bookings.filter((b) => b.status === 'confirmed').length}
            </p>
          </div>
          <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
            <p className="text-sm text-purple-600 font-medium">Completed</p>
            <p className="text-2xl font-bold text-purple-900">
              {bookings.filter((b) => b.status === 'completed').length}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
