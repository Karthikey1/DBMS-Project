import api from './api'

export const communityService = {
  // Get all communities
  getAllCommunities: async () => {
    try {
      const response = await api.get('/community')
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch communities')
    }
  },

