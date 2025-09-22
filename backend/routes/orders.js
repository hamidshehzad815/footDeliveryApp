const express = require("express");
const { body, validationResult } = require("express-validator");
const Order = require("../models/Order");
const Food = require("../models/Food");
const auth = require("../middleware/auth");

const router = express.Router();

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post(
  "/",
  [
    auth,
    body("items")
      .isArray({ min: 1 })
      .withMessage("Items must be a non-empty array"),
    body("items.*.food").isMongoId().withMessage("Invalid food ID"),
    body("items.*.quantity")
      .isInt({ min: 1 })
      .withMessage("Quantity must be at least 1"),
    body("deliveryAddress.street")
      .notEmpty()
      .withMessage("Street address is required"),
    body("deliveryAddress.city").notEmpty().withMessage("City is required"),
    body("deliveryAddress.state").notEmpty().withMessage("State is required"),
    body("deliveryAddress.zipCode")
      .notEmpty()
      .withMessage("Zip code is required"),
    body("deliveryAddress.country")
      .notEmpty()
      .withMessage("Country is required"),
  ],
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: "Validation errors",
          errors: errors.array(),
        });
      }

      const { items, deliveryAddress, notes, paymentMethod } = req.body;

      // Validate and calculate order details
      let totalAmount = 0;
      const orderItems = [];

      for (const item of items) {
        const food = await Food.findById(item.food);
        if (!food) {
          return res.status(400).json({
            message: `Food item with ID ${item.food} not found`,
          });
        }

        if (!food.isAvailable) {
          return res.status(400).json({
            message: `${food.name} is currently not available`,
          });
        }

        const itemTotal = food.price * item.quantity;
        totalAmount += itemTotal;

        orderItems.push({
          food: food._id,
          quantity: item.quantity,
          price: food.price,
        });
      }

      // Calculate estimated delivery time (30-60 minutes from now)
      const estimatedDeliveryTime = new Date();
      estimatedDeliveryTime.setMinutes(
        estimatedDeliveryTime.getMinutes() + 30 + Math.floor(Math.random() * 30)
      );

      // Create order
      const order = new Order({
        user: req.user.id,
        items: orderItems,
        totalAmount,
        deliveryAddress,
        notes,
        paymentMethod: paymentMethod || "card",
        estimatedDeliveryTime,
      });

      await order.save();

      // Populate the order with food details before returning
      await order.populate("items.food", "name price image");

      res.status(201).json({
        message: "Order created successfully",
        order,
      });
    } catch (error) {
      console.error("Create order error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const orders = await Order.find({ user: req.user.id })
      .populate("items.food", "name price image")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalOrders = await Order.countDocuments({ user: req.user.id });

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
    console.error("Get orders error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate("items.food", "name price image description");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel an order
// @access  Private
router.put("/:id/cancel", auth, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Only allow cancellation if order is pending or confirmed
    if (!["pending", "confirmed"].includes(order.status)) {
      return res.status(400).json({
        message: "Order cannot be cancelled at this stage",
      });
    }

    order.status = "cancelled";
    await order.save();

    res.json({
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
