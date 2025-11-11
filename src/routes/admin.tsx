import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AdminDashboard, type DashboardTab } from '../components/AdminDashboard'
import { VenueDashboard } from '../components/admin/VenueDashboard'
import { CourtDashboard } from '../components/admin/CourtDashboard'
import { OverviewDashboard } from '../components/admin/OverviewDashboard'
import { FacilityDashboard } from '../components/admin/FacilityDashboard'
import { BookingDashboard } from '../components/admin/BookingDashboard'
import { PaymentDashboard } from '../components/admin/PaymentDashboard'
import { ProtectedRoute } from '../components/ProtectedRoute'

export const Route = createFileRoute('/admin')({
  component: AdminPage,
})

function AdminPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard')

  return (
    <ProtectedRoute requiredRole="admin">
      <AdminDashboard activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderContent()}
      </AdminDashboard>
    </ProtectedRoute>
  )

  function renderContent() {
    switch (activeTab) {
      case 'dashboard':
        return <OverviewDashboard />
      case 'venues':
        return <VenueDashboard />
      case 'courts':
        return <CourtDashboard />
      case 'facilities':
        return <FacilityDashboard />
      case 'bookings':
        return <BookingDashboard />
      case 'payments':
        return <PaymentDashboard />
      case 'users':
        return (
          <div className="text-center py-12">
            <p className="text-gray-500">Users management coming soon</p>
          </div>
        )
      default:
        return null
    }
  }
}
