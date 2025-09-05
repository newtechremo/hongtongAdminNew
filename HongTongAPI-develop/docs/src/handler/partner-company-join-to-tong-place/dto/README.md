# Partner Company Join To TongPlace DTOs Documentation

## Overview

This module contains Data Transfer Objects (DTOs) that define the API interface for partner company to tong place join operations. These DTOs handle request validation, data transformation, and provide type-safe contracts for the partner company joining workflow in the HongTong construction management system.

## Module Purpose

The DTOs module serves as the API contract layer for managing the many-to-many relationship between partner companies (협력사) and tong places (현장). It provides comprehensive validation and data structures for:
1. **Creating Join Relationships**: Establishing partner company participation in tong places
2. **Querying Join Data**: Finding and filtering existing relationships
3. **Permission Validation**: Supporting role-based access control checks
4. **Paginated Searches**: Handling large datasets with pagination

## Files Structure

```
dto/
├── create-partner-company-join-to-tong-place.dto.ts
└── find-partner-company-join-to-tong-place.dto.ts
```

## Technical Architecture

### Dependencies

#### External Dependencies
- `@nestjs/swagger`: API documentation annotations (`@ApiProperty`)
- `class-validator`: Input validation decorators (`@IsUUID`, `@IsString`)

#### Internal Dependencies
- `../../../guard/dto/role-guard.dto`: Role guard integration (`TRoleGuardCheckNeedItem`)
- `../../../base/pageNation`: Pagination support (`PageNation`)

### Framework Integration
- Follows NestJS DTO patterns with validation pipes
- Integrates with Swagger for automatic API documentation
- Supports class-transformer for object conversion

## DTO Definitions

### 1. CreatePartnerCompanyJoinToTongPlaceDto

**Purpose**: Validates and structures data for creating new partner company to tong place relationships

#### Fields
- **partnerCompanyUUID** (`string`):
  - Description: 협력사 uuid (Partner company identifier)
  - Validation: Must be a valid UUID v4
  - Required: Yes
  - Nullable: No

- **tongPlaceUUID** (`string`):
  - Description: 현장 uuid (Tong place identifier)
  - Validation: Must be a valid UUID v4
  - Required: Yes
  - Nullable: No

#### Validation Rules
```typescript
@IsUUID(4) // Ensures valid UUID v4 format
@IsString() // Ensures string type
```

#### API Documentation
- Comprehensive Swagger annotations for API documentation
- Required/nullable status clearly defined
- Korean descriptions for business context

#### Usage Context
- Partner company onboarding to tong places
- Administrative assignment of companies to projects
- Bulk assignment operations

### 2. FindPartnerCompanyJoinToTongPlaceDto

**Purpose**: Validates query parameters for finding partner companies joined to a specific tong place

#### Fields
- **tongPlaceUUID** (`string`):
  - Description: 현장 uuid (Tong place identifier)
  - Validation: Must be a valid UUID v4
  - Required: Yes
  - Nullable: No

#### Constructor Support
```typescript
constructor(params?: { tongPlaceUUID: string })
```
- Provides convenient object initialization
- Supports optional parameter passing
- Enables factory pattern usage

#### Usage Context
- Listing all partner companies for a specific tong place
- Permission validation checks
- Relationship verification

### 3. FindPartnerCompanyJoinToTongPlaceWithPageDto

**Purpose**: Extends basic find functionality with pagination support

#### Inheritance
- Extends `PageNation` base class
- Inherits standard pagination fields (`page`, `count`)

#### Additional Fields
- **tongPlaceUUID** (`string`): Same validation as basic find DTO

#### Constructor Support
```typescript
constructor(params?: { tongPlaceUUID: string })
```
- Calls `super()` to initialize pagination fields
- Maintains parameter passing pattern

#### Usage Context
- Large dataset queries with pagination
- Administrative interfaces showing partner company lists
- API endpoints requiring paginated responses

### 4. findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuardDto

**Purpose**: Specialized DTO for role-based access control validation

#### Fields
- **tongPlaceUUIDList** (`string[]`):
  - Description: 현장 uuid (Multiple tong place identifiers)
  - Validation: Each element must be a valid UUID v4 (`@IsUUID(4, { each: true })`)
  - Required: Yes
  - Nullable: No

- **partnerCompanyUUID** (`string`):
  - Description: 현장 uuid (Partner company identifier)
  - Validation: Must be a valid UUID v4
  - Required: Yes
  - Nullable: No

- **preparedTask** (`TRoleGuardCheckNeedItem`):
  - Type: Role guard check item
  - Purpose: Contains prepared authorization check data
  - Source: Role guard system

#### Usage Context
- Multi-tong place permission validation
- Role guard implementation
- Batch authorization checks
- Security layer integration

## Business Logic Integration

### Partner Company Onboarding Workflow
1. **Validation**: `CreatePartnerCompanyJoinToTongPlaceDto` validates input
2. **Relationship Creation**: Service layer creates join record
3. **Permission Setup**: System establishes appropriate access rights
4. **Audit Trail**: Timestamps record the relationship establishment

### Access Control Integration
- DTOs support the role-based permission system
- Enable fine-grained access control to tong place resources
- Support multi-tenant architecture where companies only access assigned tong places

### Search and Discovery
- Pagination support for large partner company lists
- Flexible querying by tong place relationships
- Performance optimization through validated input

## Validation Strategy

### UUID Validation
- All entity references use UUID v4 format
- Prevents injection attacks through format validation
- Ensures referential integrity constraints

### Required Field Enforcement
- All business-critical fields marked as required
- Prevents incomplete relationship creation
- Supports data consistency requirements

### Array Validation
- `tongPlaceUUIDList` validates each array element
- Supports bulk operations while maintaining data integrity
- Enables efficient batch processing

## API Integration Patterns

### Swagger Documentation
```typescript
@ApiProperty({
  description: `협력사 uuid`,
  required: true,
  nullable: false,
})
```
- Korean business descriptions for domain context
- Clear required/nullable specifications
- Supports automatic API documentation generation

### Class Validation Integration
```typescript
@IsUUID(4)
@IsString()
partnerCompanyUUID: string;
```
- Decorator-based validation
- Runtime type checking
- Automatic error message generation

### Constructor Patterns
- Optional parameter initialization
- Factory method support
- Convenient object creation

## Technical Specifications

### Type Safety
- TypeScript strict mode compliance
- Generic type support for enhanced IDE experience
- Compile-time validation of field access

### Performance Considerations
- Minimal validation overhead
- Efficient UUID format checking
- Optimized for high-frequency operations

### Error Handling
- Detailed validation error messages
- Localized error descriptions
- Structured error responses

## Reconstruction Guidelines

### Adding New DTOs
1. **Business Analysis**: Identify new use cases requiring different data structures
2. **Validation Design**: Define appropriate validation rules for new fields
3. **Documentation**: Add comprehensive Swagger annotations
4. **Testing**: Create validation test cases
5. **Integration**: Update service layer to use new DTOs

### Modifying Existing DTOs
1. **Backward Compatibility**: Ensure API consumers continue to work
2. **Migration Strategy**: Plan gradual rollout of changes
3. **Validation Updates**: Adjust validation rules as needed
4. **Documentation Updates**: Keep Swagger docs current

### Best Practices
- Use descriptive Korean descriptions for business context
- Implement comprehensive validation for all inputs
- Provide constructor support for convenient initialization
- Follow existing naming conventions
- Include both individual and batch operation support

## Domain Terminology

- **TongPlace**: Construction site or workplace (현장)
- **PartnerCompany**: Third-party contractor organization (협력사)
- **Join**: Many-to-many relationship representing participation
- **UUID**: Universally Unique Identifier for entity references
- **DTO**: Data Transfer Object for API contracts
- **Role Guard**: Authorization mechanism for access control

## Integration Points

### Controller Layer
- DTOs validate incoming HTTP requests
- Support automatic request body parsing
- Enable structured error responses

### Service Layer
- DTOs provide type-safe parameter passing
- Support business logic validation
- Enable database query construction

### Guard System
- Specialized DTOs support authorization checks
- Integrate with role-based access control
- Enable multi-resource permission validation

## Security Considerations

### Input Validation
- UUID format validation prevents malformed inputs
- String type validation prevents type confusion attacks
- Array validation ensures batch operation safety

### Access Control Support
- DTOs integrate with role guard system
- Support fine-grained permission checking
- Enable secure multi-tenant access patterns

This DTOs module is critical for maintaining data integrity and providing a robust API interface for partner company to tong place relationship management in the HongTong system.