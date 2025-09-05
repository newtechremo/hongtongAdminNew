# Service Quota DTO Documentation

## Component Overview

The **Service Quota DTO** component provides data transfer objects for managing service quotas in the 현장통 system. This is a supporting P2 component that handles API request/response objects for service quota creation and management.

**Location**: `./src/handler/service-quota/dto/`  
**Type**: FOLDER (P2 - Supporting functionality)  
**Files**: 1 DTO file  

## Technical Architecture

### File Structure
```
src/handler/service-quota/dto/
└── create-service-quota.dto.ts     # Service quota creation DTO
```

### Dependencies

#### Internal Dependencies
- `../entities/service-quota.entity.ts` - ServiceQuota entity for type definitions
- `@nestjs/swagger` - PickType utility for DTO creation

#### External Dependencies
- `@nestjs/swagger` - API documentation and DTO utilities

## Core Implementation

### CreateServiceQuotaDto

**File**: `create-service-quota.dto.ts:1`

```typescript
export class CreateServiceQuotaDto extends PickType(ServiceQuota, [
  'type',
  'atomicQuota',
]) {}
```

**Purpose**: Defines the data structure for creating new service quotas by selectively picking properties from the ServiceQuota entity.

## Business Logic and Rules

### DTO Structure

The `CreateServiceQuotaDto` includes the following fields from the ServiceQuota entity:

1. **type** - Service category type
   - Type: `TServiceCategoryKeyForQuota` (enum-based)
   - Values: Storage, UserRegister, SendSMS
   - Required: Yes
   - Purpose: Specifies which service the quota applies to

2. **atomicQuota** - Atomic quota configurations
   - Type: `SubscribePlanAtomicQuota[]`
   - Required: Yes
   - Purpose: Defines the actual quota limits for different subscription plans

### Validation Rules

- **Required fields**: Both `type` and `atomicQuota` are mandatory
- **Type validation**: `type` must be one of the valid ServiceQuotaEnum values
- **Relationship validation**: `atomicQuota` must contain valid SubscribePlanAtomicQuota objects

## Integration Points

### API Integration
- Used in service quota creation endpoints
- Provides type safety for API request bodies
- Integrates with NestJS validation pipeline

### Entity Integration
- Inherits field definitions from ServiceQuota entity
- Ensures consistency between API and database models
- Leverages entity decorators for validation

### Swagger Documentation
- Automatically generates API documentation
- Inherits field descriptions from entity ApiProperty decorators
- Provides type information for API clients

## Technical Specifications

### DTO Pattern
- **PickType Strategy**: Selectively inherits fields from entity
- **Type Safety**: Provides compile-time validation
- **Consistency**: Ensures API and database model alignment

### Field Mapping
```typescript
// Inherited from ServiceQuota entity
type: TServiceCategoryKeyForQuota;     // Service category (Storage, UserRegister, SendSMS)
atomicQuota: SubscribePlanAtomicQuota[]; // Quota configurations per subscription plan
```

### Validation Features
- **Enum validation**: `type` field validated against ServiceQuotaEnum
- **Array validation**: `atomicQuota` array structure validated
- **Relationship validation**: Ensures valid SubscribePlanAtomicQuota objects

## Usage Examples

### API Request Body
```typescript
const createServiceQuotaRequest: CreateServiceQuotaDto = {
  type: 'Storage',
  atomicQuota: [
    {
      // SubscribePlanAtomicQuota object
      subscribePlanUUID: 'plan-uuid',
      limit: 1000,
      // other atomic quota properties
    }
  ]
};
```

### Controller Usage
```typescript
@Post()
async createServiceQuota(
  @Body() createServiceQuotaDto: CreateServiceQuotaDto
) {
  return this.serviceQuotaService.create(createServiceQuotaDto);
}
```

### Service Integration
```typescript
async create(createServiceQuotaDto: CreateServiceQuotaDto) {
  // DTO provides type safety and validation
  const serviceQuota = new ServiceQuota();
  serviceQuota.type = createServiceQuotaDto.type;
  serviceQuota.atomicQuota = createServiceQuotaDto.atomicQuota;
  return this.serviceQuotaRepository.save(serviceQuota);
}
```

## Reconstruction Guidelines

### Adding New Fields
1. Add field to ServiceQuota entity first
2. Update PickType selection in CreateServiceQuotaDto
3. Consider validation requirements
4. Update API documentation

### Extending DTO Functionality
1. **Update DTO**: Add new fields to PickType array
2. **Validation**: Add custom validation decorators if needed
3. **Documentation**: Update field descriptions
4. **Testing**: Add validation tests

### Creating Additional DTOs
1. **Update DTO**: Consider UpdateServiceQuotaDto for patch operations
2. **Response DTOs**: Create response-specific DTOs if needed
3. **Query DTOs**: Add FindServiceQuotaDto for search operations

## Performance Considerations

- **Lightweight**: PickType creates minimal overhead
- **Validation efficiency**: Inherits optimized entity validation
- **Memory usage**: Efficient field selection reduces payload size

## Security Considerations

- **Input validation**: Inherits entity validation decorators
- **Type safety**: Prevents invalid field assignments
- **Data integrity**: Ensures only valid service quota data is processed

## Error Handling

### Validation Errors
- **Type mismatch**: Invalid service type values
- **Missing fields**: Required field validation
- **Relationship errors**: Invalid atomic quota configurations

### Common Issues
- **Enum validation**: Ensure type field uses valid ServiceQuotaEnum values
- **Array validation**: Verify atomicQuota array structure
- **Relationship integrity**: Validate SubscribePlanAtomicQuota objects

## Testing Requirements

### Unit Tests
- Validate DTO creation with valid data
- Test field inheritance from entity
- Verify validation rules

### Integration Tests
- Test API endpoint with DTO
- Validate database persistence
- Test error scenarios

### Validation Tests
- Test enum validation for type field
- Test array validation for atomicQuota
- Test required field validation

---

**Documentation Status**: ✅ Complete  
**Last Updated**: 2024-07-14  
**Component Priority**: P2 (Supporting functionality)  
**Analysis Level**: Standard analysis focusing on main interfaces and key logic