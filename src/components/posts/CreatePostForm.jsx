import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { useAuth } from '../../hooks/useAuth';

const CreatePostForm = ({ onClose, onSubmit, communities = [] }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);
  const [selectedCommunityId, setSelectedCommunityId] = useState(
    communities.length > 0 ? communities[0].community_id : ''
  );
  const { user } = useAuth();

  useEffect(() => {
    if (communities.length > 0 && !selectedCommunityId) {
      setSelectedCommunityId(communities[0].community_id);
    }
  }, [communities, selectedCommunityId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'selectedCommunity') {
      setSelectedCommunityId(value);
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim() || !selectedCommunityId) {
      alert('Please fill in all fields and select a community');
      return;
    }

    setLoading(true);
    await onSubmit({
      ...formData,
      community_id: selectedCommunityId,
      user_id: user.user_id
    });
    setLoading(false);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create New Post">
      <form onSubmit={handleSubmit} className="modal-form">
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
        </div>

        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Post Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className="form-input"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Enter a title for your post"
          />
        </div>

        <div className="form-group">
          <label htmlFor="content" className="form-label">
            Post Content
          </label>
          <textarea
            id="content"
            name="content"
            className="form-textarea"
            value={formData.content}
            onChange={handleChange}
            required
            rows="6"
            placeholder="What would you like to share with the community?"
          />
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
            {loading ? 'Creating...' : 'Create Post'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreatePostForm;