# Status Constants Documentation

## Component Overview

**Path**: `./src/handler/status/constants`  
**Type**: Constants Folder  
**Priority**: P2 (Supporting Functionality)  
**File Count**: 2 files

### Purpose
TypeORM query selection constants for Status entity database operations, providing standardized field selection patterns for different use cases.

## Technical Architecture

### Structure
```
constants/
├── status.default-select.ts      # Basic status field selection
└── status.relation-select.ts     # Hierarchical status field selection
```

### Dependencies

#### Internal Dependencies
- `../entities/status.entity` - Status entity definition
- `./status.default-select` - Base selection configuration

#### External Dependencies
- `typeorm` - FindOptionsSelect interface

## Core Implementation

### StatusDefaultSelect
**Location**: `status.default-select.ts:4`

```typescript
export const StatusDefaultSelect: FindOptionsSelect<Status> = {
  id: true,
  uuid: true,
  title: true,
  authorName: true,
  description: true,
  isNormalAnnouncement: true,
  isClosed: true,
  healthStatus: true,
  issuedAt: true,
  closedAt: true,
  estimatedCompletionTime: true,
  parentStatusUUID: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};
```

**Purpose**: Defines standard field selection for Status entity queries

**Fields Selected**:
- **Identity Fields**: `id`, `uuid`
- **Content Fields**: `title`, `authorName`, `description`
- **Status Fields**: `isNormalAnnouncement`, `isClosed`, `healthStatus`
- **Temporal Fields**: `issuedAt`, `closedAt`, `estimatedCompletionTime`
- **Relationship Fields**: `parentStatusUUID`
- **Audit Fields**: `createdAt`, `updatedAt`, `deletedAt`

### SystemStatusDefaultSelect
**Location**: `status.relation-select.ts:5`

```typescript
export const SystemStatusDefaultSelect: FindOptionsSelect<Status> = {
  ...StatusDefaultSelect,
  childStatusHistoryList: {
    ...StatusDefaultSelect,
    parentStatus: {
      ...StatusDefaultSelect,
    },
  },
};
```

**Purpose**: Extended selection including hierarchical relationships

**Structure**:
- **Base Fields**: All fields from `StatusDefaultSelect`
- **Child Relations**: `childStatusHistoryList` with recursive field selection
- **Parent Relations**: `parentStatus` with full field selection

## Business Logic

### Status System Architecture
The constants support a hierarchical status system with:

1. **Parent-Child Relationships**: Status entities can have parent and child statuses
2. **Status History**: Maintains history through child status relationships
3. **Health Monitoring**: Tracks system health status
4. **Announcement System**: Distinguishes between normal announcements and status updates

### Field Categories

#### Core Status Information
- `title`: Status headline
- `description`: Detailed status information
- `authorName`: Who created the status
- `healthStatus`: Current health state
- `isNormalAnnouncement`: Type classification

#### Temporal Tracking
- `issuedAt`: When status was published
- `closedAt`: When status was resolved
- `estimatedCompletionTime`: Expected resolution time
- `isClosed`: Current closure state

#### Hierarchical Structure
- `parentStatusUUID`: Reference to parent status
- `childStatusHistoryList`: Child status entries
- `parentStatus`: Full parent status object

## Integration Points

### Database Query Optimization
- **Field Selection**: Reduces database load by selecting only necessary fields
- **Relationship Loading**: Efficiently loads related status data
- **Consistent Queries**: Standardizes field selection across status operations

### Service Layer Integration
Used by Status service for:
- Status retrieval operations
- Hierarchical status queries
- System health monitoring
- Status history tracking

### API Response Standardization
- Ensures consistent API responses
- Reduces payload size
- Maintains data structure consistency

## Technical Specifications

### TypeORM FindOptionsSelect Usage
```typescript
// Basic status query
const status = await statusRepository.findOne({
  where: { uuid: statusUUID },
  select: StatusDefaultSelect,
});

// Hierarchical status query
const systemStatus = await statusRepository.findOne({
  where: { uuid: statusUUID },
  select: SystemStatusDefaultSelect,
  relations: ['childStatusHistoryList', 'parentStatus'],
});
```

### Field Selection Patterns
- **All Fields**: `true` value indicates field should be selected
- **Spread Operator**: Inherits field selection from base configuration
- **Nested Relations**: Applies selection to related entities

## Usage Patterns

### Standard Status Query
```typescript
import { StatusDefaultSelect } from './constants/status.default-select';

const findStatus = async (uuid: string) => {
  return await statusRepository.findOne({
    where: { uuid },
    select: StatusDefaultSelect,
  });
};
```

### Hierarchical Status Query
```typescript
import { SystemStatusDefaultSelect } from './constants/status.relation-select';

const findSystemStatus = async (uuid: string) => {
  return await statusRepository.findOne({
    where: { uuid },
    select: SystemStatusDefaultSelect,
    relations: ['childStatusHistoryList', 'parentStatus'],
  });
};
```

### Custom Field Selection
```typescript
const customSelect = {
  ...StatusDefaultSelect,
  customField: true,
  // Remove unwanted fields
  deletedAt: false,
};
```

## Performance Considerations

### Query Optimization
- **Field Selection**: Only loads required fields from database
- **Relationship Loading**: Efficient loading of parent-child relationships
- **Reduced Payload**: Smaller response sizes improve network performance

### Memory Usage
- Consistent field selection reduces memory fragmentation
- Predictable data structures improve caching effectiveness
- Selective loading reduces object instantiation overhead

## Error Handling

### Type Safety
- TypeScript interfaces ensure field selection matches entity structure
- Compile-time validation prevents invalid field references
- IDE support for autocomplete and validation

### Runtime Validation
- TypeORM validates field existence at runtime
- Relationship fields must match entity definitions
- Missing fields cause TypeORM errors

## Maintenance Guidelines

### Adding New Fields
1. Add field to Status entity
2. Update StatusDefaultSelect if field should be included by default
3. Update SystemStatusDefaultSelect if field affects relationships
4. Consider backward compatibility

### Removing Fields
1. Remove from selection constants first
2. Update entity definition
3. Check for breaking changes in dependent code
4. Update API documentation

### Performance Monitoring
- Monitor query performance with different field selections
- Track response payload sizes
- Analyze database query execution plans

## Dependencies on System Components

### Required Components
- **Status Entity**: Entity definition with field structure
- **TypeORM**: Database ORM for query operations
- **Status Service**: Business logic layer using these constants

### Optional Components
- **Status Controller**: API layer utilizing standardized selections
- **Status Repository**: Data access layer with custom queries

## Reconstruction Guidelines

### File Recreation
1. **status.default-select.ts**:
   - Import TypeORM and Status entity
   - Define comprehensive field selection
   - Include all standard Status fields
   - Maintain TypeScript type safety

2. **status.relation-select.ts**:
   - Import base selection and Status entity
   - Extend with hierarchical relationships
   - Apply recursive field selection
   - Support parent-child status structure

### Testing Considerations
- Test field selection with actual database queries
- Verify relationship loading works correctly
- Check performance impact of different selections
- Validate TypeScript type checking

### Integration Testing
- Test with Status service operations
- Verify API response structure
- Check database query optimization
- Validate relationship data integrity

## Extension Points

### Additional Selection Patterns
- Create specialized selections for specific use cases
- Add filtered selections for performance optimization
- Implement role-based field selection

### Custom Selection Builders
- Dynamic field selection based on user permissions
- Conditional field inclusion based on context
- Performance-optimized selections for different scenarios

---

**System Context**: These constants are part of the Status system, providing standardized database field selection patterns for system status tracking and health monitoring functionality in the workplace management platform.