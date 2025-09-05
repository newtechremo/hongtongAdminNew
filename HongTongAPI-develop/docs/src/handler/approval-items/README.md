# Approval Items Component Documentation

## 📋 Component Overview

The **approval-items** component is a supporting functionality (P2 priority) within the HongTongAPI project that manages individual approval items within approval workflows. It represents the atomic units of an approval process, where each item corresponds to a specific approver in an approval line sequence.

**Location**: `./src/handler/approval-items/`  
**Priority**: P2 (Supporting functionality)  
**Type**: Business Logic Module  
**Database**: Dual (MySQL + MongoDB)  

## 🏗️ Technical Architecture

### Core Framework Integration
- **NestJS**: Modular architecture with dependency injection
- **TypeORM**: MySQL entity management with relationship mapping
- **Mongoose**: MongoDB document storage with enhanced metadata
- **Class-validator**: Input validation and transformation
- **Transaction Support**: Atomic operations across databases

### Dual Database Architecture
The component implements a **dual database approach**:
- **MySQL (TypeORM)**: Primary relational data storage for approval items
- **MongoDB (Mongoose)**: Document storage for approval items with additional metadata

## 🔧 Component Structure

### File Organization
```
approval-items/
├── approval-items.module.ts          # NestJS module definition
├── approval-items.provider.ts        # TypeORM repository provider
├── approval-items-model.provider.ts  # MongoDB model provider
├── approval-items.service.ts         # Business logic service
├── approval-items.service.spec.ts    # Unit tests
├── constants/
│   ├── approval-item.default-select.ts    # Query selection constants
│   └── index.ts                      # Exported constants
├── dto/
│   ├── create-approval-item.dto.ts   # Creation DTO
│   └── find-approval-item.dto.ts     # Query DTO
├── entities/
│   ├── approval-item.entity.ts       # TypeORM entity
│   └── approval-item.interface.ts    # TypeScript interface
├── responses/
│   └── approval-item.response.ts     # API response types
└── schemas/
    └── approval-item.schema.ts       # MongoDB schema
```

## 📊 Data Models

### 1. MySQL Entity (TypeORM)

**File**: `entities/approval-item.entity.ts`

```typescript
@Entity()
export class ApprovalItem extends RemoBaseWithOutPKAndUUIDParanoidEntity {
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

  // Relationships
  @ManyToOne(() => Profile, (profile) => profile.approvalItemList)
  @PrimaryColumn({ name: 'profileUUID', type: 'uuid' })
  profile: Profile;

  @ManyToOne(() => ApprovalLine, (approvalLine) => approvalLine.approvalItemList)
  approvalLine: ApprovalLine;
}
```

**Key Design Features**:
- **Composite Primary Key**: `uuid + sequenceNo + profileUUID`
- **Soft Delete Support**: Extends `RemoBaseWithOutPKAndUUIDParanoidEntity`
- **Relational Mapping**: Connected to `Profile` and `ApprovalLine` entities
- **Sequential Ordering**: `sequenceNo` field for approval order management

### 2. MongoDB Schema

**File**: `schemas/approval-item.schema.ts`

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

**Extended Features**:
- **Digital Signatures**: `signImageURL` field for signature storage
- **Owner Tracking**: `ownerUUID` for document ownership
- **Approval Status**: Enhanced approval state management
- **User Identity**: `name` field for display purposes

## 🔧 Service Layer Implementation

### Core Methods

#### 1. Create Approval Item
```typescript
async createApprovalItem(
  params: CreateApprovalItemDto,
  queryRunner?: QueryRunner,
): Promise<ApprovalItem>
```
- **Purpose**: Creates new approval items with transaction support
- **Features**: Dual database creation, profile validation, transaction safety
- **Returns**: Created ApprovalItem entity

#### 2. Find Approval Item
```typescript
async findApprovalItem(
  params: FindApprovalItemDto,
  queryRunner?: QueryRunner,
): Promise<ApprovalItem | null>
```
- **Purpose**: Retrieves approval items by UUID
- **Features**: Optimized query selection, transaction support
- **Returns**: Found ApprovalItem or null

#### 3. Remove Approval Item
```typescript
async removeApproveItem(
  params: { uuid: string },
  queryRunner?: QueryRunner,
): Promise<void>
```
- **Purpose**: Soft deletes approval items
- **Features**: Maintains audit trail, transaction support
- **Returns**: void

### Transaction Support Pattern
```typescript
if (queryRunner) {
  // Transaction-based operation
  const approvalItem = queryRunner.manager.create(ApprovalItem);
  // ... setup and save
  return approvalItem;
} else {
  // Non-transactional operation
  const approvalItem = this.approvalItemsRepository.create();
  // ... setup and save
  return approvalItem;
}
```

## 📊 Data Transfer Objects

### Create Approval Item DTO
```typescript
export class CreateApprovalItemDto {
  @IsNumber()
  sequenceNo: number;

  @IsString()
  approvalItemPosition: string;

  @IsBoolean()
  workersRepresentationStatus: boolean;

  @IsUUID(4)
  userUUID: string;

  @IsOptional()
  @IsUUID(4)
  approvalLineUUID?: string;
}
```

### Find Approval Item DTO
```typescript
export class FindApprovalItemDto {
  @IsUUID(4)
  uuid: string;
}
```

**Validation Features**:
- **UUID Validation**: Ensures proper UUID format
- **Required Fields**: Enforces mandatory data requirements
- **Type Safety**: Strong typing with class-validator decorators

## 🔗 Dependencies

### Internal Dependencies
- **Profiles Component**: Links approval items to user profiles
- **Approval-Lines Component**: Associates items with approval workflows
- **Documents Component**: Used in document approval processes
- **Base Classes**: Extends `RemoBaseWithOutPKAndUUIDParanoidEntity`

### External Dependencies
- **TypeORM**: Database ORM for MySQL operations
- **Mongoose**: MongoDB object modeling
- **Class-validator**: Input validation
- **NestJS**: Framework dependencies (@nestjs/common)

### Database Relationships
```
ApprovalItem (M:1) -> Profile
ApprovalItem (M:1) -> ApprovalLine
Profile (1:M) -> ApprovalItem
ApprovalLine (1:M) -> ApprovalItem
```

## 💼 Business Logic and Rules

### 1. Approval Workflow Rules
- **Sequential Processing**: Items are processed in `sequenceNo` order
- **Worker Representation**: Special handling for worker representative approvals
- **Position-Based Approval**: Role-based approval through `approvalItemPosition`
- **State Management**: Boolean `approvalState` tracks completion status

### 2. Data Integrity Rules
- **Composite Key Uniqueness**: Prevents duplicate approval items
- **Profile Validation**: Ensures valid user profiles before creation
- **Soft Delete**: Maintains audit trail through soft deletion
- **Transaction Safety**: Supports atomic operations across related entities

## 📋 Core Implementation Details

### Query Selection Constants
```typescript
export const ApprovalItemDefaultSelect: FindOptionsSelect<ApprovalItem> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  sequenceNo: true,
  approvalState: true,
  approvalItemPosition: true,
  workersRepresentationStatus: true,
};

export const ApprovalItemWithPKSelect: FindOptionsSelect<ApprovalItem> = {
  ...ApprovalItemDefaultSelect,
  profile: true,
};
```

### Error Handling
- **Custom Exceptions**: Specific error types for different scenarios
- **Transaction Rollback**: Automatic rollback on failures
- **Validation Errors**: Detailed validation error messages
- **Not Found Handling**: Graceful handling of missing entities

### Performance Optimizations
- **Optimized Queries**: Selective field loading with constants
- **Transaction Support**: Atomic operations for data consistency
- **Connection Pooling**: Efficient database resource utilization
- **Soft Delete**: Maintains performance while preserving audit trails

## 🔄 Integration Points

### System Integration
- **Approval Lines**: Contains multiple approval items in sequence
- **Document Approval**: Items are used in document approval workflows
- **Risk Assessment**: Integrated with risk assessment document approval
- **Digital Signatures**: Supports signature attachment for completed approvals

### External Services
- **Profile Service**: User profile validation and linking
- **Document Service**: Document approval workflow integration
- **Permission Service**: Role-based access control

## 📚 Technical Specifications

### Database Schema
```sql
-- MySQL Table Structure
CREATE TABLE approval_items (
  uuid VARCHAR(36) PRIMARY KEY,
  sequence_no INT NOT NULL,
  approval_state BOOLEAN DEFAULT FALSE,
  approval_item_position VARCHAR(255) NOT NULL,
  workers_representation_status BOOLEAN DEFAULT FALSE,
  profile_uuid VARCHAR(36) NOT NULL,
  approval_line_uuid VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  
  FOREIGN KEY (profile_uuid) REFERENCES profiles(uuid),
  FOREIGN KEY (approval_line_uuid) REFERENCES approval_lines(uuid)
);
```

### MongoDB Collection
```javascript
// MongoDB Collection Structure
{
  "_id": ObjectId,
  "uuid": String,
  "ownerUUID": String,
  "sequenceNo": Number,
  "name": String,
  "approvalState": Boolean,
  "approvalItemPosition": String,
  "workersRepresentationStatus": Boolean,
  "profileUUID": String,
  "signImageURL": String,
  "createdAt": Date,
  "updatedAt": Date,
  "deletedAt": Date
}
```

## 🧪 Testing Strategy

### Test Coverage
1. **Creation Tests**: Both transactional and non-transactional scenarios
2. **Validation Tests**: Error handling for invalid inputs
3. **Find Operations**: Successful retrieval and not-found scenarios
4. **Removal Tests**: Soft deletion functionality
5. **Integration Tests**: Full workflow with TongPlace and ApprovalLine setup

### Test Infrastructure
- **Full Module Setup**: Complete dependency injection testing
- **Database Cleanup**: Proper cleanup of both MySQL and MongoDB
- **Transaction Testing**: Validates transaction rollback scenarios
- **Error Handling**: Comprehensive exception testing

## 🛠️ Reconstruction Guidelines

### Environment Setup
1. Install dependencies: `typeorm`, `mongoose`, `class-validator`
2. Configure dual database connections
3. Set up entity relationships
4. Configure soft delete behavior

### Module Implementation
1. Create entity with composite primary key
2. Implement MongoDB schema with extended fields
3. Set up repository providers
4. Implement service with transaction support
5. Create DTOs with validation

### Integration Steps
1. Link with profiles and approval-lines modules
2. Set up foreign key relationships
3. Configure query selection constants
4. Implement error handling
5. Add comprehensive test coverage

### Usage Example
```typescript
// Creating an approval item
const approvalItem = await approvalItemsService.createApprovalItem({
  sequenceNo: 1,
  approvalItemPosition: 'MANAGER',
  workersRepresentationStatus: false,
  userUUID: 'user-uuid-here',
  approvalLineUUID: 'approval-line-uuid-here'
});

// Finding an approval item
const foundItem = await approvalItemsService.findApprovalItem({
  uuid: 'approval-item-uuid-here'
});

// Removing an approval item
await approvalItemsService.removeApproveItem({
  uuid: 'approval-item-uuid-here'
});
```

---

*This documentation provides a comprehensive overview of the approval-items component, serving as the atomic building block for complex approval workflows in the HongTongAPI system.*