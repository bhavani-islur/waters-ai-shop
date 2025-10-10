import React from 'react';
import './ProductCard.css';

const ProductCard = ({ product, onViewDetails }) => {
  const handleImageError = (e) => {
    e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
  };

  return (
    <div className="product-card">
      {/* Product Image */}
      <div className="product-image">
        <img
          src={product.image_url || product.imageUrl}
          alt={product.name}
          onError={handleImageError}
        />
        {product.stock_quantity === 0 && (
          <div className="out-of-stock-badge">Out of Stock</div>
        )}
      </div>

      {/* Product Info */}
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <h3 className="product-name">{product.name}</h3>

        <p className="product-description">
          {product.description?.length > 100
            ? `${product.description.substring(0, 100)}...`
            : product.description}
        </p>

        {/* Footer with price + actions */}
        <div className="product-footer">
          <div className="product-price">
            <span className="price">
              ${parseFloat(product.price).toFixed(2)}
            </span>
            <span className="stock">
              {product.stock_quantity > 0
                ? `${product.stock_quantity} in stock`
                : 'Out of stock'}
            </span>
          </div>

          <div className="product-actions">
            <button
              onClick={() => onViewDetails(product)}
              className="view-details-btn"
            >
              View Details
            </button>

            {product.stock_quantity > 0 && (
              <button className="add-to-cart-btn">Add to Cart</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
