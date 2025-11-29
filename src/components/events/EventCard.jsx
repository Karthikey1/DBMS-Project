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
