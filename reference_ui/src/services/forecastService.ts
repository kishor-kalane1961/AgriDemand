import { apiClient, ApiResponse } from './api';
import { DemandForecast, AiRecommendation } from '../types';

export const forecastService = {
  async getForecasts(filters?: { productId?: string; category?: string; season?: string }): Promise<ApiResponse<DemandForecast[]>> {
    const query = filters ? `?product=${filters.productId || ''}&season=${filters.season || ''}` : '';
    return apiClient.get<DemandForecast[]>(`/forecasts${query}`);
  },

  async getRecommendations(shopId: string): Promise<ApiResponse<AiRecommendation[]>> {
    return apiClient.get<AiRecommendation[]>(`/shops/${shopId}/ai-recommendations`);
  },

  async getFarmerInsights(farmerId: string): Promise<ApiResponse<any>> {
    return apiClient.get<any>(`/farmers/${farmerId}/insights`);
  }
};
