import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { postService } from '../../services/postService'

const PostCard = ({ post, onDelete }) => {
  const { user } = useAuth()
  const [isExpanded, setIsExpanded] = useState(false)
