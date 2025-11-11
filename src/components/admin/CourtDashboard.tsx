import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Images, X } from 'lucide-react'
import {
  createCourt,
  getCourtsByVenue,
  updateCourt,
  deactivateCourt,
  getAllVenues,
} from '../../server/admin.server'
import { ImageUpload } from '../ImageUpload'

interface DbCourt {
  id: string
  venueId: string
  sportTypeId: string
  name: string
  description: string | null
  hourlyRate: string | null
  operatingHoursStart: string | null
  operatingHoursEnd: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface UICourt {
  id: string
  venueId: string
  sportTypeId: string
  name: string
  hourlyRate?: number
  operatingHoursOpen?: string
  operatingHoursClose?: string
  isActive: boolean
}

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

interface Venue {
  id: string
  name: string
}

// Transform database court to UI court
function dbCourtToUI(dbCourt: DbCourt): UICourt {
  return {
    id: dbCourt.id,
    venueId: dbCourt.venueId,
    sportTypeId: dbCourt.sportTypeId,
    name: dbCourt.name,
    hourlyRate: dbCourt.hourlyRate ? parseInt(dbCourt.hourlyRate) : undefined,
    operatingHoursOpen: dbCourt.operatingHoursStart || undefined,
    operatingHoursClose: dbCourt.operatingHoursEnd || undefined,
    isActive: dbCourt.isActive,
  }
}

// Transform database venue to UI venue (minimal)
function dbVenueToUI(dbVenue: DbVenue): Venue {
  return {
    id: dbVenue.id,
    name: dbVenue.name,
  }
}

export function CourtDashboard() {
  const [showForm, setShowForm] = useState(false)
  const [courts, setCourts] = useState<UICourt[]>([])
  const [venues, setVenues] = useState<Venue[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showImageUpload, setShowImageUpload] = useState<string | null>(null)
  const [selectedVenue, setSelectedVenue] = useState<string>('')
  const [formData, setFormData] = useState({
    name: '',
    venueId: '',
    sportTypeId: '',
    hourlyRate: undefined as number | undefined,
    operatingHoursOpen: '',
    operatingHoursClose: '',
  })

  useEffect(() => {
    loadVenues()
  }, [])

  const loadVenues = async () => {
    try {
      const data = (await getAllVenues()) as DbVenue[]
      const transformedVenues = data.map(dbVenueToUI)
      setVenues(transformedVenues)
      if (transformedVenues && transformedVenues.length > 0) {
        setSelectedVenue(transformedVenues[0].id)
      }
    } catch (error) {
      console.error('Failed to load venues:', error)
    }
  }

  const loadCourts = async (venueId: string) => {
    setIsLoading(true)
    try {
      const data = (await getCourtsByVenue({ data: { venueId } })) as DbCourt[]
      setCourts(data.map(dbCourtToUI))
    } catch (error) {
      console.error('Failed to load courts:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (selectedVenue) {
      loadCourts(selectedVenue)
    }
  }, [selectedVenue])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      if (editingId) {
        await updateCourt({
          data: {
            courtId: editingId,
            name: formData.name,
            hourlyRate: formData.hourlyRate,
            operatingHoursStart: formData.operatingHoursOpen || undefined,
            operatingHoursEnd: formData.operatingHoursClose || undefined,
          },
        })
      } else {
        await createCourt({
          data: {
            name: formData.name,
            venueId: selectedVenue,
            sportTypeId: formData.sportTypeId,
            hourlyRate: formData.hourlyRate,
            operatingHoursOpen: formData.operatingHoursOpen || undefined,
            operatingHoursClose: formData.operatingHoursClose || undefined,
          },
        })
      }
      await loadCourts(selectedVenue)
      setShowForm(false)
      setEditingId(null)
      resetForm()
    } catch (error) {
      console.error('Failed to save court:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeactivate = async (id: string) => {
    if (window.confirm('Are you sure you want to deactivate this court?')) {
      try {
        await deactivateCourt({ data: id })
        await loadCourts(selectedVenue)
      } catch (error) {
        console.error('Failed to deactivate court:', error)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      venueId: '',
      sportTypeId: '',
      hourlyRate: undefined,
      operatingHoursOpen: '',
      operatingHoursClose: '',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Courts</h2>
        <button
          onClick={() => {
            setShowForm(!showForm)
            if (!showForm) resetForm()
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          New Court
        </button>
      </div>

      {/* Venue Filter */}
      <div className="bg-white rounded-lg shadow p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Venue</label>
        <select
          value={selectedVenue}
          onChange={(e) => setSelectedVenue(e.target.value)}
          className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        >
          {venues.map((venue) => (
            <option key={venue.id} value={venue.id}>
              {venue.name}
            </option>
          ))}
        </select>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Court' : 'Create New Court'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Court Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Court A"
                  required
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              {!editingId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Sport Type *</label>
                  <select
                    value={formData.sportTypeId}
                    onChange={(e) => setFormData({ ...formData, sportTypeId: e.target.value })}
                    required
                    disabled={isLoading}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                  >
                    <option value="">Select a sport</option>
                    <option value="badminton">Badminton</option>
                    <option value="basketball">Basketball</option>
                    <option value="tennis">Tennis</option>
                    <option value="volleyball">Volleyball</option>
                    <option value="futsal">Futsal</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">Hourly Rate (Rp)</label>
                <input
                  type="number"
                  value={formData.hourlyRate || ''}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="Leave empty to use venue rate"
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Opening Time (Override)</label>
                <input
                  type="time"
                  value={formData.operatingHoursOpen}
                  onChange={(e) => setFormData({ ...formData, operatingHoursOpen: e.target.value })}
                  placeholder="Leave empty to use venue hours"
                  disabled={isLoading}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Closing Time (Override)</label>
                <input
                  type="time"
                  value={formData.operatingHoursClose}
                  onChange={(e) => setFormData({ ...formData, operatingHoursClose: e.target.value })}
                  placeholder="Leave empty to use venue hours"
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
                {isLoading ? 'Saving...' : editingId ? 'Update Court' : 'Create Court'}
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
          <div className="p-6 text-center text-gray-500">Loading courts...</div>
        ) : courts.length === 0 ? (
          <div className="p-6 text-center text-gray-500">No courts for this venue. Create one to get started!</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Rate/Hour</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Hours</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {courts.map((court) => (
                <tr key={court.id}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{court.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {court.hourlyRate ? `Rp ${court.hourlyRate.toLocaleString('id-ID')}` : '(From Venue)'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {court.operatingHoursOpen && court.operatingHoursClose
                      ? `${court.operatingHoursOpen} - ${court.operatingHoursClose}`
                      : '(From Venue)'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${court.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {court.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(court.id)
                        setFormData({
                          name: court.name,
                          venueId: court.venueId,
                          sportTypeId: court.sportTypeId,
                          hourlyRate: court.hourlyRate,
                          operatingHoursOpen: court.operatingHoursOpen || '',
                          operatingHoursClose: court.operatingHoursClose || '',
                        })
                        setShowForm(true)
                      }}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => setShowImageUpload(court.id)}
                      className="p-1 text-green-600 hover:bg-green-50 rounded transition"
                      title="Manage Images"
                    >
                      <Images size={18} />
                    </button>
                    <button
                      onClick={() => handleDeactivate(court.id)}
                      disabled={!court.isActive}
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
                Manage Images - {courts.find(c => c.id === showImageUpload)?.name}
              </h2>
              <button
                onClick={() => setShowImageUpload(null)}
                className="text-gray-500 hover:text-gray-700 p-1"
              >
                <X size={24} />
              </button>
            </div>
            <ImageUpload
              entityType="court"
              entityId={showImageUpload}
              onImageAdded={() => {
                // Optionally refresh courts
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
