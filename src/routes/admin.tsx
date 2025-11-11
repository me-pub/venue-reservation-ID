import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AdminDashboard, type DashboardTab } from '../components/AdminDashboard'
import { VenueDashboard } from '../components/admin/VenueDashboard'
import { CourtDashboard } from '../components/admin/CourtDashboard'
import { OverviewDashboard } from '../components/admin/OverviewDashboard'

export const Route = createFileRoute('/admin')({
  component: AdminPage,
})

function AdminPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard')

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <OverviewDashboard />
      case 'venues':
        return <VenueDashboard />
      case 'courts':
        return <CourtDashboard />
      case 'bookings':
        return (
          <div className="text-center py-12">
            <p className="text-gray-500">Bookings management coming soon</p>
          </div>
        )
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

  return (
    <AdminDashboard activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </AdminDashboard>
  )
}
