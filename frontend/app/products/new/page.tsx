'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createProduct } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'react-toastify'

export default function NewProductPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    brand: 'Nike',
    model: '',
    description: '',
    price: '',
    size: '',
    condition: 'New',
    colorway: '',
    stock: '1',
    images: [] as string[]
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user && user.role !== 'seller' && user.role !== 'admin') {
      router.push('/')
    }
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const product = await createProduct({
        ...formData,
        price: parseFloat(formData.price),
        size: parseFloat(formData.size),
        stock: parseInt(formData.stock),
        images: formData.images.filter(img => img.trim() !== '')
      })
      toast.success('Product listed successfully!')
      router.push(`/products/${product._id}`)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create product')
    } finally {
      setLoading(false)
    }
  }

  const addImageField = () => {
    setFormData({ ...formData, images: [...formData.images, ''] })
  }

  const updateImage = (index: number, value: string) => {
    const newImages = [...formData.images]
    newImages[index] = value
    setFormData({ ...formData, images: newImages })
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-4xl font-bold mb-8">List New Product</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Product Name *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border rounded px-3 py-2"
            placeholder="e.g., Air Jordan 1 Retro High OG"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Brand *</label>
            <select
              required
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              className="w-full border rounded px-3 py-2"
            >
              <option value="Nike">Nike</option>
              <option value="Adidas">Adidas</option>
              <option value="Jordan">Jordan</option>
              <option value="Puma">Puma</option>
              <option value="New Balance">New Balance</option>
              <option value="Vans">Vans</option>
              <option value="Converse">Converse</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Model *</label>
            <input
              type="text"
              required
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              className="w-full border rounded px-3 py-2"
              placeholder="e.g., AJ1"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description *</label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border rounded px-3 py-2"
            rows={4}
            placeholder="Describe the product..."
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Price (₹) *</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Size *</label>
            <input
              type="number"
              required
              min="1"
              step="0.5"
              value={formData.size}
              onChange={(e) => setFormData({ ...formData, size: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Stock *</label>
            <input
              type="number"
              required
              min="1"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Condition *</label>
            <select
              required
              value={formData.condition}
              onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
              className="w-full border rounded px-3 py-2"
            >
              <option value="Deadstock">Deadstock</option>
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Used">Used</option>
              <option value="Fair">Fair</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Colorway *</label>
            <input
              type="text"
              required
              value={formData.colorway}
              onChange={(e) => setFormData({ ...formData, colorway: e.target.value })}
              className="w-full border rounded px-3 py-2"
              placeholder="e.g., Bred"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Images (URLs) *</label>
          {formData.images.map((img, idx) => (
            <input
              key={idx}
              type="url"
              value={img}
              onChange={(e) => updateImage(idx, e.target.value)}
              className="w-full border rounded px-3 py-2 mb-2"
              placeholder="https://example.com/image.jpg"
            />
          ))}
          <button
            type="button"
            onClick={addImageField}
            className="text-blue-600 hover:underline text-sm"
          >
            + Add Image URL
          </button>
        </div>

        <button
          type="submit"
          disabled={loading || formData.images.length === 0}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'List Product'}
        </button>
      </form>
    </div>
  )
}

