# findRelations Utility Collection

## Overview

The `findRelations` utility collection provides centralized, standardized functions for finding TypeORM entities with their associated relations. This collection implements a consistent pattern for entity retrieval across the HongTong API, supporting both regular repository operations and transaction-aware queries.

## Technical Architecture

### Core Pattern
All find functions follow a consistent pattern:
- **Input**: Entity UUID, Repository instance, optional QueryRunner
- **Output**: Entity with appropriate relations loaded
- **Error Handling**: Throws NotFoundException if entity not found
- **Transaction Support**: Conditional query execution based on QueryRunner presence

### Function Signature Pattern
```typescript
export const find{Entity} = async (
  {entity}UUID: string,
  {entity}Repository: Repository<{Entity}>,
  queryRunner?: QueryRunner,
): Promise<{Entity}> => {
  // Implementation follows consistent pattern
}
```

## Module Structure

### File Organization
```
src/utils/findRelations/
├── find-approval-line.ts        # Approval workflow entities
├── find-attendance-accident.ts  # Safety incident entities
├── find-contractor.ts           # Individual contractor entities
├── find-create-tong-place-transaction.ts  # TongPlace creation transactions
├── find-document.ts             # Document entities
├── find-job-title.ts            # Job title entities
├── find-partner-company.ts      # Partner company entities
├── find-profile.ts              # User profile entities
├── find-team.ts                 # Team entities
├── find-tong-place-attendance.ts # TongPlace attendance entities
├── find-tong-place.ts           # TongPlace entities
└── find-user.ts                 # User entities
```

## Core Implementation Details

### 1. ApprovalLine Entity (`find-approval-line.ts`)
**Purpose**: Retrieves approval workflow lines with approval items
**Relations**: 
- `approvalItemList`: Complete approval item collection
**Select Strategy**: `ApprovalLineWithRelationSelect` for optimized field selection

### 2. AttendanceAccident Entity (`find-attendance-accident.ts`)
**Purpose**: Retrieves safety incident records with comprehensive responder information
**Relations**:
- `tongPlaceAttendance`: Nested user profile, jobTitle, team
- `responderContractorPermissionProfile`: Contractor responder details
- `responderPartnerCompanyPermissionProfile`: Partner company responder details
- `responderTongPlacePermissionProfile`: TongPlace responder details
**Select Strategy**: `AttendanceAccidentWithRelationSelect` for complex relation loading

### 3. Contractor Entity (`find-contractor.ts`)
**Purpose**: Retrieves individual contractor/worker information
**Relations**: None (basic entity retrieval)
**Select Strategy**: `ContractorDefaultSelect` for essential fields only

### 4. CreateTongPlaceTransaction Entity (`find-create-tong-place-transaction.ts`)
**Purpose**: Retrieves TongPlace creation transaction records
**Relations**: None (transaction entity)
**Select Strategy**: `CreateTongPlacesTransactionDefaultSelect` for transaction data

### 5. Document Entity (`find-document.ts`)
**Purpose**: Retrieves document records for the document management system
**Relations**: None (basic document retrieval)
**Select Strategy**: `DocumentDefaultSelect` for document metadata

### 6. JobTitle Entity (`find-job-title.ts`)
**Purpose**: Retrieves job title/position information
**Relations**: None (reference data)
**Select Strategy**: `JobTitleDefaultSelect` for title information

### 7. PartnerCompany Entity (`find-partner-company.ts`)
**Purpose**: Retrieves partner company information
**Special Functions**:
- `findPartnerCompany`: Standard retrieval
- `findPartnerCompanyWithDeleted`: Includes soft-deleted records
**Relations**: None (company information)
**Select Strategy**: `PartnerCompanyDefaultSelect` for company data

### 8. Profile Entity (`find-profile.ts`)
**Purpose**: Retrieves user profile information by user UUID
**Relations**: 
- `owner`: User entity relationship
**Select Strategy**: `ProfileWithUserSelect` for user-linked profile data
**Note**: Searches by `owner.uuid` rather than profile UUID

### 9. Team Entity (`find-team.ts`)
**Purpose**: Retrieves team/group information
**Relations**: None (organizational structure)
**Select Strategy**: `TeamDefaultSelect` for team data

### 10. TongPlaceAttendance Entity (`find-tong-place-attendance.ts`)
**Purpose**: Retrieves TongPlace attendance records
**Relations**: None (attendance data)
**Select Strategy**: `TongPlaceAttendanceWithPKSelect` for attendance records

### 11. TongPlace Entity (`find-tong-place.ts`)
**Purpose**: Retrieves construction site/workplace information
**Relations**: None (site information)
**Select Strategy**: `TongPlaceDefaultSelect` for site data

### 12. User Entity (`find-user.ts`)
**Purpose**: Retrieves user information
**Relations**: None (basic user data)
**Select Strategy**: `UserWithoutPasswordSelect` for security (excludes password)

## Dependencies

### Internal Dependencies
- Entity classes from respective handler modules
- Constants for field selection from handler modules
- Error constants from `src/constants/ErrorDescriptionConstants`

### External Dependencies
- `typeorm`: Repository, QueryRunner, FindOneOptions
- `@nestjs/common`: NotFoundException

## Business Logic and Rules

### Entity Retrieval Strategy
1. **Field Selection**: Uses predefined select constants for optimal performance
2. **Relation Loading**: Loads only necessary relations per entity type
3. **Security**: Excludes sensitive fields (e.g., passwords) from user queries
4. **Soft Deletes**: Special handling for entities with soft delete functionality

### Error Handling
- Consistent error messages using `NOT_FOUND_RESPONSE_MESSAGE`
- Domain-specific error messages for each entity type
- Proper HTTP status codes via NestJS exceptions

### Transaction Support
- Conditional query execution based on QueryRunner presence
- Supports both standalone and transactional operations
- Consistent interface regardless of transaction context

## Integration Points

### Service Layer Integration
```typescript
// Usage in service methods
const contractor = await findContractor(
  contractorUUID,
  this.contractorsRepository,
  queryRunner
);
```

### Transaction Integration
```typescript
// Within transaction context
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    const user = await findUser(userUUID, this.usersRepository, queryRunner);
    const profile = await findProfileWithUserUUID(userUUID, this.profilesRepository, queryRunner);
    // Additional operations...
  }
);
```

## Technical Specifications

### Performance Considerations
- **Field Selection**: Uses select constants to minimize data transfer
- **Relation Loading**: Explicit relation specification prevents N+1 queries
- **Query Optimization**: Leverages TypeORM's query optimization features

### Memory Usage
- Selective field loading reduces memory footprint
- Relation loading is controlled and predictable
- No unnecessary data fetching

### Error Handling
- Consistent error response format
- Proper HTTP status codes
- Descriptive error messages for debugging

## Reconstruction Guidelines

### Adding New Find Functions
1. **File Creation**: Create `find-{entity}.ts` following naming convention
2. **Function Structure**: Follow the established pattern with proper types
3. **Select Constants**: Define appropriate select constants in entity's constants folder
4. **Relations**: Specify only necessary relations for the use case
5. **Error Handling**: Use consistent error messages and exception types

### Modifying Existing Functions
1. **Backward Compatibility**: Ensure existing usages continue to work
2. **Select Strategy**: Update select constants if field requirements change
3. **Relation Updates**: Modify relations only if business requirements change
4. **Testing**: Verify all dependent services continue to function

### Best Practices
1. **Consistency**: Maintain the established pattern across all functions
2. **Performance**: Use selective field loading and appropriate relations
3. **Security**: Exclude sensitive fields from select constants
4. **Documentation**: Update this documentation when adding new functions

## Domain Context

### Business Domain Mapping
- **User Management**: User, Profile entities
- **Contractor Management**: Contractor, JobTitle entities
- **Partner Company Management**: PartnerCompany, Team entities
- **TongPlace Management**: TongPlace, TongPlaceAttendance entities
- **Document Management**: Document entity
- **Safety Management**: AttendanceAccident entity
- **Workflow Management**: ApprovalLine entity
- **Transaction Management**: CreateTongPlaceTransaction entity

### System Integration
This utility collection serves as a foundational layer for consistent entity retrieval across the HongTong API, supporting the dual-database architecture (MySQL primary entities) and providing transaction-aware query capabilities essential for the system's data integrity requirements.