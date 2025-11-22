import axios from 'axios'

// Use relative URL for development with Vite proxy, or absolute URL for production
const API_BASE_URL = import.meta.env.PROD ? import.meta.env.VITE_API_BASE_URL : '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// Request interceptor to add lightweight demo headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') // Optional demo token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        if (parsedUser?.user_id) {
          config.headers['x-user-id'] = parsedUser.user_id
        }
      } catch (error) {
        console.warn('Unable to parse stored user for header injection', error)
      }
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear all authentication-related items from localStorage
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('isAdmin')
      window.location.href = '/'
    }
    
    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message)
      throw new Error('Network error: Unable to connect to server')
    }
    
    return Promise.reject(error)
  }
)

export default api