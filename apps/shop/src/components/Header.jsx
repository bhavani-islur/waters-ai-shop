import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import CartIcon from './CartIcon';
import CartSidebar from './CartSlider';
import './Header.css';

/**
 * Header Component
 * ----------------
 * Displays:
 * - App logo
 * - Search bar + Category filter
 * - Cart icon and Cart sidebar
 * - Logged-in user info and logout button
 * 
 * Integrations:
 * - Uses AuthContext for user data & logout
 * - Uses ProductContext for search & filter handling
 * - Manages Cart Sidebar visibility locally
 */

const Header = ({ onCheckout, onNavigateToApps, showApps = false, title = "Waters AI Shop" }) => {
  const { user, logout } = useAuth();
  const { updateFilters, filters } = useProducts();
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 🔍 Handle search input changes
  const handleSearch = (e) => {
    updateFilters({ search: e.target.value, page: 1 });
  };

  // 🧩 Handle category filter changes
  const handleCategoryFilter = (e) => {
    updateFilters({ category: e.target.value, page: 1 });
  };

  // 🚪 Handle logout confirmation
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
    }
  };

  // 💳 Handle checkout action
  const handleCheckout = () => {
    setIsCartOpen(false);
    onCheckout?.();
  };

  return (
    <>
      <header className="header">
        <div className="header-container">

          {/* 🟢 Left - Logo */}
          <div className="header-left">
            <h1 className="logo">{title}</h1>
            {showApps && (
              <button className="apps-btn" onClick={onNavigateToApps}>
                📱 Apps
              </button>
            )}
          </div>

          {/* 🟡 Center - Search + Category Filter */}
          <div className="header-center">
            <div className="search-filters">
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={handleSearch}
                className="search-input"
              />

              <select
                value={filters.category}
                onChange={handleCategoryFilter}
                className="category-filter"
              >
                <option value="">All Categories</option>
                <option value="Software">Software</option>
                <option value="Cloud Services">Cloud Services</option>
                <option value="Infrastructure">Infrastructure</option>
              </select>
            </div>
          </div>

          {/* 🔵 Right - Cart + User Info + Logout */}
          <div className="header-right">
            <div className="header-actions">
              {/* Cart Icon */}
              <CartIcon onClick={() => setIsCartOpen(true)} />

              {/* User Info + Logout */}
              <div className="user-menu">
                <div className="user-info">
                  <span className="user-name">
                    {user?.firstName} {user?.lastName}
                  </span>
                  {user?.role === 'admin' && (
                    <span className="admin-badge">Admin</span>
                  )}
                </div>

                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 🛒 Cart Sidebar */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckout}
      />
    </>
  );
};

export default Header;
