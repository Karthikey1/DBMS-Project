import React, { useState, useEffect } from 'react'
import { communityService } from '../../services/communityService'
import LoadingSpinner from '../common/LoadingSpinner'

const CommunityMembers = ({ communityId }) => {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
