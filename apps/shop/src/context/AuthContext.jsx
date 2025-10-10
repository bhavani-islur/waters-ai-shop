import React, { createContext, useContext, useReducer, useEffect } from 'react';

import { authAPI } from '../services/api';


// Auth context

const AuthContext = createContext();


// Auth reducer

const authReducer = (state, action) => {

switch (action.type) {

case 'SET_LOADING':

return { ...state, loading: action.payload };

case 'SET_USER':

return { ...state, user: action.payload, isAuthenticated: !!action.payload };

case 'SET_ERROR':

return { ...state, error: action.payload };

case 'LOGOUT':

return { ...state, user: null, isAuthenticated: false, error: null };

default:

return state;

}

};


// Initial state

const initialState = {

user: null,

isAuthenticated: false,

loading: true,

error: null,

};


// Auth provider component

export const AuthProvider = ({ children }) => {

const [state, dispatch] = useReducer(authReducer, initialState);


// Check if user is already authenticated on app load

useEffect(() => {

const initializeAuth = async () => {

dispatch({ type: 'SET_LOADING', payload: true });


const token = localStorage.getItem('authToken');

const savedUser = localStorage.getItem('user');


if (token && savedUser) {

try {

// Verify token is still valid

const response = await authAPI.verifyToken();

if (response.data.success) {

dispatch({ type: 'SET_USER', payload: response.data.user });

} else {

// Token invalid, clear storage

localStorage.removeItem('authToken');

localStorage.removeItem('user');

}

} catch (error) {

console.error('Token verification failed:', error);

localStorage.removeItem('authToken');

localStorage.removeItem('user');

}

}


dispatch({ type: 'SET_LOADING', payload: false });

};


initializeAuth();

}, []);


// Login function

const login = async (credentials) => {

dispatch({ type: 'SET_LOADING', payload: true });

dispatch({ type: 'SET_ERROR', payload: null });


try {

const response = await authAPI.login(credentials);


if (response.data.success) {

const { user, token } = response.data;


// Store token and user in localStorage

localStorage.setItem('authToken', token);

localStorage.setItem('user', JSON.stringify(user));


dispatch({ type: 'SET_USER', payload: user });

return { success: true, user };

} else {

throw new Error(response.data.message || 'Login failed');

}

} catch (error) {

const errorMessage = error.response?.data?.error || error.message || 'Login failed';

dispatch({ type: 'SET_ERROR', payload: errorMessage });

return { success: false, error: errorMessage };
} finally {

dispatch({ type: 'SET_LOADING', payload: false });

}

};


// Register function

const register = async (userData) => {

dispatch({ type: 'SET_LOADING', payload: true });

dispatch({ type: 'SET_ERROR', payload: null });


try {

const response = await authAPI.register(userData);

console.log('Register response:', response.data);

if (response.data.success) {

const { user, token } = response.data;


localStorage.setItem('authToken', token);

localStorage.setItem('user', JSON.stringify(user));


dispatch({ type: 'SET_USER', payload: user });

return { success: true, user };

} else {

throw new Error(response.data.message || 'Registration failed');

}

} catch (error) {

const errorMessage =

error.response?.data?.error || error.message || 'Registration failed';

dispatch({ type: 'SET_ERROR', payload: errorMessage });
return { success: false, error: errorMessage };

} finally {

dispatch({ type: 'SET_LOADING', payload: false });

}

};


// Logout function

const logout = async () => {

try {

await authAPI.logout();

} catch (error) {

console.error('Logout API call failed:', error);

} finally {

localStorage.removeItem('authToken');

localStorage.removeItem('user');

dispatch({ type: 'LOGOUT' });

}

};


const value = {

...state,

login,

register,

logout,

};


return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;

};


// Custom hook to use auth context

export const useAuth = () => {

const context = useContext(AuthContext);

if (!context) {

throw new Error('useAuth must be used within an AuthProvider');

}

return context;

};