# Attendance Counts Responses Documentation

## Component Overview

**Path**: `./src/handler/attendance-counts/responses`  
**Type**: Response DTO Module  
**Priority**: P1 (Core Business Functionality)  

The `attendance-counts/responses` module provides comprehensive response data transfer objects (DTOs) for attendance statistics API endpoints. This module is part of the attendance management system and handles the structured responses for various attendance counting scenarios.

## Technical Architecture

### Module Structure
```
responses/
├── attendance-counts-default-success.response.ts    # Base attendance count responses
├── attendance-counts-sum.response.ts               # Period-based aggregated responses  
├── attendance-counts-with-range-response.ts        # Range-based query responses
└── attendance-counts-with-stand-by.response.ts     # Responses with pending approval data
```

### Dependencies

#### Internal Dependencies
- `../../../base/responseBaseClass` - Base response classes
- `../../tong-places/entities/tong-place.entity` - TongPlace entity
- `../../contractors/responses/contractor.success.response` - Contractor response types
- `../../partner-companies/responses/partner-company.success.response` - Partner company response types
- `../../tong-places/responses/tong-place.success.response` - TongPlace response types

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### 1. Base Response Structure (`attendance-counts-default-success.response.ts`)

#### AttendanceCountDefaultResponse
The core response class that extends `BaseResponseWithOutPKParanoid` and provides detailed attendance statistics:

**Key Properties:**
- `targetDay: Date` - Local target date
- `targetDayUTC: Date` - UTC-0 target date
- `counting: number` - Total attendance count
- `administratorCounting: number` - Administrator attendance count (OWNER, CO_OWNER, MANAGER)
- `commonMemberCounting: number` - Common member attendance count (COMMON_MEMBER)
- `firstAttendanceAdministratorCounting: number` - First-time administrator attendance count
- `firstAttendanceCommonMemberCounting: number` - First-time common member attendance count
- `elderlyAdministratorCounting: number` - Elderly administrator attendance count
- `elderlyCommonMemberCounting: number` - Elderly common member attendance count
- `leaveWorkCounting: number` - Leave work count
- `leaveWorkAdministratorCounting: number` - Administrator leave work count
- `leaveWorkCommonMemberCounting: number` - Common member leave work count
- `leaveWorkAdministratorAccidentCounting: number` - Administrator accident leave work count
- `leaveWorkCommonMemberAccidentCounting: number` - Common member accident leave work count

#### Entity-Specific Response Classes
- **ContractorAttendanceCountDefaultResponse**: Extends base with contractor information
- **PartnerCompanyAttendanceCountDefaultResponse**: Extends base with partner company information  
- **TongPlaceAttendanceCountDefaultResponse**: Extends base with TongPlace information

#### Detailed Response Classes
- **AllTongPlacesDetailWithContractorDefaultResponse**: Container for multiple TongPlace details
- **TongPlacesDetailWithContractorDefaultResponse**: Comprehensive TongPlace statistics including:
  - Basic attendance metrics
  - Partner company statistics
  - Risk assessment document counts
  - TBM document counts
  - Emergency siren counts
  - Employee feedback metrics

### 2. Aggregated Responses (`attendance-counts-sum.response.ts`)

#### AttendanceCountSumResponse
Period-based aggregated response that omits specific fields and adds date range:
- Extends `AttendanceCountDefaultResponse` with `OmitType`
- Adds `startDate` and `endDate` for period specification
- Removes: `uuid`, `createdAt`, `updatedAt`, `deletedAt`, `targetDay`

#### Entity-Specific Sum Responses
- **ContractorAttendanceCountSumResponse**: Aggregated contractor attendance data
- **PartnerCompanyAttendanceCountSumResponse**: Aggregated partner company attendance data
- **TongPlaceAttendanceCountSumResponse**: Aggregated TongPlace attendance data

### 3. Range-Based Responses (`attendance-counts-with-range-response.ts`)

Provides paginated response structures for different entity types:

#### ContractorAttendanceCountWithRangeSuccessResponse
- `contractorAttendanceCount: ContractorAttendanceCountResponse[]` - Array of contractor attendance counts
- `count: number` - Total count for pagination

#### PartnerCompanyAttendanceCountWithRangeSuccessResponse
- `partnerCompanyAttendanceCount: PartnerCompanyAttendanceCountResponse[]` - Array of partner company attendance counts
- `count: number` - Total count for pagination

#### TongPlaceAttendanceCountWithRangeSuccessResponse
- `tongPlaceAttendanceCount: TongPlaceAttendanceCountResponse[]` - Array of TongPlace attendance counts
- `count: number` - Total count for pagination

### 4. Standby Responses (`attendance-counts-with-stand-by.response.ts`)

#### AttendanceCountWithStandbyResponse
Extends the default response with approval workflow data:
- `standbyAttendanceCounting: number` - Count of attendance records pending approval

#### Entity-Specific Standby Responses
- **ContractorAttendanceCountResponse**: Contractor attendance with standby data
- **PartnerCompanyAttendanceCountResponse**: Partner company attendance with standby data
- **TongPlaceAttendanceCountResponse**: TongPlace attendance with standby data

## Business Logic and Rules

### Role-Based Counting
The system categorizes users into two main groups:
- **Administrators**: OWNER, CO_OWNER, MANAGER roles
- **Common Members**: COMMON_MEMBER role

### Age-Based Categorization
- **Elderly Workers**: Special counting for elderly administrators and common members
- Separate tracking for compliance and safety monitoring

### Attendance States
- **Check-in Counting**: Tracks arrival at workplace
- **Leave Work Counting**: Tracks departure from workplace  
- **Accident Leave**: Special category for accident-related departures
- **Standby Approval**: Pending approval workflow integration

### First-Time Attendance Tracking
- Monitors new worker introductions to sites
- Separate counting for administrators vs common members
- Important for onboarding and safety orientation compliance

## Integration Points

### With Attendance System
- Primary consumer of attendance data from `attendances` module
- Processes raw attendance records into statistical summaries
- Integrates with approval workflow for standby counts

### With User Management
- Consumes contractor, partner company, and TongPlace entity data
- Role-based access control integration
- User type categorization for statistical breakdown

### With Document Management
- Integrates risk assessment document counts
- TBM (Tool Box Meeting) document tracking
- Safety compliance documentation metrics

### With Safety Systems
- Emergency siren count integration
- Employee feedback processing metrics
- Safety compliance rate calculations

## Technical Specifications

### Response Type Hierarchy
```
BaseResponseWithOutPKParanoid
└── AttendanceCountDefaultResponse
    ├── ContractorAttendanceCountDefaultResponse
    ├── PartnerCompanyAttendanceCountDefaultResponse
    ├── TongPlaceAttendanceCountDefaultResponse
    └── AttendanceCountWithStandbyResponse
        ├── ContractorAttendanceCountResponse
        ├── PartnerCompanyAttendanceCountResponse
        └── TongPlaceAttendanceCountResponse
```

### API Documentation Integration
- All response classes use `@nestjs/swagger` decorators
- Comprehensive `@ApiProperty` documentation for each field
- Korean language descriptions for business context
- Type safety with nullable/required specifications

### Date Handling
- Dual timezone support: local time and UTC
- Period-based queries with start/end date ranges
- Target day specifications for specific date queries

## Reconstruction Guidelines

### Adding New Response Types
1. Extend appropriate base class (`AttendanceCountDefaultResponse` or `AttendanceCountWithStandbyResponse`)
2. Add entity-specific properties using `@ApiProperty` decorators
3. Follow naming convention: `{Entity}AttendanceCount{Variant}Response`
4. Include Korean descriptions for business context

### Modifying Existing Responses
1. Maintain backward compatibility for API consumers
2. Use `OmitType` or `PickType` for selective field inclusion
3. Update Swagger documentation for API changes
4. Consider impact on aggregation logic

### Performance Considerations
1. Response objects are designed for JSON serialization
2. Large arrays use pagination with count properties
3. Avoid deep nesting for complex object graphs
4. Consider caching strategies for frequently accessed aggregations

### Data Consistency
1. All counts should be non-negative integers
2. Date fields should maintain timezone consistency
3. Aggregated values should sum correctly across entity types
4. Null safety for optional fields

## Domain Integration

### With TongPlace Domain
- Primary workspace context for all attendance counting
- Site-specific statistics and compliance metrics
- Multi-entity aggregation at site level

### With Contractor Management
- Individual contractor attendance tracking
- Role-based categorization and counting
- Performance metrics for contractor evaluation

### Partner Company Management
- Company-level attendance aggregation
- Cross-company comparison metrics
- Compliance tracking at organization level

### Safety and Compliance
- Integration with risk assessment workflows
- Safety education completion tracking
- Emergency response metrics
- Employee feedback processing

This module represents a critical component of the attendance management system, providing structured and comprehensive statistical data for various stakeholders in the construction site management ecosystem.