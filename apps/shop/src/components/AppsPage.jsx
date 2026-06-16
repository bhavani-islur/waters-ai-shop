import React from 'react';
import { useAuth } from '../context/AuthContext';
import './AppsPage.css';

const AppsPage = ({ onSelectApp }) => {
  const { user } = useAuth();
  console.log('Current User:', user); // Debug user object

  const apps = [
    {
      id: 'ecommerce',
      name: 'Waters Shop',
      description: 'Browse and purchase lab equipment and supplies.',
      icon: '🛒',
      color: '#667eea',
      role: 'user',
    },
    {
      id: 'ai-advisor',
      name: 'AI Product Advisor',
      description: 'Get intelligent product recommendations.',
      icon: '🤖',
      color: '#764ba2',
      role: 'user',
    },
    {
      id: 'admin',
      name: 'Admin Console',
      description: 'Manage products, orders, and inventory.',
      icon: '⚙️',
      color: '#ed8936',
      role: 'admin',
    },
    {
      id: 'add-new',
      name: 'Add New App',
      description: 'Request access to more Waters digital tools.',
      icon: '+',
      color: '#a0aec0',
      role: 'user',
    }
  ];

  // Safe filter
  const availableApps = apps.filter(app => {
    if (app.role === 'user') return true;
    if (app.role === 'admin' && user?.role === 'admin') return true;
    return false;
  });

  const handleAppClick = (app) => {
    if (app.id === 'add-new') {
      alert('This feature will allow you to browse the full Waters App Catalog.');
      return;
    }
    onSelectApp(app.id);
  };

  return (
    <div className="apps-page">
      <header className="apps-header">
        <h1>Welcome, {user?.firstName || user?.username || 'User'}</h1>
        <p>Select an application to get started</p>
      </header>

      <div className="apps-grid">
        {availableApps.map(app => (
          <div 
            key={app.id} 
            className={`app-tile ${app.id === 'add-new' ? 'add-new-tile' : ''}`}
            onClick={() => handleAppClick(app)}
            style={{ borderTopColor: app.color }}
          >
            <div className="app-icon" style={{ 
              background: app.id === 'add-new' ? '#f7fafc' : `${app.color}20`, 
              color: app.color 
            }}>
              {app.icon}
            </div>
            <h3>{app.name}</h3>
            <p>{app.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AppsPage;
