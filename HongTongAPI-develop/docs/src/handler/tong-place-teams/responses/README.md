# TongPlace Teams Responses Documentation

## Overview
The `src/handler/tong-place-teams/responses` folder contains the API response type definitions for TongPlace team management endpoints. This P2 supporting functionality module provides standardized response structures for client applications consuming team assignment data within TongPlace (현장) contexts.

## Component Purpose
This response folder serves as the API contract layer for TongPlace-Team operations, providing:
- **Standardized Responses**: Consistent API response formats
- **Type Safety**: TypeScript definitions for client-server communication
- **Documentation**: Swagger/OpenAPI specification support
- **Data Transformation**: Structured presentation of team assignment data

## Technical Architecture

### Response Structure
```typescript
export class TongPlaceTeamDefaultSuccessResponse extends BaseTeamResponse
```

### API Documentation
- Swagger-compatible response definitions
- Korean business descriptions
- Type safety for API consumers
- Consistent error handling patterns

## Dependencies

### Internal Dependencies
- `BaseTeamResponse` - Base response class from `../../../base/responseBaseClass`
- `TongPlaceDefaultSuccessResponse` - TongPlace response type from `../../tong-places/responses/`

### External Dependencies
- `@nestjs/swagger` - API documentation decorators

## Response Implementation Analysis

### File: tong-place-team.success.response.ts

#### Response Definition
```typescript
export class TongPlaceTeamDefaultSuccessResponse extends BaseTeamResponse {
  @ApiProperty({
    description: '해당 팀이 소속된 현장 uuid 이거나 현장일 수 있다.',
    required: false,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
```

#### Class Hierarchy
1. **Base Class**: Extends `BaseTeamResponse`
2. **Inherited Properties**: Standard team response fields
3. **Extended Properties**: TongPlace-specific relationship data
4. **Type Safety**: Strongly typed nested response objects

#### API Documentation Features
- **Korean Description**: Business-friendly field descriptions
- **Type References**: Circular reference handling with arrow functions
- **Optional Properties**: Flexible response structure
- **Nested Objects**: Complex response type composition

## Business Logic and Rules

### Response Composition
1. **Base Team Data**: Inherits standard team information from BaseTeamResponse
2. **TongPlace Context**: Adds work site information for team assignments
3. **Relationship Data**: Provides nested TongPlace details
4. **Flexible Structure**: Supports optional TongPlace data

### Data Presentation Rules
- **Consistent Format**: Follows established response patterns
- **Null Safety**: Handles optional TongPlace associations
- **Type Safety**: Prevents runtime type errors
- **Documentation**: Self-documenting through decorators

## Integration Points

### Controller Layer
- Used in TongPlace team listing endpoints
- Supports team assignment response formatting
- Provides type-safe API responses

### Service Layer
- Service methods return data matching this response structure
- Transformation logic converts entity data to response format
- Supports pagination and filtering operations

### Frontend Integration
- TypeScript definitions for client applications
- Swagger documentation for API consumers
- Consistent data structure expectations

## API Response Patterns

### Success Response Structure
```typescript
{
  // Inherited from BaseTeamResponse
  id: number;
  uuid: string;
  name: string;
  default: boolean;
  // ... other team fields
  
  // TongPlace-specific extension
  tongPlace: {
    id: number;
    uuid: string;
    name: string;
    // ... other TongPlace fields
  }
}
```

### Error Response Handling
- Consistent with system-wide error patterns
- Proper HTTP status codes
- Structured error messages
- Type-safe error responses

## Response Transformation

### Entity to Response Mapping
1. **Base Mapping**: Team entity data to BaseTeamResponse
2. **Relationship Loading**: TongPlace data inclusion
3. **Data Sanitization**: Removing sensitive information
4. **Format Standardization**: Consistent field naming

### Performance Considerations
- **Lazy Loading**: TongPlace data loaded on demand
- **Selective Fields**: Only necessary data included
- **Caching**: Response data suitable for caching
- **Pagination**: Supports large dataset responses

## Testing Requirements

### Unit Tests
- Response object creation and validation
- Type safety verification
- Swagger documentation generation
- Serialization/deserialization testing

### Integration Tests
- End-to-end API response validation
- Response format consistency
- Error response handling
- Performance testing

## Security Considerations

### Data Protection
- No sensitive data exposure
- UUID-based references
- Sanitized response data
- Proper field visibility

### Access Control
- Response data filtered by user permissions
- Role-based field visibility
- Audit trail preservation
- Secure data transmission

## Technical Specifications

### Response Inheritance
- Extends `BaseTeamResponse`
- Inherits standard team fields
- Adds TongPlace-specific data
- Maintains type safety

### Swagger Integration
- Automatic API documentation generation
- Type information for client SDKs
- Example response generation
- Schema validation support

### TypeScript Features
- Strong typing for nested objects
- Circular reference handling
- Optional property support
- Generic type safety

## Reconstruction Guidelines

### Response Class Recreation Steps
1. **Base Setup**: Extend BaseTeamResponse
2. **TongPlace Field**: Add tongPlace property
3. **Type Definition**: Use TongPlaceDefaultSuccessResponse type
4. **Documentation**: Add ApiProperty decorator with Korean description
5. **Null Safety**: Configure required/nullable appropriately

### Required Imports
```typescript
import { BaseTeamResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
```

### Implementation Template
```typescript
export class TongPlaceTeamDefaultSuccessResponse extends BaseTeamResponse {
  @ApiProperty({
    description: '해당 팀이 소속된 현장 uuid 이거나 현장일 수 있다.',
    required: false,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
```

## Usage Examples

### Controller Implementation
```typescript
@Get('/teams')
async getTongPlaceTeams(): Promise<TongPlaceTeamDefaultSuccessResponse[]> {
  const teams = await this.tongPlaceTeamsService.findTeams();
  return teams; // Service returns data matching response structure
}
```

### Service Integration
```typescript
async findTeams(): Promise<TongPlaceTeamDefaultSuccessResponse[]> {
  const entities = await this.repository.find({ relations: ['tongPlace'] });
  return entities.map(entity => ({
    ...entity,
    tongPlace: entity.tongPlace,
  }));
}
```

This response module provides essential API contract definitions for TongPlace team management, ensuring consistent and type-safe communication between client applications and the 현장통 construction management system.