const express = require("express");
const User = require("../models/User");
const Order = require("../models/Order");
const Food = require("../models/Food");
const auth = require("../middleware/auth");

const router = express.Router();

// Simple admin middleware (you can enhance this with proper admin roles)
const adminAuth = (req, res, next) => {
  // For now, just use the auth middleware
  // In production, you'd check if user has admin role
  next();
};

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
// @access  Admin
router.get("/stats", [auth, adminAuth], async (req, res) => {
  try {
    // Get total users count
    const totalUsers = await User.countDocuments();

    // Get total orders count
    const totalOrders = await Order.countDocuments();

    // Get total revenue
    const revenueResult = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Get total food items
    const totalFoodItems = await Food.countDocuments();

    // Get recent orders count by status
    const ordersByStatus = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // Get monthly revenue for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          status: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.json({
      totalUsers,
      totalOrders,
      totalRevenue,
      totalFoodItems,
      ordersByStatus,
      monthlyRevenue,
    });
  } catch (error) {
    console.error("Get admin stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/orders
// @desc    Get all orders for admin
// @access  Admin
router.get("/orders", [auth, adminAuth], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    let filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate("user", "name email phone")
      .populate("items.food", "name price image")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalOrders = await Order.countDocuments(filter);

    res.json({
      orders,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        totalOrders,
        hasNextPage: page < Math.ceil(totalOrders / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get admin orders error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/admin/orders/:id/status
// @desc    Update order status
// @access  Admin
router.put("/orders/:id/status", [auth, adminAuth], async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "pending",
      "confirmed",
      "preparing",
      "out-for-delivery",
      "delivered",
      "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("user", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "Order status updated successfully", order });
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Admin
router.get("/users", [auth, adminAuth], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search;

    let filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalUsers = await User.countDocuments(filter);

    // Get order counts for each user
    const usersWithOrderCounts = await Promise.all(
      users.map(async (user) => {
        const orderCount = await Order.countDocuments({ user: user._id });
        const totalSpent = await Order.aggregate([
          { $match: { user: user._id, status: { $ne: "cancelled" } } },
          { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ]);

        return {
          ...user.toObject(),
          orderCount,
          totalSpent: totalSpent.length > 0 ? totalSpent[0].total : 0,
        };
      })
    );

    res.json({
      users: usersWithOrderCounts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        hasNextPage: page < Math.ceil(totalUsers / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get admin users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/foods
// @desc    Get all foods for admin (including unavailable)
// @access  Admin
router.get("/foods", [auth, adminAuth], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search;
    const category = req.query.category;

    let filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (category && category !== "all") {
      filter.category = category;
    }

    const foods = await Food.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalFoods = await Food.countDocuments(filter);

    res.json({
      foods,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalFoods / limit),
        totalFoods,
        hasNextPage: page < Math.ceil(totalFoods / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get admin foods error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/admin/foods
// @desc    Create new food item
// @access  Admin
router.post("/foods", [auth, adminAuth], async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      image,
      ingredients,
      isVegetarian,
      preparationTime,
    } = req.body;

    const food = new Food({
      name,
      description,
      price,
      category,
      image,
      ingredients,
      isVegetarian: isVegetarian || false,
      preparationTime: preparationTime || 15,
      isAvailable: true,
    });

    await food.save();

    res.status(201).json({
      message: "Food item created successfully",
      food,
    });
  } catch (error) {
    console.error("Create food error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/admin/foods/:id
// @desc    Update food item
// @access  Admin
router.put("/foods/:id", [auth, adminAuth], async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!food) {
      return res.status(404).json({ message: "Food item not found" });
    }

    res.json({
      message: "Food item updated successfully",
      food,
    });
  } catch (error) {
    console.error("Update food error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   DELETE /api/admin/foods/:id
// @desc    Delete food item
// @access  Admin
router.delete("/foods/:id", [auth, adminAuth], async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({ message: "Food item not found" });
    }

    res.json({ message: "Food item deleted successfully" });
  } catch (error) {
    console.error("Delete food error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
