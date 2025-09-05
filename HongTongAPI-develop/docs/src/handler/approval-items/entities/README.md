# Approval Items Entities

## Component Overview
The approval-items entities module defines the data models for approval items in the HongTong construction site management platform. This module provides both MySQL entity definitions and MongoDB schema definitions for managing approval workflow participants, supporting the dual database architecture.

## Technical Architecture

### File Structure
```
src/handler/approval-items/entities/
├── approval-item.entity.ts      # MySQL TypeORM entity
├── approval-item.interface.ts   # TypeScript interface
└── ../schemas/approval-item.schema.ts  # MongoDB schema
```

### Core Dependencies
- **TypeORM**: Entity decorators, relationships, and database operations
- **NestJS**: `@nestjs/swagger` for API documentation
- **Base Classes**: `RemoBaseWithOutPKAndUUIDParanoidEntity` for common fields
- **Related Entities**: Profile, ApprovalLine entities for relationships

## Core Implementation

### 1. ApprovalItem Entity (approval-item.entity.ts)

#### Entity Definition
```typescript
@Entity()
export class ApprovalItem extends RemoBaseWithOutPKAndUUIDParanoidEntity implements IApprovalItem {
  @PrimaryColumn({ name: 'uuid', type: 'uuid' })
  @Generated('uuid')
  uuid: string;

  @PrimaryColumn()
  sequenceNo: number;

  @Column({ nullable: false, default: false })
  approvalState: boolean;

  @Column({ nullable: false })
  approvalItemPosition: string;

  @Column({ nullable: false, default: false })
  workersRepresentationStatus: boolean;

  @PrimaryColumn({ name: 'profileUUID', type: 'uuid' })
  profile: Profile | (Profile & string) | string;

  approvalLine: ApprovalLine;
}
```

**Key Features**:
- **Composite Primary Key**: `uuid`, `sequenceNo`, `profileUUID`
- **Paranoid Deletion**: Inherits soft delete functionality
- **Generated UUID**: Automatic UUID generation
- **Default Values**: `approvalState` and `workersRepresentationStatus` default to false

#### Database Schema
- **Primary Keys**: Multi-column primary key for uniqueness
- **Foreign Keys**: 
  - `profileUUID` → profiles.uuid
  - `approvalLineUUID` → approval_lines.uuid (optional)
- **Indexes**: Composite indexes on primary key columns

#### Entity Relationships
```typescript
@ManyToOne(() => Profile, (profile) => profile.approvalItemList)
@JoinColumn({ referencedColumnName: 'uuid', name: 'profileUUID' })
profile: Profile | (Profile & string) | string;

@ManyToOne(() => ApprovalLine, (approvalLine) => approvalLine.approvalItemList)
@JoinColumn({ referencedColumnName: 'uuid', name: 'approvalLineUUID' })
approvalLine: ApprovalLine;
```

**Relationship Types**:
- **Profile**: Many-to-One (required) - Links to approver's profile
- **ApprovalLine**: Many-to-One (optional) - Links to parent approval line

### 2. IApprovalItem Interface (approval-item.interface.ts)

#### Interface Definition
```typescript
export interface IApprovalItem {
  sequenceNo: number;
  approvalState: boolean;
  approvalItemPosition: string;
  workersRepresentationStatus: boolean;
}
```

**Purpose**: Defines the core contract for approval item implementations
**Usage**: Ensures consistency between entity and other implementations

### 3. ApprovalItem MongoDB Schema (schemas/approval-item.schema.ts)

#### Schema Definition
```typescript
export class ApprovalItem extends RemoBaseSchema {
  uuid: string;
  ownerUUID: string;
  sequenceNo: number;
  name: string;
  approvalState: boolean;
  approvalItemPosition: string;
  workersRepresentationStatus: boolean;
  profileUUID: string;
  signImageURL: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
```

**MongoDB Features**:
- **Document-based**: Denormalized data for document operations
- **Additional Fields**: `name`, `ownerUUID`, `signImageURL` for document context
- **Validation**: UUID validation on string fields
- **Timestamps**: Automatic createdAt/updatedAt management

#### Schema Configuration
```typescript
static getSchema = (): RemoBaseGetSchemaReturnType => {
  const schema = new Schema({
    uuid: { type: String, required: true, validate: uuidValidator },
    ownerUUID: { type: String, required: true, validate: uuidValidator },
    sequenceNo: { type: Number, required: true },
    approvalState: { type: Boolean, required: true, default: false },
    approvalItemPosition: { type: String, required: true },
    workersRepresentationStatus: { type: Boolean, required: true, default: false },
    profileUUID: { type: String, required: true, validate: uuidValidator },
    signImageURL: { type: String, required: true, default: '' },
    deletedAt: { type: Date, required: false }
  }, {
    collection: 'approvalitems',
    timestamps: true,
    autoCreate: true,
    autoIndex: true
  });
  return { schema, options };
};
```

## Business Logic

### Approval Workflow Context
The entities support the approval workflow where:
1. **Approval Items** represent individual approvers in a document approval process
2. **Sequence Numbers** determine the order of approval
3. **Approval State** tracks whether the item has been approved
4. **Worker Representatives** have special status in approval chains
5. **Digital Signatures** are captured for audit trails

### Data Model Patterns
- **MySQL Entity**: Normalized relational data for transactional operations
- **MongoDB Schema**: Denormalized document data for document-centric operations
- **Dual Storage**: Same logical entity stored in both databases for different purposes

### State Management
- **Initial State**: `approvalState = false` (pending approval)
- **Approval Process**: State changes to `true` when approved
- **Sequence Control**: `sequenceNo` determines approval order
- **Soft Deletion**: `deletedAt` for audit trail preservation

## Integration Points

### With Profiles Module
- **Profile Relationship**: Each approval item links to a user profile
- **Approver Information**: Profile provides user details for approval
- **Bidirectional**: Profile entity has `approvalItemList` relationship

### With Approval Lines Module
- **Line Membership**: Approval items belong to approval lines
- **Optional Relationship**: Can exist without explicit line association
- **Sequence Management**: Lines manage sequence ordering

### With Documents Module
- **Document Context**: MongoDB schema used in document approval workflows
- **Risk Assessment**: Integrated with risk assessment document processes
- **Signature Tracking**: Digital signatures stored for audit purposes

## Technical Specifications

### MySQL Entity Specifications
- **Table Name**: `approval_items` (auto-generated from entity name)
- **Primary Key**: Composite key (uuid, sequenceNo, profileUUID)
- **Indexes**: Automatic indexes on primary key and foreign key columns
- **Constraints**: NOT NULL constraints on required fields

### MongoDB Schema Specifications
- **Collection Name**: `approvalitems`
- **Document Structure**: Flat document with validation
- **Indexes**: Automatic indexing on UUID fields
- **Validation**: UUID format validation on string fields

### Performance Considerations
- **Composite Key**: Efficient querying by sequence and profile
- **Indexes**: Optimized for approval line and profile queries
- **Denormalization**: MongoDB schema optimized for document operations

## Error Handling

### Entity Validation Errors
- **UUID Format**: Invalid UUID format validation
- **Required Fields**: Missing required field validation
- **Relationship Constraints**: Invalid foreign key references

### Business Logic Errors
- **Duplicate Sequences**: Sequence number conflicts within approval lines
- **Invalid States**: Business logic state validation
- **Permission Errors**: Unauthorized approval operations

## Reconstruction Guidelines

### Entity Modifications
1. **Schema Changes**: Update both MySQL entity and MongoDB schema
2. **Migration Required**: Create TypeORM migration for MySQL changes
3. **Index Updates**: Consider performance impact of schema changes
4. **Relationship Changes**: Update related entities consistently

### Adding New Fields
1. **MySQL Entity**: Add column with appropriate decorators
2. **MongoDB Schema**: Add field to schema definition
3. **Interface**: Update interface if part of core contract
4. **DTOs**: Update related DTOs and validation

### Best Practices
- **Consistency**: Keep MySQL and MongoDB schemas synchronized
- **Validation**: Add appropriate validation decorators
- **Documentation**: Update API documentation for new fields
- **Migration**: Always create proper database migrations

## Domain Terminology
- **결재 라인**: Approval Line - sequence of approvers
- **결재 아이템**: Approval Item - individual approver in line
- **결재 순서**: Approval Sequence - order number in approval process
- **결재 직책**: Approval Position - role/title of approver
- **근로자 대표**: Worker Representative - employee representative
- **결재 상태**: Approval State - approval status (approved/pending)
- **서명**: Signature - digital signature for approval
- **승인자**: Approver - person who approves documents

✅ **Created documentation**: ./docs/src/handler/approval-items/entities/README.md