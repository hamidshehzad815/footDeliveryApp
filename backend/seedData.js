const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Food = require("./models/Food");

// Load environment variables
dotenv.config();

const sampleFoods = [
  {
    name: "Margherita Pizza",
    description: "Classic pizza with fresh tomatoes, mozzarella, and basil",
    price: 12.99,
    category: "pizza",
    image:
      "https://img.kidspot.com.au/IYMb6gix/w643-h428-cfill-q90/kk/2023/06/oonis-classic-margherita-pizza-608614-1.jpg",
    ingredients: ["tomatoes", "mozzarella", "basil", "olive oil"],
    isVegetarian: true,
    isAvailable: true,
    rating: 4.5,
    preparationTime: 25,
  },
  {
    name: "Pepperoni Pizza",
    description: "Traditional pizza topped with pepperoni and cheese",
    price: 14.99,
    category: "pizza",
    image:
      "https://static.wixstatic.com/media/597497_39dfa709d3d845eeaf43eb692e93b31b~mv2.jpg/v1/fill/w_1500,h_944,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/Image-empty-state.jpg",
    ingredients: ["pepperoni", "mozzarella", "tomato sauce"],
    isVegetarian: false,
    isAvailable: true,
    rating: 4.7,
    preparationTime: 25,
  },
  {
    name: "Chicken Burger",
    description: "Juicy grilled chicken breast with lettuce, tomato, and mayo",
    price: 9.99,
    category: "burger",
    image:
      "https://www.ajinomoto.com.my/sites/default/files/content/recipe/image/2022-10/Crispy-Chicken-Burger-new.jpg",
    ingredients: ["chicken breast", "lettuce", "tomato", "mayonnaise", "bun"],
    isVegetarian: false,
    isAvailable: true,
    rating: 4.3,
    preparationTime: 15,
  },
  {
    name: "Veggie Burger",
    description: "Plant-based patty with fresh vegetables and avocado",
    price: 8.99,
    category: "burger",
    image:
      "https://img.freepik.com/free-photo/front-view-vegetarian-burger-counter-with-tomatoes_23-2148784525.jpg?semt=ais_incoming&w=740&q=80",
    ingredients: ["veggie patty", "avocado", "lettuce", "tomato", "bun"],
    isVegetarian: true,
    isAvailable: true,
    rating: 4.1,
    preparationTime: 15,
  },
  {
    name: "Chicken Alfredo Pasta",
    description: "Creamy pasta with grilled chicken and parmesan cheese",
    price: 13.99,
    category: "pasta",
    image:
      "https://media.istockphoto.com/id/506916161/photo/homemade-fettucini-aflredo-pasta.jpg?s=612x612&w=0&k=20&c=Pa3dwlsqnPfOKgldMXuHVy5Aqmtbp8wThbj6V_4u5us=",
    ingredients: ["pasta", "chicken", "alfredo sauce", "parmesan"],
    isVegetarian: false,
    isAvailable: true,
    rating: 4.6,
    preparationTime: 20,
  },
  {
    name: "Vegetable Stir Fry",
    description: "Fresh mixed vegetables stir-fried with garlic and ginger",
    price: 10.99,
    category: "chinese",
    image:
      "https://kristineskitchenblog.com/wp-content/uploads/2024/01/vegetable-stir-fry-22-3.jpg",
    ingredients: ["broccoli", "carrots", "bell peppers", "garlic", "ginger"],
    isVegetarian: true,
    isAvailable: true,
    rating: 4.2,
    preparationTime: 12,
  },
  {
    name: "Caesar Salad",
    description: "Crisp romaine lettuce with caesar dressing and croutons",
    price: 7.99,
    category: "salad",
    image:
      "https://media.istockphoto.com/id/534139231/photo/healthy-grilled-chicken-caesar-salad.jpg?s=612x612&w=0&k=20&c=TR_sE5S5ChmjFywg3dh_J5V_ha-BcwgTU26BvsgbsjY=",
    ingredients: ["romaine lettuce", "caesar dressing", "croutons", "parmesan"],
    isVegetarian: true,
    isAvailable: true,
    rating: 4.0,
    preparationTime: 8,
  },
  {
    name: "Butter Chicken",
    description: "Tender chicken in rich tomato and cream sauce",
    price: 15.99,
    category: "indian",
    image:
      "https://t3.ftcdn.net/jpg/06/01/41/66/360_F_601416673_Tn9dqtXuujNiavuJnNNspgcDezsStYpD.jpg",
    ingredients: ["chicken", "tomatoes", "cream", "spices", "rice"],
    isVegetarian: false,
    isAvailable: true,
    rating: 4.8,
    preparationTime: 30,
  },
  {
    name: "Chocolate Cake",
    description: "Rich chocolate cake with chocolate frosting",
    price: 5.99,
    category: "dessert",
    image:
      "https://media.istockphoto.com/id/1370520449/photo/slice-of-chocolate-cake-with-glaze.jpg?s=612x612&w=0&k=20&c=KK-h7w4l0FNA0YMWvkr1X8UrAAB77z0f5tTByBYgReM=",
    ingredients: ["chocolate", "flour", "eggs", "butter", "sugar"],
    isVegetarian: true,
    isAvailable: true,
    rating: 4.4,
    preparationTime: 5,
  },
  {
    name: "Fresh Orange Juice",
    description: "Freshly squeezed orange juice",
    price: 3.99,
    category: "beverage",
    image:
      "https://images.unsplash.com/photo-1600271886742-f049cd451bba?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8b3JhbmdlJTIwanVpY2V8ZW58MHx8MHx8fDA%3D",
    ingredients: ["fresh oranges"],
    isVegetarian: true,
    isAvailable: true,
    rating: 4.3,
    preparationTime: 3,
  },
  {
    name: "Chicken Wings",
    description: "Spicy buffalo chicken wings with ranch dip",
    price: 11.99,
    category: "appetizer",
    image:
      "https://media.istockphoto.com/id/835903320/photo/baked-chicken-wings-with-sesame-seeds-and-sweet-chili-sauce-on-white-wooden-board.jpg?s=612x612&w=0&k=20&c=SH8ZCkEKuWD_wxulpntIJ0uD4yRnUf9UXovQwSwrmmA=",
    ingredients: ["chicken wings", "buffalo sauce", "ranch dressing"],
    isVegetarian: false,
    isAvailable: true,
    rating: 4.5,
    preparationTime: 18,
  },
  {
    name: "Fish Tacos",
    description: "Grilled fish with cabbage slaw and lime crema",
    price: 12.99,
    category: "main-course",
    image:
      "https://media.istockphoto.com/id/1200136076/photo/shrimp-street-tacos.jpg?s=612x612&w=0&k=20&c=QSliAiLbFEmF7WPN69yEc-weAInG6A4GquGxaGEgBzE=",
    ingredients: ["fish", "cabbage", "lime", "tortillas", "crema"],
    isVegetarian: false,
    isAvailable: true,
    rating: 4.4,
    preparationTime: 20,
  },
];

const seedDatabase = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing food data
    await Food.deleteMany({});
    console.log("Cleared existing food data");

    // Insert sample data
    await Food.insertMany(sampleFoods);
    console.log("Sample food data inserted successfully");

    console.log(`Inserted ${sampleFoods.length} food items`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

// Auto-seed function for server startup (doesn't clear existing data)
const autoSeedDatabase = async () => {
  try {
    // Check if foods already exist
    const existingFoods = await Food.countDocuments();

    if (existingFoods === 0) {
      console.log("No foods found in database. Auto-seeding...");

      // Insert sample data
      await Food.insertMany(sampleFoods);
      console.log(`✅ Auto-seeded ${sampleFoods.length} food items`);
    } else {
      console.log(`✅ Database already contains ${existingFoods} food items`);
    }
  } catch (error) {
    console.error("❌ Error auto-seeding database:", error);
  }
};

// Run manual seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, autoSeedDatabase, sampleFoods };
