import { useEffect, useState } from 'react';
import './OrderConfirmation.css';

export default function OrderConfirmation({ onBackToHome }) {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onBackToHome?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onBackToHome]);

  return (
    <div className="order-confirmation">
      <div className="confirmation-card">
        <div className="success-icon">✓</div>
        <h1>Payment Successful!</h1>
        <p>Your order has been confirmed and is being processed.</p>
        <p className="redirect-message">
          Redirecting to home page in {countdown} seconds...
        </p>
        <button onClick={onBackToHome} className="home-button">
          Go to Home Now
        </button>
      </div>
    </div>
  );
}
