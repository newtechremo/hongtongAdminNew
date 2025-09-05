# Admin Profiles Constants Module Documentation

## 📋 Component Overview

**Location**: `./src/handler/admin-profiles/constants/`  
**Type**: Constants Definition Module  
**Priority**: P1 (Core Business Functionality)  
**Purpose**: TypeORM query field selection constants for AdminProfile entity

## 🏗️ Technical Architecture

### File Structure
```
src/handler/admin-profiles/constants/
├── admin-profile.default-select.ts    # Basic AdminProfile field selection
└── admin-profile.relation-select.ts   # AdminProfile with related User data
```

### Module Dependencies
```
admin-profile.default-select.ts
└── TypeORM FindOptionsSelect<AdminProfileEntity>

admin-profile.relation-select.ts
├── admin-profile.default-select.ts (AdminProfileDefaultSelect)
├── ../../users/constants/user.default-select.ts (UserWithoutPasswordSelect)
└── TypeORM FindOptionsSelect<AdminProfileEntity>
```

## 🔗 Dependencies

### Internal Dependencies
- **Entity**: `../entities/admin-profile.entity.ts` - AdminProfileEntity definition
- **User Constants**: `../../users/constants/user.default-select.ts` - User field selections
- **Parent Module**: `../admin-profiles.service.ts` - Service layer implementation

### External Dependencies
- **TypeORM**: `FindOptionsSelect<T>` type for type-safe field selection
- **Base Entity**: `RemoBaseParanoidEntity` for common fields (id, uuid, timestamps)

## 🔧 Core Implementation

### AdminProfileDefaultSelect

**File**: `admin-profile.default-select.ts`

```typescript
export const AdminProfileDefaultSelect: FindOptionsSelect<AdminProfileEntity> = {
  // Base entity fields
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  
  // Admin profile specific fields
  phone: true,
  locale: true,
  email: true,
  name: true,
  nationality: true,
  address: true,
  addressDetail: true,
  representativeIndustry: true,
  salesPartnerCompanyName: true,
  userUUID: true,
  isBlock: true,
};
```

### AdminProfileWithUserSelect

**File**: `admin-profile.relation-select.ts`

```typescript
export const AdminProfileWithUserSelect: FindOptionsSelect<AdminProfileEntity> = {
  ...AdminProfileDefaultSelect,  // All basic admin profile fields
  owner: UserWithoutPasswordSelect,  // Related User entity without password
};
```

## 📊 Business Logic

### Field Categories

#### Identity Fields
- **uuid**: Primary identifier for API operations
- **userUUID**: Foreign key linking to User entity
- **phone**: Contact phone number
- **email**: Contact email address

#### Profile Information
- **name**: Admin's full name
- **locale**: Internationalization setting (default: 'ko-KR')
- **nationality**: Admin's nationality
- **address**: Primary address
- **addressDetail**: Detailed address information

#### Business Context
- **representativeIndustry**: Industry specialization
- **salesPartnerCompanyName**: Associated sales partner (if applicable)

#### Admin Features
- **isAdmin**: Root administrator flag
- **isSalesManger**: Sales manager role flag (note: typo in original field name)
- **isBlock**: Account suspension status

#### Audit Fields
- **createdAt/updatedAt**: Entity lifecycle timestamps
- **deletedAt**: Soft deletion timestamp (paranoid entity)

### Data Access Patterns

#### Basic Profile Query
Used for lightweight operations where only admin profile data is needed:
```typescript
// Usage in service
findOne({
  where: { uuid: adminUUID },
  select: AdminProfileDefaultSelect
})
```

#### Profile with User Query
Used when admin profile needs related user account information:
```typescript
// Usage in service with relations
findOne({
  where: { uuid: adminUUID },
  select: AdminProfileWithUserSelect,
  relations: { owner: true }
})
```

## 🔄 Integration Points

### Service Layer Usage
**File**: `admin-profiles.service.ts`

The constants are used in 4 main service methods:

1. **findProfileByPhoneWithoutErrorHandler()** - Phone-based lookup
2. **findProfileByPhoneWithOwner()** - Phone lookup with user relation
3. **findProfileByUuidWithOwner()** - UUID lookup with user relation  
4. **findProfileByUserUuidWithOwner()** - User UUID lookup with user relation

### Security Considerations
- **Password Exclusion**: Uses `UserWithoutPasswordSelect` to prevent password leakage
- **Selective Loading**: Only loads necessary fields to optimize performance
- **Soft Deletion**: Includes `deletedAt` for paranoid entity handling

### Performance Optimization
- **Field Selection**: Reduces database transfer by selecting only needed columns
- **Type Safety**: TypeScript compile-time validation of field names
- **Reusability**: Composable select objects for different query scenarios

## 🛡️ Technical Specifications

### Type Safety
```typescript
FindOptionsSelect<AdminProfileEntity>
```
- Compile-time validation of field names
- IntelliSense support for available fields
- Prevents typos in database queries

### Field Validation
All selected fields correspond to actual AdminProfileEntity columns:
- Enforced by TypeORM type system
- Validated against entity metadata
- Runtime error prevention

### Composition Pattern
```typescript
// Base selection
AdminProfileDefaultSelect

// Extended selection (composition)
{
  ...AdminProfileDefaultSelect,
  owner: UserWithoutPasswordSelect
}
```

## 🧪 Testing Integration

### Test Usage Patterns
These constants would be used in:
- Unit tests for service methods
- Integration tests for API endpoints
- Database query validation tests

### Mock Data Alignment
Test data should align with selected fields:
```typescript
// Mock admin profile matching default select
const mockAdminProfile = {
  uuid: 'admin-uuid',
  phone: '+82-10-1234-5678',
  email: 'admin@example.com',
  // ... other selected fields
};
```

## 🔧 Reconstruction Guidelines

### Adding New Fields
To add a new field to selection:

1. **Verify Entity**: Ensure field exists in `AdminProfileEntity`
2. **Add to Default**: Include in `AdminProfileDefaultSelect` if basic field
3. **Update Relations**: Consider if field affects `AdminProfileWithUserSelect`
4. **Test Coverage**: Update tests using these constants

### Removing Fields
To remove a field:

1. **Check Usage**: Search for field usage in services
2. **Update Select**: Remove from appropriate constant
3. **Verify Queries**: Ensure dependent code still works
4. **Update Tests**: Modify tests expecting the field

### Creating New Selects
For specialized queries:

```typescript
export const AdminProfileMinimalSelect: FindOptionsSelect<AdminProfileEntity> = {
  uuid: true,
  name: true,
  email: true,
  isBlock: true,
};
```

## 📚 Related Documentation

### See Also
- `../entities/admin-profile.entity.ts` - Entity definition
- `../admin-profiles.service.ts` - Service implementation
- `../../users/constants/user.default-select.ts` - User selection constants
- `../dto/` - Admin profile DTOs
- `../responses/` - API response definitions

### Domain Context
- **Admin**: 관리자 (System Administrator)
- **Profile**: 프로필 (User Profile Information)
- **Sales Manager**: 세일즈 매니저 (Sales Management Role)
- **Locale**: 지역 설정 (Internationalization Setting)

### Query Patterns
- **Paranoid Queries**: Include `deletedAt` for soft deletion
- **Selective Loading**: Use specific field selection for performance
- **Relation Loading**: Compose with User data when needed
- **Security Filtering**: Exclude sensitive fields like passwords

---

*These constants ensure consistent, type-safe, and performant database queries for admin profile operations in the HongTong system. They follow the established pattern of selective field loading to optimize both security and performance.*