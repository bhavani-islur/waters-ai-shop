// import { createSlice } from '@reduxjs/toolkit';
// import {
//   loadCart,
//   addToCart,
//   updateCartItem,
//   removeFromCart,
//   clearCart,
// } from './cartThunks';

// const initialState = {
//   items: [],
//   summary: {
//     total_quantity: 0,
//     total_amount: 0,
//   },
//   loading: false,
//   error: null,
//   notification: null,
// };

// const cartSlice = createSlice({
//   name: 'cart',
//   initialState,
//   reducers: {
//     clearNotification: (state) => {
//       state.notification = null;
//     },
//   },

//   extraReducers: (builder) => {
//     /* ----------- LOAD CART ----------- */
//     builder
//       .addCase(loadCart.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(loadCart.fulfilled, (state, action) => {
//         state.loading = false;
//         state.items = action.payload.cart.items;
//         state.summary = action.payload.cart.summary;
//       })
//       .addCase(loadCart.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });

//     /* ----------- ADD TO CART ----------- */
//     builder
//       .addCase(addToCart.fulfilled, (state, action) => {
//         state.notification = { message: 'Item added to cart', type: 'success' };
//       })
//       .addCase(addToCart.rejected, (state, action) => {
//         state.notification = { message: action.payload, type: 'error' };
//       });

//     /* ----------- UPDATE ITEM ----------- */
//     builder
//       .addCase(updateCartItem.rejected, (state, action) => {
//         state.notification = { message: action.payload, type: 'error' };
//       });

//     /* ----------- REMOVE ITEM ----------- */
//     builder
//       .addCase(removeFromCart.fulfilled, (state) => {
//         state.notification = { message: 'Item removed', type: 'success' };
//       })
//       .addCase(removeFromCart.rejected, (state, action) => {
//         state.notification = { message: action.payload, type: 'error' };
//       });

//     /* ----------- CLEAR CART ----------- */
//     builder
//       .addCase(clearCart.fulfilled, (state) => {
//         state.items = [];
//         state.summary = { total_quantity: 0, total_amount: 0 };
//         state.notification = { message: 'Cart cleared', type: 'success' };
//       })
//       .addCase(clearCart.rejected, (state, action) => {
//         state.notification = { message: action.payload, type: 'error' };
//       });
//   },
// });

// export const { clearNotification } = cartSlice.actions;

// export default cartSlice.reducer;
