const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransporter({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || 587,
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async sendOrderConfirmation(order, user) {
        const mailOptions = {
            from: process.env.FROM_EMAIL || 'noreply@watersaishop.com',
            to: user.email,
            subject: `Order Confirmation - #${order.id}`,
            html: this.generateOrderConfirmationHTML(order, user),
        };

        try {
            await this.transporter.sendMail(mailOptions);
            console.log(`Order confirmation sent to ${user.email}`);
} catch (error) {
            console.error('Email sending failed:', error);
            throw error;
        }
    }

    async sendOrderStatusUpdate(order, user, newStatus) {
        const statusMessages = {
            processing: 'Your order is being processed',
            shipped: 'Your order has been shipped',
            delivered: 'Your order has been delivered',
            cancelled: 'Your order has been cancelled',
        };

        const mailOptions = {
            from: process.env.FROM_EMAIL || 'noreply@watersaishop.com',
            to: user.email,
            subject: `Order Update - #${order.id}`,
            html: this.generateOrderStatusHTML(order, user, newStatus, statusMessages[newStatus]),
        };

        try {
            await this.transporter.sendMail(mailOptions);
            console.log(`Order status update sent to ${user.email}`);
        } catch (error) {
            console.error('Email sending failed:', error);
            throw error;
        }
    }

    async sendPaymentConfirmation(payment, order, user) {
        const mailOptions = {
            from: process.env.FROM_EMAIL || 'noreply@watersaishop.com',
            to: user.email,
            subject: `Payment Received - Order #${order.id}`,
            html: this.generatePaymentConfirmationHTML(payment, order, user),
        };

        try {
            await this.transporter.sendMail(mailOptions);
console.log(`Payment confirmation sent to ${user.email}`);
        } catch (error) {
            console.error('Email sending failed:', error);
            throw error;
        }
    }

    async sendLowStockAlert(product, currentStock) {
        const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',') : [];

        if (adminEmails.length === 0) return;

        const mailOptions = {
            from: process.env.FROM_EMAIL || 'noreply@watersaishop.com',
            to: adminEmails,
            subject: `Low Stock Alert - ${product.name}`,
            html: this.generateLowStockAlertHTML(product, currentStock),
        };

        try {
            await this.transporter.sendMail(mailOptions);
            console.log(`Low stock alert sent for product ${product.id}`);
        } catch (error) {
            console.error('Low stock alert email failed:', error);
        }
    }

    generateOrderConfirmationHTML(order, user) {
        return `
      <!DOCTYPE html>
      <html>
      <head>
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; }
.order-details { background: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px; }
              .item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #dee2e6; }
              .total { font-weight: bold; font-size: 18px; color: #28a745; }
              .footer { text-align: center; margin-top: 30px; color: #666; }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>🤖 Waters AI Shop</h1>
                  <h2>Order Confirmation</h2>
              </div>
              
              <h3>Hi ${user.first_name || user.firstName}!</h3>
              <p>Thank you for your order. We've received your order and will process it shortly.</p>
              
              <div class="order-details">
                  <h4>Order Details</h4>
                  <p><strong>Order Number:</strong> #${order.id}</p>
                  <p><strong>Order Date:</strong> ${new Date(
                      order.created_at
                  ).toLocaleDateString()}</p>
                  <p><strong>Total Amount:</strong> $${parseFloat(order.total_amount).toFixed(
                      2
                  )}</p>
                  
                  <h4>Items Ordered:</h4>
                  ${
                      order.items
                          ? order.items
                                .map(
                                    (item) => `
                      <div class="item">
                          <span>${item.name} × ${item.quantity}</span>
                          <span>$${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                      </div>
                  `
                                )
                                .join('')
                          : ''
                  }
                  
                  <div class="item total">
                      <span>Total</span>
                      <span>$${parseFloat(order.total_amount).toFixed(2)}</span>
                  </div>
              </div>
              
              <p><strong>Shipping Address:</strong><br>${order.shipping_address}</p>
              
              <div class="footer">
                  <p>Thank you for shopping with Waters AI Shop!</p>
                  <p>If you have any questions, please contact our support team.</p>
              </div>
          </div>
      </body>
      </html>
    `;
    }
generateOrderStatusHTML(order, user, status, message) {
        return `
      <!DOCTYPE html>
      <html>
      <head>
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; }
              .status { background: #e3f2fd; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
              .status.shipped { background: #e8f5e8; }
              .status.delivered { background: #e8f5e8; }
              .status.cancelled { background: #ffebee; }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>🤖 Waters AI Shop</h1>
                  <h2>Order Update</h2>
              </div>
              
              <h3>Hi ${user.first_name || user.firstName}!</h3>
              
              <div class="status ${status}">
                  <h4>Order #${order.id}</h4>
                  <p><strong>${message}</strong></p>
                  <p>Status: ${status.toUpperCase()}</p>
              </div>
              
              <p>Order Total: $${parseFloat(order.total_amount).toFixed(2)}</p>
              
              <div style="text-align: center; margin-top: 30px; color: #666;">
                  <p>Thank you for shopping with Waters AI Shop!</p>
              </div>
          </div>
      </body>
      </html>
    `;
    }

generatePaymentConfirmationHTML(payment, order, user) {
        return `
      <!DOCTYPE html>
      <html>
      <head>
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 20px; text-align: center; }
              .payment-details { background: #f0fff4; padding: 20px; margin: 20px 0; border-radius: 8px; border: 2px solid #48bb78; }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>✅ Payment Received</h1>
              </div>
              
              <h3>Hi ${user.first_name || user.firstName}!</h3>
              <p>We've successfully received your payment for Order #${order.id}.</p>
              
              <div class="payment-details">
                  <h4>Payment Details</h4>
                  <p><strong>Amount:</strong> $${parseFloat(payment.amount).toFixed(2)}</p>
                  <p><strong>Payment Method:</strong> ${payment.payment_method}</p>
                  <p><strong>Transaction ID:</strong> ${payment.stripe_payment_id}</p>
                  <p><strong>Date:</strong> ${new Date(payment.created_at).toLocaleDateString()}</p>
              </div>
              
              <p>Your order is now being processed and will be shipped soon!</p>
              
              <div style="text-align: center; margin-top: 30px; color: #666;">
                  <p>Thank you for your business!</p>
              </div>
          </div>
      </body>
      </html>
    `;
    }

generateLowStockAlertHTML(product, currentStock) {
        return `
      <!DOCTYPE html>
      <html>
      <head>
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #e53e3e; color: white; padding: 20px; text-align: center; }
              .alert { background: #fff3cd; padding: 20px; margin: 20px 0; border-radius: 8px; border: 2px solid #ffc107; }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>⚠️ Low Stock Alert</h1>
              </div>
              
              <div class="alert">
                  <h3>Product: ${product.name}</h3>
                  <p><strong>Current Stock:</strong> ${currentStock}</p>
                  <p><strong>Product ID:</strong> ${product.id}</p>
                  <p><strong>Category:</strong> ${product.category}</p>
                  <p><strong>Price:</strong> $${parseFloat(product.price).toFixed(2)}</p>
              </div>
              
              <p>This product is running low on stock. Consider restocking soon to avoid stockouts.</p>
              
              <div style="text-align: center; margin-top: 30px;">
                  <a href="${process.env.ADMIN_URL || 'http://localhost:3000'}/admin/products" 
                     style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                      Manage Inventory
                  </a>
              </div>
          </div>
      </body>
      </html>
    `;
    }
}

module.exports = new EmailService();

