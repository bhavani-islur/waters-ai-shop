const express = require('express');

const Cart = require('../models/Cart');
const authenticateToken = require('../middleware/authmiddleware'); // no { }



const router = express.Router();


// Get user's cart

router.get('/',authenticateToken, async (req, res) => {

try {

const cartItems = await Cart.getCartItems(req.user.id);

const summary = await Cart.getCartSummary(req.user.id);


res.json({

success: true,

cart: {

items: cartItems,

summary,

},

});

} catch (error) {

console.error('Cart fetch error:', error);

res.status(500).json({ error: 'Failed to fetch cart' });

}

});


// Add item to cart

router.post('/add', authenticateToken, async (req, res) => {

try {

const { productId, quantity = 1 } = req.body;


if (!productId) {

return res.status(400).json({ error: 'Product ID is required' });

}


if (quantity < 1) {

return res.status(400).json({ error: 'Quantity must be at least 1' });

}


const cartItem = await Cart.addToCart(req.user.id, parseInt(productId), parseInt(quantity));


res.json({

success: true,

message: 'Item added to cart',

cartItem,

});

} catch (error) {
    console.error('Add to cart error:', error);

if (error.message === 'Product not found') {

res.status(404).json({ error: error.message });

} else if (error.message === 'Not enough stock available') {

res.status(400).json({ error: error.message });

} else {

res.status(500).json({ error: 'Failed to add item to cart' });

}

}

});


// Update cart item quantity

router.put('/item/:itemId', authenticateToken, async (req, res) => {

try {

const { itemId } = req.params;

const { quantity } = req.body;


if (quantity < 0) {

return res.status(400).json({ error: 'Quantity cannot be negative' });

}


const cartItem = await Cart.updateCartItem(

req.user.id,

parseInt(itemId),

parseInt(quantity)

);


if (!cartItem) {

return res.status(404).json({ error: 'Cart item not found' });

}


res.json({

success: true,

message: quantity === 0 ? 'Item removed from cart' : 'Cart item updated',

cartItem,

});

} catch (error) {

console.error('Update cart item error:', error);

if (error.message === 'Cart item not found') {

res.status(404).json({ error: error.message });
} else if (error.message === 'Not enough stock available') {

res.status(400).json({ error: error.message });

} else {

res.status(500).json({ error: 'Failed to update cart item' });

}

}

});


// Remove item from cart

router.delete('/item/:itemId', authenticateToken, async (req, res) => {

try {

const { itemId } = req.params;


const cartItem = await Cart.removeFromCart(req.user.id, parseInt(itemId));


if (!cartItem) {

return res.status(404).json({ error: 'Cart item not found' });

}


res.json({

success: true,

message: 'Item removed from cart',

});

} catch (error) {

console.error('Remove cart item error:', error);

res.status(500).json({ error: 'Failed to remove item from cart' });

}

});


// Clear entire cart

router.delete('/clear', authenticateToken, async (req, res) => {

try {

await Cart.clearCart(req.user.id);


res.json({

success: true,

message: 'Cart cleared',

});

} catch (error) {

console.error('Clear cart error:', error);
res.status(500).json({ error: 'Failed to clear cart' });

}

});


module.exports = router;