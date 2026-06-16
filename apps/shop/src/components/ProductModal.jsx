import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import './ProductModal.css';
const ProductModal = ({ product, onClose }) => {
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const { addToCart } = useCart();

    const handleImageError = (e) => {
        e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
    };

    const handleAddToCart = async () => {
        setIsAdding(true);
        const result = await addToCart(product.id, quantity);
        if (result.success) {
            onClose(); // Close modal on successful add
        }
        setIsAdding(false);
    };

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
            }
    };

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div className="product-modal">
                <button className="modal-close" onClick={onClose}>
                    ✕
                </button>

                <div className="modal-content">
                    <div className="modal-image">
                        <img
                            src={product.image_url || product.imageUrl}
                            alt={product.name}
                            onError={handleImageError}
                        />
                        {product.stock_quantity === 0 && (
                            <div className="out-of-stock-badge">Out of Stock</div>
                        )}
                    </div>

                    <div className="modal-details">
                        <div className="product-category">{product.category}</div>
                        <h2 className="product-title">{product.name}</h2>
                        <div className="product-price">${parseFloat(product.price).toFixed(2)}</div>

                        <div className="product-stock">
                            {product.stock_quantity > 0 ? (
                                <span className="in-stock">
                                    ✅ {product.stock_quantity} in stock
                                </span>
                            ) : (
                                <span className="out-of-stock">❌ Out of stock</span>
                            )}
                        </div>
                        <div className="product-description">
                            <h3>Description</h3>
                            <p>{product.description}</p>
                        </div>

                        {product.features && product.features.length > 0 && (
                            <div className="product-features">
                                <h3>Features</h3>
                                <ul>
                                    {product.features.map((feature, index) => (
                                        <li key={index}>{feature}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {product.stock_quantity > 0 && (
                            <div className="add-to-cart-section">
                                <div className="quantity-selector">
                                    <label htmlFor="quantity">Quantity:</label>
                                    <select
                                        id="quantity"
                                        value={quantity}
                                        onChange={(e) => setQuantity(parseInt(e.target.value))}
                                    >
                                        {Array.from(
                                            { length: Math.min(product.stock_quantity, 10) },
                                            (_, i) => (
                                                <option key={i + 1} value={i + 1}>
                                                    {i + 1}
                                                </option>
                                            )
                                        )}
                                    </select>
                                </div>

                                <button
                                    className="add-to-cart-btn large"
                                    onClick={handleAddToCart}
                                    disabled={isAdding}
                                >
                                    {isAdding ? 'Adding to Cart...' : `Add ${quantity} to Cart`}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;






