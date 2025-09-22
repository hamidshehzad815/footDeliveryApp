import api from "./api";

export interface AdminStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalFoodItems: number;
  ordersByStatus: Array<{ _id: string; count: number }>;
  monthlyRevenue: Array<{
    _id: { year: number; month: number };
    revenue: number;
    orders: number;
  }>;
}

export interface AdminOrder {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  items: Array<{
    food: {
      _id: string;
      name: string;
      price: number;
      image: string;
    };
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  status: string;
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  notes?: string;
  createdAt: string;
  estimatedDeliveryTime?: string;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export interface AdminFood {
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
  createdAt: string;
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    total: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export const adminService = {
  // Dashboard Statistics
  getStats: async (): Promise<AdminStats> => {
    const response = await api.get("/admin/stats");
    return response.data;
  },

  // Orders Management
  getOrders: async (
    page: number = 1,
    limit: number = 20,
    status?: string
  ): Promise<PaginationResponse<AdminOrder>> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (status && status !== "all") {
      params.append("status", status);
    }

    const response = await api.get(`/admin/orders?${params.toString()}`);
    return {
      data: response.data.orders,
      pagination: response.data.pagination,
    };
  },

  updateOrderStatus: async (
    orderId: string,
    status: string
  ): Promise<{ message: string; order: AdminOrder }> => {
    const response = await api.put(`/admin/orders/${orderId}/status`, {
      status,
    });
    return response.data;
  },

  // Users Management
  getUsers: async (
    page: number = 1,
    limit: number = 20,
    search?: string
  ): Promise<PaginationResponse<AdminUser>> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (search) {
      params.append("search", search);
    }

    const response = await api.get(`/admin/users?${params.toString()}`);
    return {
      data: response.data.users,
      pagination: response.data.pagination,
    };
  },

  // Foods Management
  getFoods: async (
    page: number = 1,
    limit: number = 20,
    search?: string,
    category?: string
  ): Promise<PaginationResponse<AdminFood>> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (search) {
      params.append("search", search);
    }
    if (category && category !== "all") {
      params.append("category", category);
    }

    const response = await api.get(`/admin/foods?${params.toString()}`);
    return {
      data: response.data.foods,
      pagination: response.data.pagination,
    };
  },

  createFood: async (
    foodData: Partial<AdminFood>
  ): Promise<{ message: string; food: AdminFood }> => {
    const response = await api.post("/admin/foods", foodData);
    return response.data;
  },

  updateFood: async (
    foodId: string,
    foodData: Partial<AdminFood>
  ): Promise<{ message: string; food: AdminFood }> => {
    const response = await api.put(`/admin/foods/${foodId}`, foodData);
    return response.data;
  },

  deleteFood: async (foodId: string): Promise<{ message: string }> => {
    const response = await api.delete(`/admin/foods/${foodId}`);
    return response.data;
  },
};
