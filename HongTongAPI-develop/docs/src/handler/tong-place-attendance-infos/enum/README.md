# TongPlace Attendance Infos Enum Documentation

## Overview

The `enum` folder within the `tong-place-attendance-infos` module contains enumeration definitions that standardize company type classifications for attendance tracking across different organizational entities in the 현장통 (HongTong) construction site management system.

## Component Purpose

This component provides type-safe enumeration values that categorize the different types of companies and organizations that can have attendance records in the system. It supports the dual-language approach (English codes with Korean display names) used throughout the application for internationalization and API clarity.

## Technical Architecture

### File Structure
```
enum/
└── affiliated-company-type.ts - Company type classification enums
```

### Implementation Pattern
The enum follows the established 현장통 pattern of:
- Primary enum with English constant values for API/database consistency
- Secondary enum with Korean display names for UI/documentation
- TypeScript type definition for type safety

## Core Implementation Details

### ATTENDANCE_COMPANY_TYPE Enum

```typescript
export enum ATTENDANCE_COMPANY_TYPE {
  CONTRACTOR = 'CONTRACTOR',
  PARTNER_COMPANY = 'PARTNER_COMPANY', 
  TONG_PLACE = 'TONG_PLACE',
}
```

**Purpose**: Defines the three main organizational entity types that can have attendance records in the system.

**Values**:
- `CONTRACTOR` (시공사): Construction companies that are primary contractors on projects
- `PARTNER_COMPANY` (협력사): Partner/subcontractor companies working under contractors
- `TONG_PLACE` (현장): Direct site-based workers not affiliated with specific companies

### ATTENDANCE_COMPANY_TYPE_SWAGGER Enum

```typescript
export enum ATTENDANCE_COMPANY_TYPE_SWAGGER {
  CONTRACTOR = '시공사',
  PARTNER_COMPANY = '협력사', 
  TONG_PLACE = '현장',
}
```

**Purpose**: Provides Korean display names for Swagger API documentation and UI components.

**Mapping**:
- Maps 1:1 with `ATTENDANCE_COMPANY_TYPE` values
- Used for API documentation and user-facing displays
- Maintains consistency with domain terminology from TERMS.md

### AttendanceCompanyType Type

```typescript
export type AttendanceCompanyType = keyof typeof ATTENDANCE_COMPANY_TYPE;
```

**Purpose**: Creates a TypeScript type from the enum keys for type-safe usage across the application.

**Usage**: Enables compile-time type checking when working with attendance company type values.

## Business Logic and Rules

### Company Type Hierarchy
The enum represents a three-tier organizational structure common in Korean construction:

1. **CONTRACTOR (시공사)**: Primary construction companies
   - Highest level in the hierarchy
   - Responsible for overall project execution
   - Can have multiple partner companies under them

2. **PARTNER_COMPANY (협력사)**: Subcontractor companies
   - Work under contractors
   - Provide specialized services or labor
   - Separate legal entities with their own workers

3. **TONG_PLACE (현장)**: Direct site workers
   - Workers directly employed by the site
   - Not affiliated with specific contractor or partner companies
   - Often temporary or project-specific workers

### Attendance Filtering Logic
These enum values are used throughout the system for:
- Attendance record categorization
- Permission-based access control
- Reporting and analytics segmentation
- UI filtering and search functionality

## Dependencies

### Internal Dependencies
- Used by `responses/` for API response typing
- Referenced in main service and controller logic
- Integrated with TypeORM entities for database storage

### External Dependencies
- **@nestjs/swagger**: For API documentation annotations
- Part of the broader attendance management domain

## Integration Points

### Database Integration
- Stored as string values in MySQL database
- Used in foreign key relationships for attendance records
- Enables efficient querying and indexing

### API Integration
- Used in request/response DTOs
- Provides type safety for API endpoints
- Enables Swagger documentation generation

### Cross-Module Dependencies
Referenced by:
- `tong-place-attendance-infos.controller.ts`: API endpoint filtering
- `tong-place-attendance-info.entity.ts`: Database schema definition
- Response classes: Type definitions for API responses

## Technical Specifications

### Enum Design Patterns
- **Immutable Values**: String enums prevent accidental value changes
- **Self-Documenting**: English codes are self-explanatory
- **Internationalization Ready**: Separate display enum for localization
- **Type Safe**: TypeScript type definition prevents runtime errors

### Performance Considerations
- Lightweight enumeration with minimal memory footprint
- String values enable efficient database indexing
- Compile-time resolution eliminates runtime lookup overhead

## Reconstruction Guidelines

### Adding New Company Types
1. Add new value to `ATTENDANCE_COMPANY_TYPE` enum
2. Add corresponding Korean name to `ATTENDANCE_COMPANY_TYPE_SWAGGER`
3. Update type definition if needed
4. Update dependent response classes and entities
5. Update database migrations if schema changes required
6. Update API documentation and tests

### Modification Guidelines
- **Never change existing enum values**: Would break database integrity
- **Use migration scripts**: For any structural changes
- **Maintain 1:1 mapping**: Between primary and Swagger enums
- **Update documentation**: When adding new values or changing semantics

### Testing Recommendations
- Unit tests for enum value consistency
- Integration tests for database storage/retrieval
- API tests for request/response serialization
- Type checking tests for TypeScript definitions

## Domain Context

### Business Domain
Part of the **Attendance Management** domain within the 현장통 system, specifically handling:
- Multi-organizational attendance tracking
- Company-based permission segregation
- Hierarchical reporting structures

### System Architecture Alignment
- **Priority**: P1 (Core Business Functionality)
- **Pattern**: Follows standard enum pattern from PATTERNS.md
- **Terminology**: Consistent with TERMS.md domain vocabulary
- **Architecture**: Supports dual-database pattern (values used in both MySQL and MongoDB contexts)

### Related Components
- `tong-place-attendance-infos/responses/`: Uses these enums for API responses
- `tong-place-attendance-infos/types/`: May reference for type definitions
- `contractors/`, `partner-companies/`, `tong-places/`: Related business domains

---

*This enum component provides the foundational type system for categorizing attendance records across different organizational entities in the 현장통 construction management platform.*