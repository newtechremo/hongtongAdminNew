# Approval Items Schemas Documentation

## Overview
The `approval-items/schemas` component defines MongoDB schema for approval workflow items. This P2 priority supporting module provides document structure for storing approval item data in the HongTong construction site management system's MongoDB database.

## Component Purpose
- Defines MongoDB schema for approval item documents
- Provides structured document format for approval workflow data
- Supports approval line management with persistent storage
- Enables audit trail and signature management for approval processes

## Technical Architecture

### Component Structure
```
src/handler/approval-items/schemas/
└── approval-item.schema.ts    # MongoDB schema definition
```

### Dependencies

#### Internal Dependencies
- `RemoBaseSchema` from `../../../base/remoBaseSchema`
- `RemoBaseGetSchemaReturnType` from `../../../mongo-database/mongodb.module`
- `uuidValidator` from `../../../mongo-database/utils/validators/schema-property-validators`

#### External Dependencies
- `mongoose` - MongoDB ODM (HydratedDocument, Schema)
- `@nestjs/swagger` - API documentation decorators

## Core Implementation

### ApprovalItem Schema Class
**Location:** `approval-item.schema.ts:9`

```typescript
export class ApprovalItem extends RemoBaseSchema
```

**Purpose:** MongoDB document schema for approval workflow items

### ApprovalItemDocument Type
**Location:** `approval-item.schema.ts:7`

```typescript
export type ApprovalItemDocument = HydratedDocument<ApprovalItem>
```

**Purpose:** Mongoose hydrated document type for runtime operations

## Schema Properties

### Core Identifiers
- `uuid: string` - Unique identifier for approval item entity
- `ownerUUID: string` - Owner user UUID reference
- `profileUUID: string` - Approver profile UUID reference

### Approval Workflow Properties
- `sequenceNo: number` - Approval line sequence order
- `name: string` - Approver name
- `approvalState: boolean` - Approval status (default: false)
- `approvalItemPosition: string` - Position/role in approval line
- `workersRepresentationStatus: boolean` - Worker representative status (default: false)

### Digital Signature
- `signImageURL: string` - Digital signature image URL (default: '')

### Audit Trail
- `createdAt: Date` - Document creation timestamp
- `updatedAt: Date` - Document last update timestamp
- `deletedAt?: Date` - Soft deletion timestamp (optional)

## Property Details

### uuid
- **Type:** `String`
- **Required:** Yes
- **Validation:** UUID format validator
- **Description:** "세팅한 결제라인 아이템 엔티티의 uuid"

### ownerUUID
- **Type:** `String`
- **Required:** Yes
- **Validation:** UUID format validator
- **Description:** "세팅한 결제라인 아이템 엔티티의 소유자 User.uuid"

### sequenceNo
- **Type:** `Number`
- **Required:** Yes
- **Description:** "결재 라인 정렬 순서" (Approval line sequence order)

### name
- **Type:** `String`
- **Required:** Yes
- **Description:** "결재 유저 이름" (Approver user name)

### approvalState
- **Type:** `Boolean`
- **Required:** Yes
- **Default:** `false`
- **Description:** "결재 여부" (Approval status)

### approvalItemPosition
- **Type:** `String`
- **Required:** Yes
- **Description:** "결재 라인 직책" (Approval line position)

### workersRepresentationStatus
- **Type:** `Boolean`
- **Required:** Yes
- **Default:** `false`
- **Description:** "근로자 대표 여부" (Worker representative status)

### profileUUID
- **Type:** `String`
- **Required:** Yes
- **Validation:** UUID format validator
- **Description:** "결제자 Profile UUID(User.Profile.uuid)"

### signImageURL
- **Type:** `String`
- **Required:** Yes
- **Default:** `''`
- **Description:** "결제자 서명 파일 url" (Approver signature file URL)

### deletedAt
- **Type:** `Date`
- **Required:** No
- **Description:** "삭제 여부" (Deletion status)

## Business Logic

### Approval Workflow Context
The schema supports approval workflows where:
1. Each approval item represents a single approver in the workflow
2. Sequence numbers define the order of approval steps
3. Approval state tracks completion status
4. Digital signatures provide authentication
5. Worker representation affects approval authority

### Digital Signature Management
- Signature images stored as URLs (likely S3 references)
- Empty string default allows for optional signatures
- Signature URL persistence supports audit requirements

## Schema Configuration

### Collection Settings
- **Collection Name:** `approvalitems` (auto-generated from class name)
- **Auto Create:** Enabled
- **Auto Index:** Enabled
- **Timestamps:** Automatic createdAt/updatedAt

### Schema Options
```typescript
const options = {
  collection: ApprovalItem.getCollectionName(),
  autoCreate: true,
  autoIndex: true,
  timestamps: {
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
  },
};
```

### Static Methods
- `getModelInjectName()` - Returns model injection name for NestJS DI
- `getCollectionName()` - Returns MongoDB collection name
- `getSchema()` - Returns complete schema definition with options

## Technical Specifications

### Validation Rules
- UUID fields validated with custom `uuidValidator`
- Required fields enforced at schema level
- Default values provide sensible fallbacks
- Timestamps automatically managed by Mongoose

### Indexing Strategy
- Auto-indexing enabled for performance
- Primary identifiers (uuid, ownerUUID, profileUUID) indexed
- Sequence number likely indexed for ordering queries

## Integration Points

### Approval Lines
- Parent container for multiple approval items
- Sequence-based ordering within approval lines
- State management across approval workflow

### User Profiles
- Profile UUID links to user profile system
- Name field provides cached user identity
- Signature URL connects to user's digital signature

### File Storage
- Signature images stored in external storage (S3)
- URL references maintain separation of concerns
- Empty string defaults handle optional signatures

## Usage Context

### Document Operations
- Create approval items for new workflows
- Update approval state during workflow execution
- Query items by sequence for workflow display
- Soft delete items with deletedAt timestamp

### Workflow Engine
- Sequence-based approval processing
- State tracking for completion detection
- Worker representation logic for authority checks

## Reconstruction Guidelines

### Schema Recreation Steps
1. Extend `RemoBaseSchema` for common functionality
2. Define all required properties with proper types
3. Add UUID validation for identifier fields
4. Set appropriate defaults for boolean fields
5. Configure collection options and timestamps
6. Implement static methods for NestJS integration

### Key Considerations
- Maintain UUID validation for all identifier fields
- Preserve default values for state and signature fields
- Keep sequence-based ordering logic
- Ensure timestamps are properly configured
- Follow MongoDB naming conventions

### Dependencies to Establish
- Base schema inheritance
- UUID validation utilities
- Mongoose schema configuration
- NestJS integration methods

## Domain Alignment

### Approval Workflow Domain
- **ApprovalItem:** Individual approval step with approver details
- **ApprovalLine:** Container for ordered approval items
- **Profile:** User information for approval context
- **Signature:** Digital signature for approval authentication

### System Integration
- Part of approval workflow supporting module (P2)
- Integrates with user profile management system
- Supports construction site approval processes
- Connects to file storage for signature management

## Security Considerations
- UUID validation prevents injection attacks
- Soft deletion preserves audit trail
- Signature URL validation through external storage
- Owner-based access control through ownerUUID

## Performance Considerations
- Auto-indexing for common query patterns
- Sequence number indexing for ordered retrieval
- UUID indexing for fast lookups
- Timestamp indexing for audit queries

---

*This documentation covers the approval items schemas component of the HongTong API system. The component provides essential MongoDB document structure for approval workflow persistence.*