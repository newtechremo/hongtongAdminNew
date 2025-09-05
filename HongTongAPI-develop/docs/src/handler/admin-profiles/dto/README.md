# Admin Profiles DTO Module Documentation

## 📋 Component Overview

**Location**: `./src/handler/admin-profiles/dto/`  
**Type**: Data Transfer Objects Module  
**Priority**: P1 (Core Business Functionality)  
**Purpose**: Request/response validation and type definitions for admin profile operations

## 🏗️ Technical Architecture

### File Structure
```
src/handler/admin-profiles/dto/
├── create-admin-profile.dto.ts    # Admin profile creation DTOs
├── update-admin-profile.dto.ts    # Admin profile update DTOs  
└── get-admin-profile.dto.ts       # Query parameter DTOs
```

### Class Hierarchy
```
CreateAdminProfileBodyDto (base profile fields)
└── CreateSalesManagerProfileBodyDto (+ sales company)
    └── CreateAdminProfileDto (+ role flags)

UpdateAdminProfileBodyDto (updatable profile fields)
└── UpdateSalesManagerProfileBodyDto (+ sales company)
    └── UpdateAdminProfileDto (inheritance only)

GetSalesManagerProfileParamsDto (standalone query DTO)
```

## 🔗 Dependencies

### Internal Dependencies
- **Validation**: `../../../utils/validators/localeValidator` - Custom phone locale validation
- **Constants**: `../../../constants/VarcharConstants` - Field length constraints
- **Entity**: `../entities/admin-profile.entity.ts` - Data model alignment

### External Dependencies
- **NestJS**: `@nestjs/swagger` for API documentation
- **Validation**: `class-validator` for field validation
- **ValidatorJS**: `validator` for locale-specific validation

## 🔧 Core Implementation

### Create Admin Profile DTOs

#### CreateAdminProfileBodyDto
**Purpose**: Base admin profile creation with essential fields

```typescript
export class CreateAdminProfileBodyDto {
  @IsString()
  phone: string;                    // Required phone number
  
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;  // Phone region code
  
  @IsOptional() @IsString()
  email?: string | null;            // Optional email
  
  @IsString() @MinLength(1) @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;                     // Required name
  
  @IsOptional() @IsString()
  address?: string | null;          // Optional address
  
  @IsOptional() @IsString()
  addressDetail?: string | null;    // Optional detailed address
  
  @IsOptional() @IsString()
  nationality?: string | null;      // Optional nationality
  
  @IsOptional() @IsString()
  representativeIndustry?: string | null;  // Optional industry
  
  @IsUUID(4)
  userUUID: string;                 // Required linked user UUID
}
```

#### CreateSalesManagerProfileBodyDto
**Purpose**: Sales manager specific fields (extends base)

```typescript
export class CreateSalesManagerProfileBodyDto extends CreateAdminProfileBodyDto {
  @IsOptional() @IsString()
  salesPartnerCompanyName?: string | null;  // Sales company association
}
```

#### CreateAdminProfileDto
**Purpose**: Complete admin profile with role flags (extends sales manager)

```typescript
export class CreateAdminProfileDto extends CreateSalesManagerProfileBodyDto {
  @IsBoolean()
  isAdmin: boolean;                 // Root admin flag
  
  @IsBoolean()
  isSalesManger: boolean;          // Sales manager flag (note: typo in original)
}
```

### Update Admin Profile DTOs

#### UpdateAdminProfileBodyDto
**Purpose**: Updatable fields only (phone, locale excluded)

```typescript
export class UpdateAdminProfileBodyDto {
  // Same fields as create, but all optional except userUUID
  @IsOptional() @IsString()
  email?: string | null;
  
  @IsOptional() @IsString() @MinLength(1) @MaxLength(NAME_LENGTH_CONSTANT)
  name?: string;                    // Made optional for updates
  
  // ... other optional fields
  
  @IsUUID(4)
  userUUID: string;                 // Required for update targeting
}
```

#### Key Update Constraints
- **Immutable Fields**: `phone`, `locale` cannot be updated
- **Optional Updates**: All profile fields are optional in updates
- **Required Targeting**: `userUUID` required to identify profile

### Query DTOs

#### GetSalesManagerProfileParamsDto
**Purpose**: URL parameter validation for profile retrieval

```typescript
export class GetSalesManagerProfileParamsDto {
  @ApiProperty({
    description: '조회할 프로필의 유저 uuid',
    required: true,
    nullable: false,
  })
  salesManagerUUID: string;         // Target profile UUID
}
```

## 📊 Business Logic

### Admin Profile Types

#### Root Administrator
- **isAdmin**: `true`
- **isSalesManger**: `false`
- **salesPartnerCompanyName**: `null`
- **Purpose**: System-wide administrative access

#### Sales Manager
- **isAdmin**: `false` 
- **isSalesManger**: `true`
- **salesPartnerCompanyName**: Required
- **Purpose**: Sales partner company management

#### Hybrid Admin
- **isAdmin**: `true`
- **isSalesManger**: `true`
- **salesPartnerCompanyName**: Optional
- **Purpose**: System admin with sales capabilities

### Field Validation Rules

#### Phone & Locale
- **Phone**: String validation only (no format validation in DTO)
- **Locale**: Must be valid `ValidatorJS.MobilePhoneLocale`
- **Constraint**: Both immutable after creation

#### Name Requirements
- **Creation**: Required, 1-255 characters
- **Update**: Optional, but if provided must be 1-255 characters
- **Constraint**: Uses `NAME_LENGTH_CONSTANT` from global constants

#### Optional Profile Fields
- **email**: Free-form string, nullable
- **address/addressDetail**: Free-form strings, nullable
- **nationality**: Free-form string, nullable
- **representativeIndustry**: Free-form string, nullable

### Type Definitions

#### Constructor Props Types
```typescript
export type CreateAdminProfileBodyDtoPropsType = {
  phone: string;
  locale: ValidatorJS.MobilePhoneLocale;
  email?: string | null;
  name?: string | null;
  nationality?: string | null;
  address?: string | null;
  addressDetail?: string | null;
  representativeIndustry?: string | null;
  userUUID: string;
};

export type CreateSalesManagerProfileBodyDtoPropsType = 
  CreateAdminProfileBodyDtoPropsType & {
    salesPartnerCompanyName?: string | null;
  };

export type UpdateAdminProfileBodyDtoPropsType = Omit<
  CreateAdminProfileBodyDtoPropsType,
  'name' | 'phone' | 'locale'
> & { name?: string | null };
```

## 🔄 Integration Points

### Service Layer Integration
**File**: `admin-profiles.service.ts`

```typescript
// Creation
async createAdminProfile(params: CreateAdminProfileDto): Promise<AdminProfileEntity>

// Update  
async updateAdminProfile(params: UpdateAdminProfileDto): Promise<AdminProfileEntity>
```

### API Endpoints Integration
These DTOs would be used in controller endpoints:
- `POST /admin-profiles` - Profile creation
- `PUT /admin-profiles/:uuid` - Profile update
- `GET /sales-managers/:salesManagerUUID` - Profile retrieval

### Entity Mapping
DTOs align with `AdminProfileEntity` fields:
- **1:1 Mapping**: Most DTO fields map directly to entity properties
- **Additional Logic**: Role flags (`isAdmin`, `isSalesManger`) control behavior
- **Immutable Fields**: Some entity fields not present in update DTOs

## 🛡️ Technical Specifications

### Validation Strategy

#### Class-Validator Decorators
- `@IsString()`: String type validation
- `@IsOptional()`: Optional field marking
- `@IsUUID(4)`: UUID v4 format validation
- `@MinLength()/@MaxLength()`: String length constraints
- `@IsBoolean()`: Boolean type validation

#### Custom Validators
- `@IsLocaleMobile()`: Phone locale validation
- Custom validator checks against ValidatorJS locale list

#### API Documentation
- `@ApiProperty()`: Swagger documentation with Korean descriptions
- **Detailed Descriptions**: Include purpose, requirements, nullability
- **Type Information**: Proper type hints for code generation

### Constructor Patterns

#### Flexible Initialization
```typescript
constructor(props?: CreateAdminProfileBodyDtoPropsType) {
  if (props) {
    this.phone = props.phone;
    this.locale = props.locale;
    this.name = props.name;
    this.userUUID = props.userUUID;
    // Conditional assignment for optional fields
    if (props.email) this.email = props.email;
    if (props.address) this.address = props.address;
    // ...
  }
}
```

#### Inheritance Chain
- **Base Constructor**: Handles core profile fields
- **Extended Constructor**: Calls parent + handles additional fields
- **Props Validation**: Constructor props types ensure type safety

## 🧪 Testing Considerations

### Test Data Creation
```typescript
// Valid admin profile creation
const createDto = new CreateAdminProfileDto({
  phone: '+82-10-1234-5678',
  locale: 'ko-KR',
  name: '관리자',
  userUUID: 'user-uuid-here',
  isAdmin: true,
  isSalesManger: false
});

// Sales manager profile
const salesDto = new CreateSalesManagerProfileBodyDto({
  phone: '+82-10-9876-5432', 
  locale: 'ko-KR',
  name: '세일즈 매니저',
  userUUID: 'sales-user-uuid',
  salesPartnerCompanyName: '파트너 회사'
});
```

### Validation Testing
- **Required Fields**: Test missing required fields
- **String Lengths**: Test name length constraints
- **UUID Format**: Test invalid UUID formats
- **Locale Validation**: Test invalid locale codes

## 🔧 Reconstruction Guidelines

### Adding New Fields

1. **Update Entity**: Add field to `AdminProfileEntity`
2. **Update Types**: Add to relevant props types
3. **Update DTOs**: Add to appropriate DTO classes
4. **Add Validation**: Include appropriate decorators
5. **Update Docs**: Add `@ApiProperty` documentation

### Creating Specialized DTOs

```typescript
// Example: Admin profile with specific fields
export class CreateSpecialAdminDto extends CreateAdminProfileBodyDto {
  @IsString()
  specialField: string;
  
  constructor(props?: CreateSpecialAdminDtoProps) {
    super(props);
    if (props?.specialField) {
      this.specialField = props.specialField;
    }
  }
}
```

### Validation Customization

```typescript
// Custom validation decorator
@IsAdminRole()
export function IsAdminRole(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'IsAdminRole',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          // Custom admin role validation logic
          return value === true || value === false;
        },
      },
    });
  };
}
```

## 📚 Related Documentation

### See Also
- `../entities/admin-profile.entity.ts` - Entity definition
- `../responses/admin-profile.success.response.ts` - Response DTOs
- `../admin-profiles.service.ts` - Service implementation
- `../constants/` - Query field selection constants
- `../../../utils/validators/localeValidator.ts` - Custom validation

### Domain Context
- **Admin**: 관리자 (System Administrator)
- **Sales Manager**: 세일즈 매니저 (Sales Manager Role)
- **Profile**: 프로필 (User Profile Information)
- **Locale**: 지역 설정 (Regional/Language Setting)
- **Industry**: 업종 (Business Industry Classification)

### API Usage Patterns
- **Creation Flow**: User creation → Admin profile assignment → Role activation
- **Update Flow**: Profile modification → Validation → Database update
- **Query Flow**: UUID-based retrieval → Field selection → Response formatting

---

*These DTOs provide type-safe, validated interfaces for admin profile operations in the HongTong system. They enforce business rules while maintaining flexibility for different admin types and ensuring data integrity through comprehensive validation.*