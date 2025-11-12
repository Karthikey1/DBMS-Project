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

