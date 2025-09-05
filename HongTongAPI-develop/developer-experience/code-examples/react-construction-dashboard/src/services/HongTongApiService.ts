/**
 * HongTong Construction Management API Service
 * 
 * This service provides a React-specific wrapper around the HongTong API client
 * with React Query integration, error handling, and Korean construction industry
 * specific functionality.
 */

import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';

// Base configuration for API client
interface ApiConfig {
  baseUrl: string;
  timeout?: number;
  locale?: string;
}

// Authentication types
interface AuthCredentials {
  mobilePhoneNumber: string;
  password: string;
  pushToken?: string;
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

interface UserProfile {
  uuid: string;
  name: string;
  mobilePhoneNumber: string;
  email?: string;
  role: string;
}

// Construction Site (TongPlace) types
interface TongPlace {
  uuid: string;
  name: string;
  address: string;
  businessRegistrationNumber: string;
  constructionType: string;
  projectStatus: string;
  startDate: string;
  endDate: string;
  description?: string;
  contactPerson: string;
  contactPhone: string;
  currentProgress?: number;
  workerCapacity?: number;
  currentWorkerCount?: number;
  createdAt: string;
  updatedAt: string;
}

// Contractor types
interface Contractor {
  uuid: string;
  name: string;
  mobilePhoneNumber: string;
  email?: string;
  specialization: string;
  experienceYears: number;
  skillLevel: string;
  status: string;
  profileImage?: string;
  createdAt: string;
  updatedAt: string;
}

// Attendance types
interface AttendanceRecord {
  uuid: string;
  contractorUUID: string;
  tongPlaceUUID: string;
  checkInTime: string;
  checkOutTime?: string;
  workHours?: number;
  location?: {
    latitude: number;
    longitude: number;
  };
  notes?: string;
  status: string;
  createdAt: string;
}

// Analytics types
interface DashboardAnalytics {
  totalWorkers: number;
  activeWorkers: number;
  attendanceRate: number;
  safetyScore: number;
  productivityIndex: number;
  recentIncidents: number;
}

interface AttendanceAnalytics {
  date: string;
  totalAttendance: number;
  onTimeRate: number;
  lateArrivals: number;
  earlyDepartures: number;
  absenteeism: number;
}

// API Response wrapper
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// Paginated response
interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

class HongTongApiService {
  private client: AxiosInstance;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor(config: ApiConfig) {
    this.client = axios.create({
      baseURL: `${config.baseUrl}/v1`,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Accept-Language': config.locale || 'ko-KR',
      },
    });

    // Load tokens from localStorage
    this.loadTokensFromStorage();

    // Set up interceptors
    this.setupInterceptors();
  }

  /**
   * Load authentication tokens from localStorage
   */
  private loadTokensFromStorage(): void {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('hongtong_access_token');
      this.refreshToken = localStorage.getItem('hongtong_refresh_token');
    }
  }

  /**
   * Save authentication tokens to localStorage
   */
  private saveTokensToStorage(accessToken: string, refreshToken: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('hongtong_access_token', accessToken);
      localStorage.setItem('hongtong_refresh_token', refreshToken);
    }
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  /**
   * Clear authentication tokens from localStorage
   */
  private clearTokensFromStorage(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('hongtong_access_token');
      localStorage.removeItem('hongtong_refresh_token');
    }
    this.accessToken = null;
    this.refreshToken = null;
  }

  /**
   * Set up request and response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor - add authorization header
    this.client.interceptors.request.use(
      (config) => {
        if (this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - handle 401 and token refresh
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            if (this.refreshToken) {
              await this.refreshAccessToken();
              // Retry original request with new token
              if (originalRequest) {
                originalRequest.headers.Authorization = `Bearer ${this.accessToken}`;
                return this.client.request(originalRequest);
              }
            }
          } catch (refreshError) {
            // Refresh failed, clear tokens and redirect to login
            this.clearTokensFromStorage();
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Refresh access token using refresh token
   */
  private async refreshAccessToken(): Promise<void> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.client.post('/auth/refresh', {
      refreshToken: this.refreshToken,
    });

    const { accessToken, refreshToken } = response.data.data;
    this.saveTokensToStorage(accessToken, refreshToken);
  }

  // ===============================================
  // Authentication Methods
  // ===============================================

  /**
   * Sign in user with mobile phone and password
   */
  async signIn(credentials: AuthCredentials): Promise<AuthResponse> {
    const response = await this.client.post<ApiResponse<AuthResponse>>('/users/sign-in', credentials);
    
    if (response.data.success && response.data.data) {
      const { accessToken, refreshToken } = response.data.data;
      this.saveTokensToStorage(accessToken, refreshToken);
    }

    return response.data.data;
  }

  /**
   * Sign out user
   */
  async signOut(): Promise<void> {
    try {
      await this.client.post('/users/sign-out');
    } catch (error) {
      // Ignore errors on sign out
    } finally {
      this.clearTokensFromStorage();
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<UserProfile> {
    const response = await this.client.get<ApiResponse<UserProfile>>('/users/profile');
    return response.data.data;
  }

  // ===============================================
  // Construction Site (TongPlace) Methods
  // ===============================================

  /**
   * Get all construction sites with pagination
   */
  async getTongPlaces(page = 1, limit = 20): Promise<PaginatedResponse<TongPlace>> {
    const response = await this.client.get<PaginatedResponse<TongPlace>>('/tong-places/search', {
      params: { page, limit }
    });
    return response.data;
  }

  /**
   * Get construction site by UUID
   */
  async getTongPlace(uuid: string): Promise<TongPlace> {
    const response = await this.client.get<ApiResponse<TongPlace>>(`/tong-places/find-one/${uuid}`);
    return response.data.data;
  }

  /**
   * Create new construction site
   */
  async createTongPlace(data: Partial<TongPlace>): Promise<TongPlace> {
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    const response = await this.client.post<ApiResponse<TongPlace>>(
      '/create-tong-places-transaction/create',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    
    return response.data.data;
  }

  /**
   * Update construction site
   */
  async updateTongPlace(uuid: string, data: Partial<TongPlace>): Promise<TongPlace> {
    const response = await this.client.patch<ApiResponse<TongPlace>>(`/tong-places/${uuid}`, data);
    return response.data.data;
  }

  // ===============================================
  // Contractor Methods
  // ===============================================

  /**
   * Get contractors with pagination and filtering
   */
  async getContractors(params?: {
    page?: number;
    limit?: number;
    specialization?: string;
    status?: string;
    tongPlaceUUID?: string;
  }): Promise<PaginatedResponse<Contractor>> {
    const response = await this.client.get<PaginatedResponse<Contractor>>('/contractors/search', {
      params
    });
    return response.data;
  }

  /**
   * Get contractor by UUID
   */
  async getContractor(uuid: string): Promise<Contractor> {
    const response = await this.client.get<ApiResponse<Contractor>>(`/contractors/${uuid}`);
    return response.data.data;
  }

  /**
   * Create new contractor
   */
  async createContractor(data: Partial<Contractor>): Promise<Contractor> {
    const response = await this.client.post<ApiResponse<Contractor>>('/contractors', data);
    return response.data.data;
  }

  /**
   * Update contractor
   */
  async updateContractor(uuid: string, data: Partial<Contractor>): Promise<Contractor> {
    const response = await this.client.patch<ApiResponse<Contractor>>(`/contractors/${uuid}`, data);
    return response.data.data;
  }

  // ===============================================
  // Attendance Methods
  // ===============================================

  /**
   * Get attendance records with filtering
   */
  async getAttendanceRecords(params?: {
    tongPlaceUUID?: string;
    contractorUUID?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AttendanceRecord>> {
    const response = await this.client.get<PaginatedResponse<AttendanceRecord>>('/attendances/search', {
      params
    });
    return response.data;
  }

  /**
   * Check in contractor
   */
  async checkInContractor(contractorUUID: string, tongPlaceUUID: string, data: {
    location?: { latitude: number; longitude: number };
    notes?: string;
  }): Promise<AttendanceRecord> {
    const response = await this.client.post<ApiResponse<AttendanceRecord>>(
      `/contractor-attendances/${contractorUUID}/tong-places/${tongPlaceUUID}/check-in`,
      data
    );
    return response.data.data;
  }

  /**
   * Check out contractor
   */
  async checkOutContractor(contractorUUID: string, tongPlaceUUID: string, data: {
    notes?: string;
    workCompleted?: string;
  }): Promise<AttendanceRecord> {
    const response = await this.client.post<ApiResponse<AttendanceRecord>>(
      `/contractor-attendances/${contractorUUID}/tong-places/${tongPlaceUUID}/check-out`,
      data
    );
    return response.data.data;
  }

  // ===============================================
  // Analytics Methods
  // ===============================================

  /**
   * Get dashboard analytics
   */
  async getDashboardAnalytics(tongPlaceUUID?: string): Promise<DashboardAnalytics> {
    const response = await this.client.get<ApiResponse<DashboardAnalytics>>('/analytics/dashboard', {
      params: tongPlaceUUID ? { tongPlaceUUID } : {}
    });
    return response.data.data;
  }

  /**
   * Get attendance analytics
   */
  async getAttendanceAnalytics(params: {
    tongPlaceUUID?: string;
    startDate: string;
    endDate: string;
  }): Promise<AttendanceAnalytics[]> {
    const response = await this.client.get<ApiResponse<AttendanceAnalytics[]>>('/analytics/attendance', {
      params
    });
    return response.data.data;
  }

  /**
   * Get Daily Active Users (DAU) analytics
   */
  async getDAUAnalytics(startDate: string, endDate: string): Promise<any[]> {
    const response = await this.client.get<ApiResponse<any[]>>('/admins/dau', {
      params: { startDate, endDate }
    });
    return response.data.data;
  }

  /**
   * Get Monthly Active Users (MAU) analytics
   */
  async getMAUAnalytics(year: number, month: number): Promise<any[]> {
    const response = await this.client.get<ApiResponse<any[]>>('/admins/mau', {
      params: { year, month }
    });
    return response.data.data;
  }

  // ===============================================
  // Safety Methods
  // ===============================================

  /**
   * Get safety education programs
   */
  async getSafetyEducations(tongPlaceUUID: string): Promise<any[]> {
    const response = await this.client.get<ApiResponse<any[]>>(`/safety-educations/${tongPlaceUUID}/list`);
    return response.data.data;
  }

  /**
   * Create emergency siren alert
   */
  async createEmergencyAlert(tongPlaceUUID: string, data: {
    emergencyType: string;
    severity: string;
    location: {
      zone: string;
      description: string;
    };
    message: string;
    evacuationRoutes?: string[];
    assemblyPoint?: string;
  }): Promise<any> {
    const response = await this.client.post<ApiResponse<any>>(`/emergency-sirens/${tongPlaceUUID}`, data);
    return response.data.data;
  }

  // ===============================================
  // File Management Methods
  // ===============================================

  /**
   * Upload file
   */
  async uploadFile(file: File, metadata?: {
    category?: string;
    title?: string;
    description?: string;
    accessLevel?: string;
  }): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (metadata) {
      Object.entries(metadata).forEach(([key, value]) => {
        if (value !== undefined) {
          formData.append(key, String(value));
        }
      });
    }

    const response = await this.client.post<ApiResponse<any>>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data.data;
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(fileUUID: string): Promise<any> {
    const response = await this.client.get<ApiResponse<any>>(`/files/${fileUUID}`);
    return response.data.data;
  }

  /**
   * Download file
   */
  async downloadFile(fileUUID: string): Promise<Blob> {
    const response = await this.client.get(`/files/${fileUUID}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }
}

// Create singleton instance
const apiService = new HongTongApiService({
  baseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000',
  locale: 'ko-KR',
});

export default apiService;

// Export types for use in components
export type {
  TongPlace,
  Contractor,
  AttendanceRecord,
  DashboardAnalytics,
  AttendanceAnalytics,
  UserProfile,
  AuthCredentials,
  AuthResponse,
};