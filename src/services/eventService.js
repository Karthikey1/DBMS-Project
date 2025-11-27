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

  // Update event
  updateEvent: async (id, eventData) => {
    try {
      const response = await api.put(`/event/${id}`, eventData)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to update event')
    }
  },

  // Delete event
  deleteEvent: async (id, userId) => {
    try {
      // user_id will be automatically added by API interceptor to query params
      const response = await api.delete(`/event/${id}`, {
        params: { user_id: userId }
      })
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to delete event')
    }
  },

  // Join event
  joinEvent: async (eventId, userId) => {
    try {
      const response = await api.post(`/event/${eventId}/join`, { user_id: userId })
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to join event')
    }
  },

  // Get events joined by a user
  getJoinedEvents: async (userId) => {
    try {
      const response = await api.get(`/user/${userId}/events/joined`)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch joined events')
    }
  }
}