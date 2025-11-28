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
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper function to clear all session data, memoized for stability
  const clearSession = useCallback(() => {
    setUser(null);
    setIsAdmin(false);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('token');
    console.log("Session cleared.");
  }, []);

  // --- Session Initialization (Effect) ---
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedIsAdmin = localStorage.getItem('isAdmin');
    const storedToken = localStorage.getItem('token');

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsAdmin(storedIsAdmin === 'true');
        setToken(storedToken || null);
      } catch (error) {
        console.error("Corrupted local storage. Clearing session.", error);
        clearSession();
      }
    }
    setLoading(false);
  }, [clearSession]);

  // --- Auth Actions (Memoized with useCallback) ---

  const login = useCallback(async (email, password) => {
    try {
      const response = await userService.loginUser(email, password);
      
      if (response.success && response.user && response.token) {
        // --- Successful Login Logic ---
        setUser(response.user);
        setIsAdmin(!!response.isAdmin); // Ensure isAdmin is a boolean
        setToken(response.token);
        
        localStorage.setItem('user', JSON.stringify(response.user));
        localStorage.setItem('isAdmin', response.isAdmin ? 'true' : 'false');
        localStorage.setItem('token', response.token);
        
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Login failed.' };
      }
    } catch (error) {
      return { success: false, error: error.message || 'Login failed due to network error.' };
    }
  }, []); // Dependencies are empty, as login only relies on props (email, password)

  const register = useCallback(async (userData) => {
    try {
      const newUser = await userService.createUser(userData);
      
      if (newUser && newUser.user_id) {
        // NOTE: In a real app, you often call login(userData.email, userData.password) after successful registration
        return { success: true };
      } else {
        return { success: false, error: newUser.error || 'Registration failed.' };
      }
    } catch (error) {
      return { success: false, error: error.message || 'Registration failed.' };
    }
  }, []);

  const logout = clearSession; // Use the memoized helper function

  const updateUser = useCallback(async (updatedFields) => {
    try {
      if (!user || !user.user_id) {
        return { success: false, error: "User ID missing for update." };
      }
      
      const response = await userService.updateUser(user.user_id, updatedFields);

      if (response && (response.user_id || response.id)) {
        // Critical Improvement: Merge the existing user data with the API response
        // This ensures fields not returned by the API (like 'role') are retained.
        const safeUser = { ...user, ...response };
        
        setUser(safeUser);
        localStorage.setItem('user', JSON.stringify(safeUser));
        return { success: true, user: safeUser };
      }
      
      return { success: false, error: "Update failed: Invalid server response." };
    } catch (error) {
      console.error('Update user error:', error);
      return { success: false, error: error.message || 'Failed to update user.' };
    }
  }, [user]); // Dependency: user is needed to get the user_id for the API call

  // --- Context Value ---

  const value = {
    // State
    user,
    isAdmin,
    token,
    loading, // Initial loading state (from localStorage)
    isAuthenticated: !!user,
    
    // Actions (Memoized)
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {/* Show children only after the initial loading/storage check is complete */}
      {loading ? <LoadingSpinner /> : children}
    </AuthContext.Provider>
  );
};