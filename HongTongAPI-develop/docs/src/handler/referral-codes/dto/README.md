# Referral Codes DTO Documentation

## Overview

The `/src/handler/referral-codes/dto` folder contains Data Transfer Objects for the referral codes system. This P2 priority supporting functionality provides comprehensive API interfaces for managing promotional referral codes used in user acquisition and marketing campaigns.

## Architecture

### Component Structure
```
dto/
├── discard-code.dto.ts    # Discard (soft delete) referral code
├── get-code.dto.ts        # Query and retrieve referral codes
├── issue-code.dto.ts      # Create new referral codes
├── register-code.dto.ts   # Register codes to TongPlaces/Contractors
├── remove-code.dto.ts     # Remove (hard delete) referral codes
└── update-code.dto.ts     # Update existing referral codes
```

### Priority Classification
- **Priority Level**: P2 (Supporting functionality)
- **Domain**: Marketing and User Acquisition
- **Business Context**: Referral-based user onboarding system

## Technical Implementation

### 1. Discard Code DTO (discard-code.dto.ts)

#### Purpose
Handles soft deletion of referral codes, marking them as discarded while preserving audit trail.

#### Key Classes
```typescript
export class DiscardCodeParamsDto {
  @ApiProperty({
    description: '폐기될 추천코드 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  referralCodeUUID: string;
}

export class DiscardCodeDto extends DiscardCodeParamsDto {
  // Inherits all validation from parent
}
```

#### Business Rules
- **Soft Deletion**: Preserves referral code history
- **UUID Validation**: Ensures valid referral code references
- **Audit Trail**: Maintains records for analytics

### 2. Get Code DTO (get-code.dto.ts)

#### Purpose
Provides flexible querying capabilities for referral codes with pagination and filtering.

#### Key Classes

##### GetCodeListQueryDto
```typescript
export class GetCodeListQueryDto extends PageNation {
  @ApiProperty({
    description: '사용한 코드 조건. true 면 사용한 코드만 false 면 사용안한 코드만',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBooleanString()
  isUse?: boolean;

  @ApiProperty({
    description: '검색 키워드(코드). 없거나 empty string 이면 전체 검색',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  keyword?: string;
}
```

##### GetCodeListFromSalesManagerQueryDto
```typescript
export class GetCodeListFromSalesManagerQueryDto extends GetCodeListQueryDto {
  @ApiProperty({
    description: 'Sales Manager 본인 코드 사용 리스트(현장=TongPlace, 시공사=Contractor)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsIn(['TongPlace', 'Contractor'])
  @IsString()
  category?: 'TongPlace' | 'Contractor';
}
```

#### Advanced Features
- **Pagination**: Inherits from `PageNation` base class
- **Filtering**: By usage status and keyword search
- **Role-Based**: Special handling for Sales Manager users
- **Service Injection**: Includes service dependencies for complex queries

### 3. Issue Code DTO (issue-code.dto.ts)

#### Purpose
Handles creation of new referral codes with flexible expiration settings and association options.

#### Key Classes

##### IssueCodeExpiredDto
```typescript
export class IssueCodeExpiredDto {
  @ApiProperty({
    description: `만료시간 값(정수형) 1 보다는 커야한다. offset 에 따라 달라진다.
    사용 가능한 offset 은 아래 표를 참고한다.
    ${generateGFMTable([
      ['키', '값 '],
      ...getKenAndValueArrayFromEnum(REFERRAL_CODE_EXPIRED_OFFSET_ENUM),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @IsInt()
  expiredValue: number;

  @IsIn(getKeysFromEnum(REFERRAL_CODE_EXPIRED_OFFSET_ENUM))
  offset: ReferralCodeExpiredOffsetEnumType;
}
```

##### IssueCodeBodyDto
```typescript
export class IssueCodeBodyDto {
  @ApiProperty({
    description: `발행 code 문자열. 최소 ${REFERRAL_CODE_MIN_LENGTH} 자 이상 최대 ${REFERRAL_CODE_MAX_LENGTH} 자 이내로 중복은 있을 수 없다.
    또한 이모지 사용하지 않도록 주의하도록 한다. NFC 정규화 함.`,
    required: true,
    nullable: false,
  })
  @MinLength(REFERRAL_CODE_MIN_LENGTH)
  @MaxLength(REFERRAL_CODE_MAX_LENGTH)
  @IsString()
  code: string;

  @IsOptional()
  @IsUUID(4)
  ownerUUID?: string;

  @IsOptional()
  @IsUUID(4)
  tongPlaceUUID?: string;

  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;

  @Type(() => IssueCodeExpiredDto)
  @IsOptional()
  @ValidateNested()
  expiredParams?: IssueCodeExpiredDto;
}
```

#### Business Rules
- **Code Uniqueness**: Enforced at database level
- **NFC Normalization**: Prevents Unicode issues
- **Flexible Expiration**: Day, week, month, year offsets
- **Optional Associations**: Can be linked to TongPlace or Contractor
- **Default Expiration**: 1 day if not specified

### 4. Register Code DTO (register-code.dto.ts)

#### Purpose
Handles registration of referral codes to specific TongPlaces or Contractors.

#### Key Classes

##### RegisterReferralCodeBaseDto
```typescript
export class RegisterReferralCodeBaseDto {
  @ApiProperty({
    description: '등록될 추천코드 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  referralCodeUUID: string;
}
```

##### RegisterReferralCodeToTongPlaceBodyDto
```typescript
export class RegisterReferralCodeToTongPlaceBodyDto extends RegisterReferralCodeBaseDto {
  @ApiProperty({
    description: '등록될 현장 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}
```

##### RegisterReferralCodeToContractorBodyDto
```typescript
export class RegisterReferralCodeToContractorBodyDto extends RegisterReferralCodeBaseDto {
  @ApiProperty({
    description: '등록될 현장 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}
```

#### Advanced Service Integration
- **Service Injection**: DTOs include service dependencies
- **Validation Chain**: Multi-level validation for referral codes and targets
- **Relationship Management**: Links codes to specific business entities

### 5. Remove Code DTO (remove-code.dto.ts)

#### Purpose
Handles hard deletion of referral codes (permanent removal).

#### Key Classes
```typescript
export class RemoveCodeDtoParamsDto extends DiscardCodeParamsDto {}

export class RemoveCodeDto extends RemoveCodeDtoParamsDto {
  // Inherits UUID validation from DiscardCodeParamsDto
}
```

#### Business Rules
- **Hard Deletion**: Permanent removal from database
- **Inheritance**: Reuses validation from discard DTO
- **Audit Consideration**: Should be used carefully due to permanent nature

### 6. Update Code DTO (update-code.dto.ts)

#### Purpose
Handles modification of existing referral codes with partial update support.

#### Key Classes
```typescript
export class UpdateReferralCodeBaseDto {
  @IsUUID(4)
  referralCodeUUID: string;

  @IsOptional()
  @MinLength(REFERRAL_CODE_MIN_LENGTH)
  @MaxLength(REFERRAL_CODE_MAX_LENGTH)
  @IsString()
  code?: string;

  @Type(() => IssueCodeExpiredDto)
  @IsOptional()
  @ValidateNested()
  expiredParams?: IssueCodeExpiredDto;

  @IsOptional()
  @IsBooleanString()
  isDiscarded?: boolean;
}
```

#### Business Rules
- **Partial Updates**: All fields except UUID are optional
- **Validation Consistency**: Reuses validation from create DTOs
- **Expiration Management**: Can update expiration settings
- **Discard Toggle**: Can change discard status

## Dependencies

### Internal Dependencies
- `../constants/referral-code-constranints` - Validation constants
- `../enum/referral-code-expired` - Expiration offset enums
- `../../users/constants/user.default-select` - User-related selects
- `../../tong-places/tong-places.service` - TongPlace service integration
- `../../contractors/contractors.service` - Contractor service integration

### External Dependencies
- `@nestjs/swagger` - API documentation
- `class-validator` - Validation decorators
- `class-transformer` - Object transformation
- `../../../base/pageNation` - Pagination base class
- `../../../utils/MarkDownUtils` - Documentation utilities
- `../../../utils/EnumUtil` - Enum utility functions

## Business Logic

### Referral Code Lifecycle
1. **Issue**: Create new codes with expiration settings
2. **Query**: Search and filter codes by various criteria
3. **Register**: Associate codes with TongPlaces or Contractors
4. **Update**: Modify code properties or expiration
5. **Discard**: Soft delete while preserving history
6. **Remove**: Hard delete for permanent cleanup

### Validation Patterns
- **UUID Validation**: All entity references validated as UUIDs
- **String Normalization**: NFC normalization for Unicode safety
- **Length Constraints**: Consistent min/max length validation
- **Enum Validation**: Strict enum value validation for offsets

### Service Integration Patterns
- **Dependency Injection**: Services injected into DTOs for complex operations
- **Validation Chain**: Multi-service validation for business rules
- **Type Safety**: Strong typing throughout the validation pipeline

## Integration Points

### With Other Components
- **Constants**: Uses validation constraints and select objects
- **Entities**: Maps to database entities through validation
- **Services**: Integrated with business logic services
- **Controllers**: Consumed by API endpoints

### Database Integration
- **TypeORM**: Entity relationship validation
- **MySQL**: Referential integrity validation
- **Soft Deletes**: Supports paranoid entity patterns

## Technical Specifications

### Validation Rules
- **Code Length**: 2-768 characters
- **Code Uniqueness**: Enforced at database level
- **UUID Format**: Version 4 UUID validation
- **Expiration**: Positive integer with valid offset enum

### API Patterns
- **Swagger Documentation**: Complete API documentation
- **Validation**: Comprehensive input validation
- **Type Safety**: Strong TypeScript typing
- **Error Handling**: Detailed validation error messages

### Performance Considerations
- **Service Injection**: Minimizes service instantiation overhead
- **Selective Validation**: Only validates required fields
- **Enum Optimization**: Efficient enum validation patterns

## Reconstruction Guidelines

### Adding New DTOs
1. **Inherit from Base**: Use appropriate base classes
2. **Validation**: Add comprehensive validation decorators
3. **Documentation**: Include detailed API documentation
4. **Service Integration**: Inject required services
5. **Testing**: Add corresponding test cases

### Modifying Existing DTOs
1. **Backward Compatibility**: Maintain existing API contracts
2. **Validation Updates**: Update validation rules carefully
3. **Documentation**: Update API documentation
4. **Impact Assessment**: Consider effects on dependent services

### Best Practices
1. **Consistency**: Follow established patterns across DTOs
2. **Validation**: Comprehensive input validation
3. **Documentation**: Clear API documentation
4. **Type Safety**: Strong TypeScript typing
5. **Service Integration**: Proper dependency injection

## Related Documentation
- [Referral Codes Constants Documentation](../constants/README.md)
- [Referral Codes Entities Documentation](../entities/README.md)
- [System Architecture](../../../../../0. SYSTEM_ARCHITECTURE.md)
- [Technical Patterns](../../../../../2. PATTERNS.md)

---

*This documentation follows the P2 analysis level for supporting functionality, focusing on main interfaces and key logic for the referral codes DTO system.*