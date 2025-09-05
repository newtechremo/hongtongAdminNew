# Service Quota Enums Documentation

## Component Overview
**Path**: `./src/handler/service-quota/enums`  
**Type**: FOLDER (P2 - Supporting Functionality)  
**Module**: Service Quota Management  

The service-quota enums folder contains enumeration definitions for the service quota system, which manages usage limits for different service categories within the HongTong platform.

## Technical Architecture

### File Structure
```
src/handler/service-quota/enums/
└── service-quota.enum.ts          # Service quota type definitions
```

### Core Implementation

#### ServiceQuotaEnum (service-quota.enum.ts)
```typescript
export enum ServiceQuotaEnum {
  Storage = 'Storage',
  UserRegister = 'UserRegister', 
  SendSMS = 'SendSMS',
}
```

**Purpose**: Defines the categories of services that can have quota limits applied to them.

**Service Categories**:
- **Storage**: File storage quota limits
- **UserRegister**: User registration quota limits  
- **SendSMS**: SMS sending quota limits

## Dependencies

### Internal Dependencies
- Referenced by `ServiceQuota` entity (service-quota.entity.ts)
- Used in `CreateServiceQuotaDto` for type validation
- Imported by quota-related modules for type checking

### External Dependencies
- None (pure TypeScript enum)

## Business Logic and Rules

### Service Category Management
1. **Storage Quota**: Controls file storage limits for organizations
2. **User Registration Quota**: Limits number of users that can be registered
3. **SMS Quota**: Controls SMS sending volume limits

### Usage Pattern
The enum is used throughout the service quota system to:
- Validate service types in API requests
- Generate API documentation with available options
- Enforce type safety in quota-related operations

## Integration Points

### With ServiceQuota Entity
```typescript
@Column({ nullable: false })
type: TServiceCategoryKeyForQuota;  // References ServiceQuotaEnum
```

### With API Documentation
```typescript
@ApiProperty({
  description: `Quota 지정될 서비스 종류.${lineBreakFromMD}
  ${generateGFMTable([['종류'], getKeysFromEnum(ServiceQuotaEnum)])}`,
  enum: getKeysFromEnum(ServiceQuotaEnum),
})
```

### With Type System
```typescript
// Type definition in quota-type.ts
type TServiceCategoryKeyForQuota = keyof typeof ServiceQuotaEnum;
```

## Technical Specifications

### Enum Values
| Key | Value | Description |
|-----|-------|-------------|
| Storage | 'Storage' | File storage quota management |
| UserRegister | 'UserRegister' | User registration limit management |
| SendSMS | 'SendSMS' | SMS sending quota management |

### Type Safety
- Provides compile-time type checking
- Ensures only valid service categories can be used
- Prevents typos in service type references

### Documentation Integration
- Used with `getKeysFromEnum()` utility for API documentation
- Generates GFM tables in Swagger documentation
- Provides comprehensive service type descriptions

## Reconstruction Guidelines

### Adding New Service Categories
1. Add new enum value to `ServiceQuotaEnum`
2. Update type definitions in `quota-type.ts`
3. Update database migration if needed
4. Update API documentation
5. Add corresponding quota templates

### Modifying Existing Categories
1. Consider backward compatibility
2. Update related DTOs and entities
3. Update database data if values change
4. Update API documentation
5. Test quota enforcement logic

### Testing Requirements
- Unit tests for enum usage
- Integration tests for quota enforcement
- API documentation tests
- Type safety validation

## Related Components

### Parent Module
- `ServiceQuotaModule` - Main service quota module
- `ServiceQuotaEntity` - Database entity using these enums
- `ServiceQuotaController` - API endpoints for quota management

### Related Modules
- `organization-quota` - Organization-level quota management
- `subscribe-plan-atomic-quota` - Subscription plan quota limits
- `atomic-quota` - Atomic quota definitions

### Utilities
- `EnumUtil.getKeysFromEnum()` - Extract enum keys for documentation
- `MarkDownUtils.generateGFMTable()` - Generate documentation tables

## Domain Context

### Business Domain
Service quota management is part of the **Subscription and Quota Management** domain, which controls resource usage limits across the HongTong platform.

### Usage Scenarios
1. **Storage Management**: Limit file upload capacity per organization
2. **User Management**: Control number of users per subscription plan
3. **Communication**: Manage SMS sending volume for notifications

### Business Rules
- Each service category has specific quota enforcement rules
- Quotas are tied to subscription plans and organization settings
- Quota limits are enforced at the application level

## Future Considerations

### Potential Enhancements
1. **Dynamic Quota Types**: Support for dynamically defined quota categories
2. **Quota Hierarchies**: Parent-child relationships between quota types
3. **Time-based Quotas**: Quotas that reset on specific intervals
4. **Usage Analytics**: Detailed quota usage tracking and reporting

### Scalability Considerations
- Consider impact of new service categories on existing quota logic
- Ensure enum remains maintainable as service categories grow
- Plan for quota enforcement performance with additional categories

---

**Note**: This enum is a foundational component of the service quota system. Any changes should be carefully coordinated with the broader quota management architecture and tested thoroughly across all dependent modules.