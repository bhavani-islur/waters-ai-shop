import React from 'react';
import { useCart } from '../context/CartContext';
import LoadingSpinner from './LoadingSpinner';
import './CartSidebar.css';

import productimg5 from "../assets/image5.avif";
import productimg from "../assets/image6.avif";
import i8 from "../assets/smart.webp";
import p7 from "../assets/i7.jpg";
import i9 from "../assets/image8.avif";
import i10 from "../assets/image9.avif";
import i11 from "../assets/pec.jpg";
import cols from "../assets/col.avif";
import emps from "../assets/emps.png";
import unis from "../assets/as.jfif";
import o from "../assets/download.jpeg";
import ones from "../assets/ones1.jpeg";
// Add a local placeholder image (create one if you don’t have it yet)


const CartSidebar = ({ isOpen, onClose, onCheckout }) => {
  const { items, summary, loading, updateCartItem, removeFromCart } = useCart();

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 0) return;
    await updateCartItem(itemId, newQuantity);
  };

  const handleRemoveItem = async (itemId) => {
    await removeFromCart(itemId);
  };

  // const handleImageError = (e) => {
  //   e.currentTarget.src = placeholder;
  // };
// remove: import placeholder from "../assets/placeholder.png";
const PLACEHOLDER_SRC = "/images/placeholder.png";

const handleImageError = (e) => {
  if (!e.currentTarget.dataset.fallback) {
    e.currentTarget.dataset.fallback = "1";
    e.currentTarget.src = PLACEHOLDER_SRC;
  }
};

  const imageMap = {
    "BioAccord LC-MS System": productimg5,
    "Waters Connect Cloud Platform": productimg,
    "Compliance Cloud": p7,
    "Smart Diagnostics Service": i8,
    "Arc Premier LC System": i9,
    "Sep-Pak C18 Cartridge": i10,
    "Vial Kits 2mL": i11,
    "CORTECS UPLC Column": cols,
    "Empower 3 Software": emps,
    "UNIFI Scientific Information System": unis,
    "OneLab Workflow Manager": ones,
    "Progenesis QI": o
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="cart-overlay" onClick={onClose}></div>
      <div className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Shopping Cart</h2>
          <button className="close-cart" onClick={onClose}>✕</button>
        </div>

        <div className="cart-content">
          {loading ? (
            <LoadingSpinner message="Loading cart..." />
          ) : items.length === 0 ? (
            <div className="empty-cart">
              <p>Your cart is empty</p>
              <button onClick={onClose} className="continue-shopping">
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {items.map((item) => {
                  const src =
                    imageMap[item.name] ||
                    item.image_url ||
                    item.imageUrl ||
                    placeholder;
                  return (
                    <div key={item.id} className="cart-item">
                      <img
                        src={src}
                        alt={item.name}
                        onError={handleImageError}
                        className="cart-item-image"
                      />
                      <div className="cart-item-details">
                        <h4 className="cart-item-name">{item.name}</h4>
                        <p className="cart-item-price">
                          ${parseFloat(item.price).toFixed(2)}
                        </p>
                        <div className="cart-item-controls">
                          <div className="quantity-controls">
                            <button
                              className="quantity-btn"
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity - 1)
                              }
                            >
                              –
                            </button>
                            <span className="quantity">{item.quantity}</span>
                            <button
                              className="quantity-btn"
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity + 1)
                              }
                            >
                              +
                            </button>
                          </div>
                          <button
                            className="remove-btn"
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                        <p className="cart-item-subtotal">
                          Subtotal: ${parseFloat(item.subtotal).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="cart-summary">
                <div className="summary-line">
                  <span>Items: {summary.total_quantity}</span>
                </div>
                <div className="summary-line total">
                  <span>
                    Total: ${parseFloat(summary.total_amount).toFixed(2)}
                  </span>
                </div>
                <button
                  className="checkout-btn"
                  onClick={onCheckout}
                  disabled={items.length === 0}
                >
                  Proceed to Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CartSidebar;
