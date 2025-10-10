import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import './Header.css';

const Header = () => {
  const { user, logout } = useAuth();
  const { updateFilters, filters } = useProducts();

  const handleSearch = (e) => {
    updateFilters({ search: e.target.value, page: 1 });
  };

  const handleCategoryFilter = (e) => {
    updateFilters({ category: e.target.value, page: 1 });
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
    }
  };

  return (
    <header className="header">
      <div className="header-container">
        {/* Left - Logo */}
        <div className="header-left">
          <h1 className="logo">🤖 Waters AI Shop</h1>
        </div>

        {/* Center - Search + Category Filter */}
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

        {/* Right - User Info + Logout */}
        <div className="header-right">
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
    </header>
  );
};

export default Header;
