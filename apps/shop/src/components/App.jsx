import React, { useState } from 'react';

import { AuthProvider, useAuth } from '../context/AuthContext';

import { ProductsProvider } from '../context/ProductContext';

import Login from './Login';

import Register from './Register';

import Header from './Header';

import ProductList from './ProductList';

import LoadingSpinner from './LoadingSpinner';

import './App.css';


const AppContent = () => {

const { user, isAuthenticated, loading } = useAuth();

const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'


if (loading) {

return <LoadingSpinner message="Initializing application..." />;

}


if (!isAuthenticated) {

return (

<div className="auth-container">

{authMode === 'login' ? (

<Login onSwitchToRegister={() => setAuthMode('register')} />

) : (

<Register onSwitchToLogin={() => setAuthMode('login')} />

)}

</div>

);

}


return (

<ProductsProvider>

<div className="app">

<Header />

<main className="main-content">

<ProductList />

</main>

</div>

</ProductsProvider>

);

};


const App = () => {

return (

<AuthProvider>

<AppContent />

</AuthProvider>

);

};


export default App;