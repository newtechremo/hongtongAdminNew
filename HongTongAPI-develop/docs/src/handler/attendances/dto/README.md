# Attendances DTO Documentation

## Component Overview

**Location**: `./src/handler/attendances/dto`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)

The `attendances/dto` folder contains Data Transfer Objects for the attendance management system, which is a core business functionality of the HongTong construction site management platform. This module handles attendance tracking for different user types across various organizational structures.

## Architecture Overview

### Business Domain Context
The attendance system manages check-in/check-out records for three organizational types:
- **Contractors** (개인 근로자): Individual construction workers
- **Partner Companies** (협력업체): Partner companies and their employees  
- **TongPlace** (현장): Construction sites with multiple affiliation types

### DTO Structure Pattern
All DTOs follow a hierarchical inheritance pattern with base classes containing common fields and specific implementations for each organizational type:

```
CreateAttendanceDefaultBodyDto (Base)
├── CreateContractorAttendanceBodyDto
├── CreatePartnerCompanyAttendanceBodyDto
└── CreateTongPlaceAttendanceBodyDto
```

## Core Implementation Details

### 1. Create Attendance DTOs (`create-attendance.dto.ts`)

#### Base DTO: `CreateAttendanceDefaultBodyDto`
Contains common attendance fields:
- `attendanceTime: Date` - UTC-0 timestamp for check-in time
- `affiliatedCompany: string` - Company name or site name for standalone sites
- `attendanceApproved: boolean` - Approval status with complex business logic
- `isFirstAttendance?: boolean` - First-time attendance flag
- `teamUUID: string` - Team identifier
- `jobTitleUUID: string` - Job title/position identifier
- `role?: TRole` - User role from USER_TYPE enum
- `tongPlaceUUID: string` - Construction site identifier
- `isAttendanceApprovedForceTrue?: boolean` - Force approval for consent link users

#### Business Logic for Attendance Approval
Complex approval workflow based on attendance method:
- **Site Search/My Site Attendance**: Always `false`, requires manual approval
- **QR Code Attendance**: Only available if previous attendance was approved (`true`)
- **Force Approval**: Special case for consent link users

#### Specialized DTOs
1. **`CreateContractorAttendanceBodyDto`**: Adds `contractorUUID`
2. **`CreatePartnerCompanyAttendanceBodyDto`**: Adds `partnerCompanyUUID` 
3. **`CreateTongPlaceAttendanceBodyDto`**: Most complex with:
   - `affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE` - Company classification
   - Optional `contractorUUID` and `partnerCompanyUUID`
   - Role tracking for both contractors and partner companies

#### QR Code Attendance
Special simplified DTO `CreateTongPlaceQRAttendanceDto` for QR-based check-ins with minimal fields (user and site UUIDs only).

### 2. Find Attendance DTOs (`find-attendance.dto.ts`)

#### Search Patterns
Base class `FindAttendanceDefaultDto` with common search fields:
- `uuid?: string` - Specific attendance record
- `targetDay?: Date` / `targetDayUTC?: Date` - Date filtering (local/UTC)
- `userUUID?: string` - User filtering
- `attendanceApproved?: boolean` - Approval status filtering
- `isFirstAttendance?: boolean` - First-time filtering
- `tongPlaceUUID?: string` - Site filtering

#### Specialized Search DTOs
1. **`FindContractorAttendanceDto`**: Adds contractor-specific filtering
2. **`FindPartnerCompanyAttendanceDto`**: Adds partner company filtering
3. **`FindTongPlaceAttendanceDto`**: Supports both contractor and partner company filtering

#### Special Search Cases
- **`FindContractorUserTodayAttendanceDto`**: Today's attendance for specific contractor users
- **`FindPartnerCompanyUserTodayAttendanceDto`**: Today's attendance for partner company users
- **`FindOneTodayAttendanceAtAnotherTongPlaceDto`**: Cross-site attendance validation
- **`FindTongPlaceAttendanceWithPageNation`**: Paginated site attendance queries

### 3. Attendance Info DTOs (`create-attendance-info.dto.ts`, `find-attendance-info.dto.ts`)

#### Attendance Info vs Attendance
Attendance Info represents summarized attendance data with:
- `firstAttendanceTime: Date` - First check-in time
- `lastAttendanceTime: Date` - Most recent check-in time
- Aggregated attendance status and metadata

#### Pattern Consistency
Follows same inheritance pattern as attendance DTOs:
- Base `CreateAttendanceInfoDefaultDto`
- Specialized versions for each organizational type
- Consistent field validation and business rules

### 4. Attendance Management DTOs

#### Approval Management (`update-attendance-approve.dto.ts`)
- **`UpdateOrganizationAttendanceApproveBaseDto`**: Base approval DTO
- Purpose-driven approval with `ATTENDANCE_APPROVE_ENUM`:
  - First-time attendance approval
  - Authorized attendance approval
- Date and site-specific approval operations

#### Role Management (`update-attendance-role.dto.ts`)
- **`UpdateAttendanceRoleDefaultDto`**: Standard role updates
- **`UpdateTongPlaceAttendanceRoleDto`**: Complex role management for site attendance
  - Supports updating main role, contractor role, and partner company role independently

#### Leave Time Management (`update-leave-work-time.dto.ts`)
- Check-out time management
- UTC timestamp handling for accurate time tracking

#### Attendance Removal (`remove-attendance.dto.ts`)
- Simple DTO for attendance record deletion
- Includes site UUID for role-based access control

### 5. Advanced Search DTOs (`getAttendanceByKeywordQuery.dto.ts`)

#### Comprehensive Search System
`GetAttendanceDefaultQueryDto` extends `PageNation` with advanced filtering:

**User Type Filtering**:
- `searchUserType: SEARCH_ATTENDANCE_USER_TYPE` - Admin vs worker filtering

**Multi-dimensional Filtering**:
- `teamUUID?: string[]` - Multiple team selection
- `keyword?: string` - Text search up to 1000 characters
- `contractorUUID?: string` - Contractor-specific filtering
- `partnerCompanyUUID?: string` - Partner company filtering
- `attendanceAccident?: boolean` - Accident occurrence filtering
- `attendanceApproved?: boolean` - Approval status filtering

**Advanced Sorting**:
- `sortingKey?: searchAttendanceSortingKeyType` - Sortable fields:
  - `attendanceTime` - Chronological sorting
  - `role` - Role-based sorting
  - `team` - Team-based sorting
  - `note` - Note-based sorting
- `sortDirection?: SORT_DIRECTION_ENUM` - ASC/DESC direction

## Business Logic & Rules

### 1. Attendance Approval Workflow
```typescript
// Business Rule Implementation
if (attendanceMethod === 'SITE_SEARCH' || attendanceMethod === 'MY_SITE') {
  attendanceApproved = false; // Always requires approval
} else if (attendanceMethod === 'QR_CODE') {
  attendanceApproved = latestAttendance.attendanceApproved; // Inherit from previous
}
```

### 2. First Attendance Detection
- Server-side calculation for site search and my site attendance
- Client-side fixed `false` for QR attendance (only authorized users can use QR)

### 3. Role-based Access Control
- Role inheritance from latest attendance when available
- Default to `COMMON_MEMBER` for new attendances
- Complex role management for multi-organizational site attendance

### 4. Multi-organizational Support
Sites can have multiple affiliated organizations:
- Standalone sites (TONG_PLACE type)
- Contractor-affiliated sites
- Partner company-affiliated sites
- Mixed affiliation sites

## Technical Specifications

### Validation Patterns
- **UUID Validation**: All UUIDs use `@IsUUID(4)` validation
- **Date Validation**: `@IsDateString()` for ISO string dates
- **Boolean Validation**: `@IsBoolean()` with optional transform wrappers
- **Enum Validation**: `@IsEnum()` with runtime enum checking
- **Array Validation**: Transform handling for query parameter arrays

### API Documentation Integration
- Comprehensive `@ApiProperty()` decorators
- GFM table generation for enum documentation using `generateGFMTable()`
- Line break formatting with `lineBreakFromMD`
- Korean language descriptions for business context

### Transformation Patterns
- `transformWrapper(Boolean)` for query parameter boolean conversion
- Array transformation for multi-select query parameters
- Date transformation with `Type(() => Date)`

## Integration Points

### Internal Dependencies
- `USER_TYPE` enum from users module for role management
- `ATTENDANCE_COMPANY_TYPE` from tong-place-attendance-infos
- `ATTENDANCE_APPROVE_ENUM` for approval workflow
- `PageNation` base class for paginated queries
- Entity imports: `Contractor`, `PartnerCompany`, `TongPlace`

### External System Integration
- Role-based access control system via `TRole` type
- Team management system for team-based filtering
- Job title system for position tracking
- Site management for multi-site operations

### Queue System Integration
- DTOs support async processing for attendance operations
- Batch approval operations for multiple attendance records
- Real-time attendance status updates

## Reconstruction Guidelines

### 1. Maintaining Business Logic Consistency
When modifying attendance DTOs:
- Preserve approval workflow logic across all organizational types
- Maintain role inheritance patterns
- Keep first attendance detection rules consistent

### 2. Adding New Organizational Types
To add new organization types:
1. Create new specialized DTO extending base classes
2. Add organization-specific UUID field
3. Update TongPlace DTOs to support new affiliation type
4. Add corresponding enum values and validation

### 3. Search Enhancement
For new search capabilities:
- Extend `GetAttendanceDefaultQueryDto` 
- Add validation decorators
- Update sorting enum if new sortable fields
- Consider performance impact of new filters

### 4. Approval Workflow Changes
When modifying approval logic:
- Update base DTO documentation
- Test all three organizational flows
- Verify QR code attendance restrictions
- Update force approval logic if needed

### 5. Performance Considerations
- Use indexed fields for search parameters
- Consider pagination for large result sets
- Optimize multi-organizational queries
- Cache frequently accessed lookup data

## API Usage Examples

### Creating Contractor Attendance
```typescript
const contractorAttendance = new CreateContractorAttendanceDto({
  body: new CreateContractorAttendanceBodyDto({
    attendanceTime: new Date(),
    affiliatedCompany: "ABC Construction",
    attendanceApproved: false,
    teamUUID: "team-uuid",
    jobTitleUUID: "job-title-uuid",
    contractorUUID: "contractor-uuid",
    tongPlaceUUID: "site-uuid"
  }),
  userUUID: "user-uuid"
});
```

### Advanced Attendance Search
```typescript
const searchQuery = new GetAttendanceDefaultQueryDto({
  searchUserType: SEARCH_ATTENDANCE_USER_TYPE.WORKER,
  targetDay: new Date(),
  teamUUID: ["team1-uuid", "team2-uuid"],
  keyword: "안전모",
  attendanceApproved: true,
  sortingKey: "attendanceTime",
  sortDirection: SORT_DIRECTION_ENUM.DESC,
  page: 1,
  pageSize: 20
});
```

This DTO system provides comprehensive attendance management capabilities while maintaining type safety, validation, and clear separation of concerns across different organizational structures in the construction industry.