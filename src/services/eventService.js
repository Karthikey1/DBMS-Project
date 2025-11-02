import api from './api'

export const eventService = {
  // Get all events
  getAllEvents: async () => {
    try {
      const response = await api.get('/event')
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch events')
    }
  },

  // Get events by community
  getEventsByCommunity: async (communityId) => {
    try {
      const response = await api.get(`/community/${communityId}/events`)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch events')
    }
  },

  // Create event
  createEvent: async (eventData) => {
    try {
      const response = await api.post('/event', eventData)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to create event')
    }
  },
