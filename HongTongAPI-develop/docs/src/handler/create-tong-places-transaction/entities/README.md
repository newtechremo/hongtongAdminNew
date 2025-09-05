# Create TongPlaces Transaction Entity Module

## Overview

The entities module for create-tong-places-transaction defines the database model for the TongPlace creation approval workflow system. This module provides a comprehensive transaction table that manages the entire lifecycle of TongPlace creation requests, from initial submission through approval/denial to final TongPlace instantiation.

## Technical Architecture

### File Structure
```
entities/
└── create-tong-places-transaction.entity.ts
```

### Core Implementation

#### CreateTongPlacesTransactionEntity
**File:** `create-tong-places-transaction.entity.ts`

```typescript
@Entity()
export class CreateTongPlacesTransactionEntity extends RemoBaseWithOutPKAndUUIDEntity
```

A comprehensive transaction entity that implements a sophisticated approval workflow system with complete audit trail capabilities.

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity with common fields (createdAt, updatedAt, deletedAt)
- `../../contractors/entities/contractor.entity` - Contractor entity for requester organization
- `../../users/entities/user.entity` - User entity for individual actors
- `../../tong-places/entities/tong-place.entity` - Final TongPlace entity after approval
- `../../../settings/QuotaManager` - PERMISSION_STATE enum definitions
- `../../../utils/MarkDownUtils` - Documentation generation utilities
- `../../../utils/EnumUtil` - Enum manipulation utilities

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `typeorm` - ORM decorators and types (Column, Entity, JoinColumn, ManyToOne, OneToOne)

## Core Implementation Details

### Entity Structure

#### Primary Key and Identity
```typescript
@Column({ name: 'uuid', type: 'uuid', primary: true, generated: 'uuid' })
uuid: string;
```

- **Type:** UUID version 4
- **Generation:** Database-generated
- **Purpose:** Unique transaction identifier

#### State Management System

##### Approval State
```typescript
@Column({ nullable: false, default: PERMISSION_STATE.REQUESTED })
allowState: PERMISSION_STATE;
```

**State Values:**
- `REQUESTED` (0) - Initial state for new transactions
- `ALLOWED` (1) - Approved transactions ready for execution
- `DISALLOWED` (2) - Denied transactions

##### State Sorting Support
```typescript
@Column({ nullable: true, default: 0 })
allowStateSorting: number;
```

**Mapping:**
- `REQUESTED: 0`
- `ALLOWED: 1` 
- `DISALLOWED: 2`

Enables efficient database sorting and indexing for state-based queries.

#### Deferred Execution System

##### Parameter Storage
```typescript
@Column({ type: 'simple-json', nullable: false })
createParams: string;
```

**Serialization Strategy:**
- **Storage Format:** JSON string via TypeORM simple-json
- **Input Process:** `instanceToPlain()` serialization
- **Output Process:** `plainToInstance()` deserialization with validation
- **Purpose:** Stores TongPlace creation parameters for deferred execution

#### Audit Trail System

##### Approval Timeline
```typescript
@Column({ type: 'timestamp', nullable: true })
allowedAt: Date;

@Column({ type: 'timestamp', nullable: true })
deniedAt: Date;
```

**Timestamp Rules:**
- **UTC-0 Timezone:** All timestamps stored in UTC
- **Mutual Exclusivity:** Only one timestamp should be set at a time
- **State Correlation:** Timestamps correlate with allowState changes

#### Actor Tracking System

##### Transaction Actors
```typescript
@Column({ name: 'contractorUUID', type: 'uuid', nullable: false })
contractorUUID: string;

@Column({ name: 'requesterUUID', type: 'uuid', nullable: false })
requesterUUID: string;

@Column({ name: 'reviewerUUID', type: 'uuid', nullable: true })
reviewerUUID: string;
```

**Actor Roles:**
- **Contractor** - Organization requesting TongPlace creation
- **Requester** - Individual user who initiated the request
- **Reviewer** - User who approved/denied the transaction (optional until reviewed)

### Relationship System

#### Many-to-One Relationships

##### Contractor Relationship
```typescript
@ManyToOne(() => Contractor)
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
contractor: Contractor | (Contractor & string) | string;
```

**Purpose:** Links transaction to requesting contractor organization

##### User Relationships
```typescript
@ManyToOne(() => User)
@JoinColumn({ referencedColumnName: 'uuid', name: 'requesterUUID' })
requester: User | (User & string) | string;

@ManyToOne(() => User)
@JoinColumn({ referencedColumnName: 'uuid', name: 'reviewerUUID' })
reviewer: User | (User & string) | string;
```

**Purpose:** Tracks individual users involved in transaction lifecycle

#### One-to-One Relationship

##### TongPlace Relationship
```typescript
@OneToOne(() => TongPlace, { nullable: true })
tongPlace: TongPlace | (TongPlace & string) | string;
```

**Purpose:** Links completed transaction to final created TongPlace entity

## Business Logic and Rules

### State Transition Rules

#### Initial State
- All transactions start in `REQUESTED` state
- Default `allowStateSorting` value of 0

#### Approval Workflow
1. **REQUESTED → ALLOWED**
   - Set `allowedAt` timestamp
   - Clear `deniedAt` (if previously set)
   - Update `allowStateSorting` to 1
   - Record `reviewerUUID`

2. **REQUESTED → DISALLOWED**
   - Set `deniedAt` timestamp
   - Clear `allowedAt` (if previously set)
   - Update `allowStateSorting` to 2
   - Record `reviewerUUID`

3. **DISALLOWED → ALLOWED**
   - Set `allowedAt` timestamp
   - Clear `deniedAt`
   - Update `allowStateSorting` to 1
   - Update `reviewerUUID`

#### Forbidden Transitions
- **DISALLOWED → REQUESTED**: Not permitted (one-way transition)
- Direct state changes without proper timestamp updates

### Data Integrity Rules

#### Required Fields
- `uuid` - Primary key (auto-generated)
- `allowState` - Current approval state
- `createParams` - Serialized creation parameters
- `contractorUUID` - Requesting organization
- `requesterUUID` - Initiating user

#### Optional Fields
- `allowedAt` - Only set when approved
- `deniedAt` - Only set when denied
- `reviewerUUID` - Only set when reviewed
- `tongPlace` - Only linked after successful creation

#### Timestamp Consistency
- Timestamps must be in UTC-0 timezone
- `allowedAt` and `deniedAt` should be mutually exclusive
- Timestamps must correlate with `allowState` values

### Audit and Compliance Features

#### Complete Transaction History
- **Creation Tracking** - Who requested and when
- **Review Tracking** - Who approved/denied and when
- **Parameter Preservation** - Original creation parameters stored
- **Outcome Tracking** - Link to final created TongPlace

#### Regulatory Compliance
- **Immutable Audit Trail** - Soft delete inheritance from base entity
- **User Accountability** - Individual actor tracking
- **Temporal Integrity** - UTC timestamp standardization

## Integration Points

### Cross-Module Dependencies

#### TongPlace Creation Integration
The entity serves as a bridge between request and creation:
1. **Request Phase** - Store creation parameters in `createParams`
2. **Review Phase** - Manage approval workflow
3. **Execution Phase** - Use stored parameters to create TongPlace
4. **Completion Phase** - Link to created TongPlace entity

#### Permission System Integration
Uses standardized PERMISSION_STATE enum for consistency with other approval workflows throughout the system.

#### User Management Integration
Integrates with User entity for actor tracking and permission validation.

#### Contractor Management Integration
Links to Contractor entity for organization-level permission and quota management.

### Database Design Patterns

#### Soft Delete Pattern
Inherits soft delete capabilities from `RemoBaseWithOutPKAndUUIDEntity` for audit trail preservation.

#### UUID Strategy
Uses UUID primary keys for:
- Distributed system compatibility
- Security through non-sequential identifiers
- Cross-system referencing

#### JSON Storage Pattern
Uses `simple-json` column type for flexible parameter storage while maintaining SQL queryability.

## Technical Specifications

### Database Schema

#### Table Structure
```sql
CREATE TABLE create_tong_places_transaction_entity (
  uuid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  allowState VARCHAR NOT NULL DEFAULT 'REQUESTED',
  allowStateSorting INTEGER DEFAULT 0,
  createParams JSON NOT NULL,
  allowedAt TIMESTAMP NULL,
  deniedAt TIMESTAMP NULL,
  contractorUUID UUID NOT NULL,
  requesterUUID UUID NOT NULL,
  reviewerUUID UUID NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT NOW(),
  updatedAt TIMESTAMP NOT NULL DEFAULT NOW(),
  deletedAt TIMESTAMP NULL
);
```

#### Indexes and Constraints
Recommended indexes for performance:
- Primary key on `uuid`
- Index on `allowState` for filtering
- Index on `contractorUUID` for organization queries
- Index on `requesterUUID` for user queries
- Composite index on `(allowState, createdAt)` for sorted pagination

#### Foreign Key Constraints
- `contractorUUID` → `contractors.uuid`
- `requesterUUID` → `users.uuid`
- `reviewerUUID` → `users.uuid`

### Performance Characteristics

#### Query Optimization
- **State Queries** - `allowStateSorting` enables efficient sorting
- **Date Range Queries** - Timestamp indexes support temporal filtering
- **Actor Queries** - UUID indexes support user/contractor filtering

#### Storage Efficiency
- **JSON Compression** - Simple-json provides automatic compression
- **UUID Storage** - Efficient binary storage in PostgreSQL
- **Nullable Optimization** - Optional fields reduce storage overhead

### Type Safety

#### TypeScript Integration
- **Enum Validation** - PERMISSION_STATE enum prevents invalid states
- **Relationship Types** - Union types support both object and string references
- **Null Safety** - Explicit nullable annotations

#### Runtime Validation
- **Column Constraints** - Database-level validation
- **Class Validator Integration** - DTO validation before persistence
- **TypeORM Validation** - Entity-level validation hooks

## Reconstruction Guidelines

### Schema Evolution

#### Adding New Fields
When extending the entity:
1. **Add Column Definition** - Define new column with appropriate TypeORM decorators
2. **Update Documentation** - Add ApiProperty with comprehensive description
3. **Migration Strategy** - Create TypeORM migration for schema changes
4. **Default Values** - Consider backward compatibility with existing data

#### Modifying State Machine
For state machine changes:
1. **Update PERMISSION_STATE Enum** - Add new states carefully
2. **Update Documentation** - Reflect new state transitions
3. **Data Migration** - Handle existing data gracefully
4. **Validation Updates** - Update business logic validation

### Performance Optimization

#### Index Strategy
- **Analyze Query Patterns** - Identify frequently used WHERE clauses
- **Composite Indexes** - Create indexes for common query combinations
- **Partial Indexes** - Use conditional indexes for sparse data

#### Archival Strategy
- **Historical Data** - Consider partitioning for old transactions
- **Retention Policy** - Define data retention requirements
- **Backup Strategy** - Ensure audit trail preservation

### Monitoring and Observability

#### Key Metrics
- **Transaction Volume** - Track creation rate and approval times
- **State Distribution** - Monitor approval/denial ratios
- **Performance Metrics** - Query execution times and bottlenecks

#### Alerting Strategy
- **Long-Running Approvals** - Alert on transactions pending too long
- **Failed Creations** - Monitor approval-to-creation success rate
- **Data Consistency** - Validate timestamp and state correlations

## Domain Context

### TongPlace Creation Workflow
This entity is central to the TongPlace creation approval system:

1. **Request Submission** - Contractor submits creation request with parameters
2. **Parameter Serialization** - Creation data stored for deferred execution
3. **Review Queue** - Transaction enters approval workflow
4. **Decision Recording** - Approval/denial recorded with reviewer identity
5. **Execution** - Upon approval, parameters deserialized and TongPlace created
6. **Completion** - Transaction linked to created TongPlace for audit trail

### Business Value

#### Controlled Resource Creation
- **Prevents Unauthorized Creation** - All TongPlace creation goes through approval
- **Resource Planning** - Allows capacity planning and quota management
- **Quality Assurance** - Parameters validated before resource allocation

#### Audit and Compliance
- **Complete History** - Full transaction lifecycle preserved
- **Regulatory Compliance** - Meets audit requirements for resource creation
- **User Accountability** - Individual responsibility tracking

#### Operational Efficiency
- **Batch Processing** - Enables efficient batch approval workflows
- **Performance Optimization** - Deferred execution prevents resource waste
- **State Management** - Clear workflow with defined states and transitions

## Related Components

### Service Layer
- `CreateTongPlacesTransactionService` - Business logic implementation
- Transaction processing utilities
- State transition handlers

### Controller Layer
- `CreateTongPlacesTransactionController` - API endpoint handlers
- Request/response mapping
- Authentication and authorization

### Utility Layer
- Parameter serialization/deserialization utilities
- State validation helpers
- Audit trail generators

---

*This documentation covers the entity module for create-tong-places-transaction, focusing on the sophisticated database model that enables controlled, auditable TongPlace creation through an approval workflow system.*