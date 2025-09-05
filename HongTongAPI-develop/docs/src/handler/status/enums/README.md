# Status Enums Documentation

## Overview
The status enums folder contains enumeration definitions for system health status values. This module provides standardized status constants used throughout the HongTong platform for server health monitoring and maintenance communication.

## Priority Level
**P2 (Supporting Functionality)** - This is a supporting module that defines critical system status constants used across the application.

## Technical Architecture

### Core Enumeration Structure
```typescript
export enum HealthStatusEnum {
  'OperatingNormally' = 'OperatingNormally',
  'ApplyingHotfix' = 'ApplyingHotfix',
  'InMaintenanceMode' = 'InMaintenanceMode',
}
```

**Location**: `src/handler/status/enums/health-status-enum.ts`

## Dependencies

### Internal Dependencies
- Used by `Status` entity for health status field
- Used by response DTOs for API documentation
- Used by service layer for status validation and logic

### External Dependencies
- None - This is a pure TypeScript enum definition

## Core Implementation Details

### HealthStatusEnum Values

#### OperatingNormally
- **Value**: `'OperatingNormally'`
- **Description**: System is running normally without any issues
- **Usage**: Default operational state
- **Business Logic**: When set, automatically closes active maintenance/hotfix statuses

#### ApplyingHotfix
- **Value**: `'ApplyingHotfix'`
- **Description**: System is applying an emergency hotfix
- **Usage**: Critical bug fixes and security patches
- **Business Logic**: Can have parent-child relationships for extended hotfix periods

#### InMaintenanceMode
- **Value**: `'InMaintenanceMode'`
- **Description**: System is under scheduled maintenance
- **Usage**: Planned maintenance windows and updates
- **Business Logic**: Can have parent-child relationships for extended maintenance periods

## Business Logic and Rules

### Status Transition Rules
```typescript
// Valid transitions
OperatingNormally → ApplyingHotfix
OperatingNormally → InMaintenanceMode
ApplyingHotfix → OperatingNormally
InMaintenanceMode → OperatingNormally

// Invalid transitions (require going through OperatingNormally)
ApplyingHotfix → InMaintenanceMode
InMaintenanceMode → ApplyingHotfix
```

### Auto-closure Logic
- When `healthStatus` is set to `OperatingNormally`, any active status records are automatically closed
- The `isClosed` flag is set to `true` and `closedAt` timestamp is recorded

### Extension Logic
- `ApplyingHotfix` and `InMaintenanceMode` statuses can be extended through parent-child relationships
- Extensions are created with `parentStatusUUID` pointing to the original status

## Integration Points

### Database Integration
- **Entity Field**: Used as enum type in `Status.healthStatus` column
- **Validation**: TypeORM automatically validates enum values
- **Indexing**: Can be indexed for efficient status queries

### API Integration
- **Swagger Documentation**: Automatically generates enum documentation in API specs
- **Request Validation**: Validates incoming API requests contain valid enum values
- **Response Serialization**: Serializes enum values in API responses

### Service Layer Integration
- **Status Logic**: Used in service layer for status transition validation
- **Business Rules**: Enforces business logic around status changes
- **Notification Logic**: Triggers appropriate notifications based on status

## Technical Specifications

### Data Type
- **TypeScript Type**: String enum with explicit string values
- **Database Type**: VARCHAR/ENUM in MySQL
- **JSON Serialization**: Serializes as string values

### Validation
```typescript
// TypeORM validation
@Column({
  type: 'enum',
  enum: HealthStatusEnum,
  nullable: true,
})
healthStatus: HealthStatusEnum | null;

// Class-validator validation
@IsEnum(HealthStatusEnum)
@IsOptional()
healthStatus?: HealthStatusEnum;
```

### Usage in API Documentation
```typescript
@ApiProperty({
  description: `서버 상태${lineBreakFromMD}${generateGFMTable(
    [['key', 'description']].concat(
      getKenAndValueArrayFromEnum(HealthStatusEnum),
    ),
  )}`,
  required: false,
  nullable: true,
  enum: HealthStatusEnum,
})
```

## Usage Examples

### Service Layer Usage
```typescript
// Check if system is operational
if (status.healthStatus === HealthStatusEnum.OperatingNormally) {
  // Close any active maintenance statuses
  await this.closeActiveStatuses();
}

// Create maintenance status
const maintenanceStatus = new Status();
maintenanceStatus.healthStatus = HealthStatusEnum.InMaintenanceMode;
maintenanceStatus.isNormalAnnouncement = false;
```

### Query Examples
```typescript
// Find all systems under maintenance
const maintenanceStatuses = await statusRepository.find({
  where: { 
    healthStatus: HealthStatusEnum.InMaintenanceMode,
    isClosed: false 
  }
});

// Find operational systems
const operationalStatuses = await statusRepository.find({
  where: { 
    healthStatus: HealthStatusEnum.OperatingNormally 
  }
});
```

### API Response Example
```json
{
  "status": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "authorName": "System Admin",
    "healthStatus": "InMaintenanceMode",
    "description": "Scheduled maintenance for database upgrades",
    "issuedAt": "2024-01-01T02:00:00.000Z",
    "estimatedCompletionTime": "2024-01-01T04:00:00.000Z"
  }
}
```

## Reconstruction Guidelines

### Enum Recreation Steps
1. **Define Base Enum**: Create string enum with explicit values
2. **Add Documentation**: Include comprehensive JSDoc comments
3. **Ensure Consistency**: Match database enum definition
4. **Add Validation**: Include in validation schemas
5. **Update API Docs**: Ensure Swagger documentation is complete

### Database Schema Update
```sql
-- Add enum constraint to status table
ALTER TABLE status 
MODIFY COLUMN healthStatus ENUM('OperatingNormally', 'ApplyingHotfix', 'InMaintenanceMode') NULL;

-- Add index for performance
CREATE INDEX idx_health_status ON status (healthStatus);
```

### Validation Schema
```typescript
// Joi validation example
const statusSchema = Joi.object({
  healthStatus: Joi.string().valid(
    ...Object.values(HealthStatusEnum)
  ).optional()
});

// Class-validator example
class CreateStatusDto {
  @IsEnum(HealthStatusEnum)
  @IsOptional()
  healthStatus?: HealthStatusEnum;
}
```

## Extension Points

### Adding New Status Types
```typescript
// Example extension
export enum HealthStatusEnum {
  'OperatingNormally' = 'OperatingNormally',
  'ApplyingHotfix' = 'ApplyingHotfix',
  'InMaintenanceMode' = 'InMaintenanceMode',
  'PartialOutage' = 'PartialOutage',        // New status
  'FullOutage' = 'FullOutage',              // New status
}
```

### Integration with Monitoring
```typescript
// Example monitoring integration
const statusMapping = {
  [HealthStatusEnum.OperatingNormally]: 'healthy',
  [HealthStatusEnum.ApplyingHotfix]: 'warning',
  [HealthStatusEnum.InMaintenanceMode]: 'maintenance',
};
```

## Testing Requirements

### Unit Tests
- Test enum value consistency
- Test serialization/deserialization
- Test validation logic

### Integration Tests
- Test database enum constraints
- Test API request/response validation
- Test service layer status transitions

### Performance Tests
- Test query performance with enum filtering
- Test index usage for enum fields

## Domain Context
Within the HongTong system architecture, the status enums serve as:
- **System Health Indicators**: Core constants for health monitoring
- **API Contract**: Standardized values for client-server communication
- **Business Logic**: Foundation for status-based business rules
- **Monitoring Integration**: Standard values for external monitoring systems

This enum is part of the **System Operations** domain and is used across multiple modules including monitoring, notifications, and admin management.