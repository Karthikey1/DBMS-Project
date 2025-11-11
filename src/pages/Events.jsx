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
