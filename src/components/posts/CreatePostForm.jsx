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
