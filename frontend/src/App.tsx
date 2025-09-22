import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { AdminProvider } from "./contexts/AdminContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./components/Profile";
import Orders from "./components/Orders";
import Food from "./components/Food";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import OrderSuccess from "./components/OrderSuccess";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import PrivateRoute from "./components/PrivateRoute";
import AdminRoute from "./components/AdminRoute";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AdminProvider>
          <Router>
            <div className="App">
              <Routes>
                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin/dashboard"
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  }
                />

                {/* Regular App Routes */}
                <Route
                  path="/*"
                  element={
                    <>
                      <Header />
                      <main className="main-content">
                        <Routes>
                          <Route path="/" element={<Home />} />
                          <Route path="/login" element={<Login />} />
                          <Route path="/register" element={<Register />} />
                          <Route path="/food" element={<Food />} />
                          <Route path="/cart" element={<Cart />} />
                          <Route
                            path="/profile"
                            element={
                              <PrivateRoute>
                                <Profile />
                              </PrivateRoute>
                            }
                          />
                          <Route
                            path="/orders"
                            element={
                              <PrivateRoute>
                                <Orders />
                              </PrivateRoute>
                            }
                          />
                          <Route
                            path="/checkout"
                            element={
                              <PrivateRoute>
                                <Checkout />
                              </PrivateRoute>
                            }
                          />
                          <Route
                            path="/order-success"
                            element={
                              <PrivateRoute>
                                <OrderSuccess />
                              </PrivateRoute>
                            }
                          />
                        </Routes>
                      </main>
                      <Footer />
                    </>
                  }
                />
              </Routes>
            </div>
          </Router>
        </AdminProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
