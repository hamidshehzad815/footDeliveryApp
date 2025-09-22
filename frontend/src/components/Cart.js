import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../contexts/CartContext";
import { AuthContext } from "../contexts/AuthContext";
import "./Cart.css";

const Cart = () => {
  const {
    items: cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalAmount,
  } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Ensure totalAmount is a number
  const safeTotal = totalAmount || 0;

  // Debug: log cart items to see their structure
  console.log("Cart items:", cartItems);
  console.log("Total amount from context:", totalAmount);
  console.log("Safe total:", safeTotal);

  // Manual calculation for verification
  const manualTotal = cartItems
    .filter((item) => item.food && item.food._id)
    .reduce(
      (sum, item) => sum + (item.food?.price || 0) * (item.quantity || 1),
      0
    );
  console.log("Manual total calculation:", manualTotal);

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handleCheckout = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    navigate("/checkout");
  };

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="cart-container">
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Add some delicious food to your cart to get started!</p>
          <button className="browse-menu-btn" onClick={() => navigate("/food")}>
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <p>{cartItems.length} item(s) in your cart</p>
          <button
            onClick={clearCart}
            style={{
              background: "#dc3545",
              color: "white",
              border: "none",
              padding: "8px 16px",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Clear Cart
          </button>
        </div>
      </div>

      <div className="cart-content">
        <div className="cart-items">
          {cartItems
            .filter((item) => item.food && item.food._id)
            .map((item) => (
              <div key={item.food._id} className="cart-item">
                <div className="item-image">
                  {item.food?.image ? (
                    <img src={item.food.image} alt={item.food.name} />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>

                <div className="item-details">
                  <h3>{item.food?.name || "Unknown Item"}</h3>
                  <p className="item-price">
                    ${(item.food?.price || 0).toFixed(2)} each
                  </p>
                  <p className="item-subtotal">
                    Subtotal: $
                    {((item.food?.price || 0) * (item.quantity || 1)).toFixed(
                      2
                    )}
                  </p>
                </div>

                <div className="quantity-controls">
                  <button
                    className="quantity-btn"
                    onClick={() =>
                      handleQuantityChange(item.food._id, item.quantity - 1)
                    }
                  >
                    −
                  </button>
                  <span className="quantity">{item.quantity}</span>
                  <button
                    className="quantity-btn"
                    onClick={() =>
                      handleQuantityChange(item.food._id, item.quantity + 1)
                    }
                  >
                    +
                  </button>
                </div>

                <div className="item-total">
                  ${((item.food?.price || 0) * (item.quantity || 1)).toFixed(2)}
                </div>

                <button
                  className="remove-btn"
                  onClick={() => removeFromCart(item.food._id)}
                  title="Remove from cart"
                >
                  🗑️
                </button>
              </div>
            ))}
        </div>

        <div className="cart-summary">
          <div className="summary-card">
            <h2>Order Summary</h2>

            <div className="summary-details">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${safeTotal.toFixed(2)}</span>
              </div>

              <div className="summary-row">
                <span>Delivery Fee:</span>
                <span>$3.99</span>
              </div>

              <div className="summary-row">
                <span>Tax (8%):</span>
                <span>${(safeTotal * 0.08).toFixed(2)}</span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-row total">
                <span>Total:</span>
                <span>${(safeTotal + 3.99 + safeTotal * 0.08).toFixed(2)}</span>
              </div>
            </div>

            <button className="checkout-btn" onClick={handleCheckout}>
              {user ? "Proceed to Checkout" : "Login to Checkout"}
            </button>

            <button
              className="continue-shopping-btn"
              onClick={() => navigate("/food")}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
