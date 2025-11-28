import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { postService } from '../../services/postService'

const PostCard = ({ post, onDelete }) => {
  const { user } = useAuth()
  const [isExpanded, setIsExpanded] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const isAuthor = user && user.user_id === post.user_id
  const contentPreview = post.content && post.content.length > 150 && !isExpanded 
    ? post.content.substring(0, 150) + '...' 
    : post.content

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return
    }

    if (!user || !user.user_id) {
      alert('You must be logged in to delete posts')
      return
    }

    setDeleting(true)
    try {
      await postService.deletePost(post.post_id, user.user_id)
      // Call onDelete callback to refresh the parent component
      if (onDelete) {
        onDelete(post.post_id)
      }
      alert('Post deleted successfully')
    } catch (error) {
      console.error('Error deleting post:', error)
      alert(error.message || 'Failed to delete post')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="post-card">
      <div className="post-header">
        <div className="post-author">
          <h4>{post.author_name || 'Unknown User'}</h4>
          <span className="post-date">
            {new Date(post.created_at).toLocaleDateString()} at{' '}
            {new Date(post.created_at).toLocaleTimeString()}
          </span>
        </div>
        
        {isAuthor && (
          <div className="post-actions">
            <button 
              className="btn btn-danger btn-sm" 
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete'}
