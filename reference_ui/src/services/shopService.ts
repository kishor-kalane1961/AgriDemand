import { apiClient, ApiResponse } from './api';
import { Product, Order, Enquiry } from '../types';

export const shopService = {
  async getProducts(shopId: string): Promise<ApiResponse<Product[]>> {
    return apiClient.get<Product[]>(`/shops/${shopId}/products`);
  },

  async addProduct(shopId: string, product: Omit<Product, 'id'>): Promise<ApiResponse<Product>> {
    return apiClient.post<Product>(`/shops/${shopId}/products`, product);
  },

  async updateStock(shopId: string, productId: string, quantity: number): Promise<ApiResponse<Product>> {
    return apiClient.put<Product>(`/shops/${shopId}/products/${productId}/stock`, { quantity });
  },

  async getOrders(shopId: string): Promise<ApiResponse<Order[]>> {
    return apiClient.get<Order[]>(`/shops/${shopId}/orders`);
  },

  async updateOrderStatus(orderId: string, status: string): Promise<ApiResponse<Order>> {
    return apiClient.put<Order>(`/orders/${orderId}/status`, { status });
  },

  async getEnquiries(shopId: string): Promise<ApiResponse<Enquiry[]>> {
    return apiClient.get<Enquiry[]>(`/shops/${shopId}/enquiries`);
  },

  async respondToEnquiry(enquiryId: string, message: string): Promise<ApiResponse<Enquiry>> {
    return apiClient.post<Enquiry>(`/shops/enquiries/${enquiryId}/respond`, { message });
  }
};
