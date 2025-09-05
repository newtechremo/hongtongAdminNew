# Referral Codes Responses Documentation

## Component Overview

**Path**: `./src/handler/referral-codes/responses`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Domain**: Referral Management  
**Purpose**: Defines API response DTOs for referral code operations

## Technical Architecture

### Files in Component
- `delete-referral-code.success.response.ts` - Delete operation response
- `get-referral-code-list.success.response.ts` - List retrieval responses
- `issue-referral-code.success.response.ts` - Code creation response
- `referral-code.success.response.ts` - Base response definitions

### Structure
```
src/handler/referral-codes/responses/
├── delete-referral-code.success.response.ts
├── get-referral-code-list.success.response.ts
├── issue-referral-code.success.response.ts
└── referral-code.success.response.ts
```

## Core Implementation

### Base Response Classes

#### ReferralCodeDefaultResponse
**File**: `referral-code.success.response.ts`

Core referral code response structure:
```typescript
export class ReferralCodeDefaultResponse {
  uuid: string;                    // Referral code identifier
  code: string;                    // Actual code value
  isDiscarded: boolean;            // Disposal status
  isRegister: boolean;             // Registration status
  expiredAt: Date;                 // Expiration date
  createdAt: Date;                 // Creation timestamp
  updatedAt: Date;                 // Last update timestamp
  deletedAt: Date | null;          // Deletion timestamp (soft delete)
  issuerUUID: string;              // Code issuer UUID
  ownerUUID?: string | null;       // Code owner UUID (sales manager)
  tongPlaceUUID?: string | null;   // Associated TongPlace UUID
  contractorUUID: string | null;   // Associated Contractor UUID
}
```

#### Registration Response Base
```typescript
export class ReferralCodeRegisterBaseResponse {
  referralCodeUUID: string;        // Reference to main code
  createdAt: Date;                 // Usage timestamp
  updatedAt: Date;                 // Last update
  deletedAt: Date | null;          // Deletion timestamp
}
```

### Specialized Response Classes

#### TongPlace Registration Response
```typescript
export class ReferralCodeRegisterTongPlaceDefaultResponse extends ReferralCodeRegisterBaseResponse {
  tongPlaceUUID: string;           // Associated TongPlace UUID
}
```

#### Contractor Registration Response
```typescript
export class ReferralCodeRegisterContractorDefaultResponse extends ReferralCodeRegisterBaseResponse {
  contractorUUID: string;          // Associated Contractor UUID
}
```

### Operation-Specific Responses

#### Delete Operation Response
**File**: `delete-referral-code.success.response.ts`

```typescript
export class DeleteReferralCodeSuccessResponse {
  isSuccess: boolean;              // Operation success status
}
```

#### Issue Operation Response
**File**: `issue-referral-code.success.response.ts`

```typescript
export class IssueReferralCodeSuccessResponse {
  referralCode: ReferralCodeDefaultResponse;  // Created referral code
}
```

#### List Retrieval Responses
**File**: `get-referral-code-list.success.response.ts`

##### Full Relations List Response
```typescript
export class GetReferralCodeListWithAllRelationsItemResponse extends ReferralCodeDefaultResponse {
  issuer: UserDefaultSuccessResponse;          // Code issuer details
  owner: UserDefaultSuccessResponse;           // Code owner details
  tongPlace: TongPlaceDefaultSuccessResponse;  // Associated TongPlace
  contractor: ContractorDefaultSuccessResponse; // Associated Contractor
}

export class GetReferralCodeListSuccessResponse {
  list: GetReferralCodeListWithAllRelationsItemResponse[];
  totalCount: number;
}
```

##### Registration Usage List Response
```typescript
export class GetReferralCodeRegisterCodeListSuccessResponse {
  list: GetReferralCodeRegisterTongPlaceListWithAllRelationsItemResponse[] | 
        GetReferralCodeRegisterContractorListWithAllRelationsItemResponse[];
  totalCount: number;
}
```

## Dependencies

### Internal Dependencies
- `../../users/responses/user.success.response` - User response types
- `../../tong-places/responses/tong-place.success.response` - TongPlace responses
- `../../contractors/responses/contractor.success.response` - Contractor responses

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `@nestjs/swagger/getSchemaPath` - Schema reference utilities

## Business Logic

### Response Type Hierarchy
1. **Base Responses**: Core referral code data structure
2. **Registration Responses**: Track code usage by entities
3. **Operation Responses**: Specific API operation results
4. **List Responses**: Paginated collection results

### Data Relationships
- **Issuer**: Admin user who created the code
- **Owner**: Sales manager assigned to the code
- **TongPlace**: Construction site using the code
- **Contractor**: Individual contractor using the code

### Status Management
- `isDiscarded`: Marks codes as disposed/invalid
- `isRegister`: Indicates if code has been used
- `deletedAt`: Soft delete timestamp for audit trail

## Integration Points

### API Endpoints
- `GET /referral-codes` - Returns `GetReferralCodeListSuccessResponse`
- `POST /referral-codes` - Returns `IssueReferralCodeSuccessResponse`
- `DELETE /referral-codes/{uuid}` - Returns `DeleteReferralCodeSuccessResponse`
- `GET /referral-codes/usage` - Returns `GetReferralCodeRegisterCodeListSuccessResponse`

### Related Components
- `referral-codes/dto/` - Input validation DTOs
- `referral-codes/entities/` - Database entity definitions
- `referral-codes/enum/` - Enumeration constants
- `users/responses/` - User response integration
- `tong-places/responses/` - TongPlace response integration
- `contractors/responses/` - Contractor response integration

### Swagger Documentation
All response classes use `@ApiProperty` decorators for:
- Field descriptions in Korean
- Required/optional field marking
- Null value handling
- Type references and schema paths

## Technical Specifications

### Data Types
- **UUID Fields**: String identifiers for entities
- **Boolean Fields**: Status flags and operation results
- **Date Fields**: Timestamps with timezone support
- **Nested Objects**: Related entity response structures

### Schema References
Uses `getSchemaPath()` for union type documentation:
```typescript
oneOf: [
  { $ref: getSchemaPath('TongPlaceResponse') },
  { $ref: getSchemaPath('ContractorResponse') }
]
```

### Performance Characteristics
- **Response Size**: Varies by included relations
- **Serialization**: Standard JSON serialization
- **Caching**: Suitable for response caching
- **Pagination**: Supports totalCount for large datasets

## Reconstruction Guidelines

### File Recreation Steps

1. **Create base response file**:
   ```bash
   touch src/handler/referral-codes/responses/referral-code.success.response.ts
   ```

2. **Define core response class**:
   ```typescript
   export class ReferralCodeDefaultResponse {
     @ApiProperty({ description: '추천코드 식별자' })
     uuid: string;
     
     @ApiProperty({ description: '추천코드 코드 값' })
     code: string;
     
     // ... other properties
   }
   ```

3. **Create operation-specific responses**:
   ```typescript
   export class DeleteReferralCodeSuccessResponse {
     @ApiProperty({ description: '삭제 성공 여부' })
     isSuccess: boolean;
   }
   ```

4. **Add list response with relations**:
   ```typescript
   export class GetReferralCodeListSuccessResponse {
     @ApiProperty({ type: [ReferralCodeDefaultResponse] })
     list: ReferralCodeDefaultResponse[];
     
     @ApiProperty({ description: '총 개수' })
     totalCount: number;
   }
   ```

### Integration Requirements
1. Import related response types from other modules
2. Use consistent `@ApiProperty` decorators
3. Implement proper inheritance hierarchy
4. Add union type support for polymorphic responses

### Testing Strategy
- Unit tests for response serialization
- Integration tests with API endpoints
- Swagger documentation validation
- Type safety verification

## Domain Context

Within the referral management system, these response classes provide:
- Standardized API response formats
- Type-safe data contracts
- Comprehensive field documentation
- Relationship data inclusion
- Audit trail information

The responses support both basic referral code operations and complex queries with full relationship data, enabling flexible client applications and comprehensive reporting capabilities.