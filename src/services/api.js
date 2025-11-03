import axios from 'axios'

// Use relative URL for development with Vite proxy, or absolute URL for production
const API_BASE_URL = import.meta.env.PROD ? import.meta.env.VITE_API_BASE_URL : '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

