# Admin Profiles Module Documentation

## Overview

The `admin-profiles` module manages administrative user profiles within the 현장통 (HongTong) system. This module handles two distinct types of administrative accounts: **Root Administrators** (`isAdmin: true`) and **Sales Managers** (`isSalesManger: true`), providing comprehensive profile management capabilities for backend administrative users.

## Technical Architecture

### Module Structure
```
admin-profiles/
├── admin-profiles.module.ts          # NestJS module definition
├── admin-profiles.service.ts         # Business logic layer (235 lines)
├── admin-profiles.provider.ts        # Database repository provider
├── entities/
│   ├── admin-profile.entity.ts      # TypeORM entity definition
│   └── admin-profile.interface.ts   # TypeScript interfaces
├── dto/
│   ├── create-admin-profile.dto.ts  # Creation data transfer objects
│   ├── update-admin-profile.dto.ts  # Update data transfer objects
│   └── get-admin-profile.dto.ts     # Query data transfer objects
├── constants/
│   ├── admin-profile.default-select.ts    # Default query selection fields
│   └── admin-profile.relation-select.ts   # Relation query selection fields
└── responses/
    └── admin-profile.success.response.ts  # API response types
```

### Database Architecture

#### Entity Definition (`AdminProfileEntity`)
```typescript
@Entity()
export class AdminProfileEntity extends RemoBaseParanoidEntity implements IAdminProfile {
  // Core Authorization Flags
  @Column({ nullable: false, default: false })
  isAdmin: boolean;                    // Root administrator privilege

  @Column({ nullable: false, default: false })
  isSalesManger: boolean;              // Sales manager privilege

  // Profile Information
  @Column({ nullable: false })
  phone: string;                       // Primary contact phone

  @Column({ nullable: false, default: 'ko-KR' })
  locale: ValidatorJS.MobilePhoneLocale;  // Internationalization locale

  @Column({ nullable: true })
  email: string | null;                // Email address (optional)

  @Column({ nullable: true })
  name?: string | null;                // Display name

  // Address Information
  @Column({ nullable: true })
  address?: string | null;             // Primary address

  @Column({ nullable: true })
  addressDetail?: string | null;       // Detailed address

  // Business Information
  @Column({ nullable: true })
  nationality?: string | null;         // Nationality/citizenship

  @Column({ nullable: true })
  representativeIndustry?: string | null;  // Primary industry

  @Column({ nullable: true })
  salesPartnerCompanyName?: string | null;  // Sales partner company (for sales managers)

  // Account Status
  @Column({ nullable: false, default: false })
  isBlock: boolean;                    // Account suspension status

  // Foreign Key Relationship
  @Column({ nullable: true, type: 'uuid' })
  userUUID: string | null;             // Reference to User entity

  // One-to-One Relationship
  @OneToOne(() => User, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  owner: User;                         // Associated user account
}
```

#### Inheritance Hierarchy
- **RemoBaseParanoidEntity** → Provides soft delete, UUID, and timestamp functionality
- **AdminProfileEntity** → Core administrative profile implementation
- **IAdminProfile Interface** → Type safety and contract definition

### Business Logic Layer

#### Core Service Methods (`AdminProfilesService`)

**CRUD Operations (Transaction-Safe)**
```typescript
// All methods support optional QueryRunner for transaction management
find(findManyOptions, queryRunner?)           // Bulk retrieval
findOne(findOneOptions, queryRunner?)         // Single entity retrieval
findAndCount(findManyOptions, queryRunner?)   // Paginated retrieval with count
create(params, queryRunner?)                  // Entity instantiation
save(params, queryRunner?)                    // Database persistence
update(criteria, partialEntity, queryRunner?) // Partial updates
softRemove(params, queryRunner?)              // Soft deletion
remove(params, queryRunner?)                  // Hard deletion
delete(criteria, queryRunner?)                // Criteria-based deletion
softDelete(criteria, queryRunner?)            // Criteria-based soft deletion
```

**Business-Specific Operations**
```typescript
// Profile Creation
async createAdminProfile(params: CreateAdminProfileDto, queryRunner?: QueryRunner)
// Creates new administrative profile with validation and persistence

// Profile Updates
async updateAdminProfile(params: UpdateAdminProfileDto, isSalesManger: boolean, queryRunner?: QueryRunner)
// Updates existing profile with sales manager differentiation

// Search Operations
async searchUsersFromBackOffice(params: SearchUserListByKeyWordDto, queryRunner?: QueryRunner)
// Backend search functionality for administrative users

// Specific Retrievals
async findOneSalesManagerProfileByUUID(uuid: string, queryRunner?: QueryRunner)
async findOneSalesManagerByEmail(email: string, queryRunner?: QueryRunner)
// Specialized queries for sales manager profiles
```

### Data Transfer Objects (DTOs)

#### Creation DTOs
```typescript
// Base DTO for all admin profile creation
export class CreateAdminProfileBodyDto {
  phone: string;                      // Required contact phone
  locale: ValidatorJS.MobilePhoneLocale;  // Locale setting
  email?: string | null;              // Optional email
  name: string;                       // Required display name
  address?: string | null;            // Optional address
  addressDetail?: string | null;      // Optional detailed address
  nationality?: string | null;        // Optional nationality
  representativeIndustry?: string | null;  // Optional industry
  userUUID: string;                   // Required user reference
}

// Extended for sales managers
export class CreateSalesManagerProfileBodyDto extends CreateAdminProfileBodyDto {
  salesPartnerCompanyName?: string | null;  // Sales company name
}

// Final DTO with authorization flags
export class CreateAdminProfileDto extends CreateSalesManagerProfileBodyDto {
  isAdmin: boolean;                   // Administrator privilege flag
  isSalesManger: boolean;             // Sales manager privilege flag
}
```

#### Update DTOs
```typescript
// Update operations exclude immutable fields (phone, locale)
export class UpdateAdminProfileBodyDto {
  email?: string | null;              // Email updates
  name?: string;                      // Name updates
  address?: string | null;            // Address updates
  addressDetail?: string | null;      // Detailed address updates
  nationality?: string | null;        // Nationality updates
  representativeIndustry?: string | null;  // Industry updates
  userUUID: string;                   // Target user identifier
}

// Sales manager specific updates
export class UpdateSalesManagerProfileBodyDto extends UpdateAdminProfileBodyDto {
  salesPartnerCompanyName?: string | null;  // Company name updates
}

// Complete update DTO
export class UpdateAdminProfileDto extends UpdateSalesManagerProfileBodyDto;
```

### API Response Types

```typescript
// Standard admin profile response
export class AdminProfileDefaultResponse extends BaseParanoidResponse {
  isAdmin: boolean;                   // Administrator status
  isSalesManger: boolean;             // Sales manager status
  phone: string;                      // Contact phone
  locale: ValidatorJS.MobilePhoneLocale;  // Locale setting
  email: string | null;               // Email address
  address?: string | null;            // Address information
  addressDetail?: string | null;      // Detailed address
  salesPartnerCompanyName?: string | null;  // Sales company
  name?: string | null;               // Display name
  nationality?: string | null;        // Nationality
  representativeIndustry?: string | null;  // Industry
  isBlock: boolean;                   // Account status
  userUUID: string | null;            // User reference
}

// Extended response with user relationship
export class AdminProfileWithUserResponse extends AdminProfileDefaultResponse {
  owner?: UserDefaultSuccessResponse | null;     // Associated user
  referralCode?: ReferralCodeDefaultResponse;    // Associated referral code
}
```

## Dependencies

### Internal Dependencies
- **RemoLoggerModule**: Structured logging system integration
- **DatabaseModule**: MySQL/TypeORM database connectivity (implicit)
- **User Entity**: One-to-one relationship for account ownership
- **Base Classes**: `RemoBaseParanoidEntity` for common entity features
- **Constants**: `ProvideConstants` for dependency injection keys
- **Utils**: Pagination utilities, validation decorators

### External Dependencies
- **@nestjs/common**: Core NestJS framework
- **@nestjs/swagger**: API documentation generation
- **TypeORM**: Database ORM and query building
- **class-validator**: DTO validation decorators
- **class-transformer**: Object transformation utilities
- **validator**: Phone number and locale validation

## Core Implementation Details

### Authorization Model
The module implements a **dual-privilege system**:

1. **Root Administrators** (`isAdmin: true`)
   - Full system access and control
   - Can manage all administrative functions
   - No company affiliation requirements

2. **Sales Managers** (`isSalesManger: true`)
   - Sales-focused administrative privileges
   - Associated with partner companies via `salesPartnerCompanyName`
   - Backend office management capabilities

### Account Management Features
- **Account Suspension**: `isBlock` flag for temporary account disabling
- **Soft Delete**: Inherits paranoid deletion from base entity
- **Profile Ownership**: One-to-one relationship with User entity
- **Locale Support**: International phone number and locale management

### Search and Filtering
```typescript
// Backend search implementation
async searchUsersFromBackOffice(params: SearchUserListByKeyWordDto) {
  // Supports search by:
  // - Phone number (LIKE pattern matching)
  // - Name (LIKE pattern matching)
  // - Sales manager filtering (isSalesManger: true)
  // - Pagination (page/count parameters)
  // - Descending creation date ordering
}
```

### Transaction Safety
All database operations support **optional QueryRunner** parameters for:
- **ACID Compliance**: Ensuring data consistency across related operations
- **Transaction Rollback**: Automatic rollback on operation failures
- **Performance Optimization**: Reusing database connections within transactions

## Business Logic and Rules

### Profile Creation Rules
1. **User Association**: Each profile must be linked to a valid User entity
2. **Privilege Assignment**: Exactly one of `isAdmin` or `isSalesManger` must be true
3. **Company Association**: Sales managers may optionally specify `salesPartnerCompanyName`
4. **Validation Requirements**: Phone numbers must match specified locale patterns

### Profile Update Rules
1. **Immutable Fields**: Phone and locale cannot be modified after creation
2. **Privilege Modification**: Authorization flags are not modifiable via update operations
3. **Sales Manager Context**: Updates are performed with sales manager context validation
4. **Partial Updates**: All fields are optional in update operations

### Account Lifecycle
1. **Creation**: Profile created with associated User entity
2. **Active State**: Normal operational state with full privileges
3. **Suspended State**: `isBlock: true` prevents account usage
4. **Soft Deletion**: `deletedAt` timestamp for reversible deletion
5. **Hard Deletion**: Cascade deletion when User entity is removed

## Integration Points with Other Components

### User Management Integration
- **One-to-One Relationship**: Each admin profile belongs to exactly one user
- **Cascade Deletion**: Admin profile is deleted when user is deleted
- **User Search**: Integrated search across user and profile data

### Authentication System Integration
- **JWT Token Validation**: Admin profiles are used in JWT guard validation
- **Role-Based Access**: `isAdmin` and `isSalesManger` flags control system access
- **Backend Authentication**: Specialized authentication for administrative users

### Sales Management Integration
- **Partner Company Association**: Sales managers linked to partner companies
- **Sales Context**: Business operations performed within sales context
- **Revenue Tracking**: Profiles may be associated with sales metrics

## Technical Specifications

### Performance Characteristics
- **Query Optimization**: Uses selective field queries via `AdminProfileDefaultSelect`
- **Relationship Loading**: Configurable eager/lazy loading for User relationships
- **Pagination Support**: Built-in pagination for large result sets
- **Index Optimization**: Leverages UUID and foreign key indexes

### Security Features
- **Input Validation**: Comprehensive DTO validation with class-validator
- **SQL Injection Prevention**: Parameterized queries via TypeORM
- **Data Sanitization**: Automatic input sanitization and transformation
- **Access Control**: Role-based access through privilege flags

### Scalability Considerations
- **Connection Pooling**: Supports TypeORM connection pooling
- **Transaction Management**: Efficient transaction handling for bulk operations
- **Memory Management**: Selective field loading to minimize memory usage
- **Caching Compatibility**: Entity structure supports Redis caching strategies

## Reconstruction Guidelines

### Module Setup
1. **Install Dependencies**: Ensure TypeORM, class-validator, and NestJS dependencies
2. **Database Schema**: Create `admin_profile_entity` table with proper indexes
3. **Provider Registration**: Register `adminProfilesProviders` in module
4. **Logger Integration**: Include `RemoLoggerModule` for operational logging

### Database Migration
```sql
-- Essential indexes for performance
CREATE INDEX idx_admin_profile_user_uuid ON admin_profile_entity(userUUID);
CREATE INDEX idx_admin_profile_sales_manager ON admin_profile_entity(isSalesManger);
CREATE INDEX idx_admin_profile_admin ON admin_profile_entity(isAdmin);
CREATE INDEX idx_admin_profile_email ON admin_profile_entity(email);
CREATE INDEX idx_admin_profile_phone ON admin_profile_entity(phone);
```

### Configuration Requirements
- **Entity Registration**: Include `AdminProfileEntity` in TypeORM entities array
- **Provider Injection**: Configure `ADMIN_PROFILES_REPOSITORY` injection token
- **Validation Pipeline**: Enable global validation pipe for DTO validation
- **Transaction Support**: Configure database transaction isolation levels

### Testing Strategy
- **Unit Tests**: Mock repository patterns for service method testing
- **Integration Tests**: Database integration testing with test containers
- **API Tests**: End-to-end testing of profile management workflows
- **Transaction Tests**: Verify transaction rollback and commit behaviors

---

**Module Classification**: P1 (Core Business Functionality)  
**Dependencies**: User Management, Authentication System, Database Layer  
**Domain**: Administrative User Management  
**Last Updated**: Current analysis based on codebase examination