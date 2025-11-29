import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { eventService } from '../services/eventService'
import EventList from '../components/events/EventList'
import CreateEventForm from '../components/events/CreateEventForm'
import LoadingSpinner from '../components/common/LoadingSpinner'

const Events = () => {
  const { user } = useAuth()
  const [events, setEvents] = useState([])
  const [myEvents, setMyEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [filter, setFilter] = useState('all') // all, upcoming, past

  useEffect(() => {
    loadEvents()
  }, [user])

  const loadEvents = async () => {
    try {
      setLoading(true)
      const eventsData = await eventService.getAllEvents()
      setEvents(eventsData)
      if (user) {
        const joinedEvents = await eventService.getJoinedEvents(user.user_id)
        setMyEvents(joinedEvents)
      }
    } catch (error) {
      console.error('Error loading events:', error)
    } finally {
      setLoading(false)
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
      loadEvents() // Reload all data to update event joined status
      alert('Successfully joined event!')
    } catch (error) {
      console.error('Error joining event:', error)
      alert(error.message || 'Failed to join event.')
    }
   }

  const handleCreateEvent = async (eventData) => {
    try {
      await eventService.createEvent({
        ...eventData,
        user_id: user.user_id
      })
      setShowCreateForm(false)
      loadEvents() // Reload events
    } catch (error) {
      console.error('Error creating event:', error)
      alert(error.message || 'Failed to create event')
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
      loadEvents() // Reload events
      alert('Event deleted successfully!')
    } catch (error) {
      console.error('Error deleting event:', error)
      alert(error.message || 'Failed to delete event.')
    }
  }

  const filteredEvents = events.filter(event => {
    const eventDate = new Date(event.event_date)
    const today = new Date()
    
    switch (filter) {
      case 'upcoming':
        return eventDate >= today
