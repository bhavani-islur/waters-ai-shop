require('dotenv').config({ path: '.env' }); // load env variables

const request = require('supertest');
const app = require('../src/server');
const { pool } = require('../src/config/database'); // your DB connection
const  authenticateToken = require('../middleware/authmiddleware');


describe('Cart API Integration Tests', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Clean up any existing test user
    await pool.query('DELETE FROM cart WHERE user_id IN (SELECT id FROM users WHERE username = $1)', ['carttest']);
    await pool.query('DELETE FROM users WHERE username = $1', ['carttest']);

    // Register test user
    const registerRes = await request(app).post('/api/auth/register').send({
      username: 'carttest',
      email: 'cart@test.com',
      password: 'password123',
      firstName: 'Cart',
      lastName: 'Test',
    });

    userId = registerRes.body.user.id;

    // Login test user to get JWT
    const loginRes = await request(app).post('/api/auth/login').send({
      username: 'carttest',
      password: 'password123',
    });

    authToken = loginRes.body.token;
  });

  afterAll(async () => {
    // Cleanup: delete test user's cart and account
    await pool.query('DELETE FROM cart WHERE user_id = $1', [userId]);
    await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    await pool.end(); // close DB connection
  });

  describe('GET /api/cart', () => {
    it('should return empty cart for new user', async () => {
      const res = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.cart.items).toHaveLength(0);
      expect(res.body.cart.summary.item_count).toBe(0);
    });
  });

  describe('POST /api/cart/add', () => {
    it('should add item to cart', async () => {
      const res = await request(app)
        .post('/api/cart/add')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId: 1,
          quantity: 2,
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Item added to cart');
      expect(res.body.cartItem.productId).toBe(1);
      expect(res.body.cartItem.quantity).toBe(2);
    });

    it('should require authentication', async () => {
      await request(app)
        .post('/api/cart/add')
        .send({
          productId: 1,
          quantity: 1,
        })
        .expect(401);
    });
  });

  describe('PUT /api/cart/item/:itemId', () => {
    let cartItemId;

    beforeAll(async () => {
      // Add an item first
      const addRes = await request(app)
        .post('/api/cart/add')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ productId: 1, quantity: 1 });

      cartItemId = addRes.body.cartItem.id;
    });

    it('should update item quantity', async () => {
      const res = await request(app)
        .put(`/api/cart/item/${cartItemId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ quantity: 5 })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.cartItem.quantity).toBe(5);
    });
  });

  describe('DELETE /api/cart/item/:itemId', () => {
    let cartItemId;

    beforeAll(async () => {
      // Add an item to delete
      const addRes = await request(app)
        .post('/api/cart/add')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ productId: 2, quantity: 1 });

      cartItemId = addRes.body.cartItem.id;
    });

    it('should remove cart item', async () => {
      const res = await request(app)
        .delete(`/api/cart/item/${cartItemId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Item removed from cart');
    });
  });

  describe('DELETE /api/cart/clear', () => {
    beforeAll(async () => {
      // Add some items to clear
      await request(app)
        .post('/api/cart/add')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ productId: 3, quantity: 1 });
      await request(app)
        .post('/api/cart/add')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ productId: 4, quantity: 2 });
    });

    it('should clear the cart', async () => {
      const res = await request(app)
        .delete('/api/cart/clear')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Cart cleared');
    });
  });
});
