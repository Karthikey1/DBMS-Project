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
