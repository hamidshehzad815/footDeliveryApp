import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../contexts/CartContext";
import { AuthContext } from "../contexts/AuthContext";
import api from "../services/api";
import "./Checkout.css";

const Checkout = () => {
  const { items: cartItems, totalAmount, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState({
    street: user?.address?.street || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    zipCode: user?.address?.zipCode || "",
    country: user?.address?.country || "",
  });

  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: "",
    cardHolderName: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
  });

  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const subtotal = totalAmount || 0;
  const deliveryFee = 3.99;
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  const validateForm = () => {
    const newErrors = {};

    // Validate delivery address
    if (!deliveryAddress.street.trim())
      newErrors.street = "Street address is required";
    if (!deliveryAddress.city.trim()) newErrors.city = "City is required";
    if (!deliveryAddress.state.trim()) newErrors.state = "State is required";
    if (!deliveryAddress.zipCode.trim())
      newErrors.zipCode = "Zip code is required";
    if (!deliveryAddress.country.trim())
      newErrors.country = "Country is required";

    // Validate payment details
    if (!paymentDetails.cardNumber.trim()) {
      newErrors.cardNumber = "Card number is required";
    } else if (!/^\d{16}$/.test(paymentDetails.cardNumber.replace(/\s/g, ""))) {
      newErrors.cardNumber = "Please enter a valid 16-digit card number";
    }

    if (!paymentDetails.cardHolderName.trim()) {
      newErrors.cardHolderName = "Card holder name is required";
    }

    if (!paymentDetails.expiryMonth) {
      newErrors.expiryMonth = "Expiry month is required";
    }

    if (!paymentDetails.expiryYear) {
      newErrors.expiryYear = "Expiry year is required";
    }

    if (!paymentDetails.cvv.trim()) {
      newErrors.cvv = "CVV is required";
    } else if (!/^\d{3,4}$/.test(paymentDetails.cvv)) {
      newErrors.cvv = "Please enter a valid CVV";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setDeliveryAddress((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;

    // Format card number with spaces
    if (name === "cardNumber") {
      const formattedValue = value
        .replace(/\s/g, "")
        .replace(/(.{4})/g, "$1 ")
        .trim();
      if (formattedValue.replace(/\s/g, "").length <= 16) {
        setPaymentDetails((prev) => ({
          ...prev,
          [name]: formattedValue,
        }));
      }
      return;
    }

    // Limit CVV to 4 digits
    if (name === "cvv" && value.length > 4) {
      return;
    }

    setPaymentDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderData = {
        items: cartItems.map((item) => ({
          food: item.food._id,
          quantity: item.quantity,
          price: item.food.price,
        })),
        totalAmount: total,
        deliveryAddress,
        notes,
        paymentMethod: "card",
      };

      const orderResponse = await api.post("/orders", orderData);
      const orderId = orderResponse.data.order._id;

      // Process payment
      const paymentData = {
        orderId,
        amount: total,
        paymentMethod: "card",
        cardDetails: {
          cardNumber: paymentDetails.cardNumber.replace(/\s/g, ""),
          cardHolderName: paymentDetails.cardHolderName,
          expiryMonth: paymentDetails.expiryMonth,
          expiryYear: paymentDetails.expiryYear,
          cvv: paymentDetails.cvv,
        },
      };

      await api.post("/payments/process", paymentData);

      // Clear cart and redirect to success page
      clearCart();
      navigate("/order-success", {
        state: {
          orderId,
          totalAmount: total,
        },
      });
    } catch (error) {
      console.error("Checkout error:", error);
      alert(
        error.response?.data?.message || "An error occurred during checkout"
      );
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="checkout-container">
        <div className="empty-checkout">
          <h2>Your cart is empty</h2>
          <p>Add some items to your cart before checking out.</p>
          <button onClick={() => navigate("/food")} className="browse-btn">
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-header">
        <h1>Checkout</h1>
        <p>Review your order and complete your purchase</p>
      </div>

      <form onSubmit={handleSubmit} className="checkout-form">
        <div className="checkout-content">
          <div className="checkout-main">
            {/* Delivery Address Section */}
            <div className="checkout-section">
              <h2>Delivery Address</h2>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Street Address *</label>
                  <input
                    type="text"
                    name="street"
                    value={deliveryAddress.street}
                    onChange={handleAddressChange}
                    className={errors.street ? "error" : ""}
                  />
                  {errors.street && (
                    <span className="error-text">{errors.street}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={deliveryAddress.city}
                    onChange={handleAddressChange}
                    className={errors.city ? "error" : ""}
                  />
                  {errors.city && (
                    <span className="error-text">{errors.city}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>State *</label>
                  <input
                    type="text"
                    name="state"
                    value={deliveryAddress.state}
                    onChange={handleAddressChange}
                    className={errors.state ? "error" : ""}
                  />
                  {errors.state && (
                    <span className="error-text">{errors.state}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Zip Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={deliveryAddress.zipCode}
                    onChange={handleAddressChange}
                    className={errors.zipCode ? "error" : ""}
                  />
                  {errors.zipCode && (
                    <span className="error-text">{errors.zipCode}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Country *</label>
                  <input
                    type="text"
                    name="country"
                    value={deliveryAddress.country}
                    onChange={handleAddressChange}
                    className={errors.country ? "error" : ""}
                  />
                  {errors.country && (
                    <span className="error-text">{errors.country}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Details Section */}
            <div className="checkout-section">
              <h2>Payment Details</h2>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Card Number *</label>
                  <input
                    type="text"
                    name="cardNumber"
                    value={paymentDetails.cardNumber}
                    onChange={handlePaymentChange}
                    placeholder="1234 5678 9012 3456"
                    className={errors.cardNumber ? "error" : ""}
                  />
                  {errors.cardNumber && (
                    <span className="error-text">{errors.cardNumber}</span>
                  )}
                </div>

                <div className="form-group full-width">
                  <label>Card Holder Name *</label>
                  <input
                    type="text"
                    name="cardHolderName"
                    value={paymentDetails.cardHolderName}
                    onChange={handlePaymentChange}
                    placeholder="John Doe"
                    className={errors.cardHolderName ? "error" : ""}
                  />
                  {errors.cardHolderName && (
                    <span className="error-text">{errors.cardHolderName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Expiry Month *</label>
                  <select
                    name="expiryMonth"
                    value={paymentDetails.expiryMonth}
                    onChange={handlePaymentChange}
                    className={errors.expiryMonth ? "error" : ""}
                  >
                    <option value="">Month</option>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option
                        key={i + 1}
                        value={String(i + 1).padStart(2, "0")}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </option>
                    ))}
                  </select>
                  {errors.expiryMonth && (
                    <span className="error-text">{errors.expiryMonth}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Expiry Year *</label>
                  <select
                    name="expiryYear"
                    value={paymentDetails.expiryYear}
                    onChange={handlePaymentChange}
                    className={errors.expiryYear ? "error" : ""}
                  >
                    <option value="">Year</option>
                    {Array.from({ length: 10 }, (_, i) => (
                      <option key={i} value={new Date().getFullYear() + i}>
                        {new Date().getFullYear() + i}
                      </option>
                    ))}
                  </select>
                  {errors.expiryYear && (
                    <span className="error-text">{errors.expiryYear}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>CVV *</label>
                  <input
                    type="text"
                    name="cvv"
                    value={paymentDetails.cvv}
                    onChange={handlePaymentChange}
                    placeholder="123"
                    className={errors.cvv ? "error" : ""}
                  />
                  {errors.cvv && (
                    <span className="error-text">{errors.cvv}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Order Notes Section */}
            <div className="checkout-section">
              <h2>Special Instructions (Optional)</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special instructions for your order..."
                rows={4}
              />
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="checkout-sidebar">
            <div className="order-summary">
              <h2>Order Summary</h2>

              <div className="order-items">
                {cartItems.map((item) => (
                  <div key={item.food._id} className="summary-item">
                    <div className="item-info">
                      <span className="item-name">{item.food.name}</span>
                      <span className="item-quantity">
                        Qty: {item.quantity}
                      </span>
                    </div>
                    <span className="item-price">
                      ${(item.food.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="summary-totals">
                <div className="total-row">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span>Delivery Fee:</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span>Tax (8%):</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="total-divider"></div>
                <div className="total-row final">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="place-order-btn"
                disabled={loading}
              >
                {loading ? "Processing..." : "Place Order"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
