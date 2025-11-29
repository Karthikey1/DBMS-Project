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

  // Get posts by community
  getPostsByCommunity: async (communityId) => {
    try {
      const response = await api.get(`/community/${communityId}/posts`)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to fetch posts')
    }
  },

  // Create post
  createPost: async (postData) => {
    try {
      const response = await api.post('/post', postData)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to create post')
    }
  },

  // Update post
  updatePost: async (id, postData) => {
    try {
      const response = await api.put(`/post/${id}`, postData)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to update post')
    }
  },

  // Delete post
  deletePost: async (id, userId) => {
    try {
      // user_id will be automatically added by API interceptor to query params
      const response = await api.delete(`/post/${id}`, {
        params: { user_id: userId }
      })
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message
      throw new Error(errorMessage || 'Failed to delete post')
    }
  }
}