import { useContext } from 'react'
// Assuming you have changed your AuthContext.jsx to include:
// export const AuthContext = createContext()
import { AuthContext } from '../context/AuthContext'

/**
 * Custom hook for accessing the Auth context.
 * Throws an error if used outside of AuthProvider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default useAuth