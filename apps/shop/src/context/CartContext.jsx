import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';

/* ----------------------------- CART API METHODS ----------------------------- */
const cartAPI = {
  getCart: async () => {
    const response = await fetch('/api/cart', {
      credentials: 'include',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    if (!response.ok) throw new Error('Failed to fetch cart');
    return response.json();
  },

  addToCart: async (productId, quantity = 1) => {
    const response = await fetch('/api/cart/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      credentials: 'include',
      body: JSON.stringify({ productId, quantity }),
    });
    if (!response.ok) throw new Error('Failed to add to cart');
    return response.json();
  },

  updateCartItem: async (itemId, quantity) => {
    const response = await fetch(`/api/cart/item/${itemId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      credentials: 'include',
      body: JSON.stringify({ quantity }),
    });
    if (!response.ok) throw new Error('Failed to update cart item');
    return response.json();
  },

  removeFromCart: async (itemId) => {
    const response = await fetch(`/api/cart/item/${itemId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Failed to remove from cart');
    return response.json();
  },

  clearCart: async () => {
    const response = await fetch('/api/cart/clear', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Failed to clear cart');
    return response.json();
  },
};

/* ----------------------------- INITIAL STATE ----------------------------- */
const initialState = {
  items: [],
  summary: {
    item_count: 0,
    total_quantity: 0,
    total_amount: 0,
  },
  loading: false,
  error: null,
  notification: null,
};

/* ----------------------------- REDUCER LOGIC ----------------------------- */
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_CART':
      return {
        ...state,
        items: action.payload.items,
        summary: action.payload.summary,
      };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        summary: { item_count: 0, total_quantity: 0, total_amount: 0 },
      };

    case 'SET_NOTIFICATION':
      return { ...state, notification: action.payload };

    case 'CLEAR_NOTIFICATION':
      return { ...state, notification: null };

    default:
      return state;
  }
};

/* ----------------------------- CONTEXT SETUP ----------------------------- */
const CartContext = createContext();

/* ----------------------------- PROVIDER COMPONENT ----------------------------- */
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isAuthenticated, user } = useAuth();

  /* ---- Load cart when user logs in ---- */
  useEffect(() => {
    if (isAuthenticated && user) {
      loadCart();
    } else {
      dispatch({ type: 'CLEAR_CART' });
    }
  }, [isAuthenticated, user]);

  /* ------------------------- CART ACTIONS ------------------------- */
  const loadCart = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const result = await cartAPI.getCart();
      if (result.success) {
        dispatch({ type: 'SET_CART', payload: result.cart });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      const result = await cartAPI.addToCart(productId, quantity);
      if (result.success) {
        await loadCart();
        showNotification('Item added to cart!', 'success');
        return { success: true };
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return { success: false, error: error.message };
    }
  };

  const updateCartItem = async (itemId, quantity) => {
    try {
      const result = await cartAPI.updateCartItem(itemId, quantity);
      if (result.success) {
        await loadCart();
        return { success: true };
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return { success: false, error: error.message };
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const result = await cartAPI.removeFromCart(itemId);
      if (result.success) {
        await loadCart();
        showNotification('Item removed from cart', 'success');
        return { success: true };
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return { success: false, error: error.message };
    }
  };

  const clearCart = async () => {
    try {
      const result = await cartAPI.clearCart();
      if (result.success) {
        dispatch({ type: 'CLEAR_CART' });
        showNotification('Cart cleared', 'success');
        return { success: true };
      }
    } catch (error) {
      showNotification(error.message, 'error');
      return { success: false, error: error.message };
    }
  };

  /* ------------------------- NOTIFICATION ------------------------- */
  const showNotification = (message, type = 'info') => {
    dispatch({
      type: 'SET_NOTIFICATION',
      payload: { message, type, id: Date.now() },
    });

    // Auto-clear after 3 seconds
    setTimeout(() => {
      dispatch({ type: 'CLEAR_NOTIFICATION' });
    }, 3000);
  };

  /* ------------------------- CONTEXT VALUE ------------------------- */
  const value = {
    ...state,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    loadCart,
    showNotification,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

/* ----------------------------- CUSTOM HOOK ----------------------------- */
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
