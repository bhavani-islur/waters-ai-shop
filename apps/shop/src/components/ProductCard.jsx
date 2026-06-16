import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

// ProductCard component displays product details and allows adding items to cart
// - Uses Context API to update cart data in real time
// - Uses state to manage "Adding..." button state
import productimg5 from "../assets/image5.avif"
import productimg from "../assets/image6.avif"
import i8 from "../assets/smart.webp"
import p7 from "../assets/i7.jpg"
import i9 from "../assets/image8.avif"
import i10 from "../assets/image9.avif"
import i11 from "../assets/pec.jpg"
import cols from "../assets/col.avif"
import emps from "../assets/emps.png"
import unis from "../assets/as.jfif"
import o from "../assets/download.jpeg"
import ones from "../assets/ones1.jpeg"
const ProductCard = ({ product, onViewDetails }) => {
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart } = useCart();

  // Fallback image handler
  const handleImageError = (e) => {
    e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
  };
  const imageMap = {
  // "Xevo TQ-S Micro Mass Spectrometer":productimg,
  // "XBridge C18 Column":productimg2,
  // "ACQUITY UPLC H-Class PLUS":productimg3,
  "BioAccord LC-MS System":productimg5,
  "Waters Connect Cloud Platform":productimg,
  "Compliance Cloud":p7,
  "Smart Diagnostics Service":i8,
  "Arc Premier LC System":i9,
  "Sep-Pak C18 Cartridge":i10,
  "Vial Kits 2mL":i11,
  "CORTECS UPLC Column":cols,
  "Empower 3 Software":emps,
  "UNIFI Scientific Information System":unis,
  "OneLab Workflow Manager":ones,
  "Progenesis QI":o


};


  // Handle add-to-cart logic
  const handleAddToCart = async () => {
    try {
      setIsAdding(true);
      await addToCart(product.id, 1);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="product-card">
      {/* Product Image */}
      <div className="product-image">
        <img
          src={imageMap[product.name] || product.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}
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
              <button
                className="add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={isAdding}
              >
                {isAdding ? 'Adding...' : 'Add to Cart'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
