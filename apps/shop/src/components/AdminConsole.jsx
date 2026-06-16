import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productsAPI, ordersAPI } from '../services/api';
import './AdminConsole.css';

const AdminConsole = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'products'
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false); // Modal state

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    } else {
      fetchProducts();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.getAll();
      setOrders(res.data.orders || []);
    } catch (error) {
      console.error("Failed to fetch orders", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productsAPI.getAll();
      setProducts(Array.isArray(res.data) ? res.data : res.data.products || []);
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus);
      fetchOrders();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const handleAddProduct = async (productData) => {
    try {
      await productsAPI.create(productData);
      setShowAddProduct(false);
      fetchProducts();
      alert('Product added successfully!');
    } catch (error) {
      alert('Failed to add product: ' + (error.response?.data?.error || error.message));
    }
  };

  if (user?.role !== 'admin') {
    return <div className="admin-access-denied">Access Denied. Admins Only.</div>;
  }

  return (
    <div className="admin-console">
      <div className="admin-sidebar">
        <h3>Admin Console</h3>
        <button 
          className={activeTab === 'orders' ? 'active' : ''} 
          onClick={() => setActiveTab('orders')}
        >
          📦 Orders
        </button>
        <button 
          className={activeTab === 'products' ? 'active' : ''} 
          onClick={() => setActiveTab('products')}
        >
          🏷️ Products
        </button>
      </div>

      <div className="admin-content">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : activeTab === 'orders' ? (
          <OrdersTable orders={orders} onUpdateStatus={handleStatusUpdate} />
        ) : (
          <ProductsTable 
            products={products} 
            onAddClick={() => setShowAddProduct(true)} 
          />
        )}
      </div>

      {showAddProduct && (
        <AddProductModal 
          onClose={() => setShowAddProduct(false)} 
          onSubmit={handleAddProduct} 
        />
      )}
    </div>
  );
};

const AddProductModal = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category: 'Software',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      price: parseFloat(formData.price),
      stock_quantity: parseInt(formData.stock_quantity),
      image_url: null // Send null as image
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Add New Product</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input name="name" required value={formData.name} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" required value={formData.description} onChange={handleChange} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price ($)</label>
              <input type="number" step="0.01" name="price" required value={formData.price} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input type="number" name="stock_quantity" required value={formData.stock_quantity} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Category</label>
            <select name="category" value={formData.category} onChange={handleChange}>
              <option value="Software">Software</option>
              <option value="Cloud Services">Cloud Services</option>
              <option value="Infrastructure">Infrastructure</option>
              <option value="Lab Equipment">Lab Equipment</option>
            </select>
          </div>
          
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="cancel-btn">Cancel</button>
            <button type="submit" className="submit-btn">Create Product</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const OrdersTable = ({ orders, onUpdateStatus }) => (
  <div className="data-table-container">
    <h2>Recent Orders</h2>
    <table className="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>User</th>
          <th>Total</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {orders.map(order => (
          <tr key={order.id}>
            <td>#{order.id}</td>
            <td>{order.user_id}</td>
            <td>${parseFloat(order.total_amount).toFixed(2)}</td>
            <td>
              <span className={`status-badge ${order.status}`}>{order.status}</span>
            </td>
            <td>
              <select 
                value={order.status} 
                onChange={(e) => onUpdateStatus(order.id, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ProductsTable = ({ products, onAddClick }) => (
  <div className="data-table-container">
    <div className="table-header">
      <h2>Product Inventory</h2>
      <button className="add-btn" onClick={onAddClick}>+ Add Product</button>
    </div>
    <table className="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Category</th>
        </tr>
      </thead>
      <tbody>
        {products.map(product => (
          <tr key={product.id}>
            <td>{product.id}</td>
            <td>{product.name}</td>
            <td>${parseFloat(product.price).toFixed(2)}</td>
            <td>{product.stock_quantity}</td>
            <td>{product.category}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default AdminConsole;
