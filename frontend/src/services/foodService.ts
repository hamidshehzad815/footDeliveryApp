import api from "./api";

export interface Food {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  ingredients: string[];
  isVegetarian: boolean;
  isAvailable: boolean;
  rating: number;
  preparationTime: number;
}

export interface FoodResponse {
  foods: Food[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalFoods: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface FoodFilters {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  isVegetarian?: boolean;
  sortBy?: string;
}

export const foodService = {
  getFoods: async (filters: FoodFilters = {}): Promise<FoodResponse> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, value.toString());
      }
    });

    const response = await api.get(`/foods?${params.toString()}`);
    return response.data;
  },

  getFoodById: async (id: string): Promise<Food> => {
    const response = await api.get(`/foods/${id}`);
    return response.data;
  },

  getCategories: async (): Promise<string[]> => {
    const response = await api.get("/foods/categories/list");
    return response.data;
  },
};

export default foodService;
