const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Food = require("./models/Food");

dotenv.config();

const testFoods = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/foodDelivery"
    );
    console.log("Connected to MongoDB");

    const foods = await Food.find();
    console.log(`Found ${foods.length} food items in database:`);

    foods.forEach((food, index) => {
      console.log(
        `${index + 1}. ${food.name} - $${food.price} (${food.category})`
      );
    });

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
};

testFoods();
