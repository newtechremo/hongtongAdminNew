# Consortiums Module Documentation

## Overview
The Consortiums module manages consortium relationships between contractors in the 현장통 (HongTong) construction site management system. A consortium (공동수급체) represents a partnership between multiple contractors where one contractor requests access to view another contractor's workplace information.

## Module Architecture

### Module Structure
```
src/handler/consortiums/
├── consortiums.module.ts          # NestJS module definition
├── consortiums.controller.ts      # REST API endpoints (empty)
├── consortiums.service.ts         # Business logic (empty)
├── consortiums.provider.ts        # Database repository provider
├── dto/                           # Data Transfer Objects
│   ├── create-consortium.dto.ts   # Empty DTO
│   └── update-consortium.dto.ts   # Empty DTO
└── entities/                      # TypeORM entities
    └── consortium.entity.ts       # Main entity definition
```

## Technical Architecture

### Dependencies
- **Internal Dependencies:**
  - `RemoLoggerModule` - Centralized logging
  - `Contractor` entity from contractors module
  - `TongPlace` entity from tong-places module
  - `USER_TYPE` enums from users module
  - `PERMISSION_STATE` from settings
  - Base entity classes from `src/base/`

- **External Dependencies:**
  - `@nestjs/common` - Core NestJS functionality
  - `@nestjs/swagger` - API documentation
  - `typeorm` - Database ORM

### Database Schema
**Table:** `consortiums`
- **Composite Primary Key:** (`requestUUID`, `acceptUUID`, `tongPlaceUUID`)
- **Foreign Keys:**
  - `requestUUID` → `contractors.uuid` (CASCADE DELETE)
  - `acceptUUID` → `contractors.uuid` (CASCADE DELETE)
  - `tongPlaceUUID` → `tong_places.uuid` (CASCADE DELETE)

## Core Implementation

### Entity Structure
```typescript
@Entity()
export class Consortium extends RemoBaseWIthOutPKParanoidEntity {
  // Permission state
  state: PERMISSION_STATE;         // Request status (REQUESTED, APPROVED, etc.)
  role: TRole;                     // User role (default: COMMON_MEMBER)
  
  // Relationship entities (Composite Primary Key)
  @PrimaryColumn({ name: 'requestUUID', type: 'uuid' })
  request: Contractor;             // Contractor requesting access
  
  @PrimaryColumn({ name: 'acceptUUID', type: 'uuid' })
  accept: Contractor;              // Contractor accepting the request
  
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlaceList: Promise<TongPlace[]>; // Accessible workplaces
}
```

### Key Characteristics
1. **Composite Primary Key**: Uses three UUIDs to uniquely identify consortium relationships
2. **Bidirectional Relationship**: Links two contractors with specific roles
3. **Permission-based**: Includes state management for approval workflow
4. **Workplace-scoped**: Associates access permissions with specific workplaces

### State Management
```typescript
// Uses PERMISSION_STATE enum
- REQUESTED: Initial consortium request
- APPROVED: Consortium approved
- REJECTED: Consortium rejected
- SUSPENDED: Consortium temporarily suspended
```

### Current Implementation Status
- **Controller**: Empty (no endpoints implemented)
- **Service**: Empty (no business logic implemented)
- **DTOs**: Empty (no data transfer objects defined)
- **Entity**: Fully defined with relationships

## Business Logic and Rules

### Consortium Concept
A consortium represents a business partnership where:
1. **Request Contractor**: Initiates request to view another contractor's workplace
2. **Accept Contractor**: Approves/rejects the consortium request
3. **Scope**: Access is limited to specific workplaces (`TongPlace` entities)

### Permission Flow
1. **Request**: Contractor A requests consortium with Contractor B
2. **Approval**: Contractor B approves/rejects the request
3. **Access**: Upon approval, Contractor A gains visibility to Contractor B's workplaces
4. **Management**: State can be updated to suspend or terminate consortium

### Data Validation Rules
- **Composite Key**: All three UUIDs (request, accept, tongPlace) must be valid
- **State**: Must be valid PERMISSION_STATE value
- **Role**: Defaults to COMMON_MEMBER if not specified
- **Cascade Deletion**: Consortium deleted if any related entity is deleted

## Integration Points

### With Contractor Management
- **Bidirectional Relationship**: Each contractor can have multiple requesting and accepting consortiums
- **Entity Relationships**:
  ```typescript
  // In Contractor entity
  requestConsortiumList: Promise<Consortium[]>; // Consortiums requested by this contractor
  acceptConsortiumList: Promise<Consortium[]>;  // Consortiums accepted by this contractor
  ```

### With Workplace Management
- **Scope Control**: Consortium access is limited to specific workplaces
- **One-to-Many**: One consortium can provide access to multiple workplaces
- **Cascade Deletion**: Consortium removed if workplace is deleted

### With Permission System
- **State Management**: Uses standard permission state workflow
- **Role-based Access**: Integrates with user role system
- **Audit Trail**: Inherits audit capabilities from base entity

## Technical Specifications

### Database Characteristics
- **Soft Delete**: Inherits paranoid deletion from base entity
- **Audit Trail**: Automatic createdAt/updatedAt timestamps
- **Composite Primary Key**: Unique combination of three UUID fields
- **Cascade Relationships**: Automatic cleanup when related entities are deleted

### Performance Considerations
- **Composite Key Indexing**: Database automatically indexes composite primary key
- **Lazy Loading**: TongPlace list uses Promise-based lazy loading
- **Cascade Operations**: Efficient cascade deletion for data integrity

### Entity Relationships
```typescript
// Contractor → Consortium (One-to-Many)
contractor.requestConsortiumList // Consortiums requested by contractor
contractor.acceptConsortiumList  // Consortiums accepted by contractor

// Consortium → TongPlace (One-to-Many)
consortium.tongPlaceList         // Workplaces accessible through consortium
```

## Implementation Status

### Completed Components
- ✅ **Entity Definition**: Complete with all relationships
- ✅ **Database Provider**: Repository configuration
- ✅ **Module Structure**: Basic NestJS module setup
- ✅ **Swagger Documentation**: Entity field documentation

### Missing Components
- ❌ **Controller Endpoints**: No API endpoints implemented
- ❌ **Service Logic**: No business logic implemented
- ❌ **DTOs**: Empty data transfer objects
- ❌ **Validation**: No input validation rules
- ❌ **Tests**: No test implementations

## Reconstruction Guidelines

### Module Recreation Steps
1. **Create Module Structure**:
   ```bash
   mkdir -p src/handler/consortiums/{dto,entities}
   ```

2. **Implement Core Files**:
   - Start with `consortium.entity.ts` (already complete)
   - Add provider in `consortiums.provider.ts` (already complete)

3. **Implement Business Logic**:
   ```typescript
   // consortiums.service.ts
   async createConsortium(requestUUID: string, acceptUUID: string, tongPlaceUUID: string)
   async approveConsortium(requestUUID: string, acceptUUID: string, tongPlaceUUID: string)
   async getConsortiumsByContractor(contractorUUID: string)
   async updateConsortiumState(consortium: Consortium, state: PERMISSION_STATE)
   ```

4. **Create API Endpoints**:
   ```typescript
   // consortiums.controller.ts
   @Post() create(@Body() createConsortiumDto: CreateConsortiumDto)
   @Get(':contractorUUID') findByContractor(@Param('contractorUUID') contractorUUID: string)
   @Patch(':requestUUID/:acceptUUID/:tongPlaceUUID') updateState(...)
   ```

5. **Define DTOs**:
   ```typescript
   // create-consortium.dto.ts
   export class CreateConsortiumDto {
     @IsUUID() requestUUID: string;
     @IsUUID() acceptUUID: string;
     @IsUUID() tongPlaceUUID: string;
     @IsEnum(PERMISSION_STATE) state?: PERMISSION_STATE;
   }
   ```

### Dependencies to Install
```bash
# Core dependencies already available in project
npm install class-validator class-transformer
npm install @nestjs/swagger
npm install typeorm
```

### Configuration Requirements
- Database connection via TypeORM
- Logger configuration
- Swagger documentation setup
- Permission system integration

## Domain Context

This module is part of the **Contractor Management** domain within the 현장통 system, specifically handling business partnerships and access control between contractors. It enables controlled information sharing while maintaining security boundaries.

**Related Modules:**
- `contractors` - Core contractor management
- `tong-places` - Workplace management
- `users` - User role management
- `permissions` - Permission system integration

**Business Value:**
- Enables secure information sharing between business partners
- Maintains audit trail for consortium relationships
- Supports complex multi-contractor project management
- Provides controlled access to sensitive workplace data

**Priority Classification:** P2 (Supporting functionality for contractor collaboration)

## Future Implementation Recommendations

### Immediate Priorities
1. **Implement Service Layer**: Add CRUD operations for consortium management
2. **Create API Endpoints**: Implement REST endpoints for consortium operations
3. **Add Validation**: Implement comprehensive DTO validation
4. **Write Tests**: Add unit and integration tests

### Enhancement Opportunities
1. **Notification System**: Alert contractors when consortium requests are made
2. **Expiration Management**: Add time-based consortium expiration
3. **Bulk Operations**: Support batch consortium creation/management
4. **Reporting**: Add consortium analytics and reporting features