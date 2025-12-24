'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { createOrder, getCurrentUser, updateOrderPayment, getProduct } from '@/lib/api'
import { toast } from 'react-toastify'

export default function CheckoutPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [processingPayment, setProcessingPayment] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [product, setProduct] = useState<any>(null)
  const [formData, setFormData] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    phone: ''
  })
  const [orderData, setOrderData] = useState<any>(null)
  const productId = searchParams.get('product')
  const quantity = parseInt(searchParams.get('quantity') || '1')

  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/checkout')
      return
    }
    fetchUserData()
    if (productId) {
      fetchProduct()
    }
  }, [user, router, productId])
  
  const fetchProduct = async () => {
    try {
      const data = await getProduct(productId!)
      setProduct(data)
    } catch (error) {
      toast.error('Failed to load product')
      router.push('/products')
    }
  }

  const fetchUserData = async () => {
    try {
      const data = await getCurrentUser()
      setUserData(data)
      if (data.address) {
        setFormData({
          street: data.address.street || '',
          city: data.address.city || '',
          state: data.address.state || '',
          zipCode: data.address.zipCode || '',
          country: data.address.country || 'India',
          phone: data.phone || ''
        })
      } else {
        setFormData(prev => ({ ...prev, phone: data.phone || '' }))
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
    }
  }

  const handleCreateOrder = async () => {
    if (!productId) {
      toast.error('No product selected')
      return
    }

    if (!formData.street || !formData.city || !formData.state || !formData.zipCode) {
      toast.error('Please fill in all required address fields')
      return
    }

    setLoading(true)
    try {
      const order = await createOrder({
        items: [{ product: productId, quantity }],
        shippingAddress: formData
      })
      // Ensure we have the order ID
      if (!order || !order._id) {
        throw new Error('Order created but no ID returned')
      }
      setOrderData(order)
      toast.success('Order created! Proceed to payment')
    } catch (error: any) {
      console.error('Order creation error:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create order'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    if (!orderData) {
      await handleCreateOrder()
      return
    }

    setProcessingPayment(true)
    
    // Simulate payment processing
    setTimeout(async () => {
      try {
        // Ensure we have order ID
        if (!orderData || !orderData._id) {
          throw new Error('Order ID is missing')
        }

        // Simulate successful payment
        const updatedOrder = await updateOrderPayment(orderData._id, {
          paymentStatus: 'paid',
          paymentId: `PAY_${Date.now()}`
        })
        
        toast.success('Payment successful!')
        
        // Use the order ID from the response or the original orderData
        const orderId = updatedOrder?._id || orderData._id || orderData.id
        
        if (!orderId) {
          throw new Error('Could not determine order ID after payment')
        }
        
        // Small delay before redirect to ensure order is saved
        setTimeout(() => {
          router.push(`/orders/${orderId}`)
        }, 500)
      } catch (error: any) {
        console.error('Payment error:', error)
        const errorMessage = error.response?.data?.message || error.message || 'Payment failed. Please try again.'
        toast.error(errorMessage)
        setProcessingPayment(false)
      }
    }, 2000)
  }

  if (!user) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl animate-fade-in">
      <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        Checkout
      </h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Shipping Address Form */}
        <div className="bg-white rounded-xl shadow-lg p-6 animate-slide-up">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Shipping Address</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={formData.street}
                onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
                placeholder="Enter street address"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">City *</label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
                placeholder="Enter city"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">State *</label>
              <input
                type="text"
                required
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
                placeholder="Enter state"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">ZIP Code *</label>
                <input
                  type="text"
                  required
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
                  placeholder="ZIP code"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Country *</label>
                <input
                  type="text"
                  required
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
                  placeholder="Country"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </div>

        {/* Order Summary & Payment */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6 animate-slide-up">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Order Summary</h2>
            {product && (
              <div className="mb-4 pb-4 border-b">
                <div className="font-semibold text-gray-800">{product.name}</div>
                <div className="text-sm text-gray-600">Size {product.size} • Qty: {quantity}</div>
                <div className="text-lg font-bold text-blue-600 mt-2">₹{product.price.toLocaleString()} × {quantity}</div>
              </div>
            )}
            {orderData ? (
              <div className="space-y-4">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span className="font-semibold">₹{orderData.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping:</span>
                  <span className="font-semibold">₹{orderData.shipping.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax (18%):</span>
                  <span className="font-semibold">₹{Math.round(orderData.tax).toLocaleString()}</span>
                </div>
                <div className="border-t pt-4 flex justify-between text-xl font-bold text-gray-900">
                  <span>Total:</span>
                  <span className="text-blue-600">₹{orderData.total.toLocaleString()}</span>
                </div>
              </div>
            ) : product ? (
              <div className="space-y-4">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span className="font-semibold">₹{(product.price * quantity).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping:</span>
                  <span className="font-semibold">₹500</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax (18%):</span>
                  <span className="font-semibold">₹{Math.round(product.price * quantity * 0.18).toLocaleString()}</span>
                </div>
                <div className="border-t pt-4 flex justify-between text-xl font-bold text-gray-900">
                  <span>Estimated Total:</span>
                  <span className="text-blue-600">₹{Math.round(product.price * quantity * 1.18 + 500).toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">Create order to see exact total</p>
              </div>
            ) : (
              <div className="text-gray-500 text-center py-8">
                Loading product...
              </div>
            )}
          </div>

          {/* Payment Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 animate-slide-up">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Payment</h2>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                <div className="flex items-center gap-3">
                  <input type="radio" name="payment" id="mock" defaultChecked className="w-5 h-5" />
                  <label htmlFor="mock" className="font-semibold text-gray-800">
                    Mock Payment (Demo)
                  </label>
                </div>
                <p className="text-sm text-gray-600 mt-2 ml-8">
                  This is a demo payment. No real money will be charged.
                </p>
              </div>
              
              {!orderData ? (
                <button
                  onClick={handleCreateOrder}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg hover:shadow-lg transition transform hover:scale-105 disabled:opacity-50 font-bold text-lg"
                >
                  {loading ? 'Creating Order...' : 'Create Order'}
                </button>
              ) : (
                <button
                  onClick={handlePayment}
                  disabled={processingPayment}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-lg hover:shadow-lg transition transform hover:scale-105 disabled:opacity-50 font-bold text-lg"
                >
                  {processingPayment ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing Payment...
                    </span>
                  ) : (
                    `Pay ₹${orderData.total.toLocaleString()}`
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

