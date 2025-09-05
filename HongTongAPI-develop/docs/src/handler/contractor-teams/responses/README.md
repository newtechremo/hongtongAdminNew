# Contractor Teams Responses Module

## Overview

The contractor-teams responses module provides API response types for contractor team-related operations. This P1 priority module is part of the core individual contractor management domain in the HongTong construction site management system.

## Technical Architecture

### Module Structure
```
src/handler/contractor-teams/responses/
├── contractor-team.success.response.ts    # API response types
```

### Dependencies

#### Internal Dependencies
- `../../../base/responseBaseClass` - Base response classes
- `../../contractors/responses/contractor.success.response` - Contractor response types
- `@nestjs/swagger` - API documentation

#### External Dependencies
- `@nestjs/swagger` (ApiProperty) - Swagger API documentation decorators

## Core Implementation

### Response Classes

#### ContractorTeamDefaultSuccessResponse
```typescript
export class ContractorTeamDefaultSuccessResponse extends BaseTeamResponse {
  @ApiProperty({
    description: '해당팀이 소속된 시공사 uuid 이거나 시공사일 수 있다.',
    required: false,
    nullable: false,
    type: () => ContractorDefaultSuccessResponse,
  })
  contractor: ContractorDefaultSuccessResponse;
}
```

**Purpose**: Primary API response type for contractor team data

**Architecture**:
- Extends `BaseTeamResponse` from base response classes
- Includes contractor relationship data
- Provides comprehensive team information with contractor context

## Business Logic and Rules

### Team-Contractor Relationship
- Each contractor team has an associated contractor (individual worker/company)
- The `contractor` field represents the contractor that owns or is associated with the team
- The Korean comment indicates this can be either a contractor UUID or the contractor entity itself

### Data Structure Rules
- Inherits all base team properties from `BaseTeamResponse`:
  - Basic entity fields (id, uuid, timestamps)
  - Team-specific fields (name, address, contact info)
  - Version control and soft delete support
- Adds contractor relationship for complete team context

## Integration Points

### Base Response System
- **BaseTeamResponse**: Provides standardized team response structure
  - Entity metadata (id, uuid, createdAt, updatedAt, deletedAt, version)
  - Team properties (name, default, isTemplate)
  - Contact information (address, email, phone, tel)
  - Location data (longitude, latitude)
  - Business information (businessRegisterNumber, dunsNumber)
  - Timezone and branding (timeZoneLocale, logoImg)

### Contractor Integration
- **ContractorDefaultSuccessResponse**: Complete contractor information
  - Basic contractor details (name, allowState, initializationState)
  - Contact and location data
  - Business registration information
  - Owner relationship (ownerUUID)

### API Documentation
- Full Swagger/OpenAPI integration with @ApiProperty decorators
- Type-safe response definitions for frontend consumption
- Comprehensive field descriptions in Korean for business context

## Technical Specifications

### Response Structure
```typescript
interface ContractorTeamResponse {
  // Inherited from BaseTeamResponse
  id: number;
  uuid: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  version: number;
  name: string;
  default: boolean;
  isTemplate: boolean;
  address?: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  businessRegisterNumber?: string;
  dunsNumber?: string;
  timeZoneLocale: TIME_ZONE;
  logoImg?: string;
  businessRegisterNumberImg?: string;
  
  // Contractor team specific
  contractor: ContractorDefaultSuccessResponse;
}
```

### Type Safety
- Uses TypeScript circular reference pattern `type: () => ContractorDefaultSuccessResponse`
- Proper nullable/required field specifications
- Swagger-compliant type definitions

## Domain Context

### Position in System Map
- **Domain**: Individual Contractor Management (개인 근로자 관리)
- **Subdomain**: Contractor Teams (개인 팀)
- **Priority**: P1 (Core Business Functionality)

### Related Modules
- `contractor-teams/` - Parent module for team management
- `contractors/` - Individual contractor management
- `partner-company-teams/` - Partner company team equivalent
- `tong-place-teams/` - Workplace team equivalent

## Reconstruction Guidelines

### File Recreation Steps
1. **Create response class file**:
   ```bash
   touch src/handler/contractor-teams/responses/contractor-team.success.response.ts
   ```

2. **Implement base response extension**:
   ```typescript
   import { BaseTeamResponse } from '../../../base/responseBaseClass';
   import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
   import { ApiProperty } from '@nestjs/swagger';
   ```

3. **Define contractor team response**:
   ```typescript
   export class ContractorTeamDefaultSuccessResponse extends BaseTeamResponse {
     @ApiProperty({
       description: '해당팀이 소속된 시공사 uuid 이거나 시공사일 수 있다.',
       required: false,
       nullable: false,
       type: () => ContractorDefaultSuccessResponse,
     })
     contractor: ContractorDefaultSuccessResponse;
   }
   ```

### Integration Requirements
- Ensure `BaseTeamResponse` is properly imported from base classes
- Verify `ContractorDefaultSuccessResponse` import path
- Maintain circular reference type safety with function syntax
- Keep Swagger documentation comprehensive and Korean business descriptions

### Testing Considerations
- Response serialization validation
- Type safety verification with contractor relationship
- API documentation generation testing
- Circular dependency resolution testing

## Performance Considerations

### Response Size
- Moderate response size due to embedded contractor information
- Consider pagination for lists of contractor teams
- Lazy loading strategy for contractor details in list views

### Caching Strategy
- Response can be cached with contractor team UUID as key
- Invalidation needed when contractor or team data changes
- Consider contractor-level cache invalidation patterns

## Security Considerations

### Data Exposure
- Contractor information included requires proper authorization
- Team data may contain sensitive business information
- Ensure proper role-based access control in parent controllers

### Field Filtering
- Consider implementing field selection for different user roles
- Sensitive contractor data should be filtered based on permissions
- Business registration information requires appropriate access levels

---

*This documentation provides comprehensive analysis of the contractor-teams responses module, covering its role in the individual contractor management domain and integration with the broader HongTong system architecture.*