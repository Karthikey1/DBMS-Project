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
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="community-members">
      <h3>Community Members ({members.length})</h3>
      
      {members.length === 0 ? (
        <div className="empty-state">
          <p>No members found in this community.</p>
        </div>
