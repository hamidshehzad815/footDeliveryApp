import api from "./api";
import { User } from "./authService";

export interface UpdateProfileData {
  name?: string;
  email?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
}

export const userService = {
  getProfile: async (): Promise<User> => {
    const response = await api.get("/users/profile");
    return response.data;
  },

  updateProfile: async (
    data: UpdateProfileData
  ): Promise<{ message: string; user: User }> => {
    const response = await api.put("/users/profile", data);
    return response.data;
  },

  getUserOrders: async (page: number = 1, limit: number = 10) => {
    const response = await api.get(`/users/orders?page=${page}&limit=${limit}`);
    return response.data;
  },

  getUserOrder: async (orderId: string) => {
    const response = await api.get(`/users/orders/${orderId}`);
    return response.data;
  },
};

export default userService;
