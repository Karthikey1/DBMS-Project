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
        setIsCreator(user.user_id === communityData.user_id)
        
        // Check if user is a member
        try {
          const members = await communityService.getCommunityMembers(id)
          const membership = members.find(m => m.user_id === user.user_id)
          if (membership) {
            setIsMember(true)
            setUserRole(membership.role)
          } else {
            setIsMember(false)
            setUserRole(null)
          }
        } catch (error) {
          console.error('Error checking membership:', error)
          setIsMember(false)
          setUserRole(null)
        }
      }
    } catch (error) {
      console.error('Error loading community data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePost = async (postData) => {
    try {
      await postService.createPost({
        ...postData,
        user_id: user.user_id,
        community_id: id
      })
      setShowPostForm(false)
      loadCommunityData() // Reload posts
    } catch (error) {
      console.error('Error creating post:', error)
      alert(error.message || 'Failed to create post')
    }
  }

  const handleCreateEvent = async (eventData) => {
    try {
      await eventService.createEvent({
        ...eventData,
        user_id: user.user_id,
        community_id: id
      })
      setShowEventForm(false)
      loadCommunityData() // Reload events
    } catch (error) {
      console.error('Error creating event:', error)
      alert(error.message || 'Failed to create event')
    }
  }

  const handleDeletePost = async (postId) => {
    try {
      // Remove post from local state
      setPosts(posts.filter(post => post.post_id !== postId))
      // Optionally reload all data
      loadCommunityData()
    } catch (error) {
      console.error('Error handling post deletion:', error)
    }
  }

  const handleDeleteEvent = async (eventId) => {
    try {
      // Remove event from local state
      setEvents(events.filter(event => event.event_id !== eventId))
      // Optionally reload all data
      loadCommunityData()
    } catch (error) {
      console.error('Error handling event deletion:', error)
    }
  }

  const handleDeleteCommunity = async () => {
    if (!window.confirm('Are you sure you want to delete this community? This will delete all posts, events, and memberships. This action cannot be undone.')) {
      return
    }

    if (!user || !user.user_id) {
      alert('You must be logged in to delete communities')
      return
    }

    try {
      await communityService.deleteCommunity(id, user.user_id)
      alert('Community deleted successfully')
      // Redirect to dashboard
      window.location.href = '/dashboard'
    } catch (error) {
      console.error('Error deleting community:', error)
      alert(error.message || 'Failed to delete community')
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!community) {
    return (
      <div className="container">
        <div className="error-state">
          <h2>Community not found</h2>
          <p>The community you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="community-detail">
      <div className="container">
        {/* Community Header */}
        <div className="community-header">
          <div className="community-info">
            <h1>{community.cname}</h1>
            <p className="community-description">{community.description}</p>
            <div className="community-stats">
              <span>{posts.length} Posts</span>
              <span>{events.length} Events</span>
              <span>{community.member_count || 0} Members</span>
            </div>
          </div>
          
          <div className="community-actions">
            {isMember ? (
              <>
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowPostForm(true)}
                >
                  Create Post
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowEventForm(true)}
                >
                  Create Event
                </button>
              </>
            ) : (
              <button 
                className="btn btn-primary"
                onClick={async () => {
                  try {
                    await communityService.joinCommunity({
                      user_id: user.user_id,
                      community_id: id,
                      role: 'member'
                    })
                    loadCommunityData()
                    alert('Successfully joined community!')
                  } catch (error) {
                    alert(error.message || 'Failed to join community')
                  }
                }}
              >
                Join Community
              </button>
            )}
            {isCreator && (
              <button 
                className="btn btn-danger"
                onClick={handleDeleteCommunity}
              >
                Delete Community
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            Posts
          </button>
          <button 
            className={`tab ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            Events
          </button>
          <button 
            className={`tab ${activeTab === 'members' ? 'active' : ''}`}
            onClick={() => setActiveTab('members')}
          >
            Members
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'posts' && (
            <div className="posts-section">
              <PostList posts={posts} onDeletePost={handleDeletePost} />
            </div>
          )}
          
          {activeTab === 'events' && (
            <div className="events-section">
              <EventList events={events} onDeleteEvent={handleDeleteEvent} />
            </div>
          )}
          
          {activeTab === 'members' && (
            <div className="members-section">
              <CommunityMembers communityId={id} />
            </div>
          )}
        </div>

        {/* Modals */}
        {showPostForm && (
          <CreatePostForm
            onClose={() => setShowPostForm(false)}
            onSubmit={handleCreatePost}
          />
        )}

        {showEventForm && (
          <CreateEventForm
            onClose={() => setShowEventForm(false)}
            onSubmit={handleCreateEvent}
          />
        )}
      </div>
    </div>
  )
}

export default CommunityDetail