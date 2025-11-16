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
