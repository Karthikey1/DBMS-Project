import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { communityService } from '../services/communityService'
import { eventService } from '../services/eventService'
import { postService } from '../services/postService'
import CommunityList from '../components/communities/CommunityList'
import CreateCommunityForm from '../components/communities/CreateCommunityForm'
import EventList from '../components/events/EventList'
import PostList from '../components/posts/PostList'
import CreatePostForm from '../components/posts/CreatePostForm'
import LoadingSpinner from '../components/common/LoadingSpinner'

const Dashboard = () => {
  const { user } = useAuth()
  const [myCommunities, setMyCommunities] = useState([])
  const [allCommunities, setAllCommunities] = useState([])
  const [myEvents, setMyEvents] = useState([])
  const [allEvents, setAllEvents] = useState([])
  const [myPosts, setMyPosts] = useState([])
  const [allPosts, setAllPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showCreatePostForm, setShowCreatePostForm] = useState(false)
  const [activeTab, setActiveTab] = useState('explore-communities')

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch all public data
      const [allComms, eventsData, postsData] = await Promise.all([
        communityService.getAllCommunities(),
        eventService.getAllEvents(),
        postService.getAllPosts(),
      ]);

      setAllCommunities(allComms || []);
      setAllEvents(eventsData || []);
      setAllPosts(postsData || []);

      // Fetch user-specific data only if the user is logged in
      if (user) {
        const [userCommunities, joinedEvents] = await Promise.all([
          communityService.getUserCommunities(user.user_id),
          eventService.getJoinedEvents(user.user_id),
        ]);

        setMyCommunities(userCommunities || []);
        setMyEvents(joinedEvents || []);
        setMyPosts((postsData || []).filter(post => post.user_id === user.user_id));
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Optionally display an error message to the user
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData()
  }, [user])

  const handleJoinCommunity = async (communityId) => {
    try {
      await communityService.joinCommunity({
        user_id: user.user_id,
