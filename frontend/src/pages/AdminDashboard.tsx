import React, { useState, useEffect, useCallback } from "react";
import { useAdmin } from "../contexts/AdminContext";
import {
  adminService,
  AdminStats,
  AdminOrder,
  AdminUser,
  AdminFood,
} from "../services/adminService";
import "./AdminDashboard.css";

const AdminDashboard: React.FC = () => {
  const { admin, logout } = useAdmin();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalFoodItems: 0,
    ordersByStatus: [],
    monthlyRevenue: [],
  });
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [foods, setFoods] = useState<AdminFood[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [foodsLoading, setFoodsLoading] = useState(false);

  // Pagination states
  const [ordersPagination, setOrdersPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [usersPagination, setUsersPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [foodsPagination, setFoodsPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Filter states
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [foodSearchQuery, setFoodSearchQuery] = useState("");
  const [foodCategoryFilter, setFoodCategoryFilter] = useState("all");

  // Modal states
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [editingFood, setEditingFood] = useState<AdminFood | null>(null);
  const [foodForm, setFoodForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    isAvailable: true,
  });
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const statsData = await adminService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = useCallback(
    async (page: number = 1) => {
      try {
        setOrdersLoading(true);
        const response = await adminService.getOrders(
          page,
          20,
          orderStatusFilter
        );
        setOrders(response.data);
        setOrdersPagination(response.pagination);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setOrdersLoading(false);
      }
    },
    [orderStatusFilter]
  );

  const fetchUsers = useCallback(
    async (page: number = 1) => {
      try {
        setUsersLoading(true);
        const response = await adminService.getUsers(page, 20, userSearchQuery);
        setUsers(response.data);
        setUsersPagination(response.pagination);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setUsersLoading(false);
      }
    },
    [userSearchQuery]
  );

  const fetchFoods = useCallback(
    async (page: number = 1) => {
      try {
        setFoodsLoading(true);
        const response = await adminService.getFoods(
          page,
          20,
          foodSearchQuery,
          foodCategoryFilter
        );
        setFoods(response.data);
        setFoodsPagination(response.pagination);
      } catch (error) {
        console.error("Error fetching foods:", error);
      } finally {
        setFoodsLoading(false);
      }
    },
    [foodSearchQuery, foodCategoryFilter]
  );

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await adminService.updateOrderStatus(orderId, status);
      fetchOrders(ordersPagination.currentPage);
      fetchDashboardData(); // Refresh stats
    } catch (error) {
      console.error("Error updating order status:", error);
    }
  };

  const handleDeleteFood = async (foodId: string) => {
    if (window.confirm("Are you sure you want to delete this food item?")) {
      try {
        await adminService.deleteFood(foodId);
        fetchFoods(foodsPagination.currentPage);
        fetchDashboardData(); // Refresh stats
      } catch (error) {
        console.error("Error deleting food:", error);
      }
    }
  };

  const handleAddFood = () => {
    setEditingFood(null);
    setFoodForm({
      name: "",
      description: "",
      price: "",
      category: "",
      image: "",
      isAvailable: true,
    });
    setShowFoodModal(true);
  };

  const handleEditFood = (food: AdminFood) => {
    setEditingFood(food);
    setFoodForm({
      name: food.name,
      description: food.description,
      price: food.price.toString(),
      category: food.category,
      image: food.image,
      isAvailable: food.isAvailable,
    });
    setShowFoodModal(true);
  };

  const handleFoodFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const foodData = {
        ...foodForm,
        price: parseFloat(foodForm.price),
      };

      if (editingFood) {
        await adminService.updateFood(editingFood._id, foodData);
      } else {
        await adminService.createFood(foodData);
      }

      setShowFoodModal(false);
      fetchFoods(foodsPagination.currentPage);
      fetchDashboardData(); // Refresh stats
    } catch (error) {
      console.error("Error saving food:", error);
    }
  };

  const handleCloseModal = () => {
    setShowFoodModal(false);
    setEditingFood(null);
  };

  const handleViewOrder = (order: AdminOrder) => {
    setSelectedOrder(order);
    setShowOrderModal(true);
  };

  const handleCloseOrderModal = () => {
    setShowOrderModal(false);
    setSelectedOrder(null);
  };

  const handleViewUser = (user: AdminUser) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleCloseUserModal = () => {
    setShowUserModal(false);
    setSelectedUser(null);
  };

  // Effect to fetch data when tab changes
  useEffect(() => {
    if (activeTab === "orders") {
      fetchOrders();
    } else if (activeTab === "users") {
      fetchUsers();
    } else if (activeTab === "foods") {
      fetchFoods();
    }
  }, [activeTab, fetchOrders, fetchUsers, fetchFoods]);

  const handleLogout = () => {
    logout();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#ffa500";
      case "confirmed":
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

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="admin-header-content">
          <h1>Admin Dashboard</h1>
          <div className="admin-user-info">
            <span>Welcome, {admin?.username}</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="admin-content">
        <div className="admin-sidebar">
          <nav className="admin-nav">
            <button
              className={`nav-item ${
                activeTab === "dashboard" ? "active" : ""
              }`}
              onClick={() => setActiveTab("dashboard")}
            >
              📊 Dashboard
            </button>
            <button
              className={`nav-item ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >
              📦 Orders
            </button>
            <button
              className={`nav-item ${activeTab === "foods" ? "active" : ""}`}
              onClick={() => setActiveTab("foods")}
            >
              🍕 Food Items
            </button>
            <button
              className={`nav-item ${activeTab === "users" ? "active" : ""}`}
              onClick={() => setActiveTab("users")}
            >
              👥 Users
            </button>
          </nav>
        </div>

        <div className="admin-main">
          {activeTab === "dashboard" && (
            <div className="dashboard-content">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-info">
                    <h3>{stats.totalUsers}</h3>
                    <p>Total Users</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📦</div>
                  <div className="stat-info">
                    <h3>{stats.totalOrders}</h3>
                    <p>Total Orders</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">💰</div>
                  <div className="stat-info">
                    <h3>${stats.totalRevenue.toFixed(2)}</h3>
                    <p>Total Revenue</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🍕</div>
                  <div className="stat-info">
                    <h3>{stats.totalFoodItems}</h3>
                    <p>Food Items</p>
                  </div>
                </div>
              </div>

              <div className="recent-orders">
                <h2>Recent Orders</h2>
                <div className="orders-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order._id}>
                          <td>#{order._id}</td>
                          <td>{order.user.name}</td>
                          <td>${order.totalAmount.toFixed(2)}</td>
                          <td>
                            <span
                              className="status-badge"
                              style={{
                                backgroundColor: getStatusColor(order.status),
                              }}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className="orders-content">
              <div className="content-header">
                <h2>All Orders</h2>
                <div className="filters">
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => {
                      setOrderStatusFilter(e.target.value);
                      fetchOrders(1);
                    }}
                    className="status-filter"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="preparing">Preparing</option>
                    <option value="out-for-delivery">Out for Delivery</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button
                    onClick={() => fetchOrders(1)}
                    className="refresh-btn"
                  >
                    Refresh
                  </button>
                </div>
              </div>

              {ordersLoading ? (
                <div className="loading">Loading orders...</div>
              ) : (
                <>
                  <div className="orders-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order._id}>
                            <td>#{order._id.slice(-6)}</td>
                            <td>
                              <div>
                                <div>{order.user.name}</div>
                                <div className="customer-email">
                                  {order.user.email}
                                </div>
                              </div>
                            </td>
                            <td>
                              {order.items.map((item, index) => (
                                <div key={index} className="order-item">
                                  {item.food.name} x{item.quantity}
                                </div>
                              ))}
                            </td>
                            <td>${order.totalAmount.toFixed(2)}</td>
                            <td>
                              <div
                                className={`status-badge status-${order.status}`}
                                style={{
                                  backgroundColor: getStatusColor(order.status),
                                }}
                              >
                                {order.status
                                  .replace("-", " ")
                                  .replace(/\b\w/g, (l) => l.toUpperCase())}
                              </div>
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleUpdateOrderStatus(
                                    order._id,
                                    e.target.value
                                  )
                                }
                                className="status-select"
                                style={{
                                  backgroundColor: getStatusColor(order.status),
                                  marginTop: "5px",
                                }}
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="preparing">Preparing</option>
                                <option value="out-for-delivery">
                                  Out for Delivery
                                </option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td>
                              {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                            <td>
                              <button
                                className="action-btn view-btn"
                                onClick={() => handleViewOrder(order)}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <div className="pagination">
                    <button
                      onClick={() =>
                        fetchOrders(ordersPagination.currentPage - 1)
                      }
                      disabled={!ordersPagination.hasPrevPage}
                      className="pagination-btn"
                    >
                      Previous
                    </button>
                    <span>
                      Page {ordersPagination.currentPage} of{" "}
                      {ordersPagination.totalPages}
                    </span>
                    <button
                      onClick={() =>
                        fetchOrders(ordersPagination.currentPage + 1)
                      }
                      disabled={!ordersPagination.hasNextPage}
                      className="pagination-btn"
                    >
                      Next
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "foods" && (
            <div className="foods-content">
              <div className="content-header">
                <h2>Food Items</h2>
                <div className="filters">
                  <input
                    type="text"
                    placeholder="Search foods..."
                    value={foodSearchQuery}
                    onChange={(e) => setFoodSearchQuery(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        fetchFoods(1);
                      }
                    }}
                    className="search-input"
                  />
                  <select
                    value={foodCategoryFilter}
                    onChange={(e) => {
                      setFoodCategoryFilter(e.target.value);
                      fetchFoods(1);
                    }}
                    className="category-filter"
                  >
                    <option value="all">All Categories</option>
                    <option value="pizza">Pizza</option>
                    <option value="burger">Burger</option>
                    <option value="pasta">Pasta</option>
                    <option value="chinese">Chinese</option>
                    <option value="indian">Indian</option>
                    <option value="salad">Salad</option>
                    <option value="dessert">Dessert</option>
                    <option value="beverage">Beverage</option>
                  </select>
                  <button onClick={() => fetchFoods(1)} className="search-btn">
                    Search
                  </button>
                  <button className="add-btn" onClick={handleAddFood}>
                    Add New Food
                  </button>
                </div>
              </div>

              {foodsLoading ? (
                <div className="loading">Loading foods...</div>
              ) : (
                <>
                  <div className="foods-grid">
                    {foods.map((food) => (
                      <div key={food._id} className="food-card">
                        <img
                          src={food.image}
                          alt={food.name}
                          className="food-image"
                        />
                        <div className="food-info">
                          <h3>{food.name}</h3>
                          <p className="food-description">{food.description}</p>
                          <div className="food-details">
                            <span className="food-price">${food.price}</span>
                            <span
                              className={`food-status ${
                                food.isAvailable ? "available" : "unavailable"
                              }`}
                            >
                              {food.isAvailable ? "Available" : "Unavailable"}
                            </span>
                          </div>
                          <div className="food-actions">
                            <button
                              className="action-btn edit-btn"
                              onClick={() => handleEditFood(food)}
                            >
                              Edit
                            </button>
                            <button
                              className="action-btn delete-btn"
                              onClick={() => handleDeleteFood(food._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  <div className="pagination">
                    <button
                      onClick={() =>
                        fetchFoods(foodsPagination.currentPage - 1)
                      }
                      disabled={!foodsPagination.hasPrevPage}
                      className="pagination-btn"
                    >
                      Previous
                    </button>
                    <span>
                      Page {foodsPagination.currentPage} of{" "}
                      {foodsPagination.totalPages}
                    </span>
                    <button
                      onClick={() =>
                        fetchFoods(foodsPagination.currentPage + 1)
                      }
                      disabled={!foodsPagination.hasNextPage}
                      className="pagination-btn"
                    >
                      Next
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "users" && (
            <div className="users-content">
              <div className="content-header">
                <h2>Users Management</h2>
                <div className="filters">
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="search-input"
                  />
                  <button
                    onClick={() => {
                      fetchUsers(1);
                    }}
                    className="search-btn"
                  >
                    Search
                  </button>
                </div>
              </div>

              {usersLoading ? (
                <div className="loading">Loading users...</div>
              ) : (
                <>
                  <div className="users-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Orders</th>
                          <th>Total Spent</th>
                          <th>Joined</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr key={user._id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.phone || "N/A"}</td>
                            <td>{user.orderCount}</td>
                            <td>${user.totalSpent.toFixed(2)}</td>
                            <td>
                              {new Date(user.createdAt).toLocaleDateString()}
                            </td>
                            <td>
                              <button
                                className="action-btn view-btn"
                                onClick={() => handleViewUser(user)}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <div className="pagination">
                    <button
                      onClick={() =>
                        fetchUsers(usersPagination.currentPage - 1)
                      }
                      disabled={!usersPagination.hasPrevPage}
                      className="pagination-btn"
                    >
                      Previous
                    </button>
                    <span>
                      Page {usersPagination.currentPage} of{" "}
                      {usersPagination.totalPages}
                    </span>
                    <button
                      onClick={() =>
                        fetchUsers(usersPagination.currentPage + 1)
                      }
                      disabled={!usersPagination.hasNextPage}
                      className="pagination-btn"
                    >
                      Next
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Food Modal */}
      {showFoodModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingFood ? "Edit Food Item" : "Add New Food Item"}</h2>
              <button className="close-btn" onClick={handleCloseModal}>
                ×
              </button>
            </div>
            <form onSubmit={handleFoodFormSubmit} className="food-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Name</label>
                  <input
                    type="text"
                    id="name"
                    value={foodForm.name}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <select
                    id="category"
                    value={foodForm.category}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, category: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="pizza">Pizza</option>
                    <option value="burger">Burger</option>
                    <option value="pasta">Pasta</option>
                    <option value="chinese">Chinese</option>
                    <option value="indian">Indian</option>
                    <option value="salad">Salad</option>
                    <option value="dessert">Dessert</option>
                    <option value="beverage">Beverage</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={foodForm.description}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, description: e.target.value })
                  }
                  rows={3}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Price ($)</label>
                  <input
                    type="number"
                    id="price"
                    step="0.01"
                    value={foodForm.price}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, price: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="isAvailable">
                    <input
                      type="checkbox"
                      id="isAvailable"
                      checked={foodForm.isAvailable}
                      onChange={(e) =>
                        setFoodForm({
                          ...foodForm,
                          isAvailable: e.target.checked,
                        })
                      }
                    />
                    Available
                  </label>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="image">Image URL</label>
                <input
                  type="url"
                  id="image"
                  value={foodForm.image}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, image: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="cancel-btn"
                >
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingFood ? "Update" : "Add"} Food Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {showOrderModal && selectedOrder && (
        <div className="modal-overlay" onClick={handleCloseOrderModal}>
          <div
            className="modal-content order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Order Details - #{selectedOrder._id.slice(-6)}</h2>
              <button className="close-btn" onClick={handleCloseOrderModal}>
                ×
              </button>
            </div>
            <div className="order-details">
              <div className="order-info-section">
                <h3>Customer Information</h3>
                <div className="info-grid">
                  <div>
                    <strong>Name:</strong> {selectedOrder.user.name}
                  </div>
                  <div>
                    <strong>Email:</strong> {selectedOrder.user.email}
                  </div>
                  {selectedOrder.user.phone && (
                    <div>
                      <strong>Phone:</strong> {selectedOrder.user.phone}
                    </div>
                  )}
                  <div>
                    <strong>Order Date:</strong>{" "}
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="order-info-section">
                <h3>Delivery Address</h3>
                <div className="address-info">
                  <p>
                    {selectedOrder.deliveryAddress.street}
                    <br />
                    {selectedOrder.deliveryAddress.city},{" "}
                    {selectedOrder.deliveryAddress.state}{" "}
                    {selectedOrder.deliveryAddress.zipCode}
                    <br />
                    {selectedOrder.deliveryAddress.country}
                  </p>
                </div>
              </div>

              <div className="order-info-section">
                <h3>Order Items</h3>
                <div className="order-items-list">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="order-item-detail">
                      <img
                        src={item.food.image}
                        alt={item.food.name}
                        className="item-image"
                      />
                      <div className="item-info">
                        <h4>{item.food.name}</h4>
                        <p>Quantity: {item.quantity}</p>
                        <p>Price: ${item.price.toFixed(2)} each</p>
                        <p>
                          <strong>
                            Subtotal: ${(item.price * item.quantity).toFixed(2)}
                          </strong>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="order-info-section">
                <h3>Order Summary</h3>
                <div className="order-summary">
                  <div className="summary-row">
                    <span>Total Amount:</span>
                    <span>
                      <strong>${selectedOrder.totalAmount.toFixed(2)}</strong>
                    </span>
                  </div>
                  <div className="summary-row">
                    <span>Status:</span>
                    <span
                      className={`status-badge status-${selectedOrder.status}`}
                      style={{
                        backgroundColor: getStatusColor(selectedOrder.status),
                      }}
                    >
                      {selectedOrder.status
                        .replace("-", " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                    </span>
                  </div>
                  {selectedOrder.estimatedDeliveryTime && (
                    <div className="summary-row">
                      <span>Estimated Delivery:</span>
                      <span>
                        {new Date(
                          selectedOrder.estimatedDeliveryTime
                        ).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {selectedOrder.notes && (
                    <div className="summary-row">
                      <span>Notes:</span>
                      <span>{selectedOrder.notes}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <div className="modal-overlay" onClick={handleCloseUserModal}>
          <div
            className="modal-content user-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>User Details - {selectedUser.name}</h2>
              <button className="close-btn" onClick={handleCloseUserModal}>
                ×
              </button>
            </div>
            <div className="user-details">
              <div className="user-info-section">
                <h3>Personal Information</h3>
                <div className="info-grid">
                  <div>
                    <strong>Full Name:</strong> {selectedUser.name}
                  </div>
                  <div>
                    <strong>Email:</strong> {selectedUser.email}
                  </div>
                  <div>
                    <strong>Phone:</strong>{" "}
                    {selectedUser.phone || "Not provided"}
                  </div>
                  <div>
                    <strong>Member Since:</strong>{" "}
                    {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="user-info-section">
                <h3>Order Statistics</h3>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-number">{selectedUser.orderCount}</div>
                    <div className="stat-label">Total Orders</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-number">
                      ${selectedUser.totalSpent.toFixed(2)}
                    </div>
                    <div className="stat-label">Total Spent</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-number">
                      $
                      {selectedUser.orderCount > 0
                        ? (
                            selectedUser.totalSpent / selectedUser.orderCount
                          ).toFixed(2)
                        : "0.00"}
                    </div>
                    <div className="stat-label">Average Order</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
