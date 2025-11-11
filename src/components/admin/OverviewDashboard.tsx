export function OverviewDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600">Total Venues</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">3</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600">Total Courts</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">9</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600">Pending Bookings</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">7</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600">Active Users</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">8</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition text-blue-900 font-semibold">
            + Add New Venue
          </button>
          <button className="px-4 py-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition text-green-900 font-semibold">
            + Add New Court
          </button>
        </div>
      </div>
    </div>
  )
}
