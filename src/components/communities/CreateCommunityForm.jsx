import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { communityService } from '../../services/communityService'
import Modal from '../common/Modal'

const CreateCommunityForm = ({ onClose, onSuccess }) => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    cname: '',
    description: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
