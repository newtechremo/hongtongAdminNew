/**
 * HongTong Construction Management API - TypeScript SDK
 * Main API Client
 * 
 * This is the main client class for interacting with the HongTong Construction Management API.
 * Provides a comprehensive TypeScript interface with authentication, error handling,
 * and Korean construction industry-specific features.
 * 
 * @version 1.0.0
 * @author HongTong Development Team
 */

import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import {
  ApiResponse,
  ApiError,
  AuthTokenResponse,
  UserSignInRequest,
  UserSignUpRequest,
  AuthCodeRequest,
  AuthCodeVerifyRequest
} from '../types/base.types';

import {
  TongPlace,
  CreateTongPlaceRequest,
  UpdateTongPlaceRequest,
  TongPlaceListResponse,
  TongPlaceResponse,
  TongPlaceSearchFilters,
  
  Contractor,
  CreateContractorRequest,
  ContractorListResponse,
  ContractorResponse,
  ContractorSearchFilters,
  
  PartnerCompany,
  CreatePartnerCompanyRequest,
  PartnerCompanyListResponse,
  PartnerCompanyResponse,
  PartnerCompanySearchFilters
} from '../types/construction.types';

// ===============================================
// Client Configuration Types
// ===============================================

/**
 * HongTong API Client configuration
 */
export interface HongTongApiConfig {
  /** API base URL */
  baseUrl: string;
  /** API version (default: 'v1') */
  apiVersion?: string;
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
  /** Default locale (default: 'ko-KR') */
  locale?: string;
  /** Enable debug logging */
  debug?: boolean;
  /** Custom headers to include with all requests */
  headers?: Record<string, string>;
  /** Retry configuration */
  retry?: {
    enabled: boolean;
    maxAttempts: number;
    backoffFactor: number;
  };
}

/**
 * API Client options for requests
 */
export interface RequestOptions {
  /** Override default timeout */
  timeout?: number;
  /** Additional headers */
  headers?: Record<string, string>;
  /** Disable automatic token refresh */
  skipTokenRefresh?: boolean;
}

// ===============================================
// Main API Client Class
// ===============================================

/**
 * HongTong Construction Management API Client
 * 
 * @example
 * ```typescript
 * import { HongTongApiClient } from '@hongtong/api-sdk';
 * 
 * const client = new HongTongApiClient({
 *   baseUrl: 'https://api.hongtong.kr',
 *   locale: 'ko-KR'
 * });
 * 
 * // Authenticate
 * await client.auth.signIn({
 *   mobilePhoneNumber: '010-1234-5678',
 *   password: 'password123!'
 * });
 * 
 * // Use API
 * const tongPlaces = await client.tongPlace.search({
 *   constructionType: ['APARTMENT']
 * });
 * ```
 */
export class HongTongApiClient {
  private readonly httpClient: AxiosInstance;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private config: Required<HongTongApiConfig>;

  // API Service instances
  public readonly auth: AuthService;
  public readonly user: UserService;
  public readonly tongPlace: TongPlaceService;
  public readonly contractor: ContractorService;
  public readonly partnerCompany: PartnerCompanyService;
  public readonly document: DocumentService;
  public readonly safety: SafetyService;
  public readonly payment: PaymentService;
  public readonly file: FileService;
  public readonly analytics: AnalyticsService;
  public readonly admin: AdminService;

  constructor(config: HongTongApiConfig) {
    // Set default configuration
    this.config = {
      baseUrl: config.baseUrl.replace(/\/$/, ''), // Remove trailing slash
      apiVersion: config.apiVersion || 'v1',
      timeout: config.timeout || 30000,
      locale: config.locale || 'ko-KR',
      debug: config.debug || false,
      headers: config.headers || {},
      retry: {
        enabled: config.retry?.enabled ?? true,
        maxAttempts: config.retry?.maxAttempts ?? 3,
        backoffFactor: config.retry?.backoffFactor ?? 2
      }
    };

    // Create axios instance
    this.httpClient = axios.create({
      baseURL: `${this.config.baseUrl}/${this.config.apiVersion}`,
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Accept-Language': this.config.locale,
        ...this.config.headers
      }
    });

    // Set up request interceptors
    this.setupRequestInterceptors();
    this.setupResponseInterceptors();

    // Initialize service instances
    this.auth = new AuthService(this);
    this.user = new UserService(this);
    this.tongPlace = new TongPlaceService(this);
    this.contractor = new ContractorService(this);
    this.partnerCompany = new PartnerCompanyService(this);
    this.document = new DocumentService(this);
    this.safety = new SafetyService(this);
    this.payment = new PaymentService(this);
    this.file = new FileService(this);
    this.analytics = new AnalyticsService(this);
    this.admin = new AdminService(this);
  }

  /**
   * Set up request interceptors for authentication and logging
   */
  private setupRequestInterceptors(): void {
    this.httpClient.interceptors.request.use(
      (config) => {
        // Add access token to requests
        if (this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }

        // Debug logging
        if (this.config.debug) {
          console.log(`[HongTong API] ${config.method?.toUpperCase()} ${config.url}`);
          if (config.data) {
            console.log('[HongTong API] Request Data:', config.data);
          }
        }

        return config;
      },
      (error) => {
        if (this.config.debug) {
          console.error('[HongTong API] Request Error:', error);
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Set up response interceptors for error handling and token refresh
   */
  private setupResponseInterceptors(): void {
    this.httpClient.interceptors.response.use(
      (response) => {
        // Debug logging
        if (this.config.debug) {
          console.log(`[HongTong API] Response:`, response.data);
        }

        return response;
      },
      async (error: AxiosError) => {
        if (this.config.debug) {
          console.error('[HongTong API] Response Error:', error.response?.data || error.message);
        }

        // Handle 401 Unauthorized - try to refresh token
        if (error.response?.status === 401 && this.refreshToken) {
          try {
            await this.refreshAccessToken();
            // Retry the original request
            if (error.config) {
              return this.httpClient.request(error.config);
            }
          } catch (refreshError) {
            // Refresh failed, clear tokens
            this.clearTokens();
            throw this.createApiError(error);
          }
        }

        throw this.createApiError(error);
      }
    );
  }

  /**
   * Create standardized API error from axios error
   */
  private createApiError(error: AxiosError): ApiError {
    const response = error.response;
    const data = response?.data as any;

    return {
      code: data?.code || error.code || 'UNKNOWN_ERROR',
      message: data?.message || error.message || 'An unknown error occurred',
      details: data?.details || {},
      statusCode: response?.status || 0
    };
  }

  /**
   * Set authentication tokens
   */
  public setTokens(accessToken: string, refreshToken?: string): void {
    this.accessToken = accessToken;
    if (refreshToken) {
      this.refreshToken = refreshToken;
    }
  }

  /**
   * Clear authentication tokens
   */
  public clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
  }

  /**
   * Get current access token
   */
  public getAccessToken(): string | null {
    return this.accessToken;
  }

  /**
   * Check if user is authenticated
   */
  public isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  /**
   * Refresh access token using refresh token
   */
  private async refreshAccessToken(): Promise<void> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.httpClient.post('/auth/refresh', {
      refreshToken: this.refreshToken
    });

    const tokenData = response.data.data as AuthTokenResponse;
    this.setTokens(tokenData.accessToken, tokenData.refreshToken);
  }

  /**
   * Make HTTP GET request
   */
  public async get<T = any>(url: string, options?: RequestOptions): Promise<T> {
    const response = await this.httpClient.get(url, {
      timeout: options?.timeout,
      headers: options?.headers
    });
    return response.data;
  }

  /**
   * Make HTTP POST request
   */
  public async post<T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> {
    const response = await this.httpClient.post(url, data, {
      timeout: options?.timeout,
      headers: options?.headers
    });
    return response.data;
  }

  /**
   * Make HTTP PUT request
   */
  public async put<T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> {
    const response = await this.httpClient.put(url, data, {
      timeout: options?.timeout,
      headers: options?.headers
    });
    return response.data;
  }

  /**
   * Make HTTP PATCH request
   */
  public async patch<T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> {
    const response = await this.httpClient.patch(url, data, {
      timeout: options?.timeout,
      headers: options?.headers
    });
    return response.data;
  }

  /**
   * Make HTTP DELETE request
   */
  public async delete<T = any>(url: string, options?: RequestOptions): Promise<T> {
    const response = await this.httpClient.delete(url, {
      timeout: options?.timeout,
      headers: options?.headers
    });
    return response.data;
  }

  /**
   * Upload file with multipart/form-data
   */
  public async uploadFile<T = any>(url: string, file: File | Buffer, additionalData?: Record<string, any>): Promise<T> {
    const formData = new FormData();
    
    if (file instanceof File) {
      formData.append('file', file);
    } else {
      formData.append('file', new Blob([file]));
    }

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    const response = await this.httpClient.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data;
  }
}

// ===============================================
// Base Service Class
// ===============================================

/**
 * Base service class for API endpoints
 */
abstract class BaseService {
  constructor(protected readonly client: HongTongApiClient) {}
}

// ===============================================
// Authentication Service
// ===============================================

/**
 * Authentication service for user sign-in, sign-up, and token management
 */
export class AuthService extends BaseService {
  /**
   * Sign in user with mobile phone and password
   */
  async signIn(request: UserSignInRequest): Promise<AuthTokenResponse> {
    const response = await this.client.post<ApiResponse<AuthTokenResponse>>('/users/sign-in', request);
    
    if (response.success && response.data) {
      this.client.setTokens(response.data.accessToken, response.data.refreshToken);
    }
    
    return response.data!;
  }

  /**
   * Sign up new user
   */
  async signUp(request: UserSignUpRequest): Promise<AuthTokenResponse> {
    const response = await this.client.post<ApiResponse<AuthTokenResponse>>('/users/sign-up', request);
    
    if (response.success && response.data) {
      this.client.setTokens(response.data.accessToken, response.data.refreshToken);
    }
    
    return response.data!;
  }

  /**
   * Request authorization code via SMS
   */
  async requestAuthorizationCode(request: AuthCodeRequest, purpose: 'sign-up' | 'reset-password' = 'sign-up'): Promise<void> {
    await this.client.post(`/auth-temporary-authorization-code/request-code/${purpose}`, request);
  }

  /**
   * Verify authorization code
   */
  async verifyAuthorizationCode(request: AuthCodeVerifyRequest, purpose: 'sign-up' | 'reset-password' = 'sign-up'): Promise<boolean> {
    const response = await this.client.post<ApiResponse<{ verified: boolean }>>(`/auth-temporary-authorization-code/certificate/${purpose}`, request);
    return response.data?.verified || false;
  }

  /**
   * Sign out user (clear local tokens)
   */
  async signOut(): Promise<void> {
    this.client.clearTokens();
  }

  /**
   * Admin sign in
   */
  async adminSignIn(account: string, password: string): Promise<AuthTokenResponse> {
    const response = await this.client.post<ApiResponse<AuthTokenResponse>>('/admins/sign-in', {
      account,
      password
    });
    
    if (response.success && response.data) {
      this.client.setTokens(response.data.accessToken, response.data.refreshToken);
    }
    
    return response.data!;
  }
}

// ===============================================
// User Service
// ===============================================

/**
 * User profile management service
 */
export class UserService extends BaseService {
  /**
   * Get current user profile
   */
  async getProfile(): Promise<any> {
    const response = await this.client.get<ApiResponse<any>>('/users/profile');
    return response.data;
  }

  /**
   * Update user profile
   */
  async updateProfile(data: any): Promise<any> {
    const response = await this.client.patch<ApiResponse<any>>('/users/profile', data);
    return response.data;
  }

  /**
   * Update device token for push notifications
   */
  async updateDeviceToken(deviceToken: string): Promise<void> {
    await this.client.patch('/users/device-token', { deviceToken });
  }

  /**
   * Create short URL for user sharing
   */
  async createShortUrl(originalUrl: string): Promise<{ shortUrl: string }> {
    const response = await this.client.post<ApiResponse<{ shortUrl: string }>>('/users/create-short-url', {
      originalUrl
    });
    return response.data!;
  }
}

// ===============================================
// TongPlace Service
// ===============================================

/**
 * Construction site (TongPlace) management service
 */
export class TongPlaceService extends BaseService {
  /**
   * Create new construction site
   */
  async create(data: CreateTongPlaceRequest): Promise<TongPlace> {
    const response = await this.client.uploadFile<TongPlaceResponse>('/create-tong-places-transaction/create', data as any, data);
    return response.data!;
  }

  /**
   * Get construction site by UUID
   */
  async getById(tongPlaceUUID: string): Promise<TongPlace> {
    const response = await this.client.get<TongPlaceResponse>(`/tong-places/find-one/${tongPlaceUUID}`);
    return response.data!;
  }

  /**
   * Search construction sites
   */
  async search(filters?: TongPlaceSearchFilters & { page?: number; limit?: number }): Promise<TongPlaceListResponse> {
    const params = new URLSearchParams();
    
    if (filters?.page) params.append('page', String(filters.page));
    if (filters?.limit) params.append('limit', String(filters.limit));
    
    // Add filter parameters
    if (filters?.constructionType?.length) {
      filters.constructionType.forEach(type => params.append('constructionType', type));
    }
    
    const queryString = params.toString();
    const url = `/tong-places/search${queryString ? `?${queryString}` : ''}`;
    
    return this.client.get<TongPlaceListResponse>(url);
  }

  /**
   * Update construction site
   */
  async update(tongPlaceUUID: string, data: UpdateTongPlaceRequest): Promise<TongPlace> {
    const response = await this.client.patch<TongPlaceResponse>(`/tong-places/${tongPlaceUUID}`, data);
    return response.data!;
  }

  /**
   * Delete construction site
   */
  async delete(tongPlaceUUID: string): Promise<void> {
    await this.client.delete(`/tong-places/${tongPlaceUUID}`);
  }

  /**
   * Get allowed states for construction site
   */
  async getAllowedStates(tongPlaceUUID: string): Promise<string[]> {
    const response = await this.client.get<ApiResponse<string[]>>(`/create-tong-places-transaction/${tongPlaceUUID}/allow-states`);
    return response.data!;
  }
}

// ===============================================
// Contractor Service
// ===============================================

/**
 * Contractor management service
 */
export class ContractorService extends BaseService {
  /**
   * Create new contractor
   */
  async create(data: CreateContractorRequest): Promise<Contractor> {
    const response = await this.client.post<ContractorResponse>('/contractors', data);
    return response.data!;
  }

  /**
   * Get contractor by UUID
   */
  async getById(contractorUUID: string): Promise<Contractor> {
    const response = await this.client.get<ContractorResponse>(`/contractors/${contractorUUID}`);
    return response.data!;
  }

  /**
   * Search contractors
   */
  async search(filters?: ContractorSearchFilters & { page?: number; limit?: number }): Promise<ContractorListResponse> {
    const params = new URLSearchParams();
    
    if (filters?.page) params.append('page', String(filters.page));
    if (filters?.limit) params.append('limit', String(filters.limit));
    
    // Add filter parameters
    if (filters?.specialization?.length) {
      filters.specialization.forEach(spec => params.append('specialization', spec));
    }
    
    const queryString = params.toString();
    const url = `/contractors/search${queryString ? `?${queryString}` : ''}`;
    
    return this.client.get<ContractorListResponse>(url);
  }

  /**
   * Update contractor
   */
  async update(contractorUUID: string, data: Partial<CreateContractorRequest>): Promise<Contractor> {
    const response = await this.client.patch<ContractorResponse>(`/contractors/${contractorUUID}`, data);
    return response.data!;
  }

  /**
   * Delete contractor
   */
  async delete(contractorUUID: string): Promise<void> {
    await this.client.delete(`/contractors/${contractorUUID}`);
  }

  /**
   * Check in contractor to construction site
   */
  async checkIn(contractorUUID: string, tongPlaceUUID: string, data: { location?: { latitude: number; longitude: number }; notes?: string }): Promise<any> {
    const response = await this.client.post<ApiResponse<any>>(`/contractor-attendances/${contractorUUID}/tong-places/${tongPlaceUUID}/check-in`, data);
    return response.data;
  }

  /**
   * Check out contractor from construction site
   */
  async checkOut(contractorUUID: string, tongPlaceUUID: string, data: { notes?: string; workCompleted?: string }): Promise<any> {
    const response = await this.client.post<ApiResponse<any>>(`/contractor-attendances/${contractorUUID}/tong-places/${tongPlaceUUID}/check-out`, data);
    return response.data;
  }
}

// ===============================================
// Partner Company Service
// ===============================================

/**
 * Partner company management service
 */
export class PartnerCompanyService extends BaseService {
  /**
   * Create new partner company
   */
  async create(data: CreatePartnerCompanyRequest): Promise<PartnerCompany> {
    const response = await this.client.post<PartnerCompanyResponse>('/partner-companies', data);
    return response.data!;
  }

  /**
   * Get partner company by UUID
   */
  async getById(partnerCompanyUUID: string): Promise<PartnerCompany> {
    const response = await this.client.get<PartnerCompanyResponse>(`/partner-companies/${partnerCompanyUUID}`);
    return response.data!;
  }

  /**
   * Search partner companies
   */
  async search(filters?: PartnerCompanySearchFilters & { page?: number; limit?: number }): Promise<PartnerCompanyListResponse> {
    const params = new URLSearchParams();
    
    if (filters?.page) params.append('page', String(filters.page));
    if (filters?.limit) params.append('limit', String(filters.limit));
    
    const queryString = params.toString();
    const url = `/partner-companies/search${queryString ? `?${queryString}` : ''}`;
    
    return this.client.get<PartnerCompanyListResponse>(url);
  }

  /**
   * Join partner company to construction site
   */
  async joinTongPlace(partnerCompanyUUID: string, tongPlaceUUID: string, data: {
    contractStartDate: Date;
    contractEndDate: Date;
    workScope: string;
    contractAmount?: number;
    paymentTerms?: string;
    safetyRequirements?: string[];
  }): Promise<any> {
    const response = await this.client.post<ApiResponse<any>>(`/partner-company-join-to-tong-place/${partnerCompanyUUID}/tong-places/${tongPlaceUUID}`, data);
    return response.data;
  }
}

// ===============================================
// Placeholder Services (to be implemented)
// ===============================================

export class DocumentService extends BaseService {
  // Document management methods will be implemented here
}

export class SafetyService extends BaseService {
  // Safety and emergency response methods will be implemented here
}

export class PaymentService extends BaseService {
  // Payment and subscription methods will be implemented here
}

export class FileService extends BaseService {
  // File upload and management methods will be implemented here
}

export class AnalyticsService extends BaseService {
  // Analytics and reporting methods will be implemented here
}

export class AdminService extends BaseService {
  // Administrative functions will be implemented here
}

// ===============================================
// Export Default Client
// ===============================================

export default HongTongApiClient;