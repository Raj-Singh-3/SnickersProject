'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getOrder, getQCReport, createRefund } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'react-toastify'

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [order, setOrder] = useState<any>(null)
  const [qcReport, setQcReport] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showRefundForm, setShowRefundForm] = useState(false)
  const [refundReason, setRefundReason] = useState('')
  const [refundDescription, setRefundDescription] = useState('')

  useEffect(() => {
    if (params.id && user) {
      fetchOrder()
      fetchQCReport()
    }
  }, [params.id, user])

  const fetchOrder = async () => {
    if (!params.id) {
      setLoading(false)
      return
    }

    try {
      const orderId = params.id as string
      console.log('Fetching order with ID:', orderId)
      const data = await getOrder(orderId)
      console.log('Order data received:', data)
      setOrder(data)
    } catch (error: any) {
      console.error('Error fetching order:', error)
      console.error('Error response:', error.response?.data)
      const errorMessage = error.response?.data?.message || error.message || 'Order not found'
      toast.error(errorMessage)
      if (error.response?.status === 404 || error.response?.status === 403 || error.response?.status === 400) {
        // Redirect to orders list if order not found or unauthorized
        setTimeout(() => {
          router.push('/orders')
        }, 2000)
      }
    } finally {
      setLoading(false)
    }
  }

  const fetchQCReport = async () => {
    try {
      const data = await getQCReport(params.id as string)
      setQcReport(data)
    } catch (error) {
      // QC report might not exist yet
    }
  }

  const handleRefundRequest = async () => {
    if (!refundReason || !refundDescription) {
      toast.error('Please fill all fields')
      return
    }

    try {
      await createRefund({
        order: order._id,
        reason: refundReason,
        description: refundDescription
      })
      toast.success('Refund request submitted')
      setShowRefundForm(false)
      fetchOrder()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit refund request')
    }
  }

  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      qc_passed: 'bg-green-100 text-green-800',
      qc_failed: 'bg-red-100 text-red-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-gray-100 text-gray-800',
      returned: 'bg-orange-100 text-orange-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-center">Loading...</div>
  }

  if (!order) {
    return <div className="container mx-auto px-4 py-8 text-center">Order not found</div>
  }

  const statusSteps = [
    'pending', 'confirmed', 'qc_in_progress', 'qc_passed',
    'processing', 'shipped', 'in_transit', 'out_for_delivery', 'delivered'
  ]
  const currentStepIndex = statusSteps.indexOf(order.orderStatus)

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Order #{order.orderNumber}</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Order Details */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Order Details</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`px-3 py-1 rounded ${getStatusColor(order.orderStatus)}`}>
                  {order.orderStatus.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment:</span>
                <span>{order.paymentStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total:</span>
                <span className="font-bold">₹{order.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span>{new Date(order.createdAt).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Items</h2>
            <div className="space-y-4">
              {order.items.map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between border-b pb-4">
                  <div>
                    <div className="font-semibold">{item.product?.name || 'Product'}</div>
                    <div className="text-sm text-gray-600">
                      {item.product?.brand} • Size {item.product?.size}
                    </div>
                  </div>
                  <div className="text-right">
                    <div>Qty: {item.quantity}</div>
                    <div className="font-semibold">₹{item.price.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Shipping Address</h2>
            <div className="text-gray-600">
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state}<br />
              {order.shippingAddress.zipCode}, {order.shippingAddress.country}
            </div>
          </div>

          {/* Refund Request */}
          {order.orderStatus === 'delivered' && user?.role === 'buyer' && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold mb-4">Returns & Refunds</h2>
              {!showRefundForm ? (
                <button
                  onClick={() => setShowRefundForm(true)}
                  className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
                >
                  Request Refund
                </button>
              ) : (
                <div className="space-y-4">
                  <select
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  >
                    <option value="">Select Reason</option>
                    <option value="defective">Defective</option>
                    <option value="wrong_item">Wrong Item</option>
                    <option value="not_as_described">Not as Described</option>
                    <option value="size_issue">Size Issue</option>
                    <option value="quality_issue">Quality Issue</option>
                    <option value="other">Other</option>
                  </select>
                  <textarea
                    value={refundDescription}
                    onChange={(e) => setRefundDescription(e.target.value)}
                    placeholder="Describe the issue..."
                    className="w-full border rounded px-3 py-2"
                    rows={4}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleRefundRequest}
                      className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
                    >
                      Submit Request
                    </button>
                    <button
                      onClick={() => setShowRefundForm(false)}
                      className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tracking Timeline */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Order Tracking</h2>
            <div className="space-y-4">
              {order.statusHistory.map((status: any, idx: number) => (
                <div key={idx} className="flex gap-4">
                  <div className={`w-3 h-3 rounded-full mt-2 ${
                    idx <= currentStepIndex ? 'bg-blue-600' : 'bg-gray-300'
                  }`} />
                  <div className="flex-1">
                    <div className="font-semibold">{status.status.replace('_', ' ')}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(status.timestamp).toLocaleString()}
                    </div>
                    {status.note && (
                      <div className="text-sm text-gray-500 mt-1">{status.note}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* QC Report */}
          {qcReport && qcReport.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold mb-4">Quality Check Report</h2>
              {qcReport.map((report: any, idx: number) => (
                <div key={idx} className="mb-4">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold">Overall Status:</span>
                    <span className={`px-3 py-1 rounded ${
                      report.overallStatus === 'passed' ? 'bg-green-100 text-green-800' :
                      report.overallStatus === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {report.overallStatus.toUpperCase()} ({report.score}/10)
                    </span>
                  </div>
                  <div className="space-y-2 mt-4">
                    {report.checks.map((check: any, checkIdx: number) => (
                      <div key={checkIdx} className="flex items-center gap-2">
                        <span className={`w-4 h-4 rounded ${
                          check.status === 'pass' ? 'bg-green-500' :
                          check.status === 'fail' ? 'bg-red-500' :
                          'bg-yellow-500'
                        }`} />
                        <span className="flex-1">{check.checkPoint}</span>
                        <span className="text-sm text-gray-600">{check.status}</span>
                      </div>
                    ))}
                  </div>
                  {report.notes && (
                    <div className="mt-4 p-3 bg-gray-50 rounded">
                      <div className="text-sm font-semibold">Notes:</div>
                      <div className="text-sm text-gray-600">{report.notes}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Tracking Info */}
          {order.tracking?.trackingNumber && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold mb-4">Tracking Information</h2>
              <div className="space-y-2">
                <div>
                  <span className="font-semibold">Carrier:</span> {order.tracking.carrier}
                </div>
                <div>
                  <span className="font-semibold">Tracking Number:</span> {order.tracking.trackingNumber}
                </div>
                {order.tracking.estimatedDelivery && (
                  <div>
                    <span className="font-semibold">Estimated Delivery:</span>{' '}
                    {new Date(order.tracking.estimatedDelivery).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


