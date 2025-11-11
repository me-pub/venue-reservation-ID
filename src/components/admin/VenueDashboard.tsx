import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Images, X } from 'lucide-react'
import { createVenueWithDetails, getAllVenues, updateVenue, deactivateVenue } from '../../server/admin.server'
import { ImageUpload } from '../ImageUpload'

interface DbVenue {
  id: string
  name: string
  address: string
  description: string | null
  contactPhone: string | null
  contactEmail: string | null
  defaultOperatingHoursStart: string
  defaultOperatingHoursEnd: string
  defaultHourlyRate: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface UIVenue {
  id: string
  name: string
  address: string
  city: string
  phone: string
  hourlyRate: number
  operatingHoursOpen: string
  operatingHoursClose: string
  isActive: boolean
}

// Transform database venue to UI venue
function dbVenueToUI(dbVenue: DbVenue): UIVenue {
  return {
    id: dbVenue.id,
    name: dbVenue.name,
    address: dbVenue.address,
    city: dbVenue.description || '',
    phone: dbVenue.contactPhone || '',
    hourlyRate: parseInt(dbVenue.defaultHourlyRate) || 0,
    operatingHoursOpen: dbVenue.defaultOperatingHoursStart,
    operatingHoursClose: dbVenue.defaultOperatingHoursEnd,
    isActive: dbVenue.isActive,
  }
}

export function VenueDashboard() {
  const [showForm, setShowForm] = useState(false)
  const [venues, setVenues] = useState<UIVenue[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showImageUpload, setShowImageUpload] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    phone: '',
    hourlyRate: 100000,
    operatingHoursOpen: '08:00',
    operatingHoursClose: '22:00',
  })

  // Load venues on mount
  useEffect(() => {
    loadVenues()
  }, [])

  const loadVenues = async () => {
    setIsLoading(true)
    try {
      const data = (await getAllVenues()) as DbVenue[]
      setVenues(data.map(dbVenueToUI))
    } catch (error) {
      console.error('Failed to load venues:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      if (editingId) {
        await updateVenue({
          data: {
            id: editingId,
            name: formData.name,
            address: formData.address,
            city: formData.city,
            phone: formData.phone,
            hourlyRate: formData.hourlyRate,
            operatingHoursOpen: formData.operatingHoursOpen,
            operatingHoursClose: formData.operatingHoursClose,
          },
        })
      } else {
        await createVenueWithDetails({
          data: {
            name: formData.name,
            address: formData.address,
            city: formData.city,
            phone: formData.phone,
            hourlyRate: formData.hourlyRate,
            operatingHoursOpen: formData.operatingHoursOpen,
            operatingHoursClose: formData.operatingHoursClose,
          },
        })
      }
      await loadVenues()
      setShowForm(false)
      setEditingId(null)
      resetForm()
    } catch (error) {
      console.error('Failed to save venue:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeactivate = async (id: string) => {
    if (window.confirm('Are you sure you want to deactivate this venue?')) {
      try {
        await deactivateVenue({ data: { id } })
        await loadVenues()
      } catch (error) {
        console.error('Failed to deactivate venue:', error)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      city: '',
      phone: '',
      hourlyRate: 100000,
      operatingHoursOpen: '08:00',
      operatingHoursClose: '22:00',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Venues</h2>
        <button
          onClick={() => {
            setShowForm(!showForm)
            if (!showForm) resetForm()
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          New Venue
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Venue' : 'Create New Venue'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Venue Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter venue name"
                  required
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">City *</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Enter city"
                  required
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Address *</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter venue address"
                  rows={2}
                  required
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Phone *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+62 812 345 6789"
                  required
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Hourly Rate (Rp) *</label>
                <input
                  type="number"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: parseInt(e.target.value) })}
                  placeholder="100000"
                  required
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Opening Time *</label>
                <input
                  type="time"
                  value={formData.operatingHoursOpen}
                  onChange={(e) => setFormData({ ...formData, operatingHoursOpen: e.target.value })}
                  required
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Closing Time *</label>
                <input
                  type="time"
                  value={formData.operatingHoursClose}
                  onChange={(e) => setFormData({ ...formData, operatingHoursClose: e.target.value })}
                  required
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : editingId ? 'Update Venue' : 'Create Venue'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  resetForm()
                }}
                disabled={isLoading}
                className="px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {isLoading ? (
          <div className="p-6 text-center text-gray-500">Loading venues...</div>
        ) : venues.length === 0 ? (
          <div className="p-6 text-center text-gray-500">No venues yet. Create one to get started!</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">City</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Rate/Hour</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Hours</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {venues.map((venue) => (
                <tr key={venue.id}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{venue.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{venue.city}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">Rp {venue.hourlyRate.toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {venue.operatingHoursOpen} - {venue.operatingHoursClose}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${venue.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {venue.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(venue.id)
                        setFormData({
                          name: venue.name,
                          address: venue.address,
                          city: venue.city,
                          phone: venue.phone,
                          hourlyRate: venue.hourlyRate,
                          operatingHoursOpen: venue.operatingHoursOpen,
                          operatingHoursClose: venue.operatingHoursClose,
                        })
                        setShowForm(true)
                      }}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => setShowImageUpload(venue.id)}
                      className="p-1 text-green-600 hover:bg-green-50 rounded transition"
                      title="Manage Images"
                    >
                      <Images size={18} />
                    </button>
                    <button
                      onClick={() => handleDeactivate(venue.id)}
                      disabled={!venue.isActive}
                      className="p-1 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Deactivate"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Image Upload Modal */}
      {showImageUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Manage Images - {venues.find(v => v.id === showImageUpload)?.name}
              </h2>
              <button
                onClick={() => setShowImageUpload(null)}
                className="text-gray-500 hover:text-gray-700 p-1"
              >
                <X size={24} />
              </button>
            </div>
            <ImageUpload
              entityType="venue"
              entityId={showImageUpload}
              onImageAdded={() => {
                // Optionally refresh venues
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
