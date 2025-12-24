import axios from 'axios'
import Cookies from 'js-cookie'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = Cookies.get('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Error interceptor for debugging
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      console.error('API Error:', error.response.data)
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.request)
    } else {
      // Something else happened
      console.error('Error:', error.message)
    }
    return Promise.reject(error)
  }
)

// Auth API
export const register = async (data: any) => {
  const response = await api.post('/auth/register', data)
  return response.data
}

export const login = async (email: string, password: string) => {
  const response = await api.post('/auth/login', { email, password })
  return response.data
}

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

export const updateProfile = async (data: any) => {
  const response = await api.put('/auth/me', data)
  return response.data
}

// Products API
export const getProducts = async (params: any = {}) => {
  const response = await api.get('/products', { params })
  return response.data
}

export const getProduct = async (id: string) => {
  const response = await api.get(`/products/${id}`)
  return response.data
}

export const comparePrices = async (params: any) => {
  const response = await api.get('/products/compare', { params })
  return response.data
}

export const createProduct = async (data: any) => {
  const response = await api.post('/products', data)
  return response.data
}

// Orders API
export const createOrder = async (data: any) => {
  const response = await api.post('/orders', data)
  return response.data
}

export const getOrders = async () => {
  const response = await api.get('/orders')
  return response.data
}

export const getOrder = async (id: string) => {
  const response = await api.get(`/orders/${id}`)
  return response.data
}

export const updateOrderStatus = async (id: string, data: any) => {
  const response = await api.put(`/orders/${id}/status`, data)
  return response.data
}

export const updateOrderPayment = async (id: string, data: any) => {
  const response = await api.put(`/orders/${id}/payment`, data)
  return response.data
}

// QC API
export const getQCChecklist = async () => {
  const response = await api.get('/qc/checklist')
  return response.data
}

export const getQCReport = async (orderId: string) => {
  const response = await api.get(`/qc/${orderId}`)
  return response.data
}

// Refunds API
export const createRefund = async (data: any) => {
  const response = await api.post('/refunds', data)
  return response.data
}

export const getRefunds = async () => {
  const response = await api.get('/refunds')
  return response.data
}

export default api

