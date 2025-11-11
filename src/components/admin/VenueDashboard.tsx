import { useState } from 'react'
import { Plus, Edit2, Trash2, Eye } from 'lucide-react'

export function VenueDashboard() {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Venues</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          New Venue
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Venue</h3>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Venue Name</label>
              <input type="text" placeholder="Enter venue name" className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <textarea placeholder="Enter venue address" rows={3} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                Create Venue
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Address</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Courts</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            <tr>
              <td className="px-6 py-4 text-sm text-gray-900">Grand Stadium</td>
              <td className="px-6 py-4 text-sm text-gray-600">123 Main St</td>
              <td className="px-6 py-4 text-sm text-gray-600">3</td>
              <td className="px-6 py-4"><span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Active</span></td>
              <td className="px-6 py-4 flex gap-2">
                <button className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"><Eye size={18} /></button>
                <button className="p-1 text-yellow-600 hover:bg-yellow-50 rounded transition"><Edit2 size={18} /></button>
                <button className="p-1 text-red-600 hover:bg-red-50 rounded transition"><Trash2 size={18} /></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
