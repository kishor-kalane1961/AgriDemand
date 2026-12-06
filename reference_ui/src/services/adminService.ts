import { apiClient, ApiResponse } from './api';
import { Dataset, User } from '../types';

export const adminService = {
  async getFarmers(): Promise<ApiResponse<User[]>> {
    return apiClient.get<User[]>('/admin/farmers');
  },

  async getShops(): Promise<ApiResponse<any[]>> {
    return apiClient.get<any[]>('/admin/shops');
  },

  async verifyShop(shopId: string, status: 'VERIFIED' | 'REJECTED', notes?: string): Promise<ApiResponse<void>> {
    return apiClient.put<void>(`/admin/shops/${shopId}/verify`, { status, notes });
  },

  async getDatasets(): Promise<ApiResponse<Dataset[]>> {
    return apiClient.get<Dataset[]>('/admin/datasets');
  },

  async uploadDataset(dataset: Omit<Dataset, 'id' | 'lastUpdated'>): Promise<ApiResponse<Dataset>> {
    return apiClient.post<Dataset>('/admin/datasets', dataset);
  },

  async retrainModel(datasetId: string): Promise<ApiResponse<{ accuracy: string }>> {
    return apiClient.post<{ accuracy: string }>(`/admin/models/retrain`, { datasetId });
  }
};
