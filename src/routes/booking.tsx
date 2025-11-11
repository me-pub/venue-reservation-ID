import { createFileRoute } from '@tanstack/react-router'
import { BookingForm } from '../components/BookingForm'
import { ProtectedRoute } from '../components/ProtectedRoute'

export const Route = createFileRoute('/booking')({
  component: BookingPage,
})

function BookingPage() {
  return (
    <ProtectedRoute requiredRole="user">
      <div className="min-h-screen bg-gray-100 py-8 px-4">
        <BookingForm />
      </div>
    </ProtectedRoute>
  )
}
