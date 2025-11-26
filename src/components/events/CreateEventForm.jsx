import React, { useState, useEffect } from 'react'
import Modal from '../common/Modal'
import { communityService } from '../../services/communityService'
import { useAuth } from '../../hooks/useAuth'

const CreateEventForm = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    event_title: '',
    event_description: '',
    event_date: '',
    location: ''
  })
  const [loading, setLoading] = useState(false)
  const [communities, setCommunities] = useState([])
  const [selectedCommunityId, setSelectedCommunityId] = useState('')
  const [showCreateCommunityModal, setShowCreateCommunityModal] = useState(false)
  const [newCommunityName, setNewCommunityName] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const data = await communityService.getAllCommunities()
        setCommunities(data)
        if (data.length > 0) {
          setSelectedCommunityId(data[0].community_id) // Select the first community by default
        }
      } catch (error) {
        console.error('Error fetching communities:', error)
        // Optionally display an error message to the user
        alert('Failed to load communities. Please try again later.')
      }
    }
    fetchCommunities()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'selectedCommunity') {
      setSelectedCommunityId(value)
    } else if (name === 'newCommunityName') {
      setNewCommunityName(value)
    } else {
      setFormData({
        ...formData,
        [name]: value
      })
    }
  }
