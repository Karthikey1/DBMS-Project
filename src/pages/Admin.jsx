import React, { useState, useEffect } from 'react'
import { userService } from '../services/userService'
import { communityService } from '../services/communityService'
import { postService } from '../services/postService'
import { eventService } from '../services/eventService'
import { analyticsService } from '../services/analyticsService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Admin = () => {
  const [selectedView, setSelectedView] = useState('tables'); // 'tables' or 'analytics'
  const [selectedTable, setSelectedTable] = useState('users')
  const [data, setData] = useState([])
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})

  const tables = [
    { value: 'users', label: 'Users' },
    { value: 'communities', label: 'Communities' },
    { value: 'posts', label: 'Posts' },
    { value: 'events', label: 'Events' }
  ]

  useEffect(() => {
    if (selectedView === 'tables') {
      loadTableData();
    } else {
      loadAnalyticsData();
    }
  }, [selectedView, selectedTable])

  const loadTableData = async () => {
    try {
      setLoading(true)
      let response
      
      switch (selectedTable) {
        case 'users':
          response = await userService.getAllUsers()
          break
        case 'communities':
          response = await communityService.getAllCommunities()
          break
        case 'posts':
          response = await postService.getAllPosts()
          break
        case 'events':
          response = await eventService.getAllEvents()
          break
        default:
          response = []
      }
