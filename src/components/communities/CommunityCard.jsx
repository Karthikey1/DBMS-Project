import React from 'react'
import { Link } from 'react-router-dom'

const CommunityCard = ({ 
  community, 
  onJoin, 
  onLeave, 
  showJoinButton,
  myCommunities = [] 
}) => {
  const membership = myCommunities.find(m => m.community_id === community.community_id);
  const isMember = !!membership;

  return (
    <div className="community-card">
      <div className="community-header">
        <h3>{community.cname}</h3>
        {isMember && (
          <span className="member-badge">Member</span>
        )}
