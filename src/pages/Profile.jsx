import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { userService } from '../services/userService'
import { communityService } from '../services/communityService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import CommunityList from '../components/communities/CommunityList'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [userData, setUserData] = useState(null)
  const [userCommunities, setUserCommunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})
  const [error, setError] = useState(null)

  useEffect(() => {
    loadUserData()
  }, [user])

  const loadUserData = async () => {
    try {
      setLoading(true)
      setError(null)
      if (user && user.user_id) {
        try {
          const [userDetails, communities] = await Promise.all([
            userService.getUserById(user.user_id),
            communityService.getUserCommunities(user.user_id)
          ])
          setUserData(userDetails)
          setUserCommunities(communities)
          setFormData(userDetails)
        } catch (error) {
          console.error('Error loading user data:', error)
          setError(error.message || 'Failed to load user data')
          // If user doesn't exist in database, show error
          if (error.response?.status === 404) {
            setError('User profile not found. Please contact support.')
          }
        }
      } else {
        setError('User information is missing. Please log in again.')
      }
    } catch (error) {
      console.error('Error loading user data:', error)
      setError(error.message || 'Failed to load user data')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSave = async () => {
    try {
      const result = await updateUser(formData)
      if (result.success && result.user) {
        setUserData(result.user)
        setEditing(false)
        // Show success message or notification
      } else {
        // Handle error
        console.error('Error updating profile:', result.error)
        alert(result.error || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      alert(error.message || 'Failed to update profile')
    }
  }

  const handleCancel = () => {
    setFormData(userData)
    setEditing(false)
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!user) {
    return (
      <div className="container">
        <div className="error-state">
          <h2>Please log in to view your profile</h2>
        </div>
      </div>
    )
  }

  if (!loading && !userData && error) {
    return (
      <div className="container">
        <div className="error-state">
          <h2>Error Loading Profile</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={loadUserData}>
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!userData && !loading) {
