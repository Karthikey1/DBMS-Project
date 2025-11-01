import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { userService } from '../services/userService'; // Assuming this is your API service
import LoadingSpinner from '../components/common/LoadingSpinner';

// --- CONTEXT & HOOKS ---

// 1. Create the context (DO NOT export)
export const AuthContext = createContext()

// 2. Export the Custom Hook
