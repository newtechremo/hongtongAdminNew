# Admin Profiles Entities

## Component Overview

The `admin-profiles/entities` folder contains the TypeORM entity and interface definitions for administrative user profiles in the 현장통 (HongTong) system. This component manages the data structure for both root administrators and sales managers within the platform.

**Location**: `./src/handler/admin-profiles/entities`  
**Priority**: P1 (Core Business Functionality)  
**Domain**: User Management → Administrative Profiles

## Technical Architecture

### Files Structure
```
entities/
├── admin-profile.entity.ts    # TypeORM entity definition
└── admin-profile.interface.ts # TypeScript interface hierarchy
```

### Entity Hierarchy
```typescript
AdminProfileEntity extends RemoBaseParanoidEntity implements IAdminProfile
```

**Base Class**: `RemoBaseParanoidEntity`
- Provides: id, uuid, createdAt, updatedAt, deletedAt (soft delete)
- Pattern: Standard entity base for all admin profiles

## Core Implementation Details

### AdminProfileEntity

**Database Table**: `admin_profile_entity` (auto-generated from TypeORM)

#### Key Properties

**Role Identification**:
```typescript
@Column({ nullable: false, default: false })
isAdmin: boolean;           // Root administrator flag

@Column({ nullable: false, default: false }) 
isSalesManger: boolean;     // Sales manager flag
```

**Contact Information**:
```typescript
@Column({ nullable: false })
phone: string;              // Required phone number

@Column({ nullable: false, default: 'ko-KR' })
locale: ValidatorJS.MobilePhoneLocale;  // Phone locale

@Column({ nullable: true })
email: string | null;       // Optional email
```

**Profile Details**:
```typescript
@Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
name?: string | null;       // Administrator name

@Column({ nullable: true })
nationality?: string | null; // Nationality information

@Column({ nullable: true })
address?: string | null;    // Primary address

@Column({ nullable: true })
addressDetail?: string | null; // Detailed address
```

**Sales Management**:
```typescript
@Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
salesPartnerCompanyName?: string | null; // For sales managers only

@Column({ nullable: true })
representativeIndustry?: string | null;  // Industry classification
```

**Account Control**:
```typescript
@Column({ nullable: false, default: false })
isBlock: boolean;           // Account suspension flag

@Column({ nullable: true, type: 'uuid' })
userUUID: string | null;    // Foreign key to User entity
```

#### Relationships

**User Ownership**:
```typescript
@OneToOne(() => User, { onDelete: 'CASCADE', nullable: true })
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
owner: User;
```

**Relationship Pattern**: One-to-One with cascade delete
- When User is deleted, AdminProfile is automatically deleted
- Uses UUID foreign key for loose coupling

## Business Logic and Rules

### Administrator Types

1. **Root Administrator** (`isAdmin: true`)
   - Highest system privileges
   - No sales partner company association
   - Can manage all system aspects

2. **Sales Manager** (`isSalesManger: true`)
   - Sales-focused administrative role
   - Associated with specific partner company
   - Limited administrative scope

3. **Dual Role** (Both flags can be true)
   - Root admin with sales responsibilities
   - Full system access plus sales management

### Account Management Rules

**Account Blocking**:
- `isBlock: true` suspends account access
- Soft suspension (doesn't delete data)
- Can be reversed by toggling flag

**Data Validation**:
- Phone number is required and validated via locale
- Email is optional but validated when provided
- Name length constrained by `NAME_LENGTH_CONSTANT`

### Interface Hierarchy

```typescript
interface IAdminProfileDefault {
  // Basic profile information
  phone: string;
  locale: ValidatorJS.MobilePhoneLocale;
  email?: string | null;
  name?: string | null;
  // ... other basic fields
}

interface ISalesManagerProfile extends IAdminProfileDefault {
  // Adds sales-specific fields
  salesPartnerCompanyName?: string | null;
  isSalesManger: boolean;
}

interface IAdminProfile extends ISalesManagerProfile {
  // Adds admin-specific fields
  isAdmin: boolean;
}
```

**Interface Design Pattern**: Progressive enhancement
- Base profile → Sales Manager → Full Admin
- Enables type-safe role checking
- Supports role-based feature access

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity class
- `../../../constants/VarcharConstants` - String length constants
- `../../users/entities/user.entity` - User entity for relationship

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `typeorm` - ORM decorators and types
- `validator` - Phone locale validation

## Integration Points

### Database Integration
- **Primary Database**: MySQL via TypeORM
- **Table Relationships**: References Users table via UUID
- **Indexing**: Auto-generated indexes on UUID and foreign keys

### API Integration
- **Swagger Documentation**: All properties documented via `@ApiProperty`
- **Validation**: Phone number validation via ValidatorJS
- **Serialization**: TypeORM handles entity-to-JSON conversion

### Service Layer Integration
- Used by `AdminProfilesService` for data operations
- Supports CRUD operations through TypeORM repository pattern
- Integrated with authentication/authorization system

## Technical Specifications

### Database Schema
```sql
CREATE TABLE admin_profile_entity (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  isAdmin BOOLEAN NOT NULL DEFAULT FALSE,
  isSalesManger BOOLEAN NOT NULL DEFAULT FALSE,
  phone VARCHAR(255) NOT NULL,
  locale VARCHAR(10) NOT NULL DEFAULT 'ko-KR',
  email VARCHAR(255) NULL,
  address VARCHAR(255) NULL,
  addressDetail VARCHAR(255) NULL,
  salesPartnerCompanyName VARCHAR(50) NULL,  -- NAME_LENGTH_CONSTANT
  name VARCHAR(50) NULL,                     -- NAME_LENGTH_CONSTANT
  nationality VARCHAR(255) NULL,
  representativeIndustry VARCHAR(255) NULL,
  isBlock BOOLEAN NOT NULL DEFAULT FALSE,
  userUUID VARCHAR(36) NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  FOREIGN KEY (userUUID) REFERENCES users(uuid) ON DELETE CASCADE,
  INDEX idx_admin_profile_user_uuid (userUUID),
  INDEX idx_admin_profile_uuid (uuid)
);
```

### TypeScript Interfaces
- **Type Safety**: Full TypeScript coverage with strict null checks
- **Role Validation**: Interface hierarchy supports role-based type checking
- **Optional Fields**: Nullable types properly handled

## Reconstruction Guidelines

### Development Setup
1. **Entity Extension**: Extend from `RemoBaseParanoidEntity`
2. **Interface Implementation**: Implement appropriate interface level
3. **Database Annotations**: Use TypeORM decorators for schema generation
4. **API Documentation**: Add Swagger decorators for all properties

### Adding New Admin Types
1. Create new interface extending existing hierarchy
2. Add boolean flag for new role type
3. Update entity with new column and default value
4. Consider business rules for role combinations

### Migration Considerations
- Use TypeORM migrations for schema changes
- Consider data migration for role flag updates
- Maintain backward compatibility with existing admin accounts

### Testing Strategy
- Unit tests for entity validation
- Integration tests for database relationships
- Role-based access control testing
- Data integrity testing for cascade deletes

## Security Considerations

### Data Protection
- Soft delete preserves audit trail
- Personal information (phone, email, address) requires protection
- UUID-based relationships prevent enumeration attacks

### Access Control
- Role flags enable fine-grained permission control
- Account blocking provides emergency access revocation
- Cascade delete ensures cleanup of orphaned profiles

---

**Domain Context**: Administrative user management in construction site management system  
**Technical Pattern**: TypeORM entity with interface hierarchy  
**Business Impact**: Enables role-based access control for system administration