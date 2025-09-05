# Tong Place Approve Module Documentation

## Component Overview

The `tong-place-approve` module manages the **workplace approval system** in the HongTong platform. This P1 (core business functionality) component provides a digital signature/approval system for workplace-related decisions, enabling both back-office administrators and sales managers to formally approve or deny workplace operations.

### Purpose
- **Digital Approval System**: Provides electronic signature capabilities for workplace decisions
- **Audit Trail**: Maintains comprehensive approval history with timestamps and approver information
- **Role-based Approval**: Supports different approval roles (Admin vs Sales Manager)
- **State Tracking**: Tracks latest approval status for workplaces

## Technical Architecture

### Module Structure
```
tong-place-approve/
├── tong-place-approve.module.ts          # NestJS module definition
├── tong-place-approve.controller.ts      # REST API endpoints (170 lines)
├── tong-place-approve.service.ts         # Business logic (204 lines)
├── tong-place-approve.provider.ts        # Database providers
├── constants/                            # 4 constant files
│   ├── tong-place-approve-constraint.ts  # Validation constraints
│   ├── tong-place-approve-type.ts        # Type definitions
│   ├── tong-place-approve.default-select.ts
│   └── tong-place-approve.relation-select.ts
├── dto/                                  # 1 DTO file
│   └── approveDto.ts                     # Approval request DTOs
├── entities/
│   └── tong-place-approve.entity.ts      # Core approval entity
└── responses/
    └── tong-place-approve.success.response.ts
```

### Dependencies
**Internal Dependencies:**
- `RemoLoggerModule` - Structured logging system
- Minimal dependencies (focused, lightweight module)

**External Dependencies:**
- TypeORM for MySQL operations
- Class-validator for DTO validation
- NestJS guards for authentication

## Core Implementation Details

### Entity Design
```typescript
@Entity()
export class TongPlaceApproveEntity extends RemoBaseWithOutPKAndUUIDEntity {
  @PrimaryGeneratedColumn()
  id: number;                    // Auto-increment primary key
  
  @Column({ type: 'uuid', nullable: false })
  tongPlaceUUID: string;         // Workplace being approved
  
  @Column({ type: 'uuid', nullable: false })
  signerUUID: string;            // User who made the approval decision
  
  @Column({ type: 'boolean', nullable: false, default: false })
  isApproved: boolean;           // Approval decision (true/false)
  
  @Column({ type: 'longtext', nullable: true })
  memo: string | null;           // Optional approval notes/reasoning
  
  // Relations with CASCADE delete
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  tongPlace: TongPlace;
  
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  signer: User;
}
```

### Key Design Patterns

#### 1. Dual Role Support
The module supports two distinct approval roles:
- **Back Office Administrators**: Full administrative approval authority
- **Sales Managers**: Sales-specific approval authority

#### 2. Approval History Tracking
- Each approval action creates a new record (no updates)
- Maintains complete audit trail of all approval decisions
- Tracks latest approval state per workplace

#### 3. Generic Repository Pattern
```typescript
// Service provides full CRUD operations
create(params, queryRunner?)
find(findManyOptions, queryRunner?)
findOne(findOneOptions, queryRunner?)
save(params, queryRunner?)
update(criteria, partialEntity, queryRunner?)
softRemove/remove/delete operations
```

### Business Logic & Rules

#### Approval Process Flow
1. **Request Submission**: Admin/Sales Manager submits approval decision
2. **Authentication**: JWT-based role verification
3. **Data Validation**: DTO validation with constraints
4. **Record Creation**: New approval record with signature details
5. **Response**: Return approval data for confirmation

#### Approval Decision Types
- **isApproved: true**: Workplace/action is approved
- **isApproved: false**: Workplace/action is denied
- **memo**: Optional text explaining the decision reasoning

#### Data Constraints
```typescript
// From tong-place-approve-constraint.ts
TONG_PLACE_APPROVE_MEMO_MAX_LENGTH = 1000; // Maximum memo length
```

### API Endpoints

#### 1. Back Office Approval - `/back-office/tong-places` (POST)
```typescript
@UseGuards(HealthStatusCheckGuard, JWTBackOfficeAdminGuard)
@Post('back-office/tong-places')
async signApproveDataByAdmin(
  @Body() body: ApproveBodyDto,
  @Headers() headers: AdminAccessTokenHeaderDTO,
  @Req() req: Request,
)
```
- **Purpose**: Allow back-office admins to approve/deny workplace decisions
- **Security**: `JWTBackOfficeAdminGuard` for admin authentication
- **Input**: `ApproveBodyDto` (isApproved, tongPlaceUUID, memo)
- **Process**: Extracts signer UUID from JWT, creates approval record
- **Output**: `TongPlaceApproveSignSuccessResponse`

#### 2. Sales Manager Approval - `/sales-managers/tong-places` (POST)
```typescript
@UseGuards(HealthStatusCheckGuard, JWTSalesManagerGuard)
@Post('sales-managers/tong-places')
async signApproveDataBySalesManager(
  @Body() body: ApproveBodyDto,
  @Headers() headers: AdminAccessTokenHeaderDTO,
  @Req() req: Request,
)
```
- **Purpose**: Allow sales managers to approve/deny workplace decisions
- **Security**: `JWTSalesManagerGuard` for sales manager authentication
- **Input/Output**: Identical to admin endpoint but different authorization

### Service Layer Capabilities

#### Core CRUD Operations
The service provides a complete repository wrapper with QueryRunner support for all operations:

```typescript
// Standard operations
create(params, queryRunner?) 
find(findManyOptions, queryRunner?)
findOne(findOneOptions, queryRunner?)
save(params, queryRunner?)
update(criteria, partialEntity, queryRunner?)

// Deletion operations
softRemove(params, queryRunner?)
remove(params, queryRunner?)
delete(criteria, queryRunner?)
softDelete(criteria, queryRunner?)
```

#### Specialized Business Methods

##### 1. Sign Approval
```typescript
async sign(params: ApproveDto, queryRunner?: QueryRunner) {
  const copiedPlainParams = instanceToPlain(params);
  const assign = this.create(copiedPlainParams, queryRunner);
  try {
    await this.save(assign, queryRunner);
  } catch (e) {
    MYSQLErrorHandler(e);
  }
  return assign;
}
```

##### 2. Latest Approval State Query
```typescript
async findLatestSignStateListWithTongPlaceUUIDListByAdmin(
  tongPlaceUUIDList: string[],
  queryRunner?: QueryRunner,
) {
  // Complex subquery to find latest approval for each workplace
  const groupByQueryBuilder = this.createQueryBuilder(groupByQueryAlias, queryRunner);
  groupByQueryBuilder
    .select(`MAX(${groupByQueryAlias}.id)`, 'maxId')
    .addSelect(`${groupByQueryAlias}.tongPlaceUUID`, 'tongPlaceUUID')
    .where(`${groupByQueryAlias}.tongPlaceUUID IN (:...tongPlaceUUIDList)`)
    .groupBy(`${groupByQueryAlias}.tongPlaceUUID`);
    
  // Returns Map<tongPlaceUUID, LatestApprovalData>
}
```

### Data Transfer Objects

#### ApproveBodyDto
```typescript
export class ApproveBodyDto {
  @IsBoolean()
  isApproved: boolean;           // Approval decision
  
  @IsUUID(4)
  tongPlaceUUID: string;         // Target workplace
  
  @IsOptional()
  @MaxLength(TONG_PLACE_APPROVE_MEMO_MAX_LENGTH)
  @IsString()
  memo?: string;                 // Optional approval notes
}
```

#### ApproveDto (extends ApproveBodyDto)
```typescript
export class ApproveDto extends ApproveBodyDto {
  @IsUUID(4)
  signerUUID: string;            // Approver identification
}
```

### Query Optimization

#### Latest State Query Pattern
The module implements a sophisticated query pattern to efficiently find the latest approval state for multiple workplaces:

```sql
-- Conceptual SQL representation
SELECT tpa.id, tpa.tongPlaceUUID, tpa.signerUUID, tpa.isApproved, 
       tpa.memo, tpa.createdAt, tpa.updatedAt
FROM tong_place_approve_entity tpa
INNER JOIN (
  SELECT MAX(innerTpa.id) as maxId, innerTpa.tongPlaceUUID
  FROM tong_place_approve_entity innerTpa
  WHERE innerTpa.tongPlaceUUID IN (tongPlaceUUIDList)
  GROUP BY innerTpa.tongPlaceUUID
) sub ON tpa.id = sub.maxId
```

This pattern ensures:
- **Performance**: Single query for multiple workplaces
- **Accuracy**: Gets truly latest approval (by ID, not timestamp)
- **Scalability**: Efficient even with large approval histories

## Technical Specifications

### Database Design
- **Primary Key**: Auto-increment integer ID
- **Foreign Keys**: UUID references to TongPlace and User
- **Cascade Deletes**: Approval records deleted when workplace/user deleted
- **Data Types**: 
  - Boolean for approval state
  - LONGTEXT for memo (up to 1000 chars)
  - UUID for references
  - Timestamps for audit trail

### Error Handling
- **MySQL Error Handling**: Custom `MYSQLErrorHandler` for database errors
- **Validation Errors**: Class-validator automatic validation
- **Authentication Errors**: JWT guard error handling
- **Standard HTTP Errors**: Comprehensive error response types

### Security Features
- **Role-based Access**: Different guards for different approval roles
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Comprehensive DTO validation
- **Health Checks**: System health verification
- **CASCADE Protection**: Automatic cleanup on related entity deletion

### Performance Characteristics
- **Lightweight Operations**: Simple CRUD with minimal processing
- **Optimized Queries**: Efficient latest-state queries
- **Transaction Support**: Full QueryRunner integration
- **Batch Processing**: Support for array operations

## Integration Points

### Authentication System
- Integrates with JWT-based authentication system
- Supports multiple role types (Admin, Sales Manager)
- Extracts user identity from JWT tokens
- Health status checks for system availability

### Database System
- Full TypeORM integration with QueryRunner support
- Cascade delete relationships with TongPlace and User entities
- Transaction-safe operations
- Comprehensive CRUD operation support

### Logging System
- Structured logging through RemoLoggerModule
- Error tracking and audit capabilities
- Request/response logging for approval actions

## Reconstruction Guidelines

### Module Recreation Steps
1. **Setup Module**: Define NestJS module with minimal dependencies
2. **Entity Creation**: Create approval entity with proper relationships
3. **Service Layer**: Implement repository wrapper with QueryRunner support
4. **Controller Layer**: Setup dual-role API endpoints with proper guards
5. **DTO Validation**: Define validation rules and constraints
6. **Query Optimization**: Implement efficient latest-state queries
7. **Error Handling**: Setup comprehensive error handling
8. **Testing**: Create test coverage for approval workflows

### Key Dependencies to Preserve
- **Database**: TypeORM with MySQL
- **Authentication**: JWT-based role authentication
- **Validation**: Class-validator for DTO validation
- **Logging**: Structured logging system

### Critical Business Logic
1. **Audit Trail**: Never modify existing approval records
2. **Role Separation**: Maintain distinct approval roles
3. **Latest State Logic**: Efficient latest approval state queries
4. **Cascade Safety**: Proper cascade delete relationships
5. **Transaction Support**: QueryRunner integration for consistency

### Extension Points
- **Additional Roles**: Easy to add new approval roles
- **Workflow Integration**: Can integrate with workflow engines
- **Notification System**: Can add approval notifications
- **Analytics**: Approval patterns and reporting
- **Bulk Operations**: Mass approval capabilities

## Domain Context

Within the HongTong system domain map:
- **Primary Domain**: TongPlace (Workplace) Core Management
- **Supporting Domain**: User Authentication and Authorization
- **Integration Points**: Audit and Compliance Systems

This module provides essential approval capabilities that can be extended to other business processes requiring formal approval workflows. It demonstrates clean separation of concerns, role-based access control, and efficient query patterns that serve as a model for other approval systems within the platform.

The component's simplicity and focused scope make it highly reliable and easily extensible for additional approval scenarios in the construction site management domain.