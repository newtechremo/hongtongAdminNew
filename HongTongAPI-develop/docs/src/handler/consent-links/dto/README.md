# Consent Links - DTOs

## Component Overview

**Path**: `./src/handler/consent-links/dto`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

This folder contains Data Transfer Objects (DTOs) for the consent links system, which manages the creation and tracking of consent links sent to new users via SMS for onboarding and registration purposes.

## Purpose and Context

The DTOs in this folder define the data structures for:
- **Consent Link Creation**: Creating consent links for new user registration
- **Consent Link Updates**: Modifying consent link states and properties
- **User Onboarding**: Supporting the new user registration flow via SMS links
- **Bulk Operations**: Managing multiple consent links in batch operations

This is part of the user onboarding system that sends SMS links to new users for registration, profile setup, and initial workplace access.

## Technical Architecture

### File Structure
```
dto/
├── create-consent-link.dto.ts    # Creation DTO with validation
└── update-consent-link.dto.ts    # Update DTO (partial type)
```

### Dependencies
- **Internal**: 
  - `users/dto/create-user-with-short-url.dto.ts`
  - `consent-links/enum/consent-link.enum.ts`
  - NestJS validation decorators
- **External**: 
  - `class-validator` for validation
  - `@nestjs/swagger` for API documentation

## Core Implementation Details

### 1. CreateConsentLinkDto

**Purpose**: Defines the structure for creating new consent links

```typescript
export class CreateConsentLinkDto {
  // Array of users to create consent links for
  @ApiProperty({
    description: 'Short URL 전송에 사용된 파라미터 리스트.',
    type: () => Array<CreateUserWithShortURL>,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  createUserWithShortURLList: Array<CreateUserWithShortURL>;

  // Consent link state
  @ApiProperty({
    description: '메시지 전송에 대한 상태. 전송 성공부터 만료까지.',
    default: ConsentLinkStateEnum.SENDING,
  })
  @IsEnum(ConsentLinkStateEnum)
  state: ConsentLinkStateEnum;

  // State index for searching
  @ApiProperty({
    description: '메시지 전송에 대한 상태. 검색용 인덱스. 전송 성공부터 만료까지 0 ~ 3 존재.',
    default: ConsentLinkStateEnumIndex.SENDING,
  })
  @IsEnum(ConsentLinkStateEnumIndex)
  stateIndex: ConsentLinkStateEnumIndex;
}
```

**Key Features**:
- **Bulk Creation**: Supports creating multiple consent links at once
- **State Management**: Tracks link states from sending to expiration
- **Search Optimization**: Includes indexed state for efficient querying
- **Validation**: Comprehensive validation with minimum array size requirement

### 2. UpdateConsentLinkDto

**Purpose**: Defines the structure for updating existing consent links

```typescript
export class UpdateConsentLinkDto extends PartialType(CreateConsentLinkDto) {}
```

**Key Features**:
- **Partial Update**: All fields from CreateConsentLinkDto are optional
- **Type Safety**: Maintains type safety through PartialType utility
- **Flexible Updates**: Allows updating specific fields without affecting others

## Business Logic and Rules

### Consent Link States
Based on `ConsentLinkStateEnum`:

1. **SENDING** (0): Link is being sent via SMS
2. **ARRIVED** (1): User received and clicked the link
3. **SENDING_FAILURE** (2): SMS sending failed
4. **EXPIRED** (3): Link expired or user didn't respond

### Validation Rules
- **Array Validation**: Must contain at least one user entry
- **State Validation**: Must be a valid ConsentLinkStateEnum value
- **Index Validation**: Must be a valid ConsentLinkStateEnumIndex value
- **Nested Validation**: Each user entry must pass CreateUserWithShortURL validation

### User Registration Flow
1. Admin creates consent link for new users
2. System generates short URLs for each user
3. SMS messages sent with personalized links
4. Users click links to begin registration process
5. System tracks link status and user progression

## Integration Points

### With CreateUserWithShortURL
Each consent link contains an array of `CreateUserWithShortURL` objects with:
- **Company Information**: Affiliated company type and details
- **User Details**: Name, phone, birth date, gender, nationality
- **Workplace Assignment**: Team, job title, and workplace UUID
- **Permissions**: User role and access levels
- **Attendance**: Immediate or future attendance approval

### With Consent Link Entity
DTOs map to the `ConsentLink` entity with:
- **State Tracking**: Maps to entity state fields
- **User Relationships**: Links to User, Team, JobTitle entities
- **Company Relationships**: Links to Contractor, PartnerCompany, TongPlace

### With SMS System
- **Short URL Generation**: Creates personalized registration URLs
- **SMS Delivery**: Tracks message delivery status
- **Link Expiration**: Manages link lifecycle and timeouts

## Technical Specifications

### API Validation
- **Array Minimum**: At least 1 user required for bulk operations
- **Nested Validation**: Each user entry validated individually
- **Enum Validation**: State values strictly validated against enum
- **Type Safety**: All fields properly typed with TypeScript

### State Management
- **Dual Tracking**: Both enum and index for different use cases
- **Search Optimization**: Index values (0-3) for efficient database queries
- **Human Readable**: Enum values for logging and debugging

### Error Handling
- **Validation Errors**: Detailed field-level validation messages
- **Bulk Operation Errors**: Individual user validation failures
- **State Transition Errors**: Invalid state change attempts

## Development Notes

### Usage Patterns
```typescript
// Creating consent links for multiple users
const createDto: CreateConsentLinkDto = {
  createUserWithShortURLList: [
    {
      affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
      name: "홍길동",
      phone: "+82101234567",
      // ... other user details
    }
  ],
  state: ConsentLinkStateEnum.SENDING,
  stateIndex: ConsentLinkStateEnumIndex.SENDING
};

// Updating consent link state
const updateDto: UpdateConsentLinkDto = {
  state: ConsentLinkStateEnum.ARRIVED,
  stateIndex: ConsentLinkStateEnumIndex.ARRIVED
};
```

### Validation Decorators
- `@IsArray()`: Ensures array type
- `@ArrayMinSize(1)`: Minimum one user required
- `@ValidateNested({ each: true })`: Validates each array element
- `@IsEnum()`: Validates against enum values

### API Documentation
- Comprehensive Swagger documentation
- Korean descriptions for business context
- Default values specified for optional fields
- Type information for complex nested objects

## Reconstruction Guidelines

### Essential Components
1. **CreateConsentLinkDto**: Core creation structure
2. **UpdateConsentLinkDto**: Partial update capability
3. **Validation Rules**: Comprehensive field validation
4. **State Management**: Proper state tracking

### Key Dependencies
- `CreateUserWithShortURL` from users module
- `ConsentLinkStateEnum` and `ConsentLinkStateEnumIndex`
- NestJS validation and Swagger decorators

### Implementation Steps
1. Define basic DTO structure for creation and updates
2. Add validation decorators for all fields
3. Implement nested validation for user arrays
4. Add Swagger documentation with Korean descriptions
5. Create partial type for updates using PartialType
6. Test bulk operations and validation scenarios

### Testing Considerations
- Test array validation with empty arrays
- Test nested object validation
- Test state enum validation
- Test partial update scenarios
- Test bulk operation validation

---

**Domain**: User Onboarding & Registration  
**Related Terms**: 동의서링크, 신규사용자등록, 문자발송, 대량등록  
**External Dependencies**: class-validator, @nestjs/swagger  
**Last Updated**: Component analysis based on current implementation