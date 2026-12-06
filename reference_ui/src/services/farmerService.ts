import { apiClient, ApiResponse } from './api';
import { Crop, Product, Order, FarmerRequirement, Enquiry } from '../types';

export const farmerService = {
  // Crop endpoints
  async getCrops(farmerId: string): Promise<ApiResponse<Crop[]>> {
    return apiClient.get<Crop[]>(`/farmers/${farmerId}/crops`);
  },

  async registerCrop(farmerId: string, crop: Omit<Crop, 'id'>): Promise<ApiResponse<Crop>> {
    return apiClient.post<Crop>(`/farmers/${farmerId}/crops`, crop);
  },

  async updateCrop(farmerId: string, cropId: string, data: Partial<Crop>): Promise<ApiResponse<Crop>> {
    return apiClient.put<Crop>(`/farmers/${farmerId}/crops/${cropId}`, data);
  },

  async deleteCrop(farmerId: string, cropId: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/farmers/${farmerId}/crops/${cropId}`);
  },

  // Requirements & Enquiries
  async submitRequirement(req: Omit<FarmerRequirement, 'id' | 'createdAt' | 'responses' | 'status'>): Promise<ApiResponse<FarmerRequirement>> {
    return apiClient.post<FarmerRequirement>('/farmers/requirements', req);
  },

  async sendEnquiry(enquiry: Omit<Enquiry, 'id' | 'date' | 'status'>): Promise<ApiResponse<Enquiry>> {
    return apiClient.post<Enquiry>('/farmers/enquiries', enquiry);
  },

  // Orders
  async getOrders(farmerId: string): Promise<ApiResponse<Order[]>> {
    return apiClient.get<Order[]>(`/farmers/${farmerId}/orders`);
  },

  async placeOrder(orderPayload: any): Promise<ApiResponse<Order>> {
    return apiClient.post<Order>('/orders', orderPayload);
  }
};
