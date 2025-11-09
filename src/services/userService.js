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
