import api from './api'

export const postService = {
  // Get all posts
  getAllPosts: async () => {
    try {
      const response = await api.get('/post')
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch posts')
    }
  },

