import React, { useState, useEffect } from 'react'
import Modal from '../common/Modal'
import { communityService } from '../../services/communityService'
import { useAuth } from '../../hooks/useAuth'

const CreateEventForm = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    event_title: '',
    event_description: '',
    event_date: '',
    location: ''
  })
  const [loading, setLoading] = useState(false)
  const [communities, setCommunities] = useState([])
  const [selectedCommunityId, setSelectedCommunityId] = useState('')
  const [showCreateCommunityModal, setShowCreateCommunityModal] = useState(false)
  const [newCommunityName, setNewCommunityName] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const data = await communityService.getAllCommunities()
        setCommunities(data)
        if (data.length > 0) {
          setSelectedCommunityId(data[0].community_id) // Select the first community by default
        }
      } catch (error) {
        console.error('Error fetching communities:', error)
        // Optionally display an error message to the user
        alert('Failed to load communities. Please try again later.')
      }
    }
    fetchCommunities()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'selectedCommunity') {
      setSelectedCommunityId(value)
    } else if (name === 'newCommunityName') {
      setNewCommunityName(value)
    } else {
      setFormData({
        ...formData,
        [name]: value
      })
    }
  }

  const handleCreateCommunity = async () => {
    if (!newCommunityName.trim()) {
      alert('Community name cannot be empty.')
      return
    }
    setLoading(true)
    try {
      const newCommunity = await communityService.createCommunity({ cname: newCommunityName, user_id: user.user_id })
      setCommunities([...communities, newCommunity])
      setSelectedCommunityId(newCommunity.community_id)
      setNewCommunityName('')
      setShowCreateCommunityModal(false)
      alert('Community created successfully!')
    } catch (error) {
      console.error('Error creating community:', error)
      alert('Failed to create community. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreateCommunityModal = () => {
    setShowCreateCommunityModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.event_title.trim() || !formData.event_date || !formData.location.trim() || !selectedCommunityId) {
      alert('Please fill in all required fields, including selecting a community.')
      return
    }

    setLoading(true)
    await onSubmit({ 
      ...formData, 
      community_id: selectedCommunityId,
      user_id: user.user_id // Include user_id from auth context
    })
    setLoading(false)
  }

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0]

  return (
    <Modal isOpen={true} onClose={onClose} title="Create New Event">
      <form onSubmit={handleSubmit} className="modal-form">
        <div className="form-group">
          <label htmlFor="event_title" className="form-label">
            Event Title *
          </label>
          <input
            type="text"
            id="event_title"
            name="event_title"
            className="form-input"
            value={formData.event_title}
            onChange={handleChange}
            required
            placeholder="Enter event title"
          />
        </div>

        <div className="form-group">
          <label htmlFor="event_description" className="form-label">
            Description
          </label>
          <textarea
            id="event_description"
            name="event_description"
            className="form-textarea"
            value={formData.event_description}
            onChange={handleChange}
            rows="4"
            placeholder="Describe your event..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="event_date" className="form-label">
            Event Date & Time *
          </label>
          <input
            type="datetime-local"
            id="event_date"
            name="event_date"
            className="form-input"
            value={formData.event_date}
            onChange={handleChange}
            required
            min={today}
          />
        </div>

        <div className="form-group">
          <label htmlFor="location" className="form-label">
            Location *
          </label>
          <input
            type="text"
            id="location"
            name="location"
            className="form-input"
            value={formData.location}
            onChange={handleChange}
            required
            placeholder="Where will the event take place?"
          />
        </div>

        <div className="form-group">
          <label htmlFor="community_id" className="form-label">
            Community *
          </label>
          <select
            id="community_id"
            name="selectedCommunity"
            className="form-input"
            value={selectedCommunityId}
            onChange={handleChange}
            required
            disabled={loading}
          >
            {communities.length > 0 ? (
              communities.map((community) => (
                <option key={community.community_id} value={community.community_id}>
                  {community.cname}
                </option>
              ))
            ) : (
              <option value="">No communities available</option>
            )}
          </select>
          <button 
            type="button" 
            className="btn btn-secondary mt-2"
            onClick={handleOpenCreateCommunityModal}
            disabled={loading}
          >
            Create New Community
          </button>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Event'}
          </button>
        </div>
      </form>

      {/* Create New Community Modal */}
      <Modal 
        isOpen={showCreateCommunityModal} 
        onClose={() => setShowCreateCommunityModal(false)} 
        title="Create New Community"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleCreateCommunity(); }}>
          <div className="form-group">
            <label htmlFor="new_community_name" className="form-label">
              Community Name *
            </label>
            <input
              type="text"
              id="new_community_name"
              name="newCommunityName"
              className="form-input"
              value={newCommunityName}
              onChange={handleChange}
              required
              placeholder="Enter new community name"
              disabled={loading}
            />
          </div>
          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => setShowCreateCommunityModal(false)}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Community'}
            </button>
          </div>
        </form>
      </Modal>
    </Modal>
  )
}

export default CreateEventForm