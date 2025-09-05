# Admin Profiles Responses

## Component Overview

The `admin-profiles/responses` folder contains the API response type definitions for administrative user profiles in the 현장통 (HongTong) system. This component defines the structured data formats returned by admin profile-related API endpoints, ensuring consistent and well-documented response schemas.

**Location**: `./src/handler/admin-profiles/responses`  
**Priority**: P1 (Core Business Functionality)  
**Domain**: User Management → Administrative Profiles → API Responses

## Technical Architecture

### Files Structure
```
responses/
└── admin-profile.success.response.ts  # Response type definitions
```

### Response Class Hierarchy
```typescript
AdminProfileDefaultResponse extends BaseParanoidResponse
AdminProfileWithUserResponse extends AdminProfileDefaultResponse
```

**Base Class**: `BaseParanoidResponse`
- Provides: id, uuid, createdAt, updatedAt, deletedAt
- Pattern: Standard response base for all paranoid entities

## Core Implementation Details

### AdminProfileDefaultResponse

**Purpose**: Basic admin profile response without related entity data

#### Core Properties

**Administrative Role Flags**:
```typescript
@ApiProperty({
  description: '루트 관리자 프로필 여부 true 면 루트 관리자.',
  required: true,
  nullable: false,
})
isAdmin: boolean;

@ApiProperty({
  description: '세일즈 매니저 프로필 여부 true 면 세일즈 매니저.',
  required: true,
  nullable: false,
})
isSalesManger: boolean;
```

**Contact Information**:
```typescript
@ApiProperty({
  description: '전화번호',
  required: true,
  nullable: false,
})
phone: string;

@ApiProperty({
  description: '유저 locale',
  required: false,
  nullable: false,
})
locale: ValidatorJS.MobilePhoneLocale;

@ApiProperty({
  description: 'email',
  required: true,
  nullable: false,
})
email: string | null;
```

**Address Information**:
```typescript
@ApiProperty({
  description: '주소',
  required: false,
  nullable: true,
})
address?: string | null;

@ApiProperty({
  description: '주소 상세',
  required: false,
  nullable: true,
})
addressDetail?: string | null;
```

**Profile Details**:
```typescript
@ApiProperty({
  description: '이름',
  required: false,
  nullable: true,
})
name?: string | null;

@ApiProperty({
  description: '국적',
  required: false,
  nullable: true,
})
nationality?: string | null;

@ApiProperty({
  description: '대표 업종',
  required: false,
  nullable: true,
})
representativeIndustry?: string | null;
```

**Sales Management**:
```typescript
@ApiProperty({
  description: '세일즈 파트너 회사 이름. 루트 관리자면 없다.',
  required: false,
  nullable: true,
})
salesPartnerCompanyName?: string | null;
```

**Account Control**:
```typescript
@ApiProperty({
  description: '관리자 혹은 세일즈 매니저 계정의 사용 중지 여부. true 면 사용중지 됨. 기본 값은 false',
  required: true,
  nullable: false,
})
isBlock: boolean;

@ApiProperty({
  description: '프로필 소유 계정 UUID(FK)',
  required: false,
  nullable: true,
})
userUUID: string | null;
```

### AdminProfileWithUserResponse

**Purpose**: Extended admin profile response including related User and ReferralCode data

#### Additional Properties

**Related User Data**:
```typescript
@ApiProperty({
  description: '프로필 소유 계정 UUID(FK)',
  required: false,
  nullable: true,
  type: () => UserDefaultSuccessResponse,
})
owner?: UserDefaultSuccessResponse | null;
```

**Referral Code Integration**:
```typescript
@ApiProperty({
  description: '프로필 소유 계정에 등록된 추천코드 데이터.',
  required: false,
  nullable: true,
  type: () => ReferralCodeDefaultResponse,
})
referralCode?: ReferralCodeDefaultResponse;
```

## Business Logic and Rules

### Response Type Selection

1. **AdminProfileDefaultResponse**
   - Used for basic admin profile queries
   - Lightweight response for list operations
   - Minimal data transfer for performance

2. **AdminProfileWithUserResponse**
   - Used for detailed admin profile views
   - Includes owner user information
   - Includes associated referral code data
   - Preferred for profile management interfaces

### Data Exposure Rules

**Public Information**:
- Administrative role flags (isAdmin, isSalesManger)
- Basic contact information (phone, email)
- Business information (salesPartnerCompanyName, representativeIndustry)

**Protected Information**:
- Detailed address information (optional exposure)
- Account status (isBlock) - admin-only access
- User UUID relationships - internal system use

**Related Data Inclusion**:
- Owner user data only when explicitly requested
- Referral code data for sales manager context
- Lazy loading pattern for performance optimization

### Swagger Documentation Strategy

**Comprehensive API Documentation**:
- All properties include Korean descriptions for Korean-speaking developers
- Required/nullable flags clearly specified
- Type references for complex nested objects
- Business context provided in descriptions

## Dependencies

### Internal Dependencies
- `../../../base/responseBaseClass` - Base response structure
- `../../users/responses/user.success.response` - User response types
- `../../referral-codes/responses/referral-code.success.response` - Referral code responses

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `validator` - Phone locale type definitions

## Integration Points

### API Controller Integration
- Used by AdminProfilesController for response typing
- Enables TypeScript type safety in endpoint implementations
- Supports automatic Swagger documentation generation

### Service Layer Integration
- AdminProfilesService returns these response types
- Data transformation from entity to response format
- Supports both basic and detailed response variants

### Frontend Integration
- Provides TypeScript interfaces for frontend consumption
- Consistent data structure for admin management interfaces
- Supports role-based UI rendering based on flags

## Technical Specifications

### Response Format Examples

**Basic Admin Profile Response**:
```json
{
  "id": 1,
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "isAdmin": true,
  "isSalesManger": false,
  "phone": "+82-10-1234-5678",
  "locale": "ko-KR",
  "email": "admin@hongtong.co.kr",
  "address": "서울특별시 강남구",
  "addressDetail": "테헤란로 123",
  "name": "홍길동",
  "nationality": "대한민국",
  "representativeIndustry": "건설업",
  "salesPartnerCompanyName": null,
  "isBlock": false,
  "userUUID": "660e8400-e29b-41d4-a716-446655440001",
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T09:00:00.000Z",
  "deletedAt": null
}
```

**Extended Admin Profile Response**:
```json
{
  // ... all fields from basic response
  "owner": {
    "id": 1,
    "uuid": "660e8400-e29b-41d4-a716-446655440001",
    "phone": "+82-10-1234-5678",
    "status": "ACTIVE",
    // ... other user fields
  },
  "referralCode": {
    "id": 1,
    "uuid": "770e8400-e29b-41d4-a716-446655440002",
    "code": "ADMIN123",
    "type": "ADMIN_GENERATED",
    // ... other referral fields
  }
}
```

### TypeScript Type Definitions
- **Strict Typing**: All properties strictly typed with null checks
- **Optional Fields**: Proper optional vs required field distinction
- **Nested Types**: Type-safe references to related response objects
- **Generic Base**: Inherits standard fields from BaseParanoidResponse

## Reconstruction Guidelines

### Adding New Response Properties
1. **Entity Alignment**: Ensure response matches entity structure
2. **Documentation**: Add comprehensive @ApiProperty decorators
3. **Null Safety**: Properly handle nullable vs optional fields
4. **Inheritance**: Consider whether to extend existing or create new response class

### Response Type Strategy
1. **Basic Response**: For lightweight operations and lists
2. **Extended Response**: For detailed views with related data
3. **Specialized Response**: For specific use cases or transformations
4. **Versioning**: Consider API versioning for breaking changes

### Performance Considerations
- Use basic response for list endpoints
- Use extended response only when related data is needed
- Consider pagination for large admin profile lists
- Implement caching for frequently accessed admin data

### Security Guidelines
- Never expose sensitive data in response types
- Implement field-level access control in service layer
- Audit log access to admin profile information
- Validate response data before serialization

---

**Domain Context**: Administrative user management in construction site management system  
**Technical Pattern**: Hierarchical response classes with Swagger documentation  
**Business Impact**: Enables consistent and documented API responses for admin management interfaces