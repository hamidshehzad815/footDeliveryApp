import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import api from "../services/api";
import "./Orders.css";

const Orders = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get("/users/orders");
      setOrders(response.data.orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#0066cc";
      case "preparing":
        return "#ff6600";
      case "out-for-delivery":
        return "#9900cc";
      case "delivered":
        return "#00cc00";
      case "cancelled":
        return "#cc0000";
      default:
        return "#666";
    }
  };

  if (!user) {
    return (
      <div className="orders-container">
        <div className="orders-loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <div className="orders-header">
        <h1>My Orders</h1>
        <p>Track and view your order history</p>
      </div>

      <div className="orders-content">
        {ordersLoading ? (
          <div className="orders-loading">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="no-orders">
            <h2>No orders yet</h2>
            <p>You don't have any orders yet.</p>
            <p>Browse our menu to place your first order!</p>
            <a href="/food" className="browse-menu-btn">
              Browse Menu
            </a>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <span className="order-id">Order #{order._id.slice(-6)}</span>
                  <span
                    className="order-status"
                    style={{ color: getStatusColor(order.status) }}
                  >
                    {order.status.replace("-", " ").toUpperCase()}
                  </span>
                </div>

                <div className="order-details">
                  <div className="order-meta">
                    <p>
                      <strong>Date:</strong> {formatDate(order.createdAt)}
                    </p>
                    <p>
                      <strong>Total:</strong> ${order.totalAmount.toFixed(2)}
                    </p>
                    <p>
                      <strong>Items:</strong> {order.items.length} item(s)
                    </p>
                  </div>

                  {order.deliveryAddress && (
                    <div className="delivery-address">
                      <p>
                        <strong>Delivery Address:</strong>
                      </p>
                      <p>
                        {order.deliveryAddress.street},{" "}
                        {order.deliveryAddress.city},
                        {order.deliveryAddress.state}{" "}
                        {order.deliveryAddress.zipCode}
                      </p>
                    </div>
                  )}
                </div>

                <div className="order-items">
                  <h4>Items:</h4>
                  {order.items.map((item, index) => (
                    <div key={index} className="order-item">
                      <span className="item-name">
                        {item.food.name} x {item.quantity}
                      </span>
                      <span className="item-price">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {order.notes && (
                  <div className="order-notes">
                    <p>
                      <strong>Notes:</strong> {order.notes}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
