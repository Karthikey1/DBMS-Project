import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const RegisterForm = () => {
  const { register, login } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    uname: '',
    email: '',
    password: '',
    birth_date: '',
    phone_numbers: '',
    home_town: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
