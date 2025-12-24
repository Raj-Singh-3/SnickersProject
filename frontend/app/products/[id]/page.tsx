'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getProduct, comparePrices, createOrder } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'react-toastify'
import Image from 'next/image'

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [comparing, setComparing] = useState(false)
  const [priceComparison, setPriceComparison] = useState<any>(null)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (params.id) {
      fetchProduct()
    }
  }, [params.id])

  const fetchProduct = async () => {
    try {
      const data = await getProduct(params.id as string)
      setProduct(data)
    } catch (error) {
      toast.error('Product not found')
      router.push('/products')
    } finally {
      setLoading(false)
    }
  }

  const handleComparePrices = async () => {
    if (!product) return
    setComparing(true)
    try {
      const data = await comparePrices({
        brand: product.brand,
        model: product.model,
        size: product.size
      })
      setPriceComparison(data.comparison)
    } catch (error) {
      toast.error('Failed to compare prices')
    } finally {
      setComparing(false)
    }
  }

  const handleBuyNow = () => {
    if (!user) {
      toast.error('Please login to purchase')
      router.push('/login')
      return
    }

    if (user.role !== 'buyer') {
      toast.error('Only buyers can place orders')
      return
    }

    // Redirect to checkout page
    router.push(`/checkout?product=${product._id}&quantity=${quantity}`)
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-center">Loading...</div>
  }

  if (!product) {
    return <div className="container mx-auto px-4 py-8 text-center">Product not found</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="relative h-96 bg-gray-200 rounded-lg mb-4">
            {product.images && product.images[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-cover rounded-lg"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                No Image
              </div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1, 5).map((img: string, idx: number) => (
                <div key={idx} className="relative h-20 bg-gray-200 rounded">
                  <Image src={img} alt={`${product.name} ${idx + 2}`} fill className="object-cover rounded" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="text-sm text-gray-500 mb-2">{product.brand}</div>
          <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
          <div className="text-3xl font-bold text-blue-600 mb-6">
            ₹{product.price.toLocaleString()}
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <span className="font-semibold">Model:</span> {product.model}
            </div>
            <div>
              <span className="font-semibold">Size:</span> {product.size}
            </div>
            <div>
              <span className="font-semibold">Condition:</span> {product.condition}
            </div>
            <div>
              <span className="font-semibold">Colorway:</span> {product.colorway}
            </div>
            <div>
              <span className="font-semibold">Stock:</span> {product.stock}
            </div>
            {product.qcStatus && (
              <div>
                <span className="font-semibold">QC Status:</span>{' '}
                <span className={`px-2 py-1 rounded ${
                  product.qcStatus === 'passed' ? 'bg-green-100 text-green-800' :
                  product.qcStatus === 'failed' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {product.qcStatus === 'passed' ? '✓ Verified' : 
                   product.qcStatus === 'pending' ? 'Pending QC' : 
                   product.qcStatus}
                </span>
                {product.qcStatus === 'pending' && (
                  <p className="text-sm text-gray-600 mt-1">
                    QC verification will be done after order confirmation
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mb-6">
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-gray-600">{product.description}</p>
          </div>

          {product.seller && (
            <div className="mb-6 p-4 bg-gray-50 rounded">
              <div className="font-semibold">Seller: {product.seller.name}</div>
              {product.seller.sellerInfo?.verified && (
                <span className="text-green-600 text-sm">✓ Verified Seller</span>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="space-y-4">
            {product.stock > 0 && (
              <div className="flex items-center gap-4">
                <label className="font-semibold">Quantity:</label>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="border rounded px-3 py-2 w-20"
                />
              </div>
            )}
            <div className="flex gap-4">
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex-1 transition transform hover:scale-105 font-bold"
              >
                {product.stock === 0 ? 'Out of Stock' : 'Buy Now'}
              </button>
              <button
                onClick={handleComparePrices}
                disabled={comparing}
                className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 disabled:opacity-50"
              >
                {comparing ? 'Comparing...' : 'Compare Prices'}
              </button>
            </div>
          </div>

          {/* Price Comparison */}
          {priceComparison && (
            <div className="mt-8 p-6 bg-blue-50 rounded-lg">
              <h3 className="font-bold mb-4">Price Comparison</h3>
              <div className="space-y-2 mb-4">
                <div>Found {priceComparison.count} similar products</div>
                <div>Price Range: ₹{priceComparison.priceRange.min.toLocaleString()} - ₹{priceComparison.priceRange.max.toLocaleString()}</div>
                <div>Average Price: ₹{Math.round(priceComparison.priceRange.average).toLocaleString()}</div>
              </div>
              {priceComparison.products.length > 0 && (
                <div className="max-h-60 overflow-y-auto">
                  {priceComparison.products.slice(0, 5).map((p: any) => (
                    <div key={p._id} className="flex justify-between p-2 bg-white rounded mb-2">
                      <span>{p.name}</span>
                      <span className="font-semibold">₹{p.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

