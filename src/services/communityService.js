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

  // Get community by ID
  getCommunityById: async (id) => {
    try {
      const response = await api.get(`/community/${id}`)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch community')
    }
  },

  // Create new community
  createCommunity: async (communityData) => {
