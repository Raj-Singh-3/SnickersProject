'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { getCurrentUser, updateProfile } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    }
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
    fetchUserData()
  }, [user, router])

  const fetchUserData = async () => {
    try {
      const data = await getCurrentUser()
      setUserData(data)
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        address: {
          street: data.address?.street || '',
          city: data.address?.city || '',
          state: data.address?.state || '',
          zipCode: data.address?.zipCode || '',
          country: data.address?.country || 'India'
        }
      })
    } catch (error) {
      console.error('Error fetching user data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const updated = await updateProfile(formData)
      setUserData(updated)
      setEditing(false)
      toast.success('Profile updated successfully!')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    )
  }

  if (!userData) {
    return <div className="container mx-auto px-4 py-8 text-center text-red-600">Error loading profile</div>
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl animate-fade-in">
      <div className="mb-8">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
          My Profile
        </h1>
        <p className="text-gray-600">Manage your account information and address</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden animate-slide-up">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{userData.name}</h2>
              <p className="text-blue-100">{userData.email}</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
              <span className="text-sm font-medium capitalize">{userData.role}</span>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Personal Information */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-800">Personal Information</h3>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition transform hover:scale-105"
                >
                  Edit Profile
                </button>
              )}
            </div>

            {editing ? (
              <div className="space-y-4 animate-scale-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition"
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition"
                    placeholder="Enter your phone number"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition transform hover:scale-105"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={() => {
                      setEditing(false)
                      fetchUserData()
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600 w-32">Name:</span>
                  <span className="text-gray-900 font-semibold">{userData.name}</span>
                </div>
                {userData.phone && (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-600 w-32">Phone:</span>
                    <span className="text-gray-900">{userData.phone}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Address Section */}
          <div className="border-t pt-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Shipping Address</h3>
            
            {editing ? (
              <div className="space-y-4 animate-scale-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Street Address</label>
                  <input
                    type="text"
                    value={formData.address.street}
                    onChange={(e) => setFormData({
                      ...formData,
                      address: { ...formData.address, street: e.target.value }
                    })}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition"
                    placeholder="Enter street address"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input
                      type="text"
                      value={formData.address.city}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: { ...formData.address, city: e.target.value }
                      })}
                      className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition"
                      placeholder="Enter city"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                    <input
                      type="text"
                      value={formData.address.state}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: { ...formData.address, state: e.target.value }
                      })}
                      className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition"
                      placeholder="Enter state"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code</label>
                    <input
                      type="text"
                      value={formData.address.zipCode}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: { ...formData.address, zipCode: e.target.value }
                      })}
                      className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition"
                      placeholder="Enter ZIP code"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                    <input
                      type="text"
                      value={formData.address.country}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: { ...formData.address, country: e.target.value }
                      })}
                      className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition"
                      placeholder="Enter country"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {userData.address && (userData.address.street || userData.address.city) ? (
                  <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                    {userData.address.street && (
                      <div className="text-gray-900 font-medium">{userData.address.street}</div>
                    )}
                    <div className="text-gray-600">
                      {userData.address.city && `${userData.address.city}, `}
                      {userData.address.state && `${userData.address.state} `}
                      {userData.address.zipCode && `${userData.address.zipCode}`}
                    </div>
                    {userData.address.country && (
                      <div className="text-gray-600">{userData.address.country}</div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
                    No address saved. Click "Edit Profile" to add your shipping address.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Seller Info */}
          {userData.role === 'seller' && userData.sellerInfo && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Seller Information</h3>
              <div className="space-y-3">
                {userData.sellerInfo.businessName && (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-600 w-32">Business:</span>
                    <span className="text-gray-900">{userData.sellerInfo.businessName}</span>
                  </div>
                )}
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600 w-32">Status:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    userData.sellerInfo.verified 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {userData.sellerInfo.verified ? '✓ Verified Seller' : 'Pending Verification'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Logout Button */}
          <div className="border-t pt-6">
            <button
              onClick={logout}
              className="w-full bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition transform hover:scale-105 font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
