/**
 * Spring Boot REST API client abstraction layer.
 * 
 * When connecting to a real Spring Boot backend, set VITE_API_BASE_URL (e.g. http://localhost:8080/api/v1)
 * and update the HTTP fetch implementations below.
 */

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  statusCode?: number;
  timestamp?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = {
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    // If backend URL configured, make real fetch
    if (import.meta.env.VITE_USE_REAL_BACKEND === 'true') {
      try {
        const res = await fetch(`${API_BASE_URL}${endpoint}`);
        return await res.json();
      } catch (err: any) {
        return { success: false, message: err?.message || 'Network error' };
      }
    }
    // Prototype mode: returns local mock simulated response
    return { success: true };
  },

  async post<T>(endpoint: string, payload: any): Promise<ApiResponse<T>> {
    if (import.meta.env.VITE_USE_REAL_BACKEND === 'true') {
      try {
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return await res.json();
      } catch (err: any) {
        return { success: false, message: err?.message || 'Network error' };
      }
    }
    return { success: true };
  },

  async put<T>(endpoint: string, payload: any): Promise<ApiResponse<T>> {
    if (import.meta.env.VITE_USE_REAL_BACKEND === 'true') {
      try {
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return await res.json();
      } catch (err: any) {
        return { success: false, message: err?.message || 'Network error' };
      }
    }
    return { success: true };
  },

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    if (import.meta.env.VITE_USE_REAL_BACKEND === 'true') {
      try {
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: 'DELETE'
        });
        return await res.json();
      } catch (err: any) {
        return { success: false, message: err?.message || 'Network error' };
      }
    }
    return { success: true };
  }
};
