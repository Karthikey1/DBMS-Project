import React from 'react'
import CommunityCard from './CommunityCard'

const CommunityList = ({ 
  communities, 
  onJoinCommunity, 
  onLeaveCommunity, 
  showJoinButton,
  myCommunities
}) => {
  if (!communities || communities.length === 0) {
    return (
      <div className="empty-state">
        <h3>No communities found</h3>
        <p>Be the first to create a community or check back later!</p>
