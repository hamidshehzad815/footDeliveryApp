import api from "./api";

export interface CardDetails {
  cardNumber: string;
  cardHolderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
}

export interface ProcessPaymentData {
  orderId: string;
  paymentMethod: "card" | "cash" | "wallet";
  cardDetails?: CardDetails;
}

export interface Payment {
  _id: string;
  order: string;
  user: string;
  amount: number;
  paymentMethod: "card" | "cash" | "wallet";
  status: "pending" | "completed" | "failed";
  transactionId: string;
  processedAt: string;
  createdAt: string;
}

export interface PaymentResponse {
  payments: Payment[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalPayments: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export const paymentService = {
  processPayment: async (
    data: ProcessPaymentData
  ): Promise<{
    message: string;
    payment: {
      id: string;
      transactionId: string;
      amount: number;
      status: string;
      processedAt: string;
    };
    order: {
      id: string;
      status: string;
      paymentStatus: string;
    };
  }> => {
    const response = await api.post("/payments/process", data);
    return response.data;
  },

  getPaymentByOrderId: async (orderId: string): Promise<Payment> => {
    const response = await api.get(`/payments/order/${orderId}`);
    return response.data;
  },

  getPaymentHistory: async (
    page: number = 1,
    limit: number = 10
  ): Promise<PaymentResponse> => {
    const response = await api.get(
      `/payments/history?page=${page}&limit=${limit}`
    );
    return response.data;
  },
};

export default paymentService;
