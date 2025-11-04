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
