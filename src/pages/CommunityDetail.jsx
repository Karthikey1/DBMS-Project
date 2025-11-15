import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { communityService } from '../services/communityService'
import { postService } from '../services/postService'
import { eventService } from '../services/eventService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import PostList from '../components/posts/PostList'
import CreatePostForm from '../components/posts/CreatePostForm'
import EventList from '../components/events/EventList'
import CreateEventForm from '../components/events/CreateEventForm'
import CommunityMembers from '../components/communities/CommunityMembers'

const CommunityDetail = () => {
  const { id } = useParams()
