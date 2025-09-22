const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ["card", "cash", "wallet"],
      default: "card",
    },
    cardDetails: {
      cardNumber: {
        type: String,
        required: function () {
          return this.paymentMethod === "card";
        },
      },
      cardHolderName: {
        type: String,
        required: function () {
          return this.paymentMethod === "card";
        },
      },
      expiryMonth: {
        type: String,
        required: function () {
          return this.paymentMethod === "card";
        },
      },
      expiryYear: {
        type: String,
        required: function () {
          return this.paymentMethod === "card";
        },
      },
      cvv: {
        type: String,
        required: function () {
          return this.paymentMethod === "card";
        },
      },
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    transactionId: {
      type: String,
      unique: true,
    },
    processedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Generate transaction ID before saving
paymentSchema.pre("save", function (next) {
  if (!this.transactionId) {
    this.transactionId =
      "TXN_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
  }
  next();
});

module.exports = mongoose.model("Payment", paymentSchema);
