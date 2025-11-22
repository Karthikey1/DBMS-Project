import api from './api'

export const analyticsService = {
  getMemberStats: async () => {
    try {
      const response = await api.get('/analytics/members')
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch member stats')
    }
  },
}
