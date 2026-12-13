import { createContext, useContext, useState } from 'react';
import { getApiUrl } from '../utils/apiConfig';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [token, setToken] = useState('');

  const login = async (userEmail, password) => {
    try {
      const options = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, password }),
        credentials: 'include',
      };
      
      const res = await fetch(getApiUrl('/api/users/logon'), options);
      const data = await res.json();
      
      if (res.status === 200 && data.csrfToken) {
        // Prefer explicit email from the server, fallback to the submitted email or name
        const resolvedEmail = data.email || userEmail || data.name || '';
        setEmail(resolvedEmail);
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
        setToken(data.csrfToken);
        return { success: true };
      } else {
        return {
          success: false,
          error: `Authentication failed: ${data?.message || 'Invalid credentials'}`,
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Network error during login',
      };
    }
  };

  const register = async (userFirstName, userLastName, userEmail, password) => {
    try {
      const options = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          firstName: userFirstName,
          lastName: userLastName,
          email: userEmail, 
          password 
        }),
        credentials: 'include',
      };
      
      const res = await fetch(getApiUrl('/api/users/register'), options);
      const data = await res.json();
      
      if (res.status === 201 || (res.status === 200 && data.data?.jwt)) {
        // User created successfully, now log them in
        const jwtToken = data.data?.jwt || data.jwt;
        if (jwtToken) {
          setEmail(userEmail);
          setFirstName(userFirstName);
          setLastName(userLastName);
          setToken(jwtToken);
          return { success: true };
        } else {
          return {
            success: false,
            error: 'Registration successful but login failed. Please try logging in.',
          };
        }
      } else {
        return {
          success: false,
          error: data?.message || 'Registration failed. Please try again.',
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Network error during registration: ' + error.message,
      };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        const response = await fetch(getApiUrl('/api/users/logoff'), {
          method: 'POST',
          headers: { 
            'X-CSRF-TOKEN': token 
          },
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Server logoff rejected.');
      }
    } catch (error) {
      console.error('Network error during API logoff:', error);
    } finally {
      // Local authentication values are ALWAYS scrubbed even if the network route drops
      setEmail('');
      setFirstName('');
      setLastName('');
      setToken('');
      
      return { success: true };
    }
  };

  const value = {
    email,
    firstName,
    lastName,
    token,
    isAuthenticated: !!token,
    login,
    register,
    logout,
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}