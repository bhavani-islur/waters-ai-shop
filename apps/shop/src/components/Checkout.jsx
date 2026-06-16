import { useState, useEffect, useRef } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CheckoutForm from './CheckoutForm';
import ShippingForm from './ShippingForm';
import { paymentAPI, ordersAPI } from '../services/api';
import './Checkout.css';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

export default function Checkout({ cartItems, totalAmount, onSuccess }) {
  const [clientSecret, setClientSecret] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [shippingAddress, setShippingAddress] = useState(null);
  const [step, setStep] = useState('shipping'); // 'shipping' or 'payment'
  const [orderCreated, setOrderCreated] = useState(false);

  const handleShippingSubmit = (shippingData) => {
    const addressString = `${shippingData.fullName}, ${shippingData.address}, ${shippingData.city}, ${shippingData.state} ${shippingData.zipCode}, ${shippingData.country}. Phone: ${shippingData.phone}`;
    setShippingAddress(addressString);
    setStep('payment');
    
    if (!orderCreated) {
      setOrderCreated(true);
      createOrder(addressString);
    }
  };

  const handleBackToShipping = () => {
    setStep('shipping');
  };

  const createOrder = async (address) => {
    try {
      setLoading(true);
      
      console.log('Cart items:', cartItems);
      console.log('Total amount:', totalAmount);
      
      if (!cartItems || cartItems.length === 0) {
        setError('Your cart is empty');
        setLoading(false);
        return;
      }

      const orderResponse = await ordersAPI.create({
        shippingAddress: address
      });
      console.log('Order created:', orderResponse.data);
      const newOrderId = orderResponse.data.order.id;
      setOrderId(newOrderId);

      const paymentResponse = await paymentAPI.createPaymentIntent(newOrderId, totalAmount);
      console.log('Payment intent created:', paymentResponse.data);
      setClientSecret(paymentResponse.data.clientSecret);
    } catch (err) {
      console.error('Checkout error:', err);
      console.error('Error response:', err.response?.data);
      setError(err.response?.data?.error || 'Failed to initialize checkout');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    onSuccess?.(orderId);
  };

  if (error && !cartItems?.length) {
    return <div className="checkout-error">Error: {error}</div>;
  }

  return (
    <div className="checkout-container">
      <h2>Complete Your Purchase</h2>
      
      {/* Step Indicator */}
      <div className="checkout-steps">
        <div className={`step ${step === 'shipping' ? 'active' : 'completed'}`}>
          <span className="step-number">1</span>
          <span className="step-label">Shipping</span>
        </div>
        <div className={`step ${step === 'payment' ? 'active' : ''}`}>
          <span className="step-number">2</span>
          <span className="step-label">Payment</span>
        </div>
      </div>
      
      <div className="order-summary">
        <h3>Order Summary</h3>
        {cartItems.map(item => (
          <div key={item.id} className="summary-item">
            <span>{item.name} x {item.quantity}</span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <div className="summary-total">
          <strong>Total:</strong>
          <strong>${totalAmount.toFixed(2)}</strong>
        </div>
      </div>

      {step === 'shipping' && (
        <ShippingForm onSubmit={handleShippingSubmit} />
      )}

      {step === 'payment' && (
        <>
          <button className="back-button" onClick={handleBackToShipping}>
            ← Back to Shipping
          </button>
          
          {loading ? (
            <div className="checkout-loading">Creating order...</div>
          ) : clientSecret ? (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm 
                orderId={orderId} 
                amount={totalAmount}
                onSuccess={handlePaymentSuccess}
              />
            </Elements>
          ) : error ? (
            <div className="checkout-error">Error: {error}</div>
          ) : null}
        </>
      )}
    </div>
  );
}
