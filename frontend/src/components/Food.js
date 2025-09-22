import React, { useState, useEffect, useContext } from "react";
import { CartContext } from "../contexts/CartContext";
import api from "../services/api";
import "./Food.css";

const Food = () => {
  const { addToCart } = useContext(CartContext);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [isVegetarian, setIsVegetarian] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();

        if (selectedCategory) params.append("category", selectedCategory);
        if (searchTerm) params.append("search", searchTerm);
        if (sortBy) params.append("sortBy", sortBy);
        if (isVegetarian) params.append("isVegetarian", "true");
        params.append("page", currentPage);
        params.append("limit", "12");

        const response = await api.get(`/foods?${params.toString()}`);
        setFoods(response.data.foods);
        setPagination(response.data.pagination);
      } catch (error) {
        console.error("Error fetching foods:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFoods();
  }, [selectedCategory, searchTerm, sortBy, isVegetarian, currentPage]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchFoods = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (selectedCategory) params.append("category", selectedCategory);
      if (searchTerm) params.append("search", searchTerm);
      if (sortBy) params.append("sortBy", sortBy);
      if (isVegetarian) params.append("isVegetarian", "true");
      params.append("page", currentPage);
      params.append("limit", "12");

      const response = await api.get(`/foods?${params.toString()}`);
      setFoods(response.data.foods);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Error fetching foods:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get("/foods/categories/list");
      setCategories(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleAddToCart = (food) => {
    addToCart(food, 1);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchFoods();
  };

  const resetFilters = () => {
    setSelectedCategory("");
    setSearchTerm("");
    setSortBy("");
    setIsVegetarian(false);
    setCurrentPage(1);
  };

  return (
    <div className="food-container">
      <div className="food-header">
        <h1>Our Menu</h1>
        <p>Delicious food delivered to your doorstep</p>
      </div>

      <div className="food-filters">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search for food..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="filter-controls">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() +
                  category.slice(1).replace("-", " ")}
              </option>
            ))}
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="">Sort By</option>
            <option value="name">Name</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Rating</option>
          </select>

          <label className="vegetarian-filter">
            <input
              type="checkbox"
              checked={isVegetarian}
              onChange={(e) => setIsVegetarian(e.target.checked)}
            />
            Vegetarian Only
          </label>

          <button type="button" className="reset-btn" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading delicious food...</div>
      ) : (
        <>
          <div className="food-grid">
            {foods.map((food) => (
              <div key={food._id} className="food-card">
                <div className="food-image">
                  {food.image ? (
                    <img
                      src={food.image}
                      alt={food.name}
                      onError={(e) => {
                        console.log("Image failed to load:", food.image);
                        // Try to load a placeholder image
                        e.target.src = `https://via.placeholder.com/400x300/f0f0f0/666666?text=${encodeURIComponent(
                          food.name
                        )}`;
                        e.target.onerror = () => {
                          // If placeholder also fails, hide image and show fallback
                          e.target.style.display = "none";
                          e.target.nextElementSibling.style.display = "flex";
                        };
                      }}
                    />
                  ) : null}
                  <div
                    className="no-image"
                    style={{ display: food.image ? "none" : "flex" }}
                  >
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "2rem", marginBottom: "8px" }}>
                        🍽️
                      </div>
                      <div>{food.name}</div>
                    </div>
                  </div>
                  {food.isVegetarian && (
                    <span className="vegetarian-badge">🌱</span>
                  )}
                </div>

                <div className="food-info">
                  <h3>{food.name}</h3>
                  <p className="food-description">{food.description}</p>

                  <div className="food-details">
                    <span className="food-category">
                      {food.category.replace("-", " ")}
                    </span>
                    <span className="prep-time">
                      🕐 {food.preparationTime} min
                    </span>
                  </div>

                  {food.rating > 0 && (
                    <div className="food-rating">
                      {"⭐".repeat(Math.floor(food.rating))}
                      <span>({food.rating.toFixed(1)})</span>
                    </div>
                  )}

                  <div className="food-footer">
                    <span className="food-price">${food.price.toFixed(2)}</span>
                    <button
                      className="add-to-cart-btn"
                      onClick={() => handleAddToCart(food)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {foods.length === 0 && (
            <div className="no-results">
              <h3>No food items found</h3>
              <p>Try adjusting your search criteria</p>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={!pagination.hasPrevPage}
              >
                Previous
              </button>

              <span className="page-info">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={!pagination.hasNextPage}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Food;
