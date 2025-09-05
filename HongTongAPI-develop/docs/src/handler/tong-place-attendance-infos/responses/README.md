# TongPlace Attendance Infos Responses Documentation

## Overview

The `responses` folder within the `tong-place-attendance-infos` module contains standardized API response classes that define the structure and documentation for attendance information data returned by the system. These response classes follow the established 현장통 (HongTong) patterns for type-safe API responses with comprehensive Swagger documentation.

## Component Purpose

This component provides structured response definitions for attendance information APIs, ensuring consistent data formats and comprehensive documentation across all attendance-related endpoints. It supports both individual attendance info responses and aggregated responses with additional metadata like user details, team information, and attendance counts.

## Technical Architecture

### File Structure
```
responses/
├── tong-place-attendance-info.success.response.ts - Base and extended attendance info responses
└── tong-place-attendance-info-with-total-count.success.response.ts - Aggregated responses with counts
```

### Implementation Pattern
The responses follow the established 현장통 architecture:
- **Base Response Classes**: Extend from common base classes in `src/base/`
- **Swagger Documentation**: Comprehensive `@ApiProperty` annotations
- **Type Safety**: Strong typing with imported interfaces and enums
- **Composition Pattern**: Extended classes for different response contexts
- **Internationalization**: Korean descriptions for API documentation

## Core Implementation Details

### TongPlaceAttendanceInfoDefaultSuccessResponse

**Location**: `tong-place-attendance-info.success.response.ts:7-68`

```typescript
export class TongPlaceAttendanceInfoDefaultSuccessResponse extends BaseResponseWithOutPKParanoid
```

**Purpose**: Defines the standard response structure for attendance information records.

**Key Properties**:
- `firstAttendanceTime`: First attendance timestamp for the period
- `lastAttendanceTime`: Most recent attendance timestamp
- `affiliatedCompany`: Company name the user is affiliated with
- `affiliatedCompanyType`: Company type enum (CONTRACTOR/PARTNER_COMPANY/TONG_PLACE)
- `attendanceApproved`: Boolean flag for attendance approval status
- `role`: User's role within the attendance context
- `contractorUUID`: Optional contractor identifier for filtering
- `partnerCompanyUUID`: Optional partner company identifier for filtering
- `userUUID`: User identifier
- `tongPlaceUUID`: TongPlace (construction site) identifier

**Base Class**: Extends `BaseResponseWithOutPKParanoid` which provides:
- Standard paranoid deletion fields (deletedAt)
- UUID and timestamp fields (uuid, createdAt, updatedAt)
- Excludes primary key field from response

### TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse

**Location**: `tong-place-attendance-info.success.response.ts:70-83`

```typescript
export class TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse extends TongPlaceAttendanceInfoDefaultSuccessResponse
```

**Purpose**: Extended response that includes team and job title information alongside attendance data.

**Additional Properties**:
- `team`: Complete team information (`TeamDefaultSuccessResponse`)
- `jobTitle`: Complete job title information (`JobTitleDefaultSuccessResponse`)

**Use Case**: Used when attendance information needs to be displayed with full organizational context.

### TongPlaceAttendanceInfoWithTotalCountDefaultSuccessResponse

**Location**: `tong-place-attendance-info-with-total-count.success.response.ts:8-33`

```typescript
export class TongPlaceAttendanceInfoWithTotalCountDefaultSuccessResponse extends TongPlaceAttendanceInfoDefaultSuccessResponse
```

**Purpose**: Comprehensive attendance response with user profile, team, job title, and attendance count aggregation.

**Enhanced Properties**:
- `user`: User information with profile (`UserWithProfileSuccessResponse`)
- `team`: Team information (`TeamDefaultSuccessResponse`)
- `jobTitle`: Job title information (`JobTitleDefaultSuccessResponse`)
- `attendanceCount`: Number of attendance records within the queried period

**Special Note**: User profile includes profile data but explicitly excludes fileList for performance optimization.

### getResourceAttendanceInfosSuccessResponse

**Location**: `tong-place-attendance-info-with-total-count.success.response.ts:35-52`

```typescript
export class getResourceAttendanceInfosSuccessResponse
```

**Purpose**: Container response for paginated or filtered attendance information lists.

**Properties**:
- `resourceAttendanceInfo`: Array of attendance info objects with counts
- `count`: Total number of records

**Dynamic Key Mapping**: The response supports different key names based on the resource type:
- `contractorAttendanceInfo`: For contractor-specific attendance queries
- `partnerCompanyAttendanceInfo`: For partner company attendance queries  
- `tongPlaceAttendanceInfo`: For site-based attendance queries

This flexible naming convention allows the same response structure to be used across different attendance contexts while maintaining clear semantic meaning.

## Business Logic and Rules

### Attendance Information Aggregation
The response classes support multiple levels of data aggregation:

1. **Basic Level**: Core attendance timing and approval information
2. **Organizational Level**: Includes team and job title context
3. **Comprehensive Level**: Adds user profiles and attendance counts
4. **Collection Level**: Supports paginated lists with metadata

### Company Type Integration
The responses utilize the `ATTENDANCE_COMPANY_TYPE` enum from the `enum/` folder to provide:
- Type-safe company classification
- Consistent terminology across API endpoints
- Support for different organizational hierarchies

### Performance Optimization
- **Selective Field Loading**: User profiles exclude heavyweight fields like file lists
- **Lazy Loading Support**: Related entities can be loaded on-demand
- **Efficient Aggregation**: Count operations optimized for large datasets

## Dependencies

### Internal Dependencies
- **Base Classes**: `BaseResponseWithOutPKParanoid` from `src/base/responseBaseClass`
- **Related Responses**: 
  - `TeamDefaultSuccessResponse` from `teams/responses/`
  - `JobTitleDefaultSuccessResponse` from `job-titles/responses/`
  - `UserWithProfileSuccessResponse` from `users/responses/`
- **Enums**: `ATTENDANCE_COMPANY_TYPE` from local `enum/` folder
- **Utilities**: `lineBreakFromMD` from `src/utils/MarkDownUtils`

### External Dependencies
- **@nestjs/swagger**: For API documentation annotations
- **TypeScript**: For type safety and interfaces

## Integration Points

### API Controller Integration
These response classes are used by:
- `tong-place-attendance-infos.controller.ts`: All GET endpoints
- Cross-module controllers that need attendance information
- Swagger API documentation generation

### Service Layer Integration
- Service methods return these typed responses
- Supports both single record and collection responses
- Enables type-safe data transformation

### Database Integration
- Maps from TypeORM entity data to API response format
- Supports complex joins and aggregations
- Maintains referential integrity with related entities

## Technical Specifications

### Response Class Hierarchy
```
BaseResponseWithOutPKParanoid (base)
├── TongPlaceAttendanceInfoDefaultSuccessResponse
│   ├── TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse
│   └── TongPlaceAttendanceInfoWithTotalCountDefaultSuccessResponse
└── getResourceAttendanceInfosSuccessResponse (standalone)
```

### Swagger Documentation Pattern
All properties include comprehensive `@ApiProperty` annotations with:
- Korean descriptions for clarity
- Required/nullable flags
- Type information for complex objects
- Multi-line descriptions using markdown utilities

### Type Safety Features
- Strong typing through TypeScript interfaces
- Compile-time validation of property types
- Runtime validation through NestJS validation pipes
- Swagger schema generation for API contracts

## Reconstruction Guidelines

### Adding New Response Fields
1. **Identify Target Class**: Determine which response class needs modification
2. **Add Property**: Include `@ApiProperty` annotation with Korean description
3. **Update Service Logic**: Ensure service methods populate new fields
4. **Update Tests**: Add test coverage for new response fields
5. **Update Documentation**: Update API documentation and this README

### Creating New Response Classes
1. **Extend Appropriate Base**: Choose suitable base class for inheritance
2. **Follow Naming Convention**: Use descriptive names ending in `SuccessResponse`
3. **Add Swagger Annotations**: Comprehensive property documentation
4. **Implement Type Safety**: Use proper TypeScript typing
5. **Update Controller**: Use new response class in controller methods

### Modification Guidelines
- **Backward Compatibility**: Never remove existing fields without deprecation period
- **Performance Impact**: Consider the cost of additional joins/aggregations
- **Documentation Updates**: Keep Swagger docs synchronized with implementation
- **Cross-Module Impact**: Assess impact on dependent modules

### Testing Recommendations
- **Unit Tests**: Validate response structure and typing
- **Integration Tests**: Verify API endpoint response formats
- **Swagger Tests**: Ensure documentation matches implementation
- **Performance Tests**: Monitor response times with additional fields

## Cross-Module Relationships

### Upstream Dependencies
- **Teams Module**: Provides `TeamDefaultSuccessResponse`
- **Job Titles Module**: Provides `JobTitleDefaultSuccessResponse`
- **Users Module**: Provides `UserWithProfileSuccessResponse`
- **Base Module**: Provides foundational response classes

### Downstream Usage
- **Controllers**: Type-safe response definitions
- **Services**: Return type specifications
- **Swagger**: Automatic API documentation generation
- **Client Libraries**: TypeScript type definitions

## Domain Context

### Business Domain
Core part of the **Attendance Management** domain, specifically:
- **Multi-organizational attendance tracking**
- **Performance reporting and analytics**
- **User interface data presentation**
- **API contract standardization**

### System Architecture Alignment
- **Priority**: P1 (Core Business Functionality)
- **Pattern**: Follows response class patterns from PATTERNS.md
- **Terminology**: Consistent with domain vocabulary from TERMS.md
- **Architecture**: Supports the dual-database pattern through flexible response structures

### Performance Considerations
- **Optimized Queries**: Response design supports efficient database queries
- **Selective Loading**: Optional fields prevent unnecessary data transfer
- **Caching Support**: Structured responses enable effective caching strategies
- **Pagination Ready**: Collection responses support large dataset handling

---

*These response classes provide the standardized API contract for attendance information in the 현장통 construction management platform, ensuring consistent data presentation and comprehensive documentation across all attendance-related endpoints.*