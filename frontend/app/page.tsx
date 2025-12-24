'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { getProducts } from '@/lib/api'
import ProductCard from '@/components/ProductCard'

export default function Home() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const data = await getProducts({ limit: 12 })
      setProducts(data.products || [])
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 text-white py-20 animate-fade-in">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-6xl md:text-7xl font-bold mb-6 animate-slide-up">
            👟 Snickers Marketplace
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Authentic Sneakers • 10-Point Quality Check • Trusted Sellers
          </p>
          <div className="flex gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link
              href="/products"
              className="bg-white text-blue-600 px-8 py-4 rounded-xl hover:shadow-2xl transition transform hover:scale-105 font-bold text-lg"
            >
              Browse Sneakers
            </Link>
            {user?.role === 'seller' && (
              <Link
                href="/products/new"
                className="bg-green-500 text-white px-8 py-4 rounded-xl hover:bg-green-600 hover:shadow-2xl transition transform hover:scale-105 font-bold text-lg"
              >
                List Product
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-8 rounded-2xl shadow-lg hover-lift text-center animate-scale-in">
            <div className="text-6xl mb-4">✅</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-800">10-Point QC</h3>
            <p className="text-gray-600">Every sneaker goes through rigorous authentication to ensure authenticity</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-lg hover-lift text-center animate-scale-in" style={{ animationDelay: '0.1s' }}>
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-800">Real-Time Tracking</h3>
            <p className="text-gray-600">Track your order from QC to delivery with live updates</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-lg hover-lift text-center animate-scale-in" style={{ animationDelay: '0.2s' }}>
            <div className="text-6xl mb-4">💰</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-800">Price Comparison</h3>
            <p className="text-gray-600">Compare prices across verified sellers to get the best deal</p>
          </div>
        </div>

        {/* Featured Products */}
        <div className="mb-12">
          <h2 className="text-4xl font-bold mb-8 text-gray-800 text-center">Featured Sneakers</h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading amazing sneakers...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👟</div>
              <p className="text-gray-500 text-lg">No products available yet</p>
              <p className="text-gray-400 text-sm mt-2">Run the seed script to add sample products</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product: any, index: number) => (
                <div 
                  key={product._id}
                  className="animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
