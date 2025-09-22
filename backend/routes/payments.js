const express = require("express");
const { body, validationResult } = require("express-validator");
const Payment = require("../models/Payment");
const Order = require("../models/Order");
const auth = require("../middleware/auth");

const router = express.Router();

// @route   POST /api/payments/process
// @desc    Process payment for an order
// @access  Private
router.post(
  "/process",
  [
    auth,
    body("orderId").isMongoId().withMessage("Invalid order ID"),
    body("paymentMethod")
      .isIn(["card", "cash", "wallet"])
      .withMessage("Invalid payment method"),
    body("cardDetails.cardNumber")
      .if(body("paymentMethod").equals("card"))
      .notEmpty()
      .isLength({ min: 13, max: 19 })
      .withMessage("Valid card number is required"),
    body("cardDetails.cardHolderName")
      .if(body("paymentMethod").equals("card"))
      .notEmpty()
      .withMessage("Card holder name is required"),
    body("cardDetails.expiryMonth")
      .if(body("paymentMethod").equals("card"))
      .isInt({ min: 1, max: 12 })
      .withMessage("Valid expiry month is required"),
    body("cardDetails.expiryYear")
      .if(body("paymentMethod").equals("card"))
      .isInt({ min: new Date().getFullYear() })
      .withMessage("Valid expiry year is required"),
    body("cardDetails.cvv")
      .if(body("paymentMethod").equals("card"))
      .isLength({ min: 3, max: 4 })
      .withMessage("Valid CVV is required"),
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

      const { orderId, paymentMethod, cardDetails } = req.body;

      // Find the order
      const order = await Order.findOne({
        _id: orderId,
        user: req.user.id,
      });

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Check if order is already paid
      if (order.paymentStatus === "completed") {
        return res.status(400).json({ message: "Order is already paid" });
      }

      // Check if order is cancelled
      if (order.status === "cancelled") {
        return res
          .status(400)
          .json({ message: "Cannot process payment for cancelled order" });
      }

      // Simulate payment processing delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Simulate payment success (in real app, this would integrate with payment gateway)
      const paymentSuccess = Math.random() > 0.1; // 90% success rate for simulation

      let payment;

      if (paymentSuccess) {
        // Create payment record
        payment = new Payment({
          order: order._id,
          user: req.user.id,
          amount: order.totalAmount,
          paymentMethod,
          status: "completed",
          processedAt: new Date(),
        });

        // Add card details if payment method is card
        if (paymentMethod === "card" && cardDetails) {
          // In a real application, you would NEVER store full card details
          // This is only for simulation purposes
          // Typically, you'd use tokenization and store only the last 4 digits
          payment.cardDetails = {
            cardNumber: `****-****-****-${cardDetails.cardNumber.slice(-4)}`, // Only store last 4 digits
            cardHolderName: cardDetails.cardHolderName,
            expiryMonth: cardDetails.expiryMonth,
            expiryYear: cardDetails.expiryYear,
            // Never store CVV in production
            cvv: "***",
          };
        }

        await payment.save();

        // Update order payment status
        order.paymentStatus = "completed";
        order.status = "confirmed";
        await order.save();

        res.json({
          message: "Payment processed successfully",
          payment: {
            id: payment._id,
            transactionId: payment.transactionId,
            amount: payment.amount,
            status: payment.status,
            processedAt: payment.processedAt,
          },
          order: {
            id: order._id,
            status: order.status,
            paymentStatus: order.paymentStatus,
          },
        });
      } else {
        // Payment failed
        payment = new Payment({
          order: order._id,
          user: req.user.id,
          amount: order.totalAmount,
          paymentMethod,
          status: "failed",
          processedAt: new Date(),
        });

        await payment.save();

        // Update order payment status
        order.paymentStatus = "failed";
        await order.save();

        res.status(400).json({
          message: "Payment processing failed. Please try again.",
          payment: {
            id: payment._id,
            transactionId: payment.transactionId,
            status: payment.status,
            processedAt: payment.processedAt,
          },
        });
      }
    } catch (error) {
      console.error("Process payment error:", error);
      res
        .status(500)
        .json({ message: "Server error during payment processing" });
    }
  }
);

// @route   GET /api/payments/order/:orderId
// @desc    Get payment details for an order
// @access  Private
router.get("/order/:orderId", auth, async (req, res) => {
  try {
    const payment = await Payment.findOne({
      order: req.params.orderId,
      user: req.user.id,
    }).populate("order", "totalAmount status");

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json(payment);
  } catch (error) {
    console.error("Get payment error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/payments/history
// @desc    Get user's payment history
// @access  Private
router.get("/history", auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const payments = await Payment.find({ user: req.user.id })
      .populate("order", "totalAmount status createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPayments = await Payment.countDocuments({ user: req.user.id });

    res.json({
      payments,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPayments / limit),
        totalPayments,
        hasNextPage: page < Math.ceil(totalPayments / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get payment history error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
