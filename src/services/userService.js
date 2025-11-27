import api from './api'

export const userService = {
  // Get all users
  getAllUsers: async () => {
    try {
      const response = await api.get('/user')
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch users')
    }
  },

  // Get user by ID
  getUserById: async (id) => {
    try {
      const response = await api.get(`/user/${id}`)
      return response.data
    } catch (error) {
      // Don't return mock data - throw the error so the UI can handle it
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch user profile')
    }
  },

  // Create user
  createUser: async (userData) => {
    try {
      const response = await api.post('/user', userData)
      return response.data
    } catch (error) {
      // Extract error message from response
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage)
    }
  },

  // Login user
  loginUser: async (email, password) => {
    try {
      const response = await api.post('/user/login', { email, password })
      return response.data
    } catch (error) {
      // Extract error message from response
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage)
    }
  },

  // Update user
  updateUser: async (id, userData) => {
    try {
      const response = await api.put(`/user/${id}`, userData)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to update user')
    }
  },

  // Delete user
  deleteUser: async (id) => {
    try {
      const response = await api.delete(`/user/${id}`)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to delete user')
    }
  }
}