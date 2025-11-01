import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { eventService } from '../services/eventService'
import EventList from '../components/events/EventList'
import CreateEventForm from '../components/events/CreateEventForm'
import LoadingSpinner from '../components/common/LoadingSpinner'

const Events = () => {
