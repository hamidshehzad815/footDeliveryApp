import api from "./api";
import { Food } from "./foodService";

export interface OrderItem {
  food: string | Food;
  quantity: number;
  price: number;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Order {
  _id: string;
  user: string;
  items: OrderItem[];
  totalAmount: number;
  deliveryAddress: DeliveryAddress;
  status:
    | "pending"
    | "confirmed"
    | "preparing"
    | "out-for-delivery"
    | "delivered"
    | "cancelled";
  paymentStatus: "pending" | "completed" | "failed";
  paymentMethod: "card" | "cash" | "wallet";
  estimatedDeliveryTime: string;
  notes?: string;
  createdAt: string;
}

export interface CreateOrderData {
  items: {
    food: string;
    quantity: number;
  }[];
  deliveryAddress: DeliveryAddress;
  notes?: string;
  paymentMethod?: "card" | "cash" | "wallet";
}

export interface OrderResponse {
  orders: Order[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalOrders: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export const orderService = {
  createOrder: async (
    data: CreateOrderData
  ): Promise<{ message: string; order: Order }> => {
    const response = await api.post("/orders", data);
    return response.data;
  },

  getOrders: async (
    page: number = 1,
    limit: number = 10
  ): Promise<OrderResponse> => {
    const response = await api.get(`/orders?page=${page}&limit=${limit}`);
    return response.data;
  },

  getOrderById: async (id: string): Promise<Order> => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  cancelOrder: async (
    id: string
  ): Promise<{ message: string; order: Order }> => {
    const response = await api.put(`/orders/${id}/cancel`);
    return response.data;
  },
};

export default orderService;
