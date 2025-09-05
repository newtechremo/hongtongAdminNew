# TongPlace Attendances Responses Documentation

## Overview

The `tong-place-attendances/responses` directory contains comprehensive response DTOs for TongPlace attendance API endpoints. These response classes provide structured data formats for attendance queries, statistics, and search results, supporting complex multi-company construction site attendance management.

## Component Purpose

This response collection manages:
- **Attendance Record Responses**: Individual and bulk attendance data
- **Statistical Aggregations**: Count and summary data for attendance reporting
- **Search Results**: Paginated and filtered attendance queries
- **Status Checks**: Current attendance state verification
- **Multi-Company Reporting**: Contractor, partner company, and TongPlace statistics

## Files Analysis

### 1. find-tong-place-attendance.success.response.ts

**Purpose**: Simple container response for TongPlace and Contractor relationship data.

**Key Components:**
```typescript
export class FindTongPlaceWithContractor {
  tongPlace: TongPlaceDefaultSuccessResponse;
  contractor: ContractorDefaultSuccessResponse;
}
```

**Business Context:**
- **Relationship Display**: Shows TongPlace associated with its primary contractor
- **Site Overview**: Provides basic site-contractor association information
- **Navigation Support**: Enables UI navigation between related entities

**Usage Pattern:**
- Used for site overview displays
- Contractor-site relationship verification
- Basic navigation and reference data

### 2. get-attendance-count.success.response.ts

**Purpose**: Comprehensive attendance statistics and count aggregations across all company types.

#### Core Response Classes

##### Statistical Breakdown Response
```typescript
export class GetResourceCountsSuccessResponse {
  contractorAttendanceCount: ContractorAttendanceCountResponse;
  partnerCompanyAttendanceCountList: PartnerCompanyAttendanceCountResponse[];
  tongPlaceAttendanceCount: TongPlaceAttendanceCountResponse;
}
```

**Features:**
- **Multi-Company Statistics**: Separate counts for each company type
- **Contractor Data**: Single contractor attendance summary
- **Partner Company Array**: Multiple partner companies with individual stats
- **TongPlace Direct**: Direct TongPlace employee attendance

##### User Attendance History
```typescript
export class GetUserTongPlaceAttendanceSuccessResponse {
  tongPlaceAttendance: TongPlaceAttendanceDefaultSuccessResponse[];
  count: number;
}
```

**Features:**
- **Paginated Results**: Array of attendance records with total count
- **User-Specific**: Filtered for specific user attendance history
- **Complete Records**: Full attendance details per record

##### Aggregated Summaries
```typescript
export class GetResourceCountSumSuccessResponse {
  contractorAttendanceCountSum: ContractorAttendanceCountSumResponse;
  partnerCompanyAttendanceCountSumList: PartnerCompanyAttendanceCountSumResponse[];
  tongPlaceAttendanceCountSum: TongPlaceAttendanceCountSumResponse;
}
```

**Features:**
- **Sum Aggregations**: Mathematical totals across time periods
- **Multi-Company Sums**: Separate summations per company type
- **Reporting Data**: Designed for dashboard and report generation

**Integration Dependencies:**
- `attendance-counts/responses/*`: Imports specialized count response types
- Cross-module response type reuse for consistency

### 3. tong-place-attendance.success.response.ts

**Purpose**: Primary attendance response DTOs with comprehensive attendance record formatting.

#### Core Response Hierarchy

##### Base Attendance Response
```typescript
export class TongPlaceAttendanceDefaultSuccessResponse extends BaseResponseWithOutPKParanoid {
  // Time Management
  attendanceDateLocal: string;
  attendanceTime: Date;
  attendanceDateUTC: string;
  leaveWorkTime?: Date;
  leaveWorkDateUTC?: string;
  
  // Company Affiliation
  affiliatedCompany: string;
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  contractorRole?: string;
  partnerCompanyRole?: string;
  
  // Attendance Status
  attendanceApproved: boolean;
  isFirstAttendance: boolean;
  note?: string;
  role?: TRole;
}
```

**Core Features:**
- **Dual Time Zones**: Local and UTC time tracking for global compatibility
- **Multi-Company Support**: Flexible company affiliation with role tracking
- **Status Management**: Approval and first-time attendance flags
- **Filtering Context**: Role and company information for access control

##### Extended Relationship Response
```typescript
export class TongPlaceAttendanceWithRelations extends TongPlaceAttendanceDefaultSuccessResponse {
  team: TeamDefaultSuccessResponse;
  jobTitle: JobTitleDefaultSuccessResponse;
}
```

**Enhanced Features:**
- **Team Information**: Complete team details including hierarchy
- **Job Title Details**: Position information with descriptions
- **Organizational Context**: Full organizational structure for attendance record

##### Search-Optimized Response
```typescript
export class SearchTongPlaceAttendance extends TongPlaceAttendanceDefaultSuccessResponse {
  userUUID: string;
  team: TeamDefaultSuccessResponse;
  jobTitle: JobTitleDefaultSuccessResponse;
  profile: ProfileDefaultSuccessResponse;
}
```

**Search Features:**
- **User Identification**: Includes user UUID for search context
- **Complete Profile**: Full user profile information
- **Relationship Data**: Team and job title for filtering
- **Search Context**: Optimized for search result displays

##### Paginated Search Results
```typescript
export class SearchTongPlaceAttendanceSuccessResponse {
  tongPlaceAttendance: SearchTongPlaceAttendance[];
  count: number;
}
```

**Pagination Support:**
- **Result Array**: Array of search-optimized attendance records
- **Total Count**: Total records matching search criteria
- **Frontend Support**: Enables pagination UI implementation

##### Today's Attendance Status
```typescript
export class GetIsTodayAttendanceSuccessResponse {
  isTodayAttendance: boolean;
  attendanceApproved: boolean;
}
```

**Status Features:**
- **Daily Check**: Simple boolean for today's attendance
- **Approval Status**: Attendance approval state
- **Quick Validation**: Fast response for check-in validation

## Architecture Patterns

### 1. Response Inheritance Hierarchy
```
BaseResponseWithOutPKParanoid
└── TongPlaceAttendanceDefaultSuccessResponse
    ├── TongPlaceAttendanceWithRelations
    └── SearchTongPlaceAttendance
```

**Benefits:**
- **Consistent Structure**: Common fields across all attendance responses
- **Selective Enhancement**: Add relationships as needed
- **Type Safety**: Strong typing for different use cases

### 2. Multi-Company Response Strategy
```typescript
// Single contractor response
contractorAttendanceCount: ContractorAttendanceCountResponse;

// Multiple partner companies array
partnerCompanyAttendanceCountList: PartnerCompanyAttendanceCountResponse[];

// Direct TongPlace response
tongPlaceAttendanceCount: TongPlaceAttendanceCountResponse;
```

**Business Logic:**
- **Single Contractor**: One primary contractor per TongPlace
- **Multiple Partners**: Array supports multiple subcontractors
- **Direct Employees**: TongPlace can have direct employees

### 3. Time Zone Management
```typescript
// Local time for user display
attendanceDateLocal: string;
attendanceTime: Date;

// UTC time for system processing
attendanceDateUTC: string;
leaveWorkDateUTC: string;
```

**Features:**
- **User Experience**: Local times for user-facing displays
- **System Consistency**: UTC times for server processing and storage
- **Global Support**: Handles multiple time zones across sites

### 4. Swagger Documentation Integration
```typescript
@ApiProperty({
  description: `무사고 확인, 시스템 퇴근 비고 ${generateGFMTable([
    ['키', '값'],
    ...getKenAndValueArrayFromEnum(ATTENDANCE_SWAGGER),
  ])}`,
  required: false,
  nullable: true,
})
note: string;
```

**Documentation Features:**
- **Auto-Generated Tables**: Enum values displayed as markdown tables
- **Korean Descriptions**: Localized documentation for Korean development team
- **Required/Nullable**: Clear field requirement specifications

## Business Domain Integration

### Company Type Management
```typescript
enum ATTENDANCE_COMPANY_TYPE {
  CONTRACTOR = 'CONTRACTOR',
  PARTNER_COMPANY = 'PARTNER_COMPANY', 
  TONG_PLACE = 'TONG_PLACE'
}
```

**Response Handling:**
- **Type-Specific Fields**: Different UUID and role fields per company type
- **Flexible Display**: UI can adapt based on company type
- **Filtering Support**: Enable company-specific queries

### Role-Based Response Filtering
```typescript
role?: TRole;
contractorRole?: string;
partnerCompanyRole?: string;
```

**Security Integration:**
- **Access Control**: Role information for permission checking
- **Context Preservation**: Original role at time of attendance
- **Multi-Level Roles**: Support for different role systems per company type

### Safety and Compliance
```typescript
note?: string; // Includes safety notes, accident indicators
attendanceApproved: boolean; // Compliance approval tracking
```

**Safety Features:**
- **Incident Notes**: Safety-related attendance notes
- **Approval Workflow**: Compliance with safety approval processes
- **Audit Trail**: Historical record of approval states

## Integration Points

### Cross-Module Dependencies
- `contractors/responses/contractor.success.response`: Contractor data formatting
- `tong-places/responses/tong-place.success.response`: TongPlace data formatting
- `attendance-counts/responses/*`: Statistical aggregation responses
- `teams/responses/team.success.response`: Team information formatting
- `job-titles/responses/job-title.success.response`: Position data formatting
- `profiles/responses/profile.success.response`: User profile formatting

### API Endpoint Mapping
```typescript
// Individual attendance records
GET /attendances -> TongPlaceAttendanceDefaultSuccessResponse[]

// Search with filters
GET /attendances/search -> SearchTongPlaceAttendanceSuccessResponse

// Statistics dashboard
GET /attendances/counts -> GetResourceCountsSuccessResponse

// Daily status check
GET /attendances/today -> GetIsTodayAttendanceSuccessResponse
```

## Performance Considerations

### Response Size Optimization
- **Selective Relationships**: Different response classes for different data needs
- **Pagination Support**: Count fields enable efficient pagination
- **Field Selection**: Base class provides minimal data, extensions add details

### Caching Strategies
```typescript
// Cacheable responses
GetIsTodayAttendanceSuccessResponse; // Daily cache with user key
GetResourceCountsSuccessResponse; // Dashboard cache with site key

// Real-time responses  
SearchTongPlaceAttendanceSuccessResponse; // No cache for search results
```

### Database Query Optimization
- **Relationship Loading**: Different response classes suggest different query strategies
- **Count Queries**: Separate count responses indicate optimized counting queries
- **Filter Integration**: Role and company fields enable efficient WHERE clauses

## Security and Validation

### Data Sanitization
- **Role Filtering**: Response includes role context for permission checks
- **Company Segregation**: Company-specific UUIDs enable data isolation
- **Approval States**: Attendance approval flags for compliance verification

### Response Validation
- **Type Safety**: Strong TypeScript typing prevents malformed responses
- **Required Fields**: Clear required/optional field specifications
- **Enum Validation**: Company types and other enums ensure valid values

## Reconstruction Guidelines

### Adding New Response Types
1. Extend appropriate base class (`TongPlaceAttendanceDefaultSuccessResponse`)
2. Add new relationships as needed
3. Include proper Swagger documentation
4. Consider caching implications
5. Update related API endpoints

### Extending Statistical Responses
1. Follow existing pattern (contractor/partner/tongplace structure)
2. Add corresponding sum response if needed
3. Include proper aggregation fields
4. Consider performance implications for large datasets

### Multi-Company Response Patterns
1. Single response for primary company (contractor)
2. Array response for multiple companies (partners)
3. Direct response for site-specific data (tongplace)
4. Maintain consistent naming conventions

### Best Practices
- **Consistent Inheritance**: Use base classes for common fields
- **Selective Loading**: Create specific response types for different use cases
- **Documentation**: Include comprehensive Swagger documentation
- **Type Safety**: Leverage TypeScript for compile-time validation
- **Performance**: Consider response size and caching implications

This response collection provides comprehensive data formatting for a sophisticated construction site attendance management system, supporting multi-company environments with strong type safety and flexible querying capabilities.