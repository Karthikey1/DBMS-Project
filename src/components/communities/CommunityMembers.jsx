import React, { useState, useEffect } from 'react'
import { communityService } from '../../services/communityService'
import LoadingSpinner from '../common/LoadingSpinner'

const CommunityMembers = ({ communityId }) => {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMembers()
  }, [communityId])

  const loadMembers = async () => {
    try {
      setLoading(true)
      const membersData = await communityService.getCommunityMembers(communityId)
      setMembers(membersData)
    } catch (error) {
      console.error('Error loading members:', error)
    } finally {
      setLoading(false)
    }
