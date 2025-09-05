# Contractor Attendance Infos Component

## Component Overview

**Path**: `./src/handler/contractor-attendance-infos`  
**Type**: Business Domain Module (P1 Priority)  
**Purpose**: Manages contractor-specific attendance information aggregation and querying

This module provides aggregated attendance information for contractors (individual workers) working at TongPlaces. It serves as a bridge between the general attendance system and contractor-specific attendance data, offering detailed attendance information retrieval with filtering capabilities.

## Technical Architecture

### Module Structure
```
contractor-attendance-infos/
├── contractor-attendance-infos.module.ts         # NestJS module definition
├── contractor-attendance-infos.controller.ts     # REST API endpoints (1 endpoint)
├── contractor-attendance-infos.service.ts        # Business logic (8 methods)
├── contractor-attendance-infos.provider.ts       # Database repository provider
├── entities/
│   └── contractor-attendance-info.entity.ts      # TypeORM entity
├── constants/
│   ├── contractor-attendance-info.default-select.ts    # Base field selection
│   └── contractor-attendance-info.relation-select.ts   # Selection with relations
└── *.spec.ts                                     # Test files
```

### Dependencies

#### Internal Dependencies
- **Base Classes**: `HongTongAttendanceInfoEntity` from `src/base/hongTongBaseEntity`
- **Related Entities**: `User`, `Contractor`, `TongPlace`, `JobTitle`, `Team`
- **Services**: `TongPlaceAttendanceInfosService`, `TongPlaceAttendancesService`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`
- **Utilities**: `executeQueryAndOperationWithTransaction`, `getSerializedErrorHandler`

#### External Dependencies
- **Framework**: NestJS (`@nestjs/common`, `@nestjs/swagger`)
- **Database**: TypeORM with MySQL support
- **Validation**: `class-validator`, `class-transformer`

### Core Entity Definition

The `ContractorAttendanceInfo` entity extends `HongTongAttendanceInfoEntity` and uses a composite primary key:

```typescript
// Primary Key Components
userUUID: string (uuid)        # References User entity
contractorUUID: string (uuid)  # References Contractor entity  
tongPlaceUUID: string (uuid)   # References TongPlace entity

// Relations
user: User                     # OneToOne relation to User
contractor: Contractor         # OneToOne relation to Contractor
tongPlace: TongPlace          # OneToOne relation to TongPlace
```

**Inherited Fields from Base Entity**:
- `uuid`, `createdAt`, `updatedAt`, `deletedAt`
- `firstAttendanceTime`, `lastAttendanceTime`
- `affiliatedCompany`, `attendanceApproved`
- `isFirstAttendance`, `role`
- `team`, `jobTitle` (relations)

## Core Implementation Details

### Business Logic

#### 1. Attendance Information Creation
```typescript
async createContractorAttendanceInfo(params: CreateContractorAttendanceInfoDto)
```
- Validates job title and team existence
- Creates attendance info record with proper relations
- Supports both transaction and non-transaction modes
- Sets composite primary key values

#### 2. Attendance Information Querying
```typescript
async findOneContractorAttendanceInfo(params: FindContractorAttendanceInfoDto)
```
- Searches by composite primary key components
- Includes team and job title relations
- Supports soft-deleted record retrieval
- Uses optimized field selection

#### 3. Approval State Management
```typescript
async updateContractorAttendanceInfoApprove(info: ContractorAttendanceInfo)
async rejectContractorAttendanceInfoApprove(info: ContractorAttendanceInfo)
```
- **Approve**: Sets `attendanceApproved = true`
- **Reject**: Handles first-time vs. existing attendance differently
  - First attendance: Removes record entirely
  - Existing attendance: Reverts to previous attendance state

#### 4. Bulk Operations
```typescript
async updateContractorAttendanceInfoApproveList(uuidList: string[])
```
- Batch approval of multiple attendance records
- Uses TypeORM's `In` operator for efficient updates
- Returns affected record count

#### 5. Role and Information Updates
```typescript
async updateContractorAttendanceInfoRole(info, updateParams)
async updateContractorAttendanceInfo(info, params)
```
- Updates role assignments for contractors
- Handles job title and team changes
- Supports partial updates with validation

### API Endpoints

#### GET `/:tongPlaceUUID` - Contractor Attendance Details
**Purpose**: Retrieve detailed contractor attendance information for a specific TongPlace

**Parameters**:
- `tongPlaceUUID` (path): TongPlace identifier
- `contractorUUID` (query): Required contractor filter
- Query parameters from `GetAttendanceInfoDefaultQueryDto`

**Authorization**:
- Guards: Health + JWT + EmergencySiren + Role
- Roles: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER (all entity types)
- Hierarchy: Contractor(0) → PartnerCompany(1) → TongPlace(2)

**Business Logic**:
1. Validates `contractorUUID` is provided
2. Processes date range queries
3. Retrieves TongPlace attendance info via `TongPlaceAttendanceInfosService`
4. Aggregates attendance counts via `TongPlaceAttendancesService`
5. Filters records with non-zero attendance counts
6. Returns structured response with attendance info and counts

**Response Type**: `TongPlaceAttendanceInfoWithAttendanceCountType[]`

### Integration Points

#### 1. TongPlace Attendance System
- Delegates to `TongPlaceAttendanceInfosService` for core attendance data
- Uses `TongPlaceAttendancesService` for attendance count aggregation
- Filters contractor-specific data from general TongPlace attendance

#### 2. Permission System
- Integrates with role-based access control
- Supports hierarchical permission checking
- Validates contractor access to TongPlace data

#### 3. Transaction Management
- Uses dual database transaction support (MySQL + MongoDB)
- Supports QueryRunner for consistent data operations
- Implements proper error handling and rollback

## Technical Specifications

### Database Schema
**Table**: `contractor_attendance_infos`
**Primary Key**: Composite (`userUUID`, `contractorUUID`, `tongPlaceUUID`)
**Indexes**: 
- Primary key constraint
- Foreign key indexes on all UUID fields

### Performance Considerations
- **Field Selection**: Uses optimized select statements to reduce data transfer
- **Relation Loading**: Selective relation loading based on use case
- **Composite Queries**: Efficient handling of multi-entity relationships
- **Transaction Scope**: Minimized transaction duration

### Error Handling
- **Validation**: Input validation via DTOs and decorators
- **Not Found**: Throws `BadRequestException` for missing contractor UUID
- **Database Errors**: Serialized error handling with logging
- **Transaction Failures**: Automatic rollback with proper error propagation

### Security Features
- **Authentication**: JWT-based user authentication
- **Authorization**: Multi-level role-based access control
- **Data Isolation**: Contractor-specific data filtering
- **Input Validation**: Comprehensive DTO validation

## Reconstruction Guidelines

### Prerequisites
1. **Base Infrastructure**: Ensure `HongTongAttendanceInfoEntity` is available
2. **Related Entities**: `User`, `Contractor`, `TongPlace`, `JobTitle`, `Team` must exist
3. **Database Setup**: MySQL with proper foreign key constraints
4. **Authentication**: JWT authentication system configured

### Implementation Steps

1. **Entity Setup**
   ```typescript
   // Create entity with composite primary key
   @Entity()
   export class ContractorAttendanceInfo extends HongTongAttendanceInfoEntity {
     @PrimaryColumn() userUUID: string;
     @PrimaryColumn() contractorUUID: string;
     @PrimaryColumn() tongPlaceUUID: string;
     // Relations setup
   }
   ```

2. **Service Implementation**
   ```typescript
   @Injectable()
   export class ContractorAttendanceInfosService {
     // Inject repositories for all related entities
     // Implement CRUD operations with transaction support
     // Handle approval state transitions
   }
   ```

3. **Controller Setup**
   ```typescript
   @Controller('/contractor-attendance-infos')
   export class ContractorAttendanceInfosController {
     // Single endpoint for attendance info retrieval
     // Complex role-based authorization
     // Integration with TongPlace services
   }
   ```

4. **Module Configuration**
   ```typescript
   @Module({
     controllers: [ContractorAttendanceInfosController],
     providers: contractorAttendanceInfosProviders,
     imports: [RemoLoggerModule.register()]
   })
   ```

### Testing Strategy
- **Unit Tests**: Service method validation
- **Integration Tests**: Controller endpoint testing
- **Transaction Tests**: Database consistency verification
- **Authorization Tests**: Role-based access validation

### Monitoring Points
- **API Performance**: Monitor response times for attendance info queries
- **Database Load**: Track composite key query performance
- **Transaction Duration**: Monitor dual-database transaction completion
- **Error Rates**: Track validation and authorization failures

---

This module is critical for contractor-specific attendance management in the HongTong system, providing the foundation for individual worker attendance tracking and approval workflows.