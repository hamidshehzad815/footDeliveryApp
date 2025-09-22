import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const Home: React.FC = () => {
  return (
    <div className="home-container">
      <section className="hero">
        <div className="hero-content">
          <h1>Delicious Food Delivered to Your Door</h1>
          <p>
            Order from your favorite restaurants and enjoy fresh, hot meals
            delivered quickly to your location.
          </p>
          <div className="hero-buttons">
            <Link to="/food" className="btn-primary">
              Order Now
            </Link>
            <Link to="/register" className="btn-secondary">
              Sign Up
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <div className="food-placeholder">
            <span>🍕 🍔 🍜 🍰</span>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>Why Choose Us?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🚀</div>
              <h3>Fast Delivery</h3>
              <p>Get your food delivered in 30-45 minutes or less</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🍽️</div>
              <h3>Quality Food</h3>
              <p>Fresh ingredients and delicious meals from top restaurants</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💳</div>
              <h3>Secure Payment</h3>
              <p>Safe and secure payment processing for your orders</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Easy Ordering</h3>
              <p>Simple and intuitive interface for hassle-free ordering</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container">
          <h2>Ready to Order?</h2>
          <p>Browse our menu and place your order today!</p>
          <Link to="/food" className="btn-primary">
            Browse Menu
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
