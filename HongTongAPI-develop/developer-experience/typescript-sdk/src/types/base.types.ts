/**
 * HongTong Construction Management API - TypeScript SDK
 * Base Types and Interfaces
 * 
 * This file contains core type definitions for the HongTong API.
 * All interfaces are generated from the actual API source code to ensure type safety.
 * 
 * @version 1.0.0
 * @author HongTong Development Team
 */

// ===============================================
// Base Response Types
// ===============================================

/**
 * Standard API Response wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: ApiError;
  timestamp?: string;
  requestId?: string;
}

/**
 * API Error structure
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  statusCode?: number;
}

/**
 * Pagination metadata for list responses
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}

// ===============================================
// Authentication Types
// ===============================================

/**
 * JWT token response
 */
export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

/**
 * User sign-in request
 */
export interface UserSignInRequest {
  mobilePhoneNumber: string;
  password: string;
  pushToken?: string;
}

/**
 * User sign-up request
 */
export interface UserSignUpRequest {
  mobilePhoneNumber: string;
  password: string;
  name: string;
  authorizationCode: string;
  pushToken?: string;
  termsAgreement: boolean;
  privacyAgreement: boolean;
  marketingAgreement?: boolean;
}

/**
 * Authorization code request
 */
export interface AuthCodeRequest {
  mobilePhoneNumber: string;
}

/**
 * Authorization code verification request
 */
export interface AuthCodeVerifyRequest {
  mobilePhoneNumber: string;
  authorizationCode: string;
}

// ===============================================
// User & Profile Types
// ===============================================

/**
 * User profile information
 */
export interface UserProfile {
  uuid: string;
  name: string;
  mobilePhoneNumber: string;
  email?: string;
  profileImage?: string;
  profileImageThumbnail?: string;
  locale: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Gender enumeration
 */
export enum GenderEnum {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

/**
 * Blood type enumeration
 */
export enum BloodTypeEnum {
  A = 'A',
  B = 'B',
  AB = 'AB',
  O = 'O',
  UNKNOWN = 'UNKNOWN'
}

/**
 * Emergency contact relation enumeration
 */
export enum EmergencyContactRelationEnum {
  SPOUSE = 'SPOUSE',
  PARENT = 'PARENT',
  CHILD = 'CHILD',
  SIBLING = 'SIBLING',
  OTHER = 'OTHER'
}

/**
 * Detailed profile information
 */
export interface DetailedProfile {
  uuid: string;
  name: string;
  mobilePhoneNumber: string;
  email?: string;
  birthDay?: Date;
  gender?: GenderEnum;
  nationality?: string;
  address?: string;
  addressDetail?: string;
  affiliation?: string; // 소속
  representativeIndustry?: string;
  career?: number;
  profileImage?: string;
  profileImageThumbnail?: string;
  signature?: string;
  signatureThumbnail?: string;
  
  // Emergency contact information
  emergencyContactName?: string;
  emergencyContactGender?: GenderEnum;
  emergencyContactRelation?: EmergencyContactRelationEnum;
  emergencyContactPhone?: string;
  emergencyContactLocale?: string;
  
  // Health information
  bloodType?: BloodTypeEnum;
  dailySmoking?: DailySmokingEnum;
  weeklyDrinking?: WeeklyDrinkingEnum;
  oneTimeAlcoholDrink?: OneTimeAlcoholDrinkEnum;
  highestBloodPressure?: number;
  lowestBloodPressure?: number;
  underlyingDiseases?: boolean;
  
  // Privacy settings
  careerDisclosureStatus?: boolean;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Daily smoking habits
 */
export enum DailySmokingEnum {
  NONE = 'NONE',
  LIGHT = 'LIGHT', // 1-10 cigarettes
  MODERATE = 'MODERATE', // 11-20 cigarettes
  HEAVY = 'HEAVY' // 21+ cigarettes
}

/**
 * Weekly drinking habits
 */
export enum WeeklyDrinkingEnum {
  NONE = 'NONE',
  OCCASIONAL = 'OCCASIONAL', // 1-2 times per week
  REGULAR = 'REGULAR', // 3-4 times per week
  FREQUENT = 'FREQUENT' // 5+ times per week
}

/**
 * One-time alcohol consumption amount
 */
export enum OneTimeAlcoholDrinkEnum {
  NONE = 'NONE',
  LIGHT = 'LIGHT', // 1-2 drinks
  MODERATE = 'MODERATE', // 3-4 drinks
  HEAVY = 'HEAVY' // 5+ drinks
}

// ===============================================
// Role & Permission Types
// ===============================================

/**
 * System roles
 */
export enum RoleEnum {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  SITE_MANAGER = 'SITE_MANAGER',
  SAFETY_MANAGER = 'SAFETY_MANAGER',
  CONTRACTOR = 'CONTRACTOR',
  PARTNER_COMPANY = 'PARTNER_COMPANY',
  VIEWER = 'VIEWER'
}

/**
 * Permission state
 */
export enum PermissionState {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING'
}

/**
 * Permission structure
 */
export interface Permission {
  state: PermissionState;
  role: RoleEnum;
}

/**
 * Permission profile
 */
export interface PermissionProfile extends DetailedProfile {
  state: PermissionState;
}

// ===============================================
// Location Types
// ===============================================

/**
 * Geographic coordinates
 */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Location information
 */
export interface Location {
  coordinates?: Coordinates;
  address?: string;
  addressDetail?: string;
  zone?: string;
  description?: string;
}

// ===============================================
// File & Media Types
// ===============================================

/**
 * File information
 */
export interface FileInfo {
  uuid: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  category?: string;
  description?: string;
  uploadedBy: string;
  uploadedAt: Date;
}

/**
 * File upload request
 */
export interface FileUploadRequest {
  file: File | Buffer;
  category?: string;
  title?: string;
  description?: string;
  accessLevel?: AccessLevel;
}

/**
 * Access level for files and documents
 */
export enum AccessLevel {
  PUBLIC = 'PUBLIC',
  TEAM = 'TEAM',
  ROLE_BASED = 'ROLE_BASED',
  PRIVATE = 'PRIVATE'
}

// ===============================================
// Date & Time Types
// ===============================================

/**
 * Date range
 */
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * Time zone information
 */
export interface TimeZoneInfo {
  timezone: string;
  offset: number;
  displayName: string;
}

// ===============================================
// Search & Filter Types
// ===============================================

/**
 * Generic search request
 */
export interface SearchRequest {
  searchTerm?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  filters?: Record<string, any>;
  dateRange?: DateRange;
}

/**
 * Sort order options
 */
export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC'
}

// ===============================================
// Korean-specific Types
// ===============================================

/**
 * Korean business registration number format
 */
export type KoreanBusinessNumber = string; // Format: XXX-XX-XXXXX

/**
 * Korean mobile phone number format
 */
export type KoreanPhoneNumber = string; // Format: 010-XXXX-XXXX

/**
 * Korean address structure
 */
export interface KoreanAddress {
  zipCode?: string; // 우편번호
  address: string; // 기본주소
  addressDetail?: string; // 상세주소
  sido?: string; // 시/도
  sigungu?: string; // 시/군/구
  bname?: string; // 법정동/법정리
  buildingName?: string; // 건물명
}

// ===============================================
// Utility Types
// ===============================================

/**
 * Make all properties optional
 */
export type Partial<T> = {
  [P in keyof T]?: T[P];
};

/**
 * Make specific properties optional
 */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Make specific properties required
 */
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * UUID v4 string type
 */
export type UUID = string;

/**
 * ISO 8601 date string
 */
export type ISODateString = string;