# Partner Company Attendance Counts Component

## Component Overview

**Path**: `./src/handler/partner-company-attendance-counts`  
**Type**: Business Domain Module (P1 Priority)  
**Purpose**: Manages statistical tracking and aggregation of partner company attendance data

This module provides comprehensive attendance counting and statistical analysis for partner companies operating at TongPlaces. It maintains daily attendance counts with various categorical breakdowns including role-based counts, first-time attendance tracking, and elderly worker statistics.

## Technical Architecture

### Module Structure
```
partner-company-attendance-counts/
├── partner-company-attendance-counts.module.ts      # NestJS module definition
├── partner-company-attendance-counts.controller.ts  # REST API (1 endpoint)
├── partner-company-attendance-counts.service.ts     # Business logic (8 methods)
├── partner-company-attendance-counts.provider.ts    # Database repository provider
├── entities/
│   └── partner-company-attendance-count.entity.ts   # TypeORM entity
├── constants/
│   └── partner-company-attendance-count.default-select.ts  # Field selection
└── *.spec.ts                                        # Test files
```

### Dependencies

#### Internal Dependencies
- **Base Classes**: `HongTongAttendanceCountEntity` from `src/base/hongTongBaseEntity`
- **Related Entities**: `PartnerCompany`, `TongPlace`
- **Services**: `AttendanceAccidentsService`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`
- **Utilities**: `executeQueryWithTransaction`, `getSerializedErrorHandler`

#### External Dependencies
- **Framework**: NestJS (`@nestjs/common`, `@nestjs/swagger`)
- **Database**: TypeORM with MySQL support
- **Date/Time**: moment-timezone for timezone handling
- **Validation**: `class-validator`, `class-transformer`

### Core Entity Definition

The `PartnerCompanyAttendanceCount` entity extends `HongTongAttendanceCountEntity`:

```typescript
// Primary Key Components (Composite)
partnerCompany: PartnerCompany (via partnerCompanyUUID)
tongPlace: TongPlace (via tongPlaceUUID)
targetDay: Date                  # The date being counted (Local timezone)

// Inherited Count Fields from HongTongAttendanceCountEntity
administratorCounting: number           # Count of administrator-role attendees
commonMemberCounting: number           # Count of regular member attendees
firstAttendanceAdministratorCounting: number  # First-time admin attendees
firstAttendanceCommonMemberCounting: number   # First-time regular attendees
elderlyAdministratorCounting: number   # Elderly (65+) admin attendees
elderlyCommonMemberCounting: number    # Elderly (65+) regular attendees
targetDayUTC: Date                     # UTC version for queries
```

## Core Implementation Details

### Business Logic

#### 1. Count Record Creation
```typescript
async createPartnerCompanyAttendanceCount(params: CreatePartnerCompanyAttendanceCountDto)
```
- **Timezone Processing**: Converts target day to both local and UTC formats
- **Entity Validation**: Validates partner company and TongPlace existence
- **Initialization**: Creates count record with zero values for all counting fields
- **Transaction Support**: Supports both transactional and non-transactional creation

#### 2. Count Record Retrieval
```typescript
async findOnePartnerCompanyAttendanceCount(params: FindPartnerCompanyAttendanceCountDto)
```
- **Composite Key Search**: Searches by partner company, TongPlace, and target day
- **Flexible Filtering**: Supports partial parameter matching
- **Optimized Selection**: Uses specific field selection for performance

#### 3. Count Updates (Multiple Strategies)

##### Basic Update (Additive)
```typescript
async updatePartnerCompanyAttendanceCount(params: UpdatePartnerCompanyAttendanceCountDto)
```
- **Additive Logic**: Adds provided values to existing counts
- **Field Validation**: Only processes numeric, non-null values
- **Atomic Updates**: Ensures consistent count modifications

##### Increment Operations
```typescript
async increasePartnerCompanyAttendanceCount(params: UpdatePartnerCompanyAttendanceCountDto)
```
- **SQL-Level Increments**: Uses database-level increment operations (`column + 1`)
- **Performance Optimized**: Avoids race conditions with atomic SQL operations
- **Selective Updates**: Only increments fields with valid values

##### Decrement Operations
```typescript
async decreasePartnerCompanyAttendanceCount(params: UpdatePartnerCompanyAttendanceCountDto)
```
- **SQL-Level Decrements**: Uses database-level decrement operations (`column - 1`)
- **Consistency Guaranteed**: Prevents negative count values through proper validation
- **Batch Support**: Supports multiple field decrements in single operation

#### 4. Flexible Update with Custom Parameters
```typescript
async updatePartnerCompanyAttendanceCountByFindParams(params, findParams)
```
- **Separated Concerns**: Separates find logic from update parameters
- **Custom Queries**: Allows complex search criteria separate from update data
- **Advanced Use Cases**: Supports complex business logic requiring different find/update parameters

#### 5. Range-Based Queries
```typescript
async getPartnerCompanyAttendanceCountsWithRange(params, tongPlaceParams, query)
```
- **Date Range Filtering**: Searches within start and end date ranges
- **Pagination Support**: Built-in pagination with configurable page sizes
- **Sorting**: Ordered by target day (descending) for recent-first display
- **Performance Optimized**: Uses UTC dates for efficient range queries

### API Endpoints

#### GET `/:tongPlaceUUID/:partnerCompanyUUID` - Range-Based Count Retrieval
**Purpose**: Retrieve partner company attendance counts for a date range within a TongPlace

**Parameters**:
- `tongPlaceUUID` (path): TongPlace identifier
- `partnerCompanyUUID` (path): PartnerCompany identifier  
- Query parameters from `GetAttendanceCountsWithRangeDto`:
  - `startDate`: Beginning of date range
  - `endDate`: End of date range
  - `page`: Pagination page number
  - `count`: Items per page

**Authorization**:
- **Guards**: Health + JWT + EmergencySiren + Role
- **Roles**: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER (all entity types)
- **Hierarchy**: Contractor(0) → PartnerCompany(1) → TongPlace(2)

**Business Logic**:
1. **Date Processing**: Converts dates to proper start/end boundaries using moment
2. **Transaction Execution**: Executes query within transaction for consistency
3. **Range Query**: Performs efficient UTC-based date range filtering
4. **Pagination**: Returns paginated results with total count
5. **Error Handling**: Comprehensive error handling with serialized responses

**Response**: `PartnerCompanyAttendanceCountWithRangeSuccessResponse`

### Integration Points

#### 1. Attendance Management System
- **Count Updates**: Triggered by attendance approval/rejection workflows
- **Role Changes**: Updated when user roles change within partner companies
- **Bulk Operations**: Supports batch updates during mass approval operations

#### 2. Reporting and Analytics
- **Dashboard Data**: Provides statistical data for management dashboards
- **Trend Analysis**: Enables historical attendance trend analysis
- **Performance Metrics**: Supports KPI calculation and reporting

#### 3. Business Intelligence
- **First-Time Tracking**: Enables analysis of workforce onboarding patterns
- **Demographic Analysis**: Supports elderly worker compliance and tracking
- **Role Distribution**: Provides insights into workforce role distribution

## Technical Specifications

### Database Schema
**Table**: `partner_company_attendance_counts`
**Primary Key**: Composite (`partnerCompanyUUID`, `tongPlaceUUID`, `targetDay`)
**Key Indexes**:
- Primary key constraint
- Foreign key indexes on partner company and TongPlace
- Date range index on `targetDayUTC` for efficient range queries

### Count Categories Breakdown

#### Role-Based Counts
- **Administrator Counting**: Users with administrative roles (CO_OWNER, MANAGER)
- **Common Member Counting**: Regular workers without administrative privileges

#### First-Time Attendance Tracking
- **First Attendance Administrator**: First-time workplace access for administrators
- **First Attendance Common Member**: First-time workplace access for regular workers

#### Demographic Tracking
- **Elderly Administrator**: Administrators aged 65 and above
- **Elderly Common Member**: Regular workers aged 65 and above

### Performance Considerations
- **UTC Date Indexing**: Uses UTC dates for efficient range queries across timezones
- **Atomic Operations**: Database-level increment/decrement for thread safety
- **Selective Updates**: Only updates fields with actual value changes
- **Optimized Pagination**: Efficient pagination with proper indexing

### Business Rules

#### Count Integrity
- **Non-Negative Counts**: All count fields must remain non-negative
- **Atomic Updates**: Count modifications are atomic to prevent race conditions
- **Validation**: Input validation ensures only valid numeric operations

#### Timezone Handling
- **Local Date Storage**: Maintains local timezone dates for business logic
- **UTC Query Optimization**: Uses UTC dates for cross-timezone range queries
- **TongPlace Timezone**: Respects individual TongPlace timezone settings

#### Data Consistency
- **Transaction Support**: All operations support database transactions
- **Error Recovery**: Comprehensive error handling with rollback support
- **Audit Trail**: Maintains creation and update timestamps

## Reconstruction Guidelines

### Prerequisites
1. **Base Infrastructure**: `HongTongAttendanceCountEntity` must be available
2. **Related Entities**: `PartnerCompany` and `TongPlace` entities must exist
3. **Database Setup**: MySQL with proper composite key constraints
4. **Date/Time Libraries**: moment-timezone for timezone handling

### Implementation Steps

#### 1. Entity Setup
```typescript
@Entity()
export class PartnerCompanyAttendanceCount extends HongTongAttendanceCountEntity {
  @PrimaryColumn() partnerCompanyUUID: string;
  @PrimaryColumn() tongPlaceUUID: string;
  @PrimaryColumn() targetDay: Date;
  
  @ManyToOne(() => PartnerCompany)
  partnerCompany: PartnerCompany;
  
  @ManyToOne(() => TongPlace)
  tongPlace: TongPlace;
}
```

#### 2. Service Implementation
```typescript
@Injectable()
export class PartnerCompanyAttendanceCountsService {
  // CRUD operations with transaction support
  // Atomic increment/decrement operations
  // Range-based querying with pagination
  // Timezone-aware date processing
}
```

#### 3. Controller Setup
```typescript
@Controller('/partner-company-attendance-counts')
export class PartnerCompanyAttendanceCountsController {
  // Single endpoint for range-based queries
  // Complex authorization with hierarchical roles
  // Date range processing with timezone support
}
```

#### 4. Integration Hooks
```typescript
// Integration points for count updates
// Called from attendance approval workflows
// Updated during role change operations
// Triggered by bulk attendance operations
```

### Testing Strategy
- **Unit Tests**: Service method validation and count logic
- **Integration Tests**: Controller endpoint testing with various parameters
- **Range Query Tests**: Date range boundary testing
- **Concurrency Tests**: Atomic operation validation
- **Timezone Tests**: Multi-timezone date handling validation

### Monitoring Points
- **Count Accuracy**: Monitor count consistency with actual attendance records
- **Query Performance**: Track range query performance with large datasets
- **Update Frequency**: Monitor count update patterns and frequencies
- **Data Integrity**: Validate count non-negativity and consistency

### Common Use Cases
1. **Daily Dashboard**: Current day attendance counts for management overview
2. **Weekly Reports**: 7-day range queries for weekly attendance analysis
3. **Monthly Analytics**: Monthly range queries for trend analysis
4. **Role Analysis**: Breaking down attendance by administrative vs. regular roles
5. **Compliance Reporting**: Elderly worker count tracking for regulatory compliance

---

This module provides essential statistical foundation for the partner company attendance system, enabling comprehensive analytics, reporting, and business intelligence for workforce management in the HongTong platform.