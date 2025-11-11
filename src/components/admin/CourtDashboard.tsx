import { useState } from 'react'
import { Plus, Edit2, Trash2, Eye } from 'lucide-react'

export function CourtDashboard() {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Courts</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          New Court
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Court</h3>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Court Name</label>
              <input type="text" placeholder="e.g., Court A" className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Venue</label>
              <select className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
                <option>Select a venue</option>
                <option>Grand Stadium</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Sport Type</label>
              <select className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
                <option>Select a sport</option>
                <option>Badminton</option>
                <option>Basketball</option>
                <option>Tennis</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                Create Court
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
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Venue</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Sport</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Price/Hour</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            <tr>
              <td className="px-6 py-4 text-sm text-gray-900">Court A</td>
              <td className="px-6 py-4 text-sm text-gray-600">Grand Stadium</td>
              <td className="px-6 py-4 text-sm text-gray-600">Badminton</td>
              <td className="px-6 py-4 text-sm text-gray-600">Rp 100,000</td>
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
