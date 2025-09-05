# Approval Items Responses Documentation

## Overview
The `approval-items/responses` component defines API response types for the approval workflow system. This P2 priority supporting module provides standardized response structures for approval item operations within the HongTong construction site management system.

## Component Purpose
- Defines API response DTOs for approval item operations
- Provides structured response format for approval workflow data
- Supports approval line management functionality
- Enables consistent API responses across approval-related endpoints

## Technical Architecture

### Component Structure
```
src/handler/approval-items/responses/
└── approval-item.success.response.ts    # Main response DTO
```

### Dependencies

#### Internal Dependencies
- `BaseResponseWithOutPKParanoid` from `../../../base/responseBaseClass`
- `ProfileDefaultSuccessResponse` from `../../profiles/responses/profile.success.response`

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators

## Core Implementation

### ApprovalItemDefaultSuccessResponse Class
**Location:** `approval-item.success.response.ts:4`

```typescript
export class ApprovalItemDefaultSuccessResponse extends BaseResponseWithOutPKParanoid
```

**Purpose:** Standardized response format for approval item API operations

**Key Properties:**
- `sequenceNo: number` - Approval line sequence order
- `approvalItemPosition: string` - Position/role in approval line
- `workersRepresentationStatus: boolean` - Worker representative status
- `approvalLine: string` - Connected approval line identifier
- `profile: ProfileDefaultSuccessResponse` - Associated user profile

### Property Details

#### sequenceNo
- **Type:** `number`
- **Description:** "결재 라인 정렬 순서" (Approval line sequence order)
- **Required:** Yes
- **Nullable:** No
- **Purpose:** Determines order of approval steps in workflow

#### approvalItemPosition
- **Type:** `string`
- **Description:** "결재 라인 직책" (Approval line position)
- **Required:** Yes
- **Nullable:** No
- **Purpose:** Defines role/position in approval hierarchy

#### workersRepresentationStatus
- **Type:** `boolean`
- **Description:** "근로자 대표 여부" (Worker representative status)
- **Required:** Yes
- **Nullable:** No
- **Purpose:** Indicates if user represents workers in approval process

#### approvalLine
- **Type:** `string`
- **Description:** "연결된 결재 라인" (Connected approval line)
- **Required:** Yes
- **Nullable:** No
- **Purpose:** Links to parent approval line entity

#### profile
- **Type:** `ProfileDefaultSuccessResponse`
- **Description:** "프로필" (Profile)
- **Required:** Yes
- **Nullable:** No
- **Purpose:** User profile information for approval participant

## Business Logic

### Approval Workflow Context
The response structure supports approval workflows where:
1. Multiple approval items form an approval line
2. Each item has a specific sequence and position
3. Worker representation status affects approval authority
4. User profiles provide context for approval decisions

### Integration Points
- **Approval Lines:** Parent container for approval items
- **Profiles:** User information for approval participants
- **Workflow Engine:** Provides data for approval process execution

## Technical Specifications

### Response Format
- Extends `BaseResponseWithOutPKParanoid` for consistent base structure
- Includes paranoid deletion support (soft delete)
- Excludes primary key in response for security
- Uses Swagger decorators for API documentation

### API Documentation
All properties include comprehensive Swagger documentation:
- Korean descriptions for business clarity
- Required/nullable specifications
- Type definitions for client generation

## Usage Context

### Target Endpoints
This response type is typically used in:
- `GET /approval-items` - List approval items
- `GET /approval-items/{id}` - Get specific approval item
- `POST /approval-items` - Create approval item (response)
- `PUT /approval-items/{id}` - Update approval item (response)

### Client Integration
- Frontend applications use this structure for approval UI
- Mobile apps display approval workflow steps
- Admin dashboards show approval status and participants

## Reconstruction Guidelines

### File Recreation Steps
1. Create response class extending `BaseResponseWithOutPKParanoid`
2. Add five key properties with proper types
3. Include Swagger decorators for each property
4. Import required dependencies
5. Use Korean descriptions for business context

### Key Considerations
- Maintain sequence-based ordering logic
- Preserve worker representation flag
- Keep profile relationship intact
- Ensure all properties are marked as required
- Follow naming conventions for approval domain

### Dependencies to Establish
- Base response class inheritance
- Profile response type integration
- Swagger documentation setup

## Domain Alignment

### Approval Workflow Domain
- **ApprovalItem:** Individual approval step participant
- **ApprovalLine:** Container for multiple approval items
- **Profile:** User information for approval context

### System Integration
- Part of approval workflow supporting module (P2)
- Integrates with profile management system
- Supports construction site approval processes

## Security Considerations
- Excludes primary key from response
- Uses paranoid deletion patterns
- Exposes only necessary user profile information
- Maintains approval hierarchy integrity

---

*This documentation covers the approval items responses component of the HongTong API system. The component provides essential response structures for approval workflow operations.*