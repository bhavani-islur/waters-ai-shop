import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ProductsProvider } from '../context/ProductContext';
import { CartProvider, useCart } from '../context/CartContext';
import Login from './Login';
import Register from './Register';
import LandingPage from './LandingPage';
import Header from './Header';
import ProductList from './ProductList';
import Checkout from './Checkout';
import OrderConfirmation from './OrderConfirmation';
import AppsPage from './AppsPage';
import AIProductAdvisor from './AIProductAdvisor';
import AdminConsole from './AdminConsole';
import LoadingSpinner from './LoadingSpinner';
import Notification from './Notification';
import './App.css';

/**
 * App.jsx
 * --------
 * Parent component of the app.
 * Wraps all components with context providers
 * so state (auth, product, cart) can be shared globally.
 * Renders UI based on authentication state:
 *  - Shows Login/Register if user is not authenticated.
 *  - Shows main shop UI if authenticated.
 */

const AppContent = () => {
  console.log("AppContent rendering...");
  const { user, isAuthenticated, loading } = useAuth();
  const { items, summary, loadCart } = useCart();
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [currentPage, setCurrentPage] = useState('landing'); // 'landing', 'apps', 'ecommerce', 'ai-advisor', 'checkout', 'confirmation'
  const [selectedApp, setSelectedApp] = useState(null);
  const [showAuth, setShowAuth] = useState(false);

  console.log("State:", { isAuthenticated, currentPage, showAuth });

  // Hook 1: Check for confirmation page on mount
  useEffect(() => {
    if (window.location.pathname === '/order-confirmation') {
      setCurrentPage('confirmation');
    }
  }, []);

  // Hook 2: Redirect to apps page after authentication
  useEffect(() => {
    if (isAuthenticated && currentPage === 'landing') {
      setCurrentPage('apps');
    }
  }, [isAuthenticated, currentPage]);

  /* ---------------- HANDLERS ---------------- */
  const handleCheckout = () => {
    setCurrentPage('checkout');
  };

  const handlePaymentSuccess = async (orderId) => {
    await loadCart(); // Refresh cart to clear items
    window.history.pushState({}, '', '/order-confirmation');
    setCurrentPage('confirmation');
  };

  const handleBackToHome = () => {
    window.history.pushState({}, '', '/ecommerce');
    setCurrentPage('ecommerce');
  };

  const handleSelectApp = (appId) => {
    setSelectedApp(appId);
    setCurrentPage(appId);
    window.history.pushState({}, '', `/${appId}`);
  };

  const handleNavigateToApps = () => {
    window.history.pushState({}, '', '/');
    setCurrentPage('apps');
  };

  /* ---------------- RENDERING ---------------- */
  
  if (loading) {
    return <LoadingSpinner message="Initializing application..." />;
  }

  // Prevent rendering "shop" if we are in that transition state
  if (isAuthenticated && currentPage === 'landing') {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  // Show landing page if not authenticated and auth not triggered
  if (!isAuthenticated && !showAuth) {
    return <LandingPage onSignIn={() => setShowAuth(true)} />;
  }

  // Show login/register if auth is triggered but not authenticated
  if (!isAuthenticated && showAuth) {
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

  if (currentPage === 'confirmation') {
    return <OrderConfirmation onBackToHome={handleBackToHome} />;
  }

  if (currentPage === 'apps') {
    return <AppsPage onSelectApp={handleSelectApp} />;
  }

  if (currentPage === 'ai-advisor') {
    return (
      <div className="app">
        <Header 
          onNavigateToApps={handleNavigateToApps} 
          onCheckout={handleCheckout} 
          showApps 
          title="AI Product Advisor"
        />
        <main className="main-content">
          <AIProductAdvisor />
        </main>
      </div>
    );
  }

  if (currentPage === 'admin') {
    return (
      <div className="app">
        <Header 
          onNavigateToApps={handleNavigateToApps} 
          onCheckout={handleCheckout} 
          showApps 
          title="Admin Console"
        />
        <main className="main-content">
          <AdminConsole />
        </main>
      </div>
    );
  }

  // Default: E-commerce
  return (
    <ProductsProvider>
      <div className="app">
        <Header onNavigateToApps={handleNavigateToApps} onCheckout={handleCheckout} showApps />
        <main className="main-content">
          {currentPage === 'checkout' ? (
            <Checkout 
              cartItems={items}
              totalAmount={parseFloat(summary.total_amount || 0)}
              onSuccess={handlePaymentSuccess}
            />
          ) : (
            <ProductList />
          )}
        </main>
      </div>
    </ProductsProvider>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <ProductsProvider>
        <CartProvider>
          <AppContent />
          <Notification />
        </CartProvider>
      </ProductsProvider>
    </AuthProvider>
  );
};

export default App;
