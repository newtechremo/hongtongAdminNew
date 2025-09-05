/**
 * HongTong Construction Management API - TypeScript SDK
 * Construction Industry Types
 * 
 * This file contains type definitions specific to Korean construction industry
 * including TongPlace (construction sites), contractors, and related entities.
 * 
 * @version 1.0.0
 * @author HongTong Development Team
 */

import { 
  UUID, 
  KoreanBusinessNumber, 
  KoreanPhoneNumber, 
  KoreanAddress,
  Location,
  DateRange,
  PermissionState,
  RoleEnum,
  FileInfo,
  ApiResponse,
  PaginatedResponse
} from './base.types';

// ===============================================
// Construction Site (TongPlace) Types
// ===============================================

/**
 * Construction site (TongPlace) information
 */
export interface TongPlace {
  uuid: UUID;
  name: string;
  address: KoreanAddress;
  businessRegistrationNumber: KoreanBusinessNumber;
  constructionType: ConstructionType;
  projectStatus: ProjectStatus;
  startDate: Date;
  endDate: Date;
  estimatedCompletionDate?: Date;
  description?: string;
  location?: Location;
  contactPerson: string;
  contactPhone: KoreanPhoneNumber;
  contactEmail?: string;
  safetyManagerUUID?: UUID;
  siteManagerUUID?: UUID;
  totalBudget?: number;
  currentProgress?: number; // Percentage (0-100)
  workerCapacity?: number;
  currentWorkerCount?: number;
  emergencyAssemblyPoint?: Location;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Construction types in Korea
 */
export enum ConstructionType {
  APARTMENT = 'APARTMENT', // 아파트
  OFFICE_BUILDING = 'OFFICE_BUILDING', // 오피스빌딩
  OFFICETEL = 'OFFICETEL', // 오피스텔
  SINGLE_HOUSE = 'SINGLE_HOUSE', // 단독주택
  TOWNHOUSE = 'TOWNHOUSE', // 연립주택
  COMMERCIAL = 'COMMERCIAL', // 상업시설
  INDUSTRIAL = 'INDUSTRIAL', // 공업시설
  INFRASTRUCTURE = 'INFRASTRUCTURE', // 기반시설
  RENOVATION = 'RENOVATION', // 리모델링
  DEMOLITION = 'DEMOLITION', // 철거
  CIVIL_ENGINEERING = 'CIVIL_ENGINEERING', // 토목공사
  OTHER = 'OTHER' // 기타
}

/**
 * Project status
 */
export enum ProjectStatus {
  PLANNING = 'PLANNING', // 계획단계
  APPROVED = 'APPROVED', // 승인완료
  IN_PROGRESS = 'IN_PROGRESS', // 진행중
  ON_HOLD = 'ON_HOLD', // 중단
  COMPLETED = 'COMPLETED', // 완료
  CANCELLED = 'CANCELLED' // 취소
}

/**
 * TongPlace creation request
 */
export interface CreateTongPlaceRequest {
  name: string;
  address: string;
  addressDetail?: string;
  businessRegistrationNumber: KoreanBusinessNumber;
  constructionType: ConstructionType;
  startDate: Date;
  endDate: Date;
  description?: string;
  contactPerson: string;
  contactPhone: KoreanPhoneNumber;
  contactEmail?: string;
  estimatedBudget?: number;
  workerCapacity?: number;
  emergencyAssemblyPoint?: Location;
  safetyFeatures?: string[];
}

/**
 * TongPlace update request
 */
export interface UpdateTongPlaceRequest {
  name?: string;
  description?: string;
  endDate?: Date;
  estimatedCompletionDate?: Date;
  contactPerson?: string;
  contactPhone?: KoreanPhoneNumber;
  contactEmail?: string;
  projectStatus?: ProjectStatus;
  currentProgress?: number;
  workerCapacity?: number;
  emergencyAssemblyPoint?: Location;
}

// ===============================================
// Contractor Types
// ===============================================

/**
 * Contractor information
 */
export interface Contractor {
  uuid: UUID;
  name: string;
  mobilePhoneNumber: KoreanPhoneNumber;
  email?: string;
  birthDate?: Date;
  gender?: 'MALE' | 'FEMALE';
  nationality?: string;
  address?: KoreanAddress;
  specialization: ConstructionSpecialization;
  experienceYears: number;
  certifications: string[];
  licenseNumber?: string;
  skillLevel: SkillLevel;
  emergencyContact: EmergencyContact;
  healthInfo?: HealthInfo;
  profileImage?: FileInfo;
  signature?: FileInfo;
  joinedAt: Date;
  lastActiveAt?: Date;
  status: ContractorStatus;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Construction specializations in Korea
 */
export enum ConstructionSpecialization {
  REBAR_WORKER = 'REBAR_WORKER', // 철근공
  FORMWORK_CARPENTER = 'FORMWORK_CARPENTER', // 형틀목공
  CONCRETE_WORKER = 'CONCRETE_WORKER', // 콘크리트공
  PAINTER = 'PAINTER', // 도장공
  ELECTRICIAN = 'ELECTRICIAN', // 전기공
  PLUMBER = 'PLUMBER', // 배관공
  WELDER = 'WELDER', // 용접공
  MASON = 'MASON', // 조적공
  ROOFER = 'ROOFER', // 지붕공
  FLOORING = 'FLOORING', // 바닥공
  TILER = 'TILER', // 타일공
  GLAZIER = 'GLAZIER', // 유리공
  INSULATION = 'INSULATION', // 단열공
  DRYWALL = 'DRYWALL', // 건식벽체공
  SCAFFOLDER = 'SCAFFOLDER', // 비계공
  CRANE_OPERATOR = 'CRANE_OPERATOR', // 크레인 운전자
  EXCAVATOR_OPERATOR = 'EXCAVATOR_OPERATOR', // 굴삭기 운전자
  SAFETY_MANAGER = 'SAFETY_MANAGER', // 안전관리자
  SITE_SUPERVISOR = 'SITE_SUPERVISOR', // 현장감독
  GENERAL_LABORER = 'GENERAL_LABORER', // 일반작업자
  OTHER = 'OTHER' // 기타
}

/**
 * Skill levels
 */
export enum SkillLevel {
  BEGINNER = 'BEGINNER', // 초급 (1년 미만)
  INTERMEDIATE = 'INTERMEDIATE', // 중급 (1-3년)
  ADVANCED = 'ADVANCED', // 고급 (3-10년)
  EXPERT = 'EXPERT', // 전문가 (10년 이상)
  MASTER = 'MASTER' // 장인 (20년 이상)
}

/**
 * Contractor status
 */
export enum ContractorStatus {
  ACTIVE = 'ACTIVE', // 활동중
  INACTIVE = 'INACTIVE', // 비활동
  ON_LEAVE = 'ON_LEAVE', // 휴직
  SUSPENDED = 'SUSPENDED', // 정지
  TERMINATED = 'TERMINATED' // 계약종료
}

/**
 * Emergency contact information
 */
export interface EmergencyContact {
  name: string;
  relationship: 'SPOUSE' | 'PARENT' | 'CHILD' | 'SIBLING' | 'OTHER';
  phone: KoreanPhoneNumber;
  address?: string;
}

/**
 * Health information
 */
export interface HealthInfo {
  bloodType?: 'A' | 'B' | 'AB' | 'O';
  allergies?: string[];
  medications?: string[];
  medicalConditions?: string[];
  lastHealthCheckDate?: Date;
  healthCheckResult?: 'PASS' | 'CONDITIONAL' | 'FAIL';
}

/**
 * Contractor creation request
 */
export interface CreateContractorRequest {
  name: string;
  mobilePhoneNumber: KoreanPhoneNumber;
  email?: string;
  birthDate?: Date;
  gender?: 'MALE' | 'FEMALE';
  nationality?: string;
  address?: string;
  addressDetail?: string;
  specialization: ConstructionSpecialization;
  experienceYears: number;
  certifications: string[];
  licenseNumber?: string;
  skillLevel: SkillLevel;
  emergencyContact: EmergencyContact;
  healthInfo?: HealthInfo;
}

// ===============================================
// Partner Company Types
// ===============================================

/**
 * Partner company information
 */
export interface PartnerCompany {
  uuid: UUID;
  name: string;
  businessRegistrationNumber: KoreanBusinessNumber;
  address: KoreanAddress;
  representativeName: string;
  contactPhone: KoreanPhoneNumber;
  contactEmail?: string;
  website?: string;
  specialization: ConstructionSpecialization[];
  licenseNumbers: string[];
  establishedDate: Date;
  employeeCount: number;
  annualRevenue?: number;
  insuranceInfo?: InsuranceInfo;
  certifications: string[];
  companyType: CompanyType;
  status: CompanyStatus;
  creditRating?: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'CC' | 'C' | 'D';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Company types
 */
export enum CompanyType {
  CORPORATION = 'CORPORATION', // 주식회사
  LIMITED_COMPANY = 'LIMITED_COMPANY', // 유한회사
  PARTNERSHIP = 'PARTNERSHIP', // 합명회사
  SOLE_PROPRIETORSHIP = 'SOLE_PROPRIETORSHIP', // 개인사업자
  COOPERATIVE = 'COOPERATIVE', // 협동조합
  OTHER = 'OTHER'
}

/**
 * Company status
 */
export enum CompanyStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  BLACKLISTED = 'BLACKLISTED',
  UNDER_REVIEW = 'UNDER_REVIEW'
}

/**
 * Insurance information
 */
export interface InsuranceInfo {
  generalLiabilityInsurance: boolean;
  workersCompensationInsurance: boolean;
  professionalLiabilityInsurance: boolean;
  productLiabilityInsurance: boolean;
  insuranceProvider?: string;
  coverageAmount?: number;
  expirationDate?: Date;
}

/**
 * Partner company creation request
 */
export interface CreatePartnerCompanyRequest {
  name: string;
  businessRegistrationNumber: KoreanBusinessNumber;
  address: string;
  addressDetail?: string;
  representativeName: string;
  contactPhone: KoreanPhoneNumber;
  contactEmail?: string;
  website?: string;
  specialization: ConstructionSpecialization[];
  licenseNumbers: string[];
  establishedDate: Date;
  employeeCount: number;
  annualRevenue?: number;
  companyType: CompanyType;
  insuranceInfo?: InsuranceInfo;
  certifications?: string[];
}

// ===============================================
// Job Title & Occupation Types
// ===============================================

/**
 * Job title information
 */
export interface JobTitle {
  id: number;
  name: string;
  nameKorean: string;
  category: JobCategory;
  description?: string;
  requiredCertifications?: string[];
  averageSalary?: number;
  experienceRequired?: number;
  isActive: boolean;
}

/**
 * Job categories
 */
export enum JobCategory {
  CONSTRUCTION = 'CONSTRUCTION', // 건설
  ELECTRICAL = 'ELECTRICAL', // 전기
  PLUMBING = 'PLUMBING', // 배관
  MECHANICAL = 'MECHANICAL', // 기계
  SAFETY = 'SAFETY', // 안전
  MANAGEMENT = 'MANAGEMENT', // 관리
  ADMINISTRATION = 'ADMINISTRATION', // 사무
  OTHER = 'OTHER'
}

// ===============================================
// Team Management Types
// ===============================================

/**
 * Team information
 */
export interface Team {
  uuid: UUID;
  name: string;
  description?: string;
  tongPlaceUUID: UUID;
  teamLeaderUUID?: UUID;
  specialization: ConstructionSpecialization;
  maxMembers: number;
  currentMembers: number;
  workArea?: string;
  shiftSchedule?: ShiftSchedule;
  safetyRating?: number;
  productivity?: number;
  status: TeamStatus;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Team status
 */
export enum TeamStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  COMPLETED = 'COMPLETED'
}

/**
 * Shift schedule
 */
export interface ShiftSchedule {
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  workDays: WeekDay[];
  breakTimes?: BreakTime[];
}

/**
 * Week days
 */
export enum WeekDay {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY'
}

/**
 * Break time
 */
export interface BreakTime {
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  description?: string;
}

/**
 * Team member information
 */
export interface TeamMember {
  uuid: UUID;
  teamUUID: UUID;
  memberUUID: UUID;
  memberType: 'CONTRACTOR' | 'PARTNER_COMPANY_EMPLOYEE';
  role: TeamMemberRole;
  joinedAt: Date;
  leftAt?: Date;
  isActive: boolean;
  performanceRating?: number;
}

/**
 * Team member roles
 */
export enum TeamMemberRole {
  TEAM_LEADER = 'TEAM_LEADER',
  SENIOR_WORKER = 'SENIOR_WORKER',
  WORKER = 'WORKER',
  APPRENTICE = 'APPRENTICE',
  SAFETY_OFFICER = 'SAFETY_OFFICER'
}

// ===============================================
// API Response Types for Construction
// ===============================================

export type TongPlaceListResponse = PaginatedResponse<TongPlace>;
export type TongPlaceResponse = ApiResponse<TongPlace>;
export type ContractorListResponse = PaginatedResponse<Contractor>;
export type ContractorResponse = ApiResponse<Contractor>;
export type PartnerCompanyListResponse = PaginatedResponse<PartnerCompany>;
export type PartnerCompanyResponse = ApiResponse<PartnerCompany>;
export type TeamListResponse = PaginatedResponse<Team>;
export type TeamResponse = ApiResponse<Team>;
export type JobTitleListResponse = PaginatedResponse<JobTitle>;

// ===============================================
// Search & Filter Types for Construction
// ===============================================

/**
 * TongPlace search filters
 */
export interface TongPlaceSearchFilters {
  constructionType?: ConstructionType[];
  projectStatus?: ProjectStatus[];
  location?: {
    sido?: string;
    sigungu?: string;
  };
  budgetRange?: {
    min?: number;
    max?: number;
  };
  progressRange?: {
    min?: number;
    max?: number;
  };
  dateRange?: DateRange;
}

/**
 * Contractor search filters
 */
export interface ContractorSearchFilters {
  specialization?: ConstructionSpecialization[];
  skillLevel?: SkillLevel[];
  experienceRange?: {
    min?: number;
    max?: number;
  };
  certifications?: string[];
  status?: ContractorStatus[];
  location?: {
    sido?: string;
    sigungu?: string;
  };
}

/**
 * Partner company search filters
 */
export interface PartnerCompanySearchFilters {
  specialization?: ConstructionSpecialization[];
  companyType?: CompanyType[];
  status?: CompanyStatus[];
  employeeCountRange?: {
    min?: number;
    max?: number;
  };
  creditRating?: string[];
  location?: {
    sido?: string;
    sigungu?: string;
  };
  establishedDateRange?: DateRange;
}