import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { eventService } from '../../services/eventService'

const EventCard = ({ event, onDelete, onJoin, hasJoined = false }) => {
  const { user } = useAuth()
  const [deleting, setDeleting] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [joined, setJoined] = useState(hasJoined)

  // --- THIS LOGIC WAS MISSING IN YOUR ERROR LOGS ---
  const eventDate = new Date(event.event_date)
  const now = new Date()
  const isPastEvent = eventDate < now
  // ------------------------------------------------

  const isAuthor = user && user.user_id === event.user_id

  useEffect(() => {
    setJoined(hasJoined)
  }, [hasJoined])

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return
    if (!user || !user.user_id) {
      alert('You must be logged in to delete events')
      return
    }

    setDeleting(true)
    try {
      await eventService.deleteEvent(event.event_id, user.user_id)
      if (onDelete) onDelete(event.event_id)
      alert('Event deleted successfully')
    } catch (error) {
      console.error('Error deleting event:', error)
      alert(error.message || 'Failed to delete event')
    } finally {
      setDeleting(false)
    }
  }

  const handleJoinClick = async () => {
    if (!user || !user.user_id) {
      alert('You must be logged in to join events')
      return
    }
    if (onJoin) {
      setIsJoining(true)
      try {
        if (joined) {
          alert('You have already joined this event')
          return
        }
        await onJoin(event.event_id, user.user_id)
        setJoined(true)
        alert('Successfully joined event!')
      } catch (error) {
        console.error('Error joining event:', error)
        alert(error.message || 'Failed to join event')
      } finally {
        setIsJoining(false)
      }
    }
  }

  return (
    <div className={`event-card ${isPastEvent ? 'past-event' : ''}`}>
      <div className="event-header">
        <h3 className="event-title">{event.event_title}</h3>
        {isPastEvent && <span className="past-badge">Past Event</span>}
      </div>

      <div className="event-details">
        <div className="event-detail">
          <strong>Date & Time:</strong>
          <span>{eventDate.toLocaleDateString()} at {eventDate.toLocaleTimeString()}</span>
        </div>
        <div className="event-detail">
          <strong>Location:</strong>
          <span>{event.location}</span>
        </div>
        <div className="event-detail">
          <strong>Organizer:</strong>
          <span>{event.organizer_name || 'Unknown'}</span>
        </div>
      </div>

      {event.event_description && (
        <div className="event-description">
          <p>{event.event_description}</p>
        </div>
      )}

      <div className="event-footer">
        <div className="event-community">
          {event.community_name && `Posted in: ${event.community_name}`}
        </div>
        
        <div className="event-actions">
          {isAuthor && (
            <button 
              className="btn btn-danger btn-sm" 
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          )}
          {!isAuthor && !isPastEvent && !joined && (
            <button 
              className="btn btn-primary btn-sm" 
              onClick={handleJoinClick}
              disabled={isJoining}
            >
              {isJoining ? 'Joining...' : 'Join Event'}
            </button>
          )}
          {!isAuthor && joined && !isPastEvent && (
            <span className="joined-badge">Joined</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default EventCard