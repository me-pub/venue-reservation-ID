import { useState, useEffect } from 'react'
import { Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import {
  getAllVenues,
  getAllFacilities,
  linkFacilityToVenue,
  unlinkFacilityFromVenue,
  updateFacilityVenueLink,
  getVenueFacilities,
} from '../../server/admin.server'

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

interface DbFacility {
  id: string
  name: string
  description: string | null
  createdAt: Date
  updatedAt: Date
}

interface DbVenueFacilityLink {
  id: string
  facilityId: string
  name: string
  category: 'amenity' | 'service' | 'equipment'
  isAvailable: boolean
  notes: string | null
}

interface UIVenue {
  id: string
  name: string
}

interface UIFacility {
  id: string
  name: string
}

interface UIFacilityLink {
  id: string
  facilityId: string
  facilityName: string
  isAvailable: boolean
  notes: string | null
}

export function FacilityDashboard() {
  const [venues, setVenues] = useState<UIVenue[]>([])
  const [facilities, setFacilities] = useState<UIFacility[]>([])
  const [linkedFacilities, setLinkedFacilities] = useState<UIFacilityLink[]>([])
  const [selectedVenue, setSelectedVenue] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedFacility, setSelectedFacility] = useState<string>('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    setIsLoading(true)
    try {
      const [venuesData, facilitiesData] = await Promise.all([
        (getAllVenues() as Promise<DbVenue[]>),
        (getAllFacilities() as Promise<DbFacility[]>),
      ])

      const transformedVenues = venuesData.map((v) => ({ id: v.id, name: v.name }))
      const transformedFacilities = facilitiesData.map((f) => ({ id: f.id, name: f.name }))

      setVenues(transformedVenues)
      setFacilities(transformedFacilities)

      if (transformedVenues.length > 0) {
        setSelectedVenue(transformedVenues[0].id)
      }
    } catch (error) {
      console.error('Failed to load initial data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (selectedVenue) {
      loadFacilitiesForVenue(selectedVenue)
    }
  }, [selectedVenue])

  const loadFacilitiesForVenue = async (venueId: string) => {
    setIsLoading(true)
    try {
      const data = (await getVenueFacilities({ data: { venueId } })) as Array<{
        id: string
        facilityId: string
        name: string
        category: string
        isAvailable: boolean
        notes: string | null
      }>

      // Map to UI format
      const linked = data.map((link) => ({
        id: link.id,
        facilityId: link.facilityId,
        facilityName: link.name,
        isAvailable: link.isAvailable,
        notes: link.notes,
      }))

      setLinkedFacilities(linked)
    } catch (error) {
      console.error('Failed to load facilities:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLinkFacility = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedVenue || !selectedFacility) return

    setIsLoading(true)
    try {
      await linkFacilityToVenue({
        data: {
          venueId: selectedVenue,
          facilityId: selectedFacility,
          isAvailable: true,
          notes: notes || undefined,
        },
      })

      setSelectedFacility('')
      setNotes('')
      await loadFacilitiesForVenue(selectedVenue)
    } catch (error) {
      console.error('Failed to link facility:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUnlink = async (linkId: string) => {
    if (!window.confirm('Remove this facility from the venue?')) return

    setIsLoading(true)
    try {
      await unlinkFacilityFromVenue({ data: { id: linkId } })
      await loadFacilitiesForVenue(selectedVenue)
    } catch (error) {
      console.error('Failed to unlink facility:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleAvailability = async (link: UIFacilityLink) => {
    setIsLoading(true)
    try {
      await updateFacilityVenueLink({
        data: {
          id: link.id,
          isAvailable: !link.isAvailable,
        },
      })

      await loadFacilitiesForVenue(selectedVenue)
    } catch (error) {
      console.error('Failed to update facility:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Get available facilities (not already linked)
  const availableFacilities = facilities.filter(
    (f) => !linkedFacilities.some((lf) => lf.facilityId === f.id)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Facility Management</h2>
      </div>

      {/* Venue Selector */}
      <div className="bg-white rounded-lg shadow p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Venue</label>
        <select
          value={selectedVenue}
          onChange={(e) => setSelectedVenue(e.target.value)}
          disabled={isLoading || venues.length === 0}
          className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
        >
          <option value="">Choose a venue...</option>
          {venues.map((venue) => (
            <option key={venue.id} value={venue.id}>
              {venue.name}
            </option>
          ))}
        </select>
      </div>

      {selectedVenue && (
        <>
          {/* Link Facility Form */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Facility to Venue</h3>

            {availableFacilities.length === 0 ? (
              <p className="text-gray-500">All facilities are already linked to this venue.</p>
            ) : (
              <form onSubmit={handleLinkFacility} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Facility *
                    </label>
                    <select
                      value={selectedFacility}
                      onChange={(e) => setSelectedFacility(e.target.value)}
                      required
                      disabled={isLoading}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                    >
                      <option value="">Choose a facility...</option>
                      {availableFacilities.map((facility) => (
                        <option key={facility.id} value={facility.id}>
                          {facility.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., Premium equipment, maintenance schedule"
                      disabled={isLoading}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !selectedFacility}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus size={18} />
                  Link Facility
                </button>
              </form>
            )}
          </div>

          {/* Linked Facilities List */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <h3 className="px-6 py-4 border-b text-lg font-semibold text-gray-900">
              Linked Facilities ({linkedFacilities.length})
            </h3>

            {isLoading && linkedFacilities.length === 0 ? (
              <div className="p-6 text-center text-gray-500">Loading facilities...</div>
            ) : linkedFacilities.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No facilities linked yet</div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Facility Name
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Availability
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {linkedFacilities.map((link) => (
                    <tr key={link.id}>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {link.facilityName}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            link.isAvailable
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {link.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {link.notes || '—'}
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <button
                          onClick={() => handleToggleAvailability(link)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                          title={`Mark as ${link.isAvailable ? 'unavailable' : 'available'}`}
                          disabled={isLoading}
                        >
                          {link.isAvailable ? (
                            <ToggleRight size={18} />
                          ) : (
                            <ToggleLeft size={18} />
                          )}
                        </button>
                        <button
                          onClick={() => handleUnlink(link.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
                          title="Remove facility"
                          disabled={isLoading}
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
        </>
      )}
    </div>
  )
}
