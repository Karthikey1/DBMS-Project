import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { eventService } from '../../services/eventService'

const EventCard = ({ event, onDelete, onJoin, hasJoined = false }) => {
  const { user } = useAuth()
  const [deleting, setDeleting] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [joined, setJoined] = useState(hasJoined)

