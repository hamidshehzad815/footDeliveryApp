const express = require("express");
const Food = require("../models/Food");
const auth = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/foods
// @desc    Get all food items
// @access  Public
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const { category, search, isVegetarian, sortBy } = req.query;

    // Build filter object
    const filter = { isAvailable: true };

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (isVegetarian === "true") {
      filter.isVegetarian = true;
    }

    // Build sort object
    let sort = { createdAt: -1 };
    if (sortBy === "price-low") {
      sort = { price: 1 };
    } else if (sortBy === "price-high") {
      sort = { price: -1 };
    } else if (sortBy === "rating") {
      sort = { rating: -1 };
    } else if (sortBy === "name") {
      sort = { name: 1 };
    }

    const foods = await Food.find(filter).sort(sort).skip(skip).limit(limit);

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
    console.error("Get foods error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/foods/:id
// @desc    Get single food item
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ message: "Food item not found" });
    }

    res.json(food);
  } catch (error) {
    console.error("Get food error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/foods/categories/list
// @desc    Get all food categories
// @access  Public
router.get("/categories/list", async (req, res) => {
  try {
    const categories = await Food.distinct("category");
    res.json(categories);
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
