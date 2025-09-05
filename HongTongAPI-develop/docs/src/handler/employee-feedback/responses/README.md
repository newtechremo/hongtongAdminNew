# Employee Feedback Responses Module

## Overview
The employee feedback responses module provides standardized API response DTOs for employee feedback operations within the 현장통 system. This P2 supporting module defines comprehensive response structures for feedback creation, retrieval, and management, ensuring consistent API responses across the employee feedback functionality.

## Technical Architecture

### Module Structure
```
src/handler/employee-feedback/responses/
├── create-employee-feedback.success.response.ts    # Creation response DTOs
└── find-employee-feedback.success.response.ts      # Query response DTOs
```

### Core Components

#### EmployeeFeedbackBaseResponse
Base response class extending `BaseParanoidResponse` with comprehensive employee feedback properties:

**Core Properties:**
- `isPublic`: Boolean flag for public/private visibility
- `isProcessing`: Processing state indicator (before/after processing)
- `content`: Feedback content with length constraints
- `place`: Location description
- `riskType`: Risk type enumeration (0-10 values)
- `permissionProfileUUID`: Author's permission profile identifier
- `permissionProfileType`: Permission profile type classification

**Relationship Properties:**
- `authorUUID`: Author user UUID
- `tongPlaceUUID`: Associated construction site UUID
- `contractorUUID`: Associated contractor UUID (nullable)
- `partnerCompanyUUID`: Associated partner company UUID (nullable)
- `beforeFeedBackUUID`: Before-processing feedback UUID (nullable)
- `afterFeedBackUUID`: After-processing feedback UUID (nullable)

**Associated Objects:**
- `author`: User with profile information
- `tongPlace`: Construction site details
- `contractor`: Contractor details (nullable)
- `partnerCompany`: Partner company details (nullable)
- `beforeFeedBack`: Before-processing feedback reference
- `afterFeedBack`: After-processing feedback reference
- `images`: Array of file attachments

#### CreateEmployeeFeedbackSuccessResponse
Streamlined response class for creation operations, omitting complex relationship objects:
- Extends `EmployeeFeedbackBaseResponse`
- Omits: `author`, `tongPlace`, `contractor`, `partnerCompany`, `beforeFeedBack`, `afterFeedBack`
- Focused on essential creation confirmation data

#### FindEmployeeFeedbackItemResponse
Enhanced response class for individual feedback retrieval:
- Extends `EmployeeFeedbackBaseResponse`
- Adds `permissionProfile`: Resolved permission profile object
- Supports polymorphic permission profile types using OpenAPI `oneOf`

#### FindEmployeeFeedbackListResponse
Paginated list response structure:
- `list`: Array of `FindEmployeeFeedbackItemResponse` items
- `totalCount`: Total number of items for pagination

## Dependencies

### Internal Dependencies
- `BaseParanoidResponse` - Base response class with soft delete support
- `BasePermissionProfileResponse` - Permission profile response interface
- User, TongPlace, Contractor, PartnerCompany response DTOs
- File response DTOs for image attachments
- Risk type enumerations from `../enum/risk-type.enum`

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- Utility functions for markdown and enum processing
- Length constants for content validation

## Core Implementation Details

### Risk Type Integration
The module integrates with the risk type enumeration system:
- Uses `RiskTypeEnum` for type-safe API responses
- Generates GFM tables for API documentation
- Provides Korean language risk type descriptions

### Permission Profile Polymorphism
Implements sophisticated permission profile handling:
- Supports three permission profile types (Contractor, PartnerCompany, TongPlace)
- Uses OpenAPI `oneOf` for type discrimination
- Enables type-safe permission profile resolution

### Processing State Management
Implements before/after processing workflow:
- `isProcessing`: Indicates current processing state
- `beforeFeedBackUUID`/`afterFeedBackUUID`: Links related feedback entries
- Supports feedback lifecycle tracking

## Business Logic and Rules

### Visibility Control
- `isPublic`: Controls feedback visibility (public/private)
- Supports confidential feedback submission
- Enables selective feedback disclosure

### Content Validation
- Content length restrictions using `EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT`
- Place description length validation
- Rich text content support

### Relationship Management
- Flexible association with contractors or partner companies
- Mandatory association with construction sites (`tongPlace`)
- Support for orphaned feedback (contractor/partner company can be null)

### Processing Workflow
- Before-processing: Initial feedback submission
- After-processing: Response or resolution feedback
- Bidirectional linking between related feedback entries

## Integration Points

### API Endpoints
- POST creation endpoints return `CreateEmployeeFeedbackSuccessResponse`
- GET retrieval endpoints return `FindEmployeeFeedbackListResponse`
- Individual item queries return `FindEmployeeFeedbackItemResponse`

### Safety Management System
- Integrates with risk assessment workflows
- Supports safety compliance reporting
- Enables hazard identification and tracking

### User Management
- Links feedback to user profiles
- Supports user-based feedback filtering
- Enables author identification and contact

### Document Management
- Supports image file attachments
- Integrates with file storage systems
- Enables visual documentation of feedback

## Technical Specifications

### API Documentation
- Comprehensive Swagger/OpenAPI documentation
- GFM table generation for enum values
- Multi-line description support with markdown

### Type Safety
- Full TypeScript type definitions
- Generic response typing with proper inheritance
- Nullable field handling for optional relationships

### Response Optimization
- Selective property inclusion based on use case
- Efficient polymorphic type handling
- Minimal data transfer for creation responses

## Usage Examples

### Creation Response
```typescript
// POST /api/v1/employee-feedback response
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "isPublic": true,
  "isProcessing": true,
  "content": "작업 현장에서 안전 문제 발견",
  "place": "건설 현장 A동",
  "riskType": 1, // 추락 위험
  "permissionProfileUUID": "456e7890-e89b-12d3-a456-426614174000",
  "permissionProfileType": "CONTRACTOR"
}
```

### List Response
```typescript
// GET /api/v1/employee-feedback response
{
  "list": [{
    // Full EmployeeFeedbackBaseResponse with relations
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "author": { /* UserWithProfileSuccessResponse */ },
    "tongPlace": { /* TongPlaceDefaultSuccessResponse */ },
    "permissionProfile": { /* BasePermissionProfileResponse */ },
    "images": [{ /* FileDefaultSuccessResponse */ }]
  }],
  "totalCount": 25
}
```

## Reconstruction Guidelines

### Adding New Response Types
1. Extend `EmployeeFeedbackBaseResponse` for consistency
2. Use `OmitType` or `PickType` for selective property inclusion
3. Add appropriate Swagger documentation
4. Update related API endpoint implementations

### Modifying Response Structure
1. Consider backward compatibility for API consumers
2. Update Swagger documentation with new properties
3. Verify relationship property handling
4. Test polymorphic type resolution

### Performance Optimization
1. Evaluate property inclusion necessity
2. Consider response payload size
3. Optimize relationship loading strategies
4. Implement caching where appropriate

## System Context

### Domain Placement
- **Domain**: Employee Feedback (P2 supporting functionality)
- **Subdomain**: API Response Management
- **Integration Level**: Cross-referenced by multiple feedback-related components

### Priority Classification
- **P2 Priority**: Supporting functionality for employee feedback system
- **Business Impact**: Medium - enables feedback system user interface
- **Technical Complexity**: Medium - complex relationship management and polymorphism

### API Standards Compliance
- Follows 현장통 API response patterns
- Implements standard error handling
- Supports internationalization requirements
- Maintains consistent field naming conventions

---
*This documentation provides comprehensive analysis of the employee feedback responses module, covering API response structures, relationship management, and integration patterns within the 현장통 construction site management system.*