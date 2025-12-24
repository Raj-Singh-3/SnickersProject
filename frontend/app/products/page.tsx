'use client'

import { useEffect, useState } from 'react'
import { getProducts, comparePrices } from '@/lib/api'
import ProductCard from '@/components/ProductCard'

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    brand: '',
    minPrice: '',
    maxPrice: '',
    size: '',
    condition: '',
    search: ''
  })
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 })

  useEffect(() => {
    fetchProducts()
  }, [filters, pagination.page])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = {
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      }
      const data = await getProducts(params)
      setProducts(data.products || [])
      setPagination(prev => ({ ...prev, ...data.pagination }))
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
          Browse Sneakers
        </h1>
        <p className="text-gray-600 text-lg">Find your perfect pair of authentic sneakers</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-lg mb-8 animate-slide-up">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Filter Products</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <input
            type="text"
            placeholder="Search products..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
          />
          <select
            value={filters.brand}
            onChange={(e) => handleFilterChange('brand', e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900 bg-white"
          >
            <option value="">All Brands</option>
            <option value="Nike">Nike</option>
            <option value="Adidas">Adidas</option>
            <option value="Jordan">Jordan</option>
            <option value="Puma">Puma</option>
            <option value="New Balance">New Balance</option>
            <option value="Vans">Vans</option>
            <option value="Converse">Converse</option>
          </select>
          <input
            type="number"
            placeholder="Min Price"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
          />
          <input
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
          />
          <input
            type="number"
            placeholder="Size"
            value={filters.size}
            onChange={(e) => handleFilterChange('size', e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900"
          />
          <select
            value={filters.condition}
            onChange={(e) => handleFilterChange('condition', e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-blue-500 focus:outline-none transition text-gray-900 bg-white"
          >
            <option value="">All Conditions</option>
            <option value="Deadstock">Deadstock</option>
            <option value="New">New</option>
            <option value="Like New">Like New</option>
            <option value="Used">Used</option>
            <option value="Fair">Fair</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading amazing sneakers...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">👟</div>
          <p className="text-gray-500 text-lg">No products found</p>
          <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <div className="mb-4 text-gray-600">
            Showing {products.length} of {pagination.total} products
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {products.map((product: any, index: number) => (
              <div 
                key={product._id}
                className="animate-scale-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="px-6 py-2 border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
              >
                Previous
              </button>
              <span className="px-6 py-2 text-gray-700 font-medium">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.pages}
                className="px-6 py-2 border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
