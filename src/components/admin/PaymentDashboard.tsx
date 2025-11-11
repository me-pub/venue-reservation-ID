import React, { useState, useEffect } from 'react'
import {
  CreditCard,
  Eye,
  Check,
  X,
  RefreshCw,
  Download,
  AlertCircle,
  Calendar,
} from 'lucide-react'
import { getAllPayments, updatePaymentStatus } from '../../server/booking.server'

interface Payment {
  id: string
  bookingId: string
  amount: string
  currency: string
  method: 'cash' | 'credit_card' | 'debit_card' | 'e_wallet' | 'bank_transfer'
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  transactionId: string | null
  paidAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export const PaymentDashboard: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([])
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filter state
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterMethod, setFilterMethod] = useState<string>('all')
  const [dateRange, setDateRange] = useState<{ from: string; to: string }>({
    from: '',
    to: '',
  })

  // Detail modal
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  // Load payments
  useEffect(() => {
    const loadPayments = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getAllPayments()
        setPayments(data as Payment[])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load payments')
      } finally {
        setLoading(false)
      }
    }

    loadPayments()
  }, [])

  // Apply filters
  useEffect(() => {
    let filtered = [...payments]

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter((p) => p.status === filterStatus)
    }

    // Filter by method
    if (filterMethod !== 'all') {
      filtered = filtered.filter((p) => p.method === filterMethod)
    }

    // Filter by date range
    if (dateRange.from) {
      filtered = filtered.filter((p) => new Date(p.createdAt) >= new Date(dateRange.from))
    }
    if (dateRange.to) {
      const toDate = new Date(dateRange.to)
      toDate.setHours(23, 59, 59, 999)
      filtered = filtered.filter((p) => new Date(p.createdAt) <= toDate)
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    setFilteredPayments(filtered)
  }, [payments, filterStatus, filterMethod, dateRange])

  // Handle status update
  const handleStatusUpdate = async (paymentId: string, newStatus: string) => {
    try {
      await updatePaymentStatus({
        data: {
          id: paymentId,
          status: newStatus as 'pending' | 'completed' | 'failed' | 'refunded',
        },
      })

      // Update local state
      setPayments(
        payments.map((p) =>
          p.id === paymentId
            ? { ...p, status: newStatus as any, updatedAt: new Date() }
            : p
        )
      )
      setSelectedPayment(null)
      setShowDetailModal(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update payment status')
    }
  }

  // Calculate totals
  const totalAmount = payments.reduce((sum, p) => sum + Number(p.amount), 0)
  const completedAmount = payments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + Number(p.amount), 0)
  const pendingAmount = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + Number(p.amount), 0)

  // Get payment method display
  const getMethodDisplay = (method: string): string => {
    const methods: Record<string, string> = {
      cash: 'Cash',
      credit_card: 'Credit Card',
      debit_card: 'Debit Card',
      e_wallet: 'E-Wallet',
      bank_transfer: 'Bank Transfer',
    }
    return methods[method] || method
  }

  // Status badge styles
  const getStatusBadgeClass = (status: string): string => {
    const classes = 'px-3 py-1 rounded-full text-xs font-semibold'
    switch (status) {
      case 'pending':
        return `${classes} bg-yellow-100 text-yellow-800`
      case 'completed':
        return `${classes} bg-green-100 text-green-800`
      case 'failed':
        return `${classes} bg-red-100 text-red-800`
      case 'refunded':
        return `${classes} bg-blue-100 text-blue-800`
      default:
        return `${classes} bg-gray-100 text-gray-800`
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <CreditCard className="w-8 h-8 text-blue-600" />
          Payment Management
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <p className="text-sm text-blue-600 font-medium">Total Revenue</p>
          <p className="text-2xl font-bold text-blue-900">
            Rp {totalAmount.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-blue-600 mt-1">{payments.length} transactions</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <p className="text-sm text-green-600 font-medium">Completed</p>
          <p className="text-2xl font-bold text-green-900">
            Rp {completedAmount.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-green-600 mt-1">
            {payments.filter((p) => p.status === 'completed').length} payments
          </p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
          <p className="text-sm text-yellow-600 font-medium">Pending</p>
          <p className="text-2xl font-bold text-yellow-900">
            Rp {pendingAmount.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-yellow-600 mt-1">
            {payments.filter((p) => p.status === 'pending').length} payments
          </p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
          <p className="text-sm text-red-600 font-medium">Failed/Refunded</p>
          <p className="text-2xl font-bold text-red-900">
            Rp{' '}
            {payments
              .filter((p) => p.status === 'failed' || p.status === 'refunded')
              .reduce((sum, p) => sum + Number(p.amount), 0)
              .toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-red-600 mt-1">
            {payments.filter((p) => p.status === 'failed' || p.status === 'refunded').length} payments
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
        <h2 className="font-semibold text-gray-700">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {/* Method Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Methods</option>
              <option value="cash">Cash</option>
              <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              <option value="e_wallet">E-Wallet</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
          </div>

          {/* Date From */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Date To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Clear Filters */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setFilterStatus('all')
                setFilterMethod('all')
                setDateRange({ from: '', to: '' })
              }}
              className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {filteredPayments.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No payments found matching your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Booking ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Method</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Transaction ID</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {payment.bookingId.substring(0, 8)}...
                      </code>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">
                        Rp {Number(payment.amount).toLocaleString('id-ID')}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-gray-900">{getMethodDisplay(payment.method)}</td>
                    <td className="px-6 py-4">
                      <span className={getStatusBadgeClass(payment.status)}>
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-900">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(payment.createdAt).toLocaleDateString('id-ID')}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-900">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {payment.transactionId || '-'}
                      </code>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedPayment(payment)
                          setShowDetailModal(true)
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition text-sm"
                      >
                        <Eye className="w-4 h-4" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Payment Details</h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="pb-4 border-b border-gray-200">
                <p className="text-sm text-gray-600">Amount</p>
                <p className="text-2xl font-bold text-gray-900">
                  Rp {Number(selectedPayment.amount).toLocaleString('id-ID')}
                </p>
              </div>

              <div className="pb-4 border-b border-gray-200">
                <p className="text-sm text-gray-600">Booking ID</p>
                <p className="text-sm font-mono text-gray-900">{selectedPayment.bookingId}</p>
              </div>

              <div className="pb-4 border-b border-gray-200">
                <p className="text-sm text-gray-600">Payment Method</p>
                <p className="text-gray-900 font-medium">{getMethodDisplay(selectedPayment.method)}</p>
              </div>

              <div className="pb-4 border-b border-gray-200">
                <p className="text-sm text-gray-600">Transaction ID</p>
                <p className="text-sm font-mono text-gray-900">{selectedPayment.transactionId || 'N/A'}</p>
              </div>

              <div className="pb-4 border-b border-gray-200">
                <p className="text-sm text-gray-600">Status</p>
                <span className={getStatusBadgeClass(selectedPayment.status)}>
                  {selectedPayment.status.charAt(0).toUpperCase() + selectedPayment.status.slice(1)}
                </span>
              </div>

              <div className="pb-4 border-b border-gray-200">
                <p className="text-sm text-gray-600">Created</p>
                <p className="text-gray-900 font-medium">
                  {new Date(selectedPayment.createdAt).toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            {/* Actions */}
            {selectedPayment.status === 'pending' && (
              <div className="space-y-2">
                <button
                  onClick={() => handleStatusUpdate(selectedPayment.id, 'completed')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                >
                  <Check className="w-4 h-4" />
                  Mark as Completed
                </button>
                <button
                  onClick={() => handleStatusUpdate(selectedPayment.id, 'failed')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                >
                  <X className="w-4 h-4" />
                  Mark as Failed
                </button>
              </div>
            )}

            {selectedPayment.status === 'completed' && (
              <button
                onClick={() => handleStatusUpdate(selectedPayment.id, 'refunded')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                <RefreshCw className="w-4 h-4" />
                Refund Payment
              </button>
            )}

            <button
              onClick={() => setShowDetailModal(false)}
              className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
