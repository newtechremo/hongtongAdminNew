# TongPlace Approve DTO Documentation

## Overview

The `tong-place-approve/dto` folder contains Data Transfer Objects for the TongPlace approval system, a critical P1 component that manages the approval workflow for construction sites (TongPlaces). This module handles the approval and rejection of construction sites through a structured API interface.

## Component Purpose

The DTO classes in this folder define the data structure for TongPlace approval operations, enabling:
- **Approval Workflow**: Processing approval/rejection decisions for construction sites
- **Memo Management**: Optional memo/comment functionality for approval decisions
- **Type Safety**: Strongly typed interfaces for approval operations
- **API Validation**: Input validation for approval requests

## Technical Architecture

### File Structure
```
dto/
└── approveDto.ts                 # Main approval DTO definitions
```

### Dependencies
- **External**:
  - `@nestjs/swagger`: API documentation annotations
  - `class-validator`: Input validation decorators
- **Internal**:
  - `../constants/tong-place-approve-constraint`: Business rule constants

## Core Implementation Details

### ApproveBodyDto Class
**File**: `approveDto.ts:19-50`

The base DTO class for approval requests:

```typescript
export class ApproveBodyDto {
  @IsBoolean()
  isApproved: boolean;           // true = approve, false = reject
  
  @IsUUID(4)
  tongPlaceUUID: string;         // Target construction site UUID
  
  @IsOptional()
  @MaxLength(TONG_PLACE_APPROVE_MEMO_MAX_LENGTH)
  @IsString()
  memo?: string;                 // Optional approval memo (max 2000 chars)
}
```

**Business Logic**:
- Binary approval decision (approve/reject)
- UUID-based site identification
- Optional memo with 2000 character limit
- Constructor supports object initialization

### ApproveDto Class
**File**: `approveDto.ts:52-66`

Extended DTO class that adds signer identification:

```typescript
export class ApproveDto extends ApproveBodyDto {
  @IsUUID(4)
  signerUUID: string;            // UUID of the approver
}
```

**Business Logic**:
- Inherits all base approval properties
- Adds approver identification
- Supports complete approval audit trail

### Type Definitions
**File**: `approveDto.ts:11-18`

Supporting TypeScript types:

```typescript
export type AssignBodyDtoPropsType = {
  isApproved: boolean;
  tongPlaceUUID: string;
  memo?: string;
};

export type AssignDtoPropsType = AssignBodyDtoPropsType & {
  signerUUID: string;
};
```

## Business Rules

### Validation Rules
1. **Approval Decision**: Must be boolean (true/false)
2. **Site Reference**: Must be valid UUID v4 format
3. **Memo Length**: Maximum 2000 characters (defined in constraints)
4. **Signer Identity**: Must be valid UUID v4 format
5. **Optional Fields**: Memo is optional but string when provided

### Domain Constraints
- **TONG_PLACE_APPROVE_MEMO_MAX_LENGTH**: 2000 characters
- **UUID Format**: Version 4 UUIDs for all identifiers

## Integration Points

### API Integration
This DTO is designed for REST API endpoints:
- Request body validation for approval operations
- Swagger documentation generation
- Type-safe parameter passing

### Database Integration
While this is a DTO layer, it supports:
- TongPlace entity references via UUID
- User entity references via signerUUID
- Audit trail creation through structured data

### Service Layer Integration
The DTOs provide structured input for:
- Approval processing services
- Notification services (for approval status changes)
- Audit logging services

## Technical Specifications

### Validation Strategy
- **class-validator**: Decorator-based validation
- **Swagger Integration**: Auto-generated API documentation
- **Constructor Pattern**: Object-based initialization support

### Error Handling
Validation failures will trigger:
- HTTP 400 Bad Request responses
- Detailed validation error messages
- Type-specific error information

### Performance Characteristics
- **Lightweight**: Minimal object structure
- **Validation**: O(1) validation operations
- **Memory**: Low memory footprint per instance

## Usage Patterns

### Standard API Usage
```typescript
// Request body for approval endpoint
const approvalRequest = new ApproveBodyDto({
  isApproved: true,
  tongPlaceUUID: "550e8400-e29b-41d4-a716-446655440000",
  memo: "Site safety inspection completed successfully"
});
```

### Internal Service Usage
```typescript
// Service layer processing
const fullApproval = new ApproveDto({
  isApproved: true,
  tongPlaceUUID: "550e8400-e29b-41d4-a716-446655440000",
  signerUUID: "550e8400-e29b-41d4-a716-446655440001",
  memo: "Approved with conditions"
});
```

## Reconstruction Guidelines

### File Recreation Steps
1. **Create Base DTO** (`ApproveBodyDto`):
   - Add boolean `isApproved` field with validation
   - Add UUID `tongPlaceUUID` field with UUID validation
   - Add optional string `memo` field with length validation
   - Implement constructor with type-safe props

2. **Create Extended DTO** (`ApproveDto`):
   - Extend `ApproveBodyDto`
   - Add UUID `signerUUID` field with validation
   - Implement constructor calling super

3. **Define Supporting Types**:
   - Create `AssignBodyDtoPropsType` interface
   - Create `AssignDtoPropsType` extending base type
   - Export all types for external usage

4. **Add Validation**:
   - Import validation decorators from `class-validator`
   - Import API documentation from `@nestjs/swagger`
   - Import constraints from local constants

### Dependencies to Install
```bash
yarn add @nestjs/swagger class-validator
```

### Constants to Define
```typescript
export const TONG_PLACE_APPROVE_MEMO_MAX_LENGTH = 2000;
```

## Domain Context

This DTO is part of the **TongPlace Core** domain, which is the central workplace management system in the HongTong platform. The approval workflow is critical for:

- **Construction Site Lifecycle**: Managing site activation/deactivation
- **Compliance Management**: Ensuring proper approval procedures
- **Audit Requirements**: Maintaining approval decision records
- **User Experience**: Providing clear approval status feedback

The DTO follows the established patterns in the codebase for type safety, validation, and API documentation, making it consistent with other business domain modules in the system.

---

*This documentation follows P1 analysis standards for core business functionality. The approval system is essential for construction site management and requires comprehensive understanding for maintenance and extension.*