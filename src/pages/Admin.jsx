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
