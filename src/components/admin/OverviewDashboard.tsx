import { useEffect, useState } from 'react'
import { TrendingUp, Users, Calendar, DollarSign, MapPin, Grid3x3, AlertCircle } from 'lucide-react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import {
  getDashboardStats,
  getBookingsTrendData,
  getRevenueTrendData,
  getBookingStatusBreakdown,
  getPaymentMethodBreakdown,
  getTopCourtsByBookings,
  getTopVenuesByBookings,
} from '../../server/dashboard.server'

export function OverviewDashboard() {
  const [stats, setStats] = useState<any>(null)
  const [bookingTrend, setBookingTrend] = useState<any[]>([])
  const [revenueTrend, setRevenueTrend] = useState<any[]>([])
  const [bookingStatus, setBookingStatus] = useState<any[]>([])
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])
  const [topCourts, setTopCourts] = useState<any[]>([])
  const [topVenues, setTopVenues] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [statsData, bookingData, revenueData, statusData, paymentData, courtsData, venuesData] =
          await Promise.all([
            getDashboardStats(),
            getBookingsTrendData(),
            getRevenueTrendData(),
            getBookingStatusBreakdown(),
            getPaymentMethodBreakdown(),
            getTopCourtsByBookings(),
            getTopVenuesByBookings(),
          ])

        setStats(statsData)
        setBookingTrend(bookingData)
        setRevenueTrend(revenueData)
        setBookingStatus(statusData)
        setPaymentMethods(paymentData)
        setTopCourts(courtsData)
        setTopVenues(venuesData)
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">Loading dashboard data...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Venues"
          value={stats?.totalVenues || 0}
          icon={MapPin}
          color="blue"
          trend="+2.5%"
        />
        <KpiCard
          title="Total Courts"
          value={stats?.totalCourts || 0}
          icon={Grid3x3}
          color="green"
          trend="+5.2%"
        />
        <KpiCard
          title="Total Pelanggan"
          value={stats?.totalCustomers || 0}
          icon={Users}
          color="purple"
          trend="+12.1%"
        />
        <KpiCard
          title="Total Pendapatan"
          value={`Rp ${(stats?.totalRevenue || 0).toLocaleString('id-ID')}`}
          icon={DollarSign}
          color="yellow"
          trend="+8.3%"
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bookings Trend */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tren Pemesanan (30 Hari Terakhir)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={bookingTrend}>
              <defs>
                <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{ backgroundColor: '#F3F4F6', border: '1px solid #E5E7EB' }}
              />
              <Area
                type="monotone"
                dataKey="bookings"
                stroke="#3B82F6"
                fillOpacity={1}
                fill="url(#colorBookings)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Booking Status Breakdown */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Pemesanan</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={bookingStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {bookingStatus.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue & Payment Methods Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tren Pendapatan (30 Hari Terakhir)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{ backgroundColor: '#F3F4F6', border: '1px solid #E5E7EB' }}
                formatter={(value: any) => `Rp ${value.toLocaleString('id-ID')}`}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ fill: '#10B981', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Metode Pembayaran</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={paymentMethods}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="method" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{ backgroundColor: '#F3F4F6', border: '1px solid #E5E7EB' }}
              />
              <Legend />
              <Bar dataKey="count" fill="#3B82F6" name="Transactions" />
              <Bar dataKey="total" fill="#10B981" name="Total Amount" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Courts & Venues Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Courts */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Courts Teratas Berdasarkan Pemesanan</h3>
          <div className="space-y-3">
            {topCourts.length > 0 ? (
              topCourts.map((court, index) => (
                <div key={court.courtId} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{court.courtName}</p>
                      <p className="text-sm text-gray-500">{court.venueName}</p>
                    </div>
                  </div>
                  <span className="text-lg font-semibold text-gray-900">{court.bookingCount}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-500">Data pemesanan tidak tersedia</p>
            )}
          </div>
        </div>

        {/* Top Venues */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Venues Teratas Berdasarkan Pemesanan</h3>
          <div className="space-y-3">
            {topVenues.length > 0 ? (
              topVenues.map((venue, index) => (
                <div key={venue.venueId} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-semibold">
                      {index + 1}
                    </div>
                    <p className="font-medium text-gray-900">{venue.venueName}</p>
                  </div>
                  <span className="text-lg font-semibold text-gray-900">{venue.bookingCount}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-500">Data venue tidak tersedia</p>
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryCard
          title="Pemesanan Hari Ini"
          value={stats?.todayBookings || 0}
          description="Pemesanan yang dikonfirmasi untuk hari ini"
          icon={Calendar}
          color="blue"
        />
        <SummaryCard
          title="Pembayaran Tertunda"
          value={stats?.pendingPayments || 0}
          description="Pembayaran menunggu penyelesaian"
          icon={AlertCircle}
          color="yellow"
        />
        <SummaryCard
          title="Pemesanan Dikonfirmasi"
          value={stats?.confirmedBookings || 0}
          description="Total pemesanan aktif"
          icon={TrendingUp}
          color="green"
        />
      </div>
    </div>
  )
}

interface KpiCardProps {
  title: string
  value: number | string
  icon: React.ComponentType<{ className: string }>
  color: string
  trend: string
}

function KpiCard({ title, value, icon: Icon, color, trend }: KpiCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    yellow: 'bg-yellow-50 text-yellow-600',
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-green-600 mt-2">{trend} dari bulan lalu</p>
        </div>
        <div className={`${colorClasses[color as keyof typeof colorClasses]} p-3 rounded-lg`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

interface SummaryCardProps {
  title: string
  value: number
  description: string
  icon: React.ComponentType<{ className: string }>
  color: string
}

function SummaryCard({ title, value, description, icon: Icon, color }: SummaryCardProps) {
  const colorClasses = {
    blue: 'border-l-4 border-blue-500',
    green: 'border-l-4 border-green-500',
    yellow: 'border-l-4 border-yellow-500',
  }

  return (
    <div className={`bg-white rounded-lg shadow p-6 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500 mt-2">{description}</p>
        </div>
        <Icon className={`w-8 h-8 text-${color}-500 opacity-20`} />
      </div>
    </div>
  )
}
