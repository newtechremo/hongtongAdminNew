# Approval Lines Component Documentation

## 📋 Component Overview

The approval-lines component is a critical P2 supporting functionality that orchestrates approval workflows in the HongTongAPI construction management system. It manages hierarchical approval processes for various construction-related documents and activities, serving as the central orchestrator for all approval workflows.

**Location**: `./src/handler/approval-lines/`  
**Priority**: P2 (Supporting functionality)  
**Type**: Workflow Management Module  
**Database**: Dual (MySQL + MongoDB)  

## 🏗️ Technical Architecture

### Core Framework Integration
- **NestJS**: Modular architecture with comprehensive authentication/authorization
- **TypeORM**: MySQL entity management with relationship mapping
- **Mongoose**: MongoDB document storage with embedded approval items
- **Class-validator**: Input validation and transformation
- **Transaction Support**: Atomic operations with rollback capability

### Dual Database Architecture
- **MySQL (TypeORM)**: Primary relational data storage for approval lines
- **MongoDB (Mongoose)**: Document storage with embedded approval items list

## 🔧 Component Structure

### File Organization
```
approval-lines/
├── approval-lines.module.ts          # NestJS module definition
├── approval-lines.controller.ts      # RESTful API endpoints
├── approval-lines.service.ts         # Business logic service
├── approval-lines.provider.ts        # TypeORM repository provider
├── approval-lines-model.provider.ts  # MongoDB model provider
├── approval-lines.service.spec.ts    # Unit tests
├── constants/
│   ├── approval-line.default-select.ts  # Query selection constants
│   └── index.ts                      # Exported constants
├── dto/
│   ├── create-approval-line.dto.ts   # Creation DTO
│   ├── find-approval-line.dto.ts     # Query DTO
│   ├── update-approval-line-pin-state.dto.ts  # Pin state DTO
│   └── search-authorized-person.dto.ts  # Search DTO
├── entities/
│   ├── approval-line.entity.ts       # TypeORM entity
│   └── approval-line.interface.ts    # TypeScript interface
├── enum/
│   └── approval-line-category.enum.ts  # Category definitions
├── responses/
│   ├── approval-line.response.ts     # Basic response
│   └── approval-line-with-items.response.ts  # Detailed response
├── schemas/
│   └── approval-line.schema.ts       # MongoDB schema
└── utils/
    └── approval-line-category.util.ts  # Category utility functions
```

## 📊 Data Models

### 1. MySQL Entity (TypeORM)

**File**: `entities/approval-line.entity.ts`

```typescript
@Entity()
export class ApprovalLine extends RemoBaseWIthOutPKParanoidEntity {
  @Column({ type: 'enum', enum: APPROVAL_LINE_CATEGORY })
  category: APPROVAL_LINE_CATEGORY;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: false, default: false })
  pinState: boolean;

  @Column({ nullable: true })
  contractorUUID?: string;

  @Column({ nullable: true })
  partnerCompanyUUID?: string;

  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.approvalLineList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace;

  @OneToMany(() => ApprovalItem, (approvalItem) => approvalItem.approvalLine)
  approvalItemList: Promise<ApprovalItem[]>;
}
```

**Key Design Features**:
- **Category-based Approval**: Enum-based categorization system
- **Pin State Management**: Only one approval line per category can be pinned
- **Ownership Model**: Mutually exclusive contractor/partner company ownership
- **Soft Delete Support**: Extends `RemoBaseWIthOutPKParanoidEntity`

### 2. MongoDB Schema

**File**: `schemas/approval-line.schema.ts`

```typescript
export class ApprovalLineSchema extends RemoBaseSchema {
  category: APPROVAL_LINE_CATEGORY;
  name: string;
  pinState: boolean;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  tongPlaceUUID: string;
  approvalItemList: ApprovalItemSchema[];  // Embedded array (max 5 items)
  
  static getCollectionName = () => 'approvallines';
  static getModelInjectName = () => 'ApprovalLineSchema.model';
}
```

**Extended Features**:
- **Embedded Approval Items**: Array of approval items directly in document
- **Optimized Queries**: Document-based queries for performance
- **Collection Name**: `approvallines` collection

## 🔧 Service Layer Implementation

### Core Methods

#### 1. Create Approval Line
```typescript
async createApprovalLine(
  params: CreateApprovalLineDto,
  queryRunner?: QueryRunner,
  session?: ClientSession
): Promise<ApprovalLine>
```
- **Purpose**: Creates approval line with embedded approval items
- **Features**: Transactional creation, auto-pin first line, validation
- **Business Rules**: Max 3 lines per category, 2-7 approvers based on category

#### 2. Find Approval Lines
```typescript
async findApprovalLines(
  params: FindApprovalLineDto,
  queryRunner?: QueryRunner
): Promise<ApprovalLine[]>
```
- **Purpose**: Retrieves approval lines with filtering options
- **Features**: Category filtering, ownership filtering, ordered results
- **Returns**: Array of approval lines with approval items

#### 3. Update Pin State
```typescript
async updateApprovalLinePinState(
  params: UpdateApprovalLinePinStateDto,
  queryRunner?: QueryRunner,
  session?: ClientSession
): Promise<ApprovalLine>
```
- **Purpose**: Manages pin state for approval lines
- **Features**: Ensures only one pinned line per category
- **Business Rules**: Cannot unpin (must have one pinned), transactional updates

#### 4. Remove Approval Line
```typescript
async removeApprovalLine(
  params: { uuid: string },
  queryRunner?: QueryRunner,
  session?: ClientSession
): Promise<void>
```
- **Purpose**: Soft deletes approval lines
- **Features**: Prevents deletion of pinned lines, maintains audit trail
- **Business Rules**: Cannot delete pinned approval lines

## 📊 Data Transfer Objects

### Create Approval Line DTO
```typescript
export class CreateApprovalLineDto {
  @IsEnum(APPROVAL_LINE_CATEGORY)
  category: APPROVAL_LINE_CATEGORY;

  @IsString()
  name: string;

  @IsUUID(4)
  tongPlaceUUID: string;

  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;

  @IsOptional()
  @IsUUID(4)
  partnerCompanyUUID?: string;

  @IsArray()
  @ArrayMaxSize(7)
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => CreateApprovalItemDto)
  approvalItemList: CreateApprovalItemDto[];
}
```

### Find Approval Line DTO
```typescript
export class FindApprovalLineDto {
  @IsUUID(4)
  tongPlaceUUID: string;

  @IsOptional()
  @IsEnum(APPROVAL_LINE_CATEGORY)
  category?: APPROVAL_LINE_CATEGORY;

  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;

  @IsOptional()
  @IsUUID(4)
  partnerCompanyUUID?: string;
}
```

## 🔗 Dependencies

### Internal Dependencies
- **approval-items**: Individual approver management
- **tong-places**: Workplace context
- **contractors**: Contractor management
- **partner-companies**: Partner company management
- **permissions**: Authorization system
- **profiles**: User profile management

### External Dependencies
- **TypeORM**: Database ORM for MySQL operations
- **Mongoose**: MongoDB object modeling
- **Class-validator**: Input validation
- **NestJS**: Framework dependencies
- **Transaction utilities**: `executeQueryWithTransaction`

## 💼 Business Logic and Rules

### 1. Approval Workflow Categories
```typescript
enum APPROVAL_LINE_CATEGORY {
  RISK_ASSESSMENT = 'RISK_ASSESSMENT',           // 위험성 평가 (2-7 approvers)
  TBM = 'TBM',                                   // Tool Box Meeting (2-3 approvers)
  SAFETY_EDUCATION = 'SAFETY_EDUCATION',         // 안전교육 (2-3 approvers)
  WORK_PLAN = 'WORK_PLAN',                       // 작업계획서 (2-3 approvers)
  RISK_ASSESSMENT_MEETING = 'RISK_ASSESSMENT_MEETING'  // 위험성 평가 회의록 (2-7 approvers)
}
```

### 2. Pin State Management
- **Single Pin Rule**: Only one approval line per category can be pinned (active)
- **Auto-Pin**: First approval line in category is automatically pinned
- **Deletion Protection**: Pinned lines cannot be deleted
- **State Transition**: Updating pin state unpins all others in same category

### 3. Approval Line Limits
- **Maximum Lines**: 3 approval lines per category per contractor/partner company
- **Approver Limits**: 
  - Risk Assessment categories: 2-7 approvers
  - Other categories: 2-3 approvers
  - Minimum 2 approvers required for all categories

### 4. Ownership and Access Control
- **Contractor-owned**: `contractorUUID` populated, `partnerCompanyUUID` null
- **Partner company-owned**: `partnerCompanyUUID` populated, `contractorUUID` null
- **Mutually Exclusive**: Cannot have both UUIDs populated
- **Hierarchical Access**: Role-based access control with hierarchy

## 📋 API Endpoints

### Core CRUD Operations

#### 1. Create Approval Line
```
POST /:tongPlaceUUID
Auth: JWT + Role-based (OWNER, CO_OWNER, MANAGER)
Body: CreateApprovalLineDto
```

#### 2. Find Approval Lines
```
GET /:tongPlaceUUID
Auth: JWT + Permission-based
Query: category, contractorUUID, partnerCompanyUUID
```

#### 3. Update Pin State
```
PATCH /update-pin-state
Auth: JWT + Role-based
Body: UpdateApprovalLinePinStateDto
```

#### 4. Delete Approval Line (Contractor)
```
DELETE /contractors/:tongPlaceUUID/:approvalLineUUID
Auth: JWT + Role-based + Contractor ownership
```

#### 5. Delete Approval Line (Partner Company)
```
DELETE /partner-companies/:tongPlaceUUID/:approvalLineUUID
Auth: JWT + Role-based + Partner company ownership
```

### Support Operations

#### 6. Search Partner Companies
```
GET /tong-places/:tongPlaceUUID/partner-companies
Auth: JWT + Permission-based
```

#### 7. Search Authorized Persons
```
GET /search/authorized-person
Auth: JWT + Permission-based
Query: SearchAuthorizedPersonDto
```

## 🔄 Integration Points

### System Integration
- **Document Approval**: Used in document approval workflows
- **Risk Assessment**: Integrated with risk assessment document approval
- **Safety Education**: Manages safety education approval flows
- **Work Plan Approval**: Handles work plan approval processes

### External Services
- **Database Integration**: MySQL and MongoDB dual storage
- **Redis**: Session management and caching
- **Authentication**: JWT-based authentication system
- **Authorization**: Role-based access control system

## 📚 Technical Specifications

### Validation Rules
- **UUID v4**: All identifiers must be valid UUIDs
- **Category Enum**: Strict category validation
- **Array Constraints**: 2-7 approval items based on category
- **Ownership Exclusivity**: Cannot have both contractor and partner company UUIDs

### Performance Optimizations
- **Selective Field Loading**: Query selection constants for optimal performance
- **Relationship Loading**: Efficient loading of approval items
- **Transaction Wrapping**: Atomic operations for complex workflows
- **Indexed Queries**: Optimized database queries

### Error Handling
- **Comprehensive Exceptions**: Detailed error messages with context
- **Transaction Rollback**: Automatic rollback on failures
- **Validation Errors**: Clear validation error messages
- **Business Rule Violations**: Specific errors for business logic failures

## 🧪 Testing Strategy

### Test Coverage
1. **Creation Tests**: All approval line creation scenarios
2. **Pin State Tests**: Pin state management validation
3. **Ownership Tests**: Contractor vs partner company ownership
4. **Deletion Tests**: Soft deletion and pin state protection
5. **Integration Tests**: Full workflow testing with related components

### Test Infrastructure
- **Complete Module Setup**: Full dependency injection testing
- **Database Management**: Proper cleanup of both databases
- **Transaction Testing**: Rollback scenario validation
- **Error Scenario Testing**: Comprehensive exception handling

## 🛠️ Reconstruction Guidelines

### Environment Setup
1. Install dependencies: `typeorm`, `mongoose`, `class-validator`
2. Configure dual database connections
3. Set up approval line categories enum
4. Configure authentication guards

### Module Implementation
1. Create entity with category enum and relationships
2. Implement MongoDB schema with embedded items
3. Set up repository providers for both databases
4. Implement service with business logic validation
5. Create comprehensive DTOs with validation

### Integration Steps
1. Link with approval-items, tong-places, contractors, partner-companies
2. Set up role-based access control
3. Configure pin state management
4. Implement category-based validation
5. Add comprehensive error handling

### Usage Example
```typescript
// Creating an approval line
const approvalLine = await approvalLinesService.createApprovalLine({
  category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
  name: 'Risk Assessment Approval Line',
  tongPlaceUUID: 'tong-place-uuid',
  contractorUUID: 'contractor-uuid',
  approvalItemList: [
    {
      sequenceNo: 1,
      approvalItemPosition: 'MANAGER',
      workersRepresentationStatus: false,
      userUUID: 'user-uuid-1'
    },
    {
      sequenceNo: 2,
      approvalItemPosition: 'SUPERVISOR',
      workersRepresentationStatus: true,
      userUUID: 'user-uuid-2'
    }
  ]
});

// Finding approval lines
const approvalLines = await approvalLinesService.findApprovalLines({
  tongPlaceUUID: 'tong-place-uuid',
  category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
  contractorUUID: 'contractor-uuid'
});

// Updating pin state
await approvalLinesService.updateApprovalLinePinState({
  uuid: 'approval-line-uuid',
  pinState: true,
  category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
  tongPlaceUUID: 'tong-place-uuid'
});
```

---

*This documentation provides a comprehensive overview of the approval-lines component, serving as the central orchestrator for all approval workflows in the HongTongAPI construction management system.*