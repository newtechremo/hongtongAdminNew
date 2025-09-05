# TongPlace Approve Entities Documentation

## Overview

The `tong-place-approve/entities` folder contains the TypeORM entity definition for the TongPlace approval system. This P1 priority component manages the persistent storage of approval decisions for construction sites, providing audit trails and approval state management within the MySQL database.

## Component Purpose

The entity in this folder defines the database schema for TongPlace approvals, enabling:
- **Approval Record Management**: Persistent storage of approval/rejection decisions
- **Audit Trail**: Complete history of who approved/rejected construction sites
- **Relational Integrity**: Foreign key relationships with TongPlace and User entities
- **Business Logic Support**: Database-level constraints and defaults

## Technical Architecture

### File Structure
```
entities/
└── tong-place-approve.entity.ts  # Main approval entity definition
```

### Dependencies
- **External**:
  - `typeorm`: ORM decorators and functionality
- **Internal**:
  - `../../../base/remoBaseEntity`: Base entity class
  - `../../tong-places/entities/tong-place.entity`: TongPlace entity reference
  - `../../users/entities/user.entity`: User entity reference

## Core Implementation Details

### TongPlaceApproveEntity Class
**File**: `tong-place-approve.entity.ts:12-42`

The main entity class for approval records:

```typescript
@Entity()
export class TongPlaceApproveEntity extends RemoBaseWithOutPKAndUUIDEntity {
  @PrimaryGeneratedColumn()
  id: number;                    // Auto-increment primary key
  
  @Column({ type: 'uuid', nullable: false })
  tongPlaceUUID: string;         // Reference to approved TongPlace
  
  @Column({ type: 'uuid', nullable: false })
  signerUUID: string;            // Reference to approving User
  
  @Column({ type: 'boolean', nullable: false, default: false })
  isApproved: boolean;           // Approval decision (true/false)
  
  @Column({ type: 'longtext', nullable: true })
  memo: string | null;           // Optional approval memo
}
```

### Base Entity Inheritance
**Inherited from**: `RemoBaseWithOutPKAndUUIDEntity`

This entity inherits timestamp functionality:
- `createdAt: Date` - Record creation timestamp
- `updatedAt: Date` - Last modification timestamp

**Notable**: This entity does NOT include:
- Auto-generated UUID (uses manual UUID columns)
- Soft delete functionality (paranoid entity)
- Version tracking

### Relationship Definitions
**File**: `tong-place-approve.entity.ts:30-41`

#### TongPlace Relationship
```typescript
@ManyToOne(() => TongPlace, {
  onDelete: 'CASCADE',
  createForeignKeyConstraints: true,
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
tongPlace: TongPlace;
```

**Characteristics**:
- **Cardinality**: Many approvals to one TongPlace
- **Cascade**: Deleting TongPlace removes all approval records
- **Foreign Key**: `tongPlaceUUID` → `TongPlace.uuid`

#### User (Signer) Relationship
```typescript
@ManyToOne(() => User, {
  onDelete: 'CASCADE',
  createForeignKeyConstraints: true,
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'signerUUID' })
signer: User;
```

**Characteristics**:
- **Cardinality**: Many approvals to one User
- **Cascade**: Deleting User removes all their approval records
- **Foreign Key**: `signerUUID` → `User.uuid`

## Database Schema Specifications

### Table: `tong_place_approve_entities`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique record identifier |
| `tongPlaceUUID` | CHAR(36) | NOT NULL, FOREIGN KEY | Construction site reference |
| `signerUUID` | CHAR(36) | NOT NULL, FOREIGN KEY | Approver user reference |
| `isApproved` | BOOLEAN | NOT NULL, DEFAULT FALSE | Approval decision |
| `memo` | LONGTEXT | NULLABLE | Optional approval memo |
| `createdAt` | TIMESTAMP | NOT NULL | Record creation time |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update time |

### Foreign Key Constraints
1. **FK_tong_place_approve_tong_place**: `tongPlaceUUID` → `tong_places.uuid`
2. **FK_tong_place_approve_user**: `signerUUID` → `users.uuid`

### Indexes
- **Primary**: `id` (auto-created)
- **Foreign Keys**: `tongPlaceUUID`, `signerUUID` (auto-created)
- **Timestamps**: `createdAt`, `updatedAt` (inherited from base)

## Business Logic Rules

### Data Integrity
1. **Required Fields**: `tongPlaceUUID`, `signerUUID`, `isApproved`
2. **Optional Fields**: `memo` (can be null)
3. **Default Values**: `isApproved` defaults to `false`
4. **UUID Format**: All UUID fields must be valid UUID v4

### Business Constraints
1. **Approval Decision**: Binary choice (approve/reject)
2. **Memo Length**: Supports large text (LONGTEXT = ~4GB theoretical)
3. **Cascade Deletion**: Approval records deleted with parent entities
4. **Audit Trail**: Creation/update timestamps automatically managed

### Relationship Rules
1. **TongPlace**: Must exist before approval can be created
2. **User**: Must exist and be authorized to approve
3. **Multiple Approvals**: Same TongPlace can have multiple approval records
4. **Historical Records**: No soft delete - hard deletion only

## Integration Points

### Service Layer Integration
This entity supports:
- **CRUD Operations**: Create, read, update approval records
- **Query Operations**: Find approvals by TongPlace or User
- **Relationship Loading**: Eager/lazy loading of related entities
- **Transaction Support**: Part of larger approval workflows

### Repository Pattern
Used with TypeORM repository pattern:
```typescript
@Inject(TONG_PLACE_APPROVE_REPOSITORY)
private tongPlaceApproveRepository: Repository<TongPlaceApproveEntity>
```

### Migration Support
This entity supports:
- **Schema Creation**: TypeORM migrations for table creation
- **Schema Updates**: Column additions/modifications
- **Data Migration**: Bulk approval data operations

## Performance Characteristics

### Query Performance
- **Primary Key Lookups**: O(1) via auto-increment ID
- **UUID Lookups**: O(log n) via indexed foreign keys
- **Relationship Joins**: Optimized via foreign key constraints

### Storage Characteristics
- **Row Size**: ~100 bytes + memo length
- **LONGTEXT Memo**: Stored separately for large content
- **Index Overhead**: Minimal due to selective indexing

### Scaling Considerations
- **Write Performance**: High due to simple structure
- **Read Performance**: Excellent with proper indexing
- **Relationship Performance**: Good with cascade settings

## Usage Patterns

### Entity Creation
```typescript
const approval = new TongPlaceApproveEntity();
approval.tongPlaceUUID = "550e8400-e29b-41d4-a716-446655440000";
approval.signerUUID = "550e8400-e29b-41d4-a716-446655440001";
approval.isApproved = true;
approval.memo = "Site safety inspection passed";
```

### Relationship Loading
```typescript
// With eager loading
const approval = await repository.findOne({
  where: { id: 1 },
  relations: ['tongPlace', 'signer']
});

// Access related entities
console.log(approval.tongPlace.name);
console.log(approval.signer.email);
```

### Query Examples
```typescript
// Find all approvals for a TongPlace
const approvals = await repository.find({
  where: { tongPlaceUUID: tongPlaceId }
});

// Find approvals by specific user
const userApprovals = await repository.find({
  where: { signerUUID: userId }
});
```

## Reconstruction Guidelines

### Entity Recreation Steps
1. **Create Entity Class**:
   - Extend `RemoBaseWithOutPKAndUUIDEntity`
   - Add `@Entity()` decorator
   - Import required TypeORM decorators

2. **Define Primary Key**:
   - Add `id` field with `@PrimaryGeneratedColumn()`
   - Use auto-increment integer type

3. **Add Core Fields**:
   - `tongPlaceUUID`: UUID column, non-nullable
   - `signerUUID`: UUID column, non-nullable
   - `isApproved`: Boolean column, default false
   - `memo`: LONGTEXT column, nullable

4. **Setup Relationships**:
   - `@ManyToOne` to TongPlace with CASCADE delete
   - `@ManyToOne` to User with CASCADE delete
   - Use `@JoinColumn` with UUID references

5. **Configure Constraints**:
   - Enable foreign key constraints
   - Set appropriate cascade options
   - Add proper TypeORM decorators

### Dependencies to Install
```bash
yarn add typeorm @nestjs/typeorm
```

### Base Classes to Import
```typescript
import { RemoBaseWithOutPKAndUUIDEntity } from '../../../base/remoBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { User } from '../../users/entities/user.entity';
```

## Domain Context

This entity is part of the **TongPlace Core** domain, representing the approval workflow for construction sites. It serves as:

- **Audit Record**: Permanent record of approval decisions
- **Business Process Support**: Enables approval workflow tracking
- **Compliance Tool**: Maintains regulatory approval history
- **Integration Point**: Links TongPlace lifecycle with User actions

The entity follows established patterns in the HongTong system:
- **Base Entity Inheritance**: Consistent timestamp management
- **UUID Relationships**: Standard referencing pattern
- **Cascade Deletion**: Maintains referential integrity
- **Simple Structure**: Focus on core business data

This approval system is critical for construction site management, providing the foundation for site activation, compliance tracking, and user accountability in the HongTong platform.

---

*This documentation follows P1 analysis standards for core business functionality. The approval entity is essential for construction site lifecycle management and requires comprehensive understanding for database operations and business logic implementation.*