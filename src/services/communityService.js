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
    try {
      const response = await api.post('/community', communityData)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to create community')
    }
  },

  // Update community
  updateCommunity: async (id, communityData) => {
    try {
      const response = await api.put(`/community/${id}`, communityData)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to update community')
    }
  },

  // Delete community
  deleteCommunity: async (id, userId) => {
    try {
      // user_id will be automatically added by API interceptor to query params
      const response = await api.delete(`/community/${id}`, {
        params: { user_id: userId }
      })
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to delete community')
    }
  },

  // Get user's communities
  getUserCommunities: async (userId) => {
    try {
      const response = await api.get(`/user/${userId}/communities`)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch user communities')
    }
  },

  // Join community
  joinCommunity: async (membershipData) => {
    try {
      const response = await api.post('/members/join', membershipData)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to join community')
    }
  },

  // Leave community
  leaveCommunity: async (membershipId) => {
    try {
      const response = await api.delete(`/members/leave/${membershipId}`)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to leave community')
    }
  },

  // Get community members
  getCommunityMembers: async (communityId) => {
    try {
      const response = await api.get(`/community/${communityId}/members`)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch community members')
    }
  }
}