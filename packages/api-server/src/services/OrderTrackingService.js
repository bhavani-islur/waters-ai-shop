const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/database');

class OrderTrackingService {
    static async createTrackingNumber(orderId) {
        const trackingNumber = `WAS-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 5)
            .toUpperCase()}`;

        const query = `
      UPDATE orders 
      SET tracking_number = $1, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $2
      RETURNING tracking_number
    `;

        const result = await pool.query(query, [trackingNumber, orderId]);
        return result.rows[0]?.tracking_number;
    }

    static async generateTrackingQR(trackingNumber) {
        const trackingUrl = `${
            process.env.FRONTEND_URL || 'http://localhost:3000'
        }/track/${trackingNumber}`;

        try {
            const qrCodeDataURL = await QRCode.toDataURL(trackingUrl);
            return qrCodeDataURL;
        } catch (error) {
            throw new Error(`QR Code generation failed: ${error.message}`);
        }
    }

    static async addTrackingUpdate(orderId, status, description, location = null) {
        const query = `
      INSERT INTO order_tracking (
        order_id, status, description, location, created_at
      ) VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
      RETURNING *
    `;

        const result = await pool.query(query, [orderId, status, description, location]);
        return result.rows[0];
    }

    static async getTrackingHistory(trackingNumber) {
        const query = `
      SELECT 
        o.id as order_id,
        o.tracking_number,
        o.status as order_status,
        o.created_at as order_created,
        o.total_amount,
        u.first_name,
        u.last_name,
        u.email,
        ot.status as tracking_status,
        ot.description,
        ot.location,
        ot.created_at as tracking_date
      FROM orders o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN order_tracking ot ON o.id = ot.order_id
      WHERE o.tracking_number = $1
      ORDER BY ot.created_at ASC
    `;
const result = await pool.query(query, [trackingNumber]);

        if (result.rows.length === 0) {
            return null;
        }

        const order = {
            id: result.rows[0].order_id,
            tracking_number: result.rows[0].tracking_number,
            status: result.rows[0].order_status,
            created_at: result.rows[0].order_created,
            total_amount: result.rows[0].total_amount,
            customer: {
                first_name: result.rows[0].first_name,
                last_name: result.rows[0].last_name,
                email: result.rows[0].email,
            },
            tracking_history: result.rows
                .filter((row) => row.tracking_status)
                .map((row) => ({
                    status: row.tracking_status,
                    description: row.description,
                    location: row.location,
                    date: row.tracking_date,
                })),
        };

        return order;
    }

    static async getOrdersByStatus(status) {
        const query = `
      SELECT 
        o.*,
        u.first_name,
        u.last_name,
        u.email,
        COUNT(oi.id) as item_count
      FROM orders o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.status = $1
      GROUP BY o.id, u.first_name, u.last_name, u.email
      ORDER BY o.created_at DESC
    `;

        const result = await pool.query(query, [status]);
        return result.rows;
    }
}

module.exports = OrderTrackingService;

