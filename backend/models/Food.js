const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "appetizer",
        "main-course",
        "dessert",
        "beverage",
        "salad",
        "pizza",
        "burger",
        "pasta",
        "chinese",
        "indian",
      ],
    },
    image: {
      type: String,
      default: "",
    },
    ingredients: [
      {
        type: String,
        trim: true,
      },
    ],
    isVegetarian: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    preparationTime: {
      type: Number, // in minutes
      default: 30,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Food", foodSchema);
