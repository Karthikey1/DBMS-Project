import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { userService } from '../services/userService'; // Assuming this is your API service
import LoadingSpinner from '../components/common/LoadingSpinner';

// --- CONTEXT & HOOKS ---

// 1. Create the context (DO NOT export)
export const AuthContext = createContext()

// 2. Export the Custom Hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// 3. Export the Provider
export const AuthProvider = ({ children }) => {
