import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from '@tanstack/react-router'
import {
  LayoutDashboard,
  MapPin,
  Grid3x3,
  Calendar,
  Users,
  Zap,
  CreditCard,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

export type DashboardTab = 'dashboard' | 'venues' | 'courts' | 'facilities' | 'bookings' | 'payments' | 'users'

interface AdminDashboardProps {
  activeTab: DashboardTab
  setActiveTab: (tab: DashboardTab) => void
  children: React.ReactNode
}

export function AdminDashboard({
  activeTab,
  setActiveTab,
  children,
}: AdminDashboardProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate({ to: '/login' })
  }

  const navItems = [
    {
      id: 'dashboard' as const,
      label: 'Dasbor',
      icon: LayoutDashboard,
      description: 'Ringkasan dan statistik',
    },
    {
      id: 'venues' as const,
      label: 'Venues',
      icon: MapPin,
      description: 'Kelola venues',
    },
    {
      id: 'courts' as const,
      label: 'Courts',
      icon: Grid3x3,
      description: 'Kelola courts',
    },
    {
      id: 'facilities' as const,
      label: 'Fasilitas',
      icon: Zap,
      description: 'Hubungkan fasilitas ke venues',
    },
    {
      id: 'bookings' as const,
      label: 'Pemesanan',
      icon: Calendar,
      description: 'Lihat dan kelola pemesanan',
    },
    {
      id: 'payments' as const,
      label: 'Pembayaran',
      icon: CreditCard,
      description: 'Kelola pembayaran',
    },
    {
      id: 'users' as const,
      label: 'Pengguna',
      icon: Users,
      description: 'Kelola pengguna',
    },
  ]

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-slate-900 text-white transition-all duration-300 flex flex-col`}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className={`font-bold text-xl ${sidebarOpen ? '' : 'hidden'}`}>
            Sewa Venue
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-slate-800 rounded-lg transition"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
                title={item.label}
              >
                <Icon size={20} />
                {sidebarOpen && (
                  <div className="text-left">
                    <div className="font-semibold text-sm">{item.label}</div>
                    <div className="text-xs text-slate-400">{item.description}</div>
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* User Section */}
        <div className="border-t border-slate-800 p-4 space-y-4">
          {sidebarOpen && (
            <div className="text-sm text-slate-300">
              <p className="font-semibold">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
              <p className="text-xs text-blue-400 capitalize">{user?.role}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 transition"
            title="Keluar"
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="text-sm">Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            {navItems.find((item) => item.id === activeTab)?.label}
          </h1>
          <div className="text-sm text-gray-600">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-8">{children}</div>
      </main>
    </div>
  )
}
