'use client'

import Link from 'next/link'
import Image from 'next/image'

interface ProductCardProps {
  product: {
    _id: string
    name: string
    brand: string
    model: string
    price: number
    images: string[]
    condition: string
    size: number
    colorway: string
    qcStatus?: string
    isAuthentic?: boolean
  }
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/products/${product._id}`}>
      <div className="bg-white rounded-xl shadow-md overflow-hidden hover-lift group cursor-pointer">
        <div className="relative h-64 bg-gray-200 overflow-hidden">
          {product.images && product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-6xl">👟</div>
            </div>
          )}
          <div className="absolute top-2 right-2 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold">
            {product.brand}
          </div>
          {product.qcStatus && product.qcStatus !== 'passed' && (
            <div className="absolute top-2 left-2 bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-bold">
              QC Pending
            </div>
          )}
          {product.isAuthentic && (
            <div className="absolute bottom-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
              ✓ Verified
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="text-sm text-gray-500 mb-1 font-medium">{product.brand}</div>
          <h3 className="font-bold text-lg mb-2 line-clamp-2 text-gray-900 group-hover:text-blue-600 transition">
            {product.name}
          </h3>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">{product.condition}</span>
            <span className="text-sm text-gray-600 font-medium">Size {product.size}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold text-blue-600">
              ₹{product.price.toLocaleString()}
            </div>
            <div className="text-blue-600 font-semibold group-hover:translate-x-1 transition-transform">
              View →
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
