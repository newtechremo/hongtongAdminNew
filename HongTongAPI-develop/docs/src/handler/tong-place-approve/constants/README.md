# TongPlace Approve Constants Documentation

## Component Overview

**Path**: `./src/handler/tong-place-approve/constants`  
**Type**: Constants Collection  
**Priority**: P1 (Core Business Functionality)  
**Domain**: TongPlace Approval System  

This folder contains configuration constants, type definitions, and query selectors for the TongPlace approval system, which manages the approval workflow for construction site operations and permissions.

## Architecture & Purpose

### Business Context
The TongPlace approval system manages approval workflows where:
- Authorized signers can approve or deny TongPlace-related operations
- Each approval includes approval state, memo, and timestamp tracking
- The system maintains audit trails of who approved what and when
- Query optimization through predefined field selections

### Technical Architecture
```
Constants Layer
├── Validation Constraints (Length limits, business rules)
├── Type Definitions (Query result types, data structures)
├── Query Selectors (Optimized field selection for database queries)
└── Relational Selectors (Join configurations with related entities)
```

## File Structure Analysis

### Core Files

#### 1. `tong-place-approve-constraint.ts`
**Purpose**: Business rule constraints for TongPlace approval data

**Constants**:
- **`TONG_PLACE_APPROVE_MEMO_MAX_LENGTH = 2000`**
  - **Type**: Validation constraint
  - **Purpose**: Maximum character limit for approval memo/comments
  - **Business Rule**: Prevents excessively long approval notes
  - **Usage**: Input validation, database schema, UI constraints
  - **Rationale**: Balances detailed feedback with storage efficiency

**Implementation Patterns**:
```typescript
// Usage in DTO validation
@MaxLength(TONG_PLACE_APPROVE_MEMO_MAX_LENGTH)
@IsOptional()
memo?: string;

// Usage in database entity
@Column({ type: 'text', length: TONG_PLACE_APPROVE_MEMO_MAX_LENGTH })
memo: string;
```

#### 2. `tong-place-approve-type.ts`
**Purpose**: Type definitions for specialized query results

**Type**: `FindLatestSignStateListWithTongPlaceUUIDListResultItemType`

**Structure Analysis**:
```typescript
{
  id: number;              // Primary key (internal identifier)
  tongPlaceUUID: string;   // TongPlace reference (external identifier)
  memo?: string | null;    // Optional approval comment
  signerUUID: string;      // User who made the approval decision
  isApproved: boolean;     // Approval decision (true/false)
  createdAt: Date;         // When approval was created
  updatedAt: Date;         // When approval was last modified
}
```

**Business Logic Implications**:
- **Latest Sign State**: Type name suggests finding most recent approval for each TongPlace
- **Batch Operations**: "List" suffix indicates support for multiple TongPlace operations
- **Audit Trail**: Includes timestamp and signer information for compliance
- **Optional Memo**: Allows approvals without mandatory comments

**Query Context**:
This type likely supports queries like:
```sql
-- Find latest approval state for multiple TongPlaces
SELECT DISTINCT ON (tongPlaceUUID) 
  id, tongPlaceUUID, memo, signerUUID, isApproved, createdAt, updatedAt
FROM tong_place_approve 
WHERE tongPlaceUUID IN (uuid_list)
ORDER BY tongPlaceUUID, createdAt DESC;
```

#### 3. `tong-place-approve.default-select.ts`
**Purpose**: Standard field selection for TongPlace approval queries

**Selector**: `TongPlaceApproveDefaultSelect`

**Selected Fields**:
```typescript
{
  id: true,              // Primary key for entity identification
  isApproved: true,      // Core approval decision
  signerUUID: true,      // Who made the decision
  tongPlaceUUID: true,   // What was approved/denied
  memo: true,            // Approval comments
  createdAt: true,       // When decision was made
  updatedAt: true,       // When last modified
}
```

**Optimization Strategy**:
- **Performance**: Excludes unnecessary fields to reduce data transfer
- **Consistency**: Standardizes field selection across the application
- **Maintenance**: Centralized field selection for easy updates
- **Security**: Controls which fields are exposed in responses

**Usage Patterns**:
```typescript
// Service layer usage
const approvals = await this.repository.find({
  select: TongPlaceApproveDefaultSelect,
  where: { tongPlaceUUID: uuid }
});
```

#### 4. `tong-place-approve.relation-select.ts`
**Purpose**: Enhanced field selection including related entity data

**Selector**: `TongPlaceApproveWithSignerAndTongPlaceSelect`

**Structure**:
```typescript
{
  ...TongPlaceApproveDefaultSelect,    // Base approval fields
  signer: UserWithProfileWithOutPasswordSelect,  // Signer user details
  tongPlace: TongPlaceDefaultSelect,   // TongPlace details
}
```

**Relational Data Strategy**:
- **User Information**: Includes signer details without password exposure
- **TongPlace Context**: Provides TongPlace information for context
- **Profile Integration**: Includes user profile data for display
- **Security**: Explicitly excludes password field from user data

**Performance Considerations**:
- **Join Optimization**: Predetermined field selection reduces join overhead
- **Data Consistency**: Ensures consistent data structure across related queries
- **Memory Efficiency**: Limits loaded data to necessary fields

**Cross-Module Dependencies**:
```typescript
// Dependencies on other modules
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';
```

## Business Logic Implementation

### Approval Workflow Support

#### Memo Validation Logic
```typescript
// Validation in DTO
export class CreateTongPlaceApprovalDto {
  @IsOptional()
  @IsString()
  @MaxLength(TONG_PLACE_APPROVE_MEMO_MAX_LENGTH, {
    message: `Memo cannot exceed ${TONG_PLACE_APPROVE_MEMO_MAX_LENGTH} characters`
  })
  memo?: string;
}
```

#### Query Optimization Patterns
```typescript
// Basic approval lookup
const approval = await this.repository.findOne({
  select: TongPlaceApproveDefaultSelect,
  where: { id: approvalId }
});

// Rich approval data with relationships
const approvalWithDetails = await this.repository.findOne({
  select: TongPlaceApproveWithSignerAndTongPlaceSelect,
  where: { id: approvalId },
  relations: ['signer', 'tongPlace']
});
```

#### Latest State Queries
```typescript
// Using the specialized type for latest approvals
const latestApprovals: FindLatestSignStateListWithTongPlaceUUIDListResultItemType[] = 
  await this.repository.query(`
    SELECT DISTINCT ON (tongPlaceUUID) 
      id, tongPlaceUUID, memo, signerUUID, isApproved, createdAt, updatedAt
    FROM tong_place_approve 
    WHERE tongPlaceUUID = ANY($1)
    ORDER BY tongPlaceUUID, createdAt DESC
  `, [tongPlaceUUIDs]);
```

### Data Access Patterns

#### Standard CRUD Operations
- **Create**: Use constraint for memo validation
- **Read**: Use default select for basic operations
- **Update**: Include timestamp tracking
- **Delete**: Maintain audit trail (soft delete preferred)

#### Reporting and Analytics
- **Approval Rates**: Query using isApproved field
- **Response Times**: Calculate from createdAt timestamps
- **Approval Patterns**: Analyze by signerUUID

## Integration Points

### Internal Dependencies
- **TongPlace Module**: `TongPlaceDefaultSelect` for related data
- **Users Module**: `UserWithProfileWithOutPasswordSelect` for signer information
- **Base Entity**: Standard timestamp and UUID patterns
- **TypeORM**: `FindOptionsSelect` type for query configuration

### External Dependencies
- **TypeORM**: Database query and entity management
- **Validation**: Integration with class-validator for constraints
- **API Layer**: Field selection affects response structure

### Cross-System Integration
```typescript
// Service layer integration
export class TongPlaceApproveService {
  async findApprovalWithContext(id: number) {
    return await this.repository.findOne({
      select: TongPlaceApproveWithSignerAndTongPlaceSelect,
      where: { id },
      relations: ['signer', 'signer.profile', 'tongPlace']
    });
  }
  
  async findLatestApprovals(tongPlaceUUIDs: string[]) {
    // Use the specialized type for complex queries
    const query = `...`; // Complex SQL query
    return await this.repository.query(query, [tongPlaceUUIDs]);
  }
}
```

## Technical Specifications

### Constraint Specifications
- **Memo Length**: 2000 characters maximum
- **Data Types**: String-based memo with null support
- **Validation**: Required for input validation and database schema

### Type Safety Guarantees
```typescript
// Compile-time type checking
function processApproval(
  approval: FindLatestSignStateListWithTongPlaceUUIDListResultItemType
): void {
  // TypeScript ensures all required fields are present
  console.log(`TongPlace ${approval.tongPlaceUUID} ${approval.isApproved ? 'approved' : 'denied'} by ${approval.signerUUID}`);
}
```

### Query Performance Optimizations
```typescript
// Index requirements for optimal performance
// CREATE INDEX idx_tong_place_approve_tong_place_uuid ON tong_place_approve(tongPlaceUUID);
// CREATE INDEX idx_tong_place_approve_signer_uuid ON tong_place_approve(signerUUID);
// CREATE INDEX idx_tong_place_approve_created_at ON tong_place_approve(createdAt);
```

## Security Implications

### Data Exposure Control
- **Password Exclusion**: Signer select explicitly excludes password fields
- **UUID Usage**: External identifiers used instead of internal IDs where appropriate
- **Field Limitation**: Selective field loading prevents accidental data exposure

### Access Control Integration
```typescript
// Role-based field selection
const getApprovalSelect = (userRole: string) => {
  if (userRole === 'ADMIN') {
    return TongPlaceApproveWithSignerAndTongPlaceSelect;
  }
  return TongPlaceApproveDefaultSelect;
};
```

### Audit Trail Support
- **Immutable Records**: Approval decisions should not be modified
- **Complete Tracking**: Signer, timestamp, and decision captured
- **Memo History**: Approval reasoning preserved

## Performance Considerations

### Query Optimization
- **Selective Loading**: Only necessary fields loaded from database
- **Relationship Optimization**: Predetermined joins reduce query complexity
- **Index Strategy**: Fields in selectors should be indexed appropriately

### Memory Management
- **Field Limitation**: Reduced memory footprint through selective loading
- **Batch Processing**: Type supports bulk operations for efficiency
- **Caching Strategy**: Consistent field selection enables effective caching

### Scalability Factors
```typescript
// Pagination support for large approval lists
const getApprovals = async (page: number, limit: number) => {
  return await this.repository.find({
    select: TongPlaceApproveDefaultSelect,
    skip: page * limit,
    take: limit,
    order: { createdAt: 'DESC' }
  });
};
```

## Error Handling Considerations

### Validation Errors
```typescript
// Memo length validation
if (memo && memo.length > TONG_PLACE_APPROVE_MEMO_MAX_LENGTH) {
  throw new BadRequestException(
    `Memo cannot exceed ${TONG_PLACE_APPROVE_MEMO_MAX_LENGTH} characters`
  );
}
```

### Type Safety Errors
```typescript
// Runtime type checking for complex queries
function validateApprovalResult(
  result: any
): result is FindLatestSignStateListWithTongPlaceUUIDListResultItemType {
  return (
    typeof result.id === 'number' &&
    typeof result.tongPlaceUUID === 'string' &&
    typeof result.signerUUID === 'string' &&
    typeof result.isApproved === 'boolean' &&
    result.createdAt instanceof Date &&
    result.updatedAt instanceof Date
  );
}
```

## Reconstruction Guidelines

### Required Dependencies
1. **TypeORM**: Install with `FindOptionsSelect` type support
2. **Validation**: Set up class-validator for constraint enforcement
3. **Related Modules**: Implement users and tong-places modules first
4. **Entity Definition**: Create TongPlaceApproveEntity with proper relationships

### Implementation Steps
1. **Create Constraints**: Define memo length and other business rule constants
2. **Define Types**: Implement specialized query result types
3. **Create Selectors**: Build default and relational field selectors
4. **Cross-Module Integration**: Link with users and tong-places selectors
5. **Validation Integration**: Use constraints in DTOs and entities

### Database Schema Requirements
```sql
-- TongPlace approval table structure
CREATE TABLE tong_place_approve (
  id SERIAL PRIMARY KEY,
  tongPlaceUUID UUID NOT NULL REFERENCES tong_places(uuid),
  signerUUID UUID NOT NULL REFERENCES users(uuid),
  isApproved BOOLEAN NOT NULL,
  memo TEXT CHECK (length(memo) <= 2000),
  createdAt TIMESTAMP NOT NULL DEFAULT NOW(),
  updatedAt TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Required indexes
CREATE INDEX idx_tong_place_approve_tong_place_uuid ON tong_place_approve(tongPlaceUUID);
CREATE INDEX idx_tong_place_approve_signer_uuid ON tong_place_approve(signerUUID);
CREATE INDEX idx_tong_place_approve_created_at ON tong_place_approve(createdAt);
```

### Testing Requirements
```typescript
// Unit tests for constants
describe('TongPlace Approve Constants', () => {
  it('should enforce memo length constraint');
  it('should provide correct field selections');
  it('should include proper relational data');
  it('should exclude sensitive fields');
});

// Integration tests
describe('TongPlace Approve Queries', () => {
  it('should select only specified fields');
  it('should include related entity data');
  it('should handle null memo values');
  it('should support latest approval queries');
});
```

## Business Impact

### Core Functionality Support
These constants are essential for:
- **Approval Workflows**: Consistent data structure for approval processes
- **Query Performance**: Optimized database access patterns
- **Data Integrity**: Validation constraints prevent invalid data
- **Audit Compliance**: Complete tracking of approval decisions

### Operational Benefits
- **Performance**: Optimized queries reduce database load
- **Maintainability**: Centralized constants simplify updates
- **Consistency**: Standardized field selection across the application
- **Security**: Controlled data exposure through selective loading

### Future Extensibility
- **New Fields**: Easy addition through constant updates
- **Enhanced Queries**: Type definitions support complex query patterns
- **Integration**: Modular design supports additional relationships
- **Validation**: Constraint-based approach scales with business rules

---

*This documentation covers P1 (Core Business Functionality) constants that are fundamental to the TongPlace approval system, providing the foundation for approval workflows, query optimization, and data integrity in the construction site management platform.*