import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import LoginForm from '../components/auth/LoginForm'
import RegisterForm from '../components/auth/RegisterForm'

const Home = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('login')

  if (user) {
    return (
      <div className="home-page">
        <section className="hero">
          <div className="container">
            <h1>Welcome to Community Connect</h1>
            <p>Connect with your cultural roots and build meaningful relationships</p>
            <div className="cta-buttons">
              <a href="/dashboard" className="btn btn-primary">Go to Dashboard</a>
              <a href="/events" className="btn btn-secondary">Explore Events</a>
            </div>
          </div>
        </section>

        <section className="features">
