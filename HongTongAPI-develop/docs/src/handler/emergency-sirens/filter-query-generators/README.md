# Emergency Sirens Filter Query Generators Documentation

## Component Overview

The `filter-query-generators` component is a specialized utility module within the emergency sirens domain that provides MongoDB query generation capabilities for paginated cursor-based filtering of escape target documents during emergency evacuation scenarios.

**Location**: `./src/handler/emergency-sirens/filter-query-generators/`  
**Type**: Utility Component  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Emergency Sirens (비상사이렌) - Safety Management

## Architecture

### Component Structure
```
filter-query-generators/
└── escape-target-cursor-filter-query-generator.ts
```

### Dependencies

#### Internal Dependencies
- `../schemas/escape-target.schema` - EscapeTargetDocument type definition
- `../dto/target-user.dto` - GetEscapeTargetUsersSpecificOrgDto
- `../../../base/pageNation` - Cursor pagination utilities

#### External Dependencies
- `mongoose` - FilterQuery type and MongoDB operations
- `class-validator` - isBoolean validation utility

## Core Implementation

### EscapeTargetCursorFilterQueryGenerator Class

The main class provides MongoDB filter query generation methods specifically designed for cursor-based pagination of escape target documents during emergency situations.

#### Key Methods

1. **setOrgUUIDToFilterQuery(query, params)**
   - **Purpose**: Adds organization-specific filtering to MongoDB queries
   - **Logic**: Conditionally adds either `contractorUUID` or `partnerCompanyUUID` to the filter
   - **Pattern**: Immutable query building using `Object.assign()`

2. **setIsEscapeToFilterQuery(query, params)**
   - **Purpose**: Filters escape targets by evacuation status
   - **Logic**: Adds `isEscape` boolean field when parameter is valid
   - **Validation**: Uses `class-validator.isBoolean()` for type safety

3. **setCursorToFilterQuery(query, cursor)**
   - **Purpose**: Implements cursor-based pagination for MongoDB
   - **Logic**: Supports both "after" and "before" pagination directions
   - **Implementation**: Uses MongoDB `$lt/$gt` operators with `_id` and optional `updatedAt` fields

4. **generateGetSpecificOrgEscapeTargetCursorFilterQuery(params)**
   - **Purpose**: Main method combining all filter types
   - **Pattern**: Functional composition of filter methods
   - **Base Query**: Always includes `emergencySiren: params.emergencySirenId`

### Technical Architecture Patterns

#### Immutable Query Building
```typescript
const copiedQuery = Object.assign({}, query);
return Object.assign(copiedQuery, { newField: value });
```
- **Benefits**: Prevents mutation of original query objects
- **Pattern**: Copy-then-modify approach ensures predictable behavior

#### Conditional Query Composition
```typescript
if (params.contractorUUID) {
  return Object.assign(copiedQuery, { contractorUUID: params.contractorUUID });
} else if (params.partnerCompanyUUID) {
  return Object.assign(copiedQuery, { partnerCompanyUUID: params.partnerCompanyUUID });
}
```
- **Purpose**: Organization-specific filtering (시공사 vs 협력사)
- **Logic**: Mutual exclusion of organization types

#### Cursor Pagination Implementation
```typescript
case CursorDirectionEnum.after:
  return Object.assign(copiedQuery, 
    cursor.updatedAt ? {
      _id: { $lt: cursor._id },
      updatedAt: { $lte: cursor.updatedAt }
    } : {
      _id: { $lt: cursor._id }
    }
  );
```
- **Direction Support**: Both forward (`after`) and backward (`before`) pagination
- **Compound Cursor**: Uses both `_id` and `updatedAt` when available
- **MongoDB Operators**: `$lt`, `$gt`, `$lte`, `$gte` for range queries

## Business Logic

### Emergency Evacuation Context
This component serves the critical safety function of tracking and managing evacuation during emergency scenarios:

1. **Escape Target Management**: Filters individuals who need to evacuate (`EscapeTargetDocument`)
2. **Organization Segmentation**: Separates contractors (시공사) from partner companies (협력사)
3. **Evacuation Status Tracking**: Filters by completion status (`isEscape` boolean)
4. **Real-time Updates**: Supports pagination for live evacuation monitoring

### Domain-Specific Terms
- **EmergencySiren** (비상사이렌): Emergency alert system
- **EscapeTarget** (대피 대상자): Individuals required to evacuate
- **Contractor** (시공사): Primary construction company
- **PartnerCompany** (협력사): Subcontractor/partner organization
- **TongPlace** (현장): Construction site/workplace

## Integration Points

### MongoDB Integration
- **Collection**: Targets the `escape-target` collection
- **Query Type**: Returns `FilterQuery<EscapeTargetDocument>`
- **Indexing**: Leverages `_id` and `updatedAt` indexes for efficient pagination

### Service Layer Integration
This component is consumed by:
- `EmergencySirensService`: Main business logic service
- `EmergencySirenTargetUsersService`: Specialized escape target management
- WebSocket handlers for real-time evacuation updates

### API Integration
Supports cursor-based pagination for:
- GET `/emergency-sirens/{id}/escape-targets` - List escape targets
- WebSocket events for live evacuation status updates

## Technical Specifications

### Performance Characteristics
- **Query Efficiency**: Uses indexed fields (`_id`, `updatedAt`) for optimal performance
- **Memory Usage**: Immutable operations prevent memory leaks in long-running pagination
- **Scalability**: Cursor-based pagination handles large evacuation lists efficiently

### Error Handling
- **Graceful Degradation**: Returns unmodified query when invalid parameters provided
- **Type Safety**: Boolean validation prevents invalid filter states
- **Defensive Programming**: Guards against undefined cursors and parameters

### Data Types
```typescript
FilterQuery<EscapeTargetDocument>: MongoDB filter object
GetEscapeTargetUsersSpecificOrgDto: Request parameters with organization and escape status
MongoCursorWithUpdatedAtDto: Pagination cursor with direction and timestamps
CursorDirectionEnum: { after, before } pagination directions
```

## Usage Examples

### Basic Organization Filtering
```typescript
const generator = new EscapeTargetCursorFilterQueryGenerator();
const baseQuery = { emergencySiren: "emergency-id" };
const params = { contractorUUID: "contractor-123" };

const query = generator.setOrgUUIDToFilterQuery(baseQuery, params);
// Result: { emergencySiren: "emergency-id", contractorUUID: "contractor-123" }
```

### Evacuation Status Filtering
```typescript
const params = { isEscape: true }; // Show only evacuated individuals
const query = generator.setIsEscapeToFilterQuery(baseQuery, params);
// Result: { emergencySiren: "emergency-id", isEscape: true }
```

### Cursor Pagination
```typescript
const cursor = {
  direction: CursorDirectionEnum.after,
  _id: ObjectId("..."),
  updatedAt: new Date()
};
const query = generator.setCursorToFilterQuery(baseQuery, cursor);
// Result: Complex query with $lt/$lte operators for pagination
```

## Reconstruction Guidelines

### Dependencies Installation
```bash
npm install mongoose class-validator
```

### File Structure Recreation
1. Create `filter-query-generators/` directory in emergency-sirens module
2. Implement `EscapeTargetCursorFilterQueryGenerator` class
3. Import required types from schemas and DTOs
4. Implement cursor pagination utilities

### Key Implementation Points
1. **Immutable Operations**: Always copy queries before modification
2. **Organization Logic**: Handle mutual exclusion of contractor/partner company
3. **Cursor Direction**: Support both forward and backward pagination
4. **Type Safety**: Validate boolean parameters before use
5. **Base Query**: Always maintain `emergencySiren` as base filter

### Testing Considerations
- Test cursor pagination in both directions
- Validate organization filtering logic
- Ensure evacuation status filtering works correctly
- Test query composition with all filter combinations

## Security Considerations

### Data Access Control
- Filters are organization-scoped (contractor or partner company)
- Emergency siren ID provides additional access control layer
- No direct user identification in filters (uses organization membership)

### Input Validation
- Boolean validation prevents injection attacks through `isEscape` parameter
- UUID-based organization filtering reduces attack surface
- Cursor validation ensures safe pagination operations

---

This component represents a critical piece of the emergency response system, enabling efficient real-time tracking of evacuation progress during safety incidents at construction sites.