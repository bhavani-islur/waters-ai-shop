// import { createAsyncThunk } from '@reduxjs/toolkit';

// /* --------------------- API Helpers --------------------- */
// const authHeaders = () => ({
//   'Content-Type': 'application/json',
//   Authorization: `Bearer ${localStorage.getItem('authToken')}`,
// });

// /* --------------------- THUNKS --------------------- */

// export const loadCart = createAsyncThunk(
//   'cart/loadCart',
//   async (_, { rejectWithValue }) => {
//     try {
//       const res = await fetch('/api/cart', {
//         credentials: 'include',
//         headers: authHeaders(),
//       });
//       if (!res.ok) throw new Error('Failed to fetch cart');
//       return await res.json();
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// export const addToCart = createAsyncThunk(
//   'cart/addToCart',
//   async ({ productId, quantity = 1 }, { rejectWithValue }) => {
//     try {
//       const res = await fetch('/api/cart/add', {
//         method: 'POST',
//         credentials: 'include',
//         headers: authHeaders(),
//         body: JSON.stringify({ productId, quantity }),
//       });
//       if (!res.ok) throw new Error('Failed to add to cart');
//       return await res.json();
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// export const updateCartItem = createAsyncThunk(
//   'cart/updateCartItem',
//   async ({ itemId, quantity }, { rejectWithValue }) => {
//     try {
//       const res = await fetch(`/api/cart/item/${itemId}`, {
//         method: 'PUT',
//         credentials: 'include',
//         headers: authHeaders(),
//         body: JSON.stringify({ quantity }),
//       });
//       if (!res.ok) throw new Error('Failed to update item');
//       return await res.json();
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// export const removeFromCart = createAsyncThunk(
//   'cart/removeFromCart',
//   async ({ itemId }, { rejectWithValue }) => {
//     try {
//       const res = await fetch(`/api/cart/item/${itemId}`, {
//         method: 'DELETE',
//         credentials: 'include',
//         headers: authHeaders(),
//       });
//       if (!res.ok) throw new Error('Failed to remove item');
//       return await res.json();
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// export const clearCart = createAsyncThunk(
//   'cart/clearCart',
//   async (_, { rejectWithValue }) => {
//     try {
//       const res = await fetch('/api/cart/clear', {
//         method: 'DELETE',
//         credentials: 'include',
//         headers: authHeaders(),
//       });
//       if (!res.ok) throw new Error('Failed to clear cart');
//       return await res.json();
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );
