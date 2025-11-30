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
        community_id: communityId,
        role: 'member'
      })
      loadDashboardData() // Reload to update lists
    } catch (error) {
      console.error('Error joining community:', error)
      alert('Failed to join community. Please try again.')
    }
  }

  const handleLeaveCommunity = async (membershipId) => {
    try {
      await communityService.leaveCommunity(membershipId)
      loadDashboardData() // Reload to update lists
    } catch (error) {
      console.error('Error leaving community:', error)
      alert('Failed to leave community. Please try again.')
    }
  }

  const handleCreatePost = async (postData) => {
    try {
      // postData already contains community_id and user_id from CreatePostForm
      await postService.createPost(postData)
      setShowCreatePostForm(false)
      loadDashboardData() // Reload posts
      alert('Post created successfully!')
    } catch (error) {
      console.error('Error creating post:', error)
      alert('Failed to create post. Please try again.')
    }
  }

  const handleJoinEvent = async (eventId) => {
    try {
      if (!user || !user.user_id) {
        alert('You must be logged in to join events.')
        return
      }
      if (myEvents.some(event => event.event_id === eventId)) {
        alert('You have already joined this event.')
        return
      }
      await eventService.joinEvent(eventId, user.user_id)
      loadDashboardData() // Reload all data to update event joined status
      alert('Successfully joined event!')
    } catch (error) {
      console.error('Error joining event:', error)
      alert(error.message || 'Failed to join event.')
    }
  }

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return
    }
    if (!user || !user.user_id) {
      alert('You must be logged in to delete events.')
      return
    }
    try {
      await eventService.deleteEvent(eventId, user.user_id)
      loadDashboardData() // Reload all data to update event list
      alert('Event deleted successfully!')
    } catch (error) {
      console.error('Error deleting event:', error)
      alert(error.message || 'Failed to delete event.')
    }
  }

  const tabs = [
    { id: 'explore-communities', label: 'Explore Communities' },
    { id: 'explore-events', label: 'Explore Events' },
    { id: 'explore-posts', label: 'Explore Posts' },
    { id: 'my-communities', label: 'My Communities' },
    { id: 'my-events', label: 'My Events' },
    { id: 'my-posts', label: 'My Posts' }
  ]

  const statCards = [
    { label: 'Communities', value: allCommunities.length, helper: 'Active in the platform' },
    { label: 'Events', value: allEvents.length, helper: 'Happening across communities' },
    { label: 'Posts', value: allPosts.length, helper: 'Shared stories & updates' }
  ]

  const featuredCommunities = allCommunities.slice(0, 3)
  const featuredEvents = allEvents.slice(0, 2)
  const featuredPosts = allPosts.slice(0, 2)

  const formatDateTime = (value) => {
    if (!value) return 'Date TBA'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return 'Date TBA'
    return `${date.toLocaleDateString()} · ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'explore-communities':
        return (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Discover Communities</h2>
              <button className="btn btn-secondary" onClick={() => setShowCreateForm(true)}>
                Create Community
              </button>
            </div>
            <CommunityList 
              communities={allCommunities}
              onJoinCommunity={handleJoinCommunity}
              onLeaveCommunity={handleLeaveCommunity}
              myCommunities={myCommunities}
              showJoinButton={true}
            />
          </section>
        )
      case 'explore-events':
        return (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Community Events</h2>
            </div>
            {allEvents.length > 0 ? (
              <EventList events={allEvents} onDeleteEvent={handleDeleteEvent} onJoinEvent={handleJoinEvent} myEvents={myEvents} />
            ) : (
              <p>No events available right now.</p>
            )}
          </section>
        )
      case 'explore-posts':
        return (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Community Posts</h2>
            </div>
            <PostList posts={allPosts} />
          </section>
        )
      case 'my-communities':
        return (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>My Communities</h2>
              <button className="btn btn-secondary" onClick={() => setShowCreateForm(true)}>
                Create Community
              </button>
            </div>
            <CommunityList 
              communities={myCommunities}
              onLeaveCommunity={handleLeaveCommunity}
              showJoinButton={false}
            />
          </section>
        )
      case 'my-events':
        return (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Events I've Joined</h2>
            </div>
            {myEvents.length > 0 ? (
              <EventList events={myEvents} onDeleteEvent={handleDeleteEvent} onJoinEvent={handleJoinEvent} myEvents={myEvents} />
            ) : (
              <p>You haven&apos;t joined any events yet.</p>
            )}
          </section>
        )
      case 'my-posts':
        return (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>My Posts</h2>
              <button 
                className="btn btn-primary"
                onClick={() => setShowCreatePostForm(true)}
              >
                Create New Post
              </button>
            </div>
            {myPosts.length > 0 ? (
              <PostList posts={myPosts} />
            ) : (
              <p>You haven&apos;t created any posts yet.</p>
            )}
          </section>
        )
      default:
        return null
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Welcome, {user?.uname}!</h1>
        </div>

        <div className="dashboard-hero">
          <div className="hero-content">
            <p className="hero-label">Discover & Connect</p>
            <h2>Explore communities, join events, and share your story.</h2>
            <p className="hero-subtitle">
              Browse curated lists from every region and keep track of the spaces you care about.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => setActiveTab('explore-communities')}>
                Explore Communities
              </button>
              <button className="btn btn-outline" onClick={() => setShowCreatePostForm(true)}>
                Share a Post
              </button>
            </div>
          </div>

          <div className="hero-stats">
            {statCards.map(stat => (
              <div key={stat.label} className="stat-card">
                <span className="stat-label">{stat.label}</span>
                <span className="stat-value">{stat.value}</span>
                <p className="stat-helper">{stat.helper}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-highlight-grid">
          <div className="highlight-card">
            <div className="highlight-header">
              <h3>Featured Communities</h3>
              <button className="link-button" onClick={() => setActiveTab('explore-communities')}>
                View all →
              </button>
            </div>
            <ul>
              {featuredCommunities.length > 0 ? featuredCommunities.map(community => (
                <li key={community.community_id}>
                  <h4>{community.cname}</h4>
                  <p>{community.description || 'A vibrant community on the platform.'}</p>
                </li>
              )) : <p className="muted">No communities yet. Be the first to create one!</p>}
            </ul>
          </div>
          <div className="highlight-card">
            <div className="highlight-header">
              <h3>Upcoming Events</h3>
              <button className="link-button" onClick={() => setActiveTab('explore-events')}>
                RSVP →
              </button>
            </div>
            <ul>
              {featuredEvents.length > 0 ? featuredEvents.map(event => (
                <li key={event.event_id}>
                  <h4>{event.event_title}</h4>
                  <p>{formatDateTime(event.event_date)} · {event.location || 'Location TBA'}</p>
                </li>
              )) : <p className="muted">No events scheduled yet.</p>}
            </ul>
          </div>
          <div className="highlight-card">
            <div className="highlight-header">
              <h3>Trending Posts</h3>
              <button className="link-button" onClick={() => setActiveTab('explore-posts')}>
                Read all →
              </button>
            </div>
            <ul>
              {featuredPosts.length > 0 ? featuredPosts.map(post => (
                <li key={post.post_id}>
                  <h4>{post.title}</h4>
                  <p>{post.author_name || 'Community Member'}</p>
                </li>
              )) : <p className="muted">No posts have been published yet.</p>}
            </ul>
          </div>
        </div>

        <div className="dashboard-tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`dashboard-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="dashboard-content">
          {renderActiveTab()}
        </div>

        {showCreatePostForm && (
          <CreatePostForm
            communities={allCommunities}
            onClose={() => setShowCreatePostForm(false)}
            onSubmit={handleCreatePost}
          />
        )}

        {showCreateForm && (
          <CreateCommunityForm
            onClose={() => setShowCreateForm(false)}
            onSuccess={() => {
              setShowCreateForm(false)
              loadDashboardData()
            }}
          />
        )}
      </div>
    </div>
  )
}

export default Dashboard