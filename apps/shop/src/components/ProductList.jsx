import React from 'react';
import { useProducts } from '../context/ProductContext';

import ProductCard from './ProductCard';
import LoadingSpinner from './LoadingSpinner';

import './ProductsLists.css';

const ProductList = () => {
  const { products, loading, error, fetchProduct } = useProducts();

  const handleViewDetails = (product) => {
    fetchProduct(product.id);
    // In a real app, this would navigate to product details page
    alert(`Viewing details for: ${product.name}`);
  };

  // Show loading state
  if (loading) {
    return <LoadingSpinner message="Loading products..." />;
  }

  // Show error state
  if (error) {
    return (
      <div className="error-container">
        <h3>Error loading products</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  // Show empty state
  if (!products || products.length === 0) {
    return (
      <div className="empty-products">
        <h3>No products found</h3>
        <p>Try adjusting your search or filters</p>
      </div>
    );
  }

  // Show product list
  return (
    <div className="product-list-container">
      <div className="product-list-header">
        <h2>Products ({products.length})</h2>
      </div>

      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onViewDetails={handleViewDetails}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductList;
