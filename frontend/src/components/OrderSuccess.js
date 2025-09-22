import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./OrderSuccess.css";

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { orderId, totalAmount } = location.state || {};

  if (!orderId) {
    return (
      <div className="order-success-container">
        <div className="error-message">
          <h2>No order information found</h2>
          <button onClick={() => navigate("/food")} className="browse-btn">
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="order-success-container">
      <div className="success-card">
        <div className="success-icon">
          <div className="checkmark">✓</div>
        </div>

        <h1>Order Placed Successfully!</h1>
        <p className="success-message">
          Thank you for your order. Your food is being prepared and will be
          delivered soon.
        </p>

        <div className="order-details">
          <div className="detail-row">
            <span className="label">Order ID:</span>
            <span className="value">#{orderId.slice(-6)}</span>
          </div>
          <div className="detail-row">
            <span className="label">Total Amount:</span>
            <span className="value">${totalAmount?.toFixed(2)}</span>
          </div>
          <div className="detail-row">
            <span className="label">Estimated Delivery:</span>
            <span className="value">30-45 minutes</span>
          </div>
        </div>

        <div className="success-actions">
          <button
            onClick={() => navigate("/profile")}
            className="view-orders-btn"
          >
            View Order History
          </button>
          <button
            onClick={() => navigate("/food")}
            className="continue-shopping-btn"
          >
            Continue Shopping
          </button>
        </div>

        <div className="tracking-info">
          <p>
            <strong>What's next?</strong>
            <br />
            You'll receive an email confirmation shortly. You can track your
            order progress in your profile page.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
