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
  const { user } = useAuth()
  const [community, setCommunity] = useState(null)
  const [posts, setPosts] = useState([])
  const [events, setEvents] = useState([])
  const [activeTab, setActiveTab] = useState('posts')
  const [loading, setLoading] = useState(true)
  const [showPostForm, setShowPostForm] = useState(false)
  const [showEventForm, setShowEventForm] = useState(false)
  const [isMember, setIsMember] = useState(false)
  const [userRole, setUserRole] = useState(null)
  const [isCreator, setIsCreator] = useState(false)

  useEffect(() => {
    loadCommunityData()
  }, [id])

  const loadCommunityData = async () => {
    try {
      setLoading(true)
      const [communityData, postsData, eventsData] = await Promise.all([
        communityService.getCommunityById(id),
        postService.getPostsByCommunity(id),
        eventService.getEventsByCommunity(id)
      ])
      setCommunity(communityData)
      setPosts(postsData)
      setEvents(eventsData)
      
      // Check if user is the creator and member
      if (user && communityData) {
