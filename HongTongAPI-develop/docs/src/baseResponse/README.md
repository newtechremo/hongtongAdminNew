# Base Response Component Documentation

## Component Overview

**Path**: `./src/baseResponse`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**Purpose**: Standardized API error response DTOs for consistent error handling

The `baseResponse` component provides a comprehensive set of standardized error response classes that implement the OpenAPI specification for consistent API error handling across the entire HongTong application.

## Architecture and Structure

### Technical Architecture
- **Framework**: NestJS with Swagger/OpenAPI integration
- **Pattern**: DTO (Data Transfer Object) pattern for API responses
- **Documentation**: Self-documenting using `@ApiProperty` decorators
- **Utilities**: Leverages markdown utilities for rich documentation generation

### Directory Structure
```
src/baseResponse/
├── ServiceUnavailableResponse.ts    # 503 Service Unavailable responses
├── badRequestResponse.ts            # 400 Bad Request responses  
├── conflictResponse.ts              # 409 Conflict responses
├── forbiddenRequestResponse.ts      # 403 Forbidden responses
├── internalServerRequestResponse.ts # 500 Internal Server Error responses
├── tooManyRequestResponse.ts        # 429 Too Many Requests responses
└── unAuthorizationResponse.ts       # 401 Unauthorized responses
```

## Core Implementation Details

### 1. BadRequestResponse (`badRequestResponse.ts`)

**Purpose**: Handles 400 Bad Request errors from parameter validation and JWT token issues.

**Key Features**:
- **Multi-context error handling**: Parameter validation vs JWT token errors
- **Token type identification**: ADMIN, COMMON_MEMBER, CONTRACTOR, PARTNER_COMPANY, TEAM
- **Specific JWT error mapping**: Excludes TokenExpiredError, handles Invalid JWT, NBF JWT, etc.

**Implementation**:
```typescript
export class BadRequestResponse {
  @ApiProperty({
    description: `${BadRequestException.name} 발생 이유 나타내는 메시지...`,
    required: true,
    nullable: false,
  })
  message: string;

  @ApiProperty({
    description: `토큰의 종류...`,
    required: false,
    nullable: true,
  })
  type?: string;
}
```

### 2. UnAuthorizationResponse (`unAuthorizationResponse.ts`)

**Purpose**: Handles 401 Unauthorized errors for token expiration and authentication failures.

**Key Features**:
- **Token refresh guidance**: Indicates when refresh is needed vs re-login required
- **Status code integration**: Uses `ErrorResponseStatusEnum` for detailed error codes
- **User type differentiation**: Provides specific guidance per user role

### 3. ForbiddenRequestResponse (`forbiddenRequestResponse.ts`)

**Purpose**: Handles 403 Forbidden errors for authorization and resource access issues.

**Key Features**:
- **Device permission validation**: Handles device approval status (expired, not started, invalid)
- **Status-based error handling**: Uses `ErrorResponseStatusEnum` for granular control
- **Resource access control**: Prevents unauthorized resource access

**Special Status Handling**:
- `DELETED` and `RECOVERED` statuses prevent refresh requests
- Device token validation with approval period checks

### 4. ConflictResponse (`conflictResponse.ts`)

**Purpose**: Handles 409 Conflict errors for unique constraint violations.

**Implementation**: Simplest response type with only message field for database uniqueness conflicts.

### 5. TooManyRequestResponse (`tooManyRequestResponse.ts`)

**Purpose**: Handles 429 Too Many Requests errors for rate limiting and resource exhaustion.

**Key Features**:
- **Database lock handling**: Manages DB lock situations
- **Rate limiting**: API request frequency control
- **Resource quota enforcement**: Team creation limits and other quotas

### 6. InternalServerRequestResponse (`internalServerRequestResponse.ts`)

**Purpose**: Handles 500 Internal Server Error responses for unhandled system errors.

**Key Features**:
- **Database error handling**: DB errors excluding locks
- **Token-specific context**: User lookup failures during guard processing
- **Unhandled error fallback**: Catches system-level exceptions

### 7. ServiceUnavailableResponse (`ServiceUnavailableResponse.ts`)

**Purpose**: Handles 503 Service Unavailable errors for maintenance and system operations.

**Key Features**:
- **Maintenance mode handling**: Server inspection and hotfixes
- **Status information**: Detailed server status with estimated completion time
- **Rich documentation**: Includes status field descriptions in API docs

**Status Fields Documentation**:
```typescript
const docsParam = {
  childStatusHistoryList: '연결 status(점검 연장등)',
  closedAt: 'status 닫힌시간',
  createdAt: 'status 생성시간',
  // ... comprehensive status field definitions
};
```

## Dependencies

### Internal Dependencies
- `../utils/MarkDownUtils`: Utilities for generating GitHub Flavored Markdown tables
- `../utils/EnumUtil`: Enum processing utilities
- `../enums/ErrorResponseTypeEnum`: Error type enumeration
- `../enums/ErrorResponseStatusEnum`: Error status enumeration

### External Dependencies
- `@nestjs/swagger`: API documentation framework
- `@nestjs/common`: NestJS exception classes

## Business Logic and Rules

### Error Classification Matrix

| HTTP Status | Class | Use Case | Token Type Support |
|------------|-------|----------|-------------------|
| 400 | BadRequestResponse | Parameter validation, JWT errors | All user types |
| 401 | UnAuthorizationResponse | Token expiration, authentication | All user types |
| 403 | ForbiddenRequestResponse | Resource access, device approval | All user types |
| 409 | ConflictResponse | Unique constraint violations | N/A |
| 429 | TooManyRequestResponse | Rate limiting, resource quotas | Contextual |
| 500 | InternalServerRequestResponse | System errors, DB issues | All user types |
| 503 | ServiceUnavailableResponse | Maintenance, server operations | System-wide |

### Token Type System

All responses support five user types:
1. **ADMIN**: Backend office administrators
2. **COMMON_MEMBER**: Regular system users
3. **CONTRACTOR**: Individual construction workers
4. **PARTNER_COMPANY**: Partner company users
5. **TEAM**: Team-level users

### Error Status Codes

Uses `ErrorResponseStatusEnum` for granular error classification:
- **EXCEEDED_LIMIT**: Resource quota exceeded
- **DELETED**: Resource has been deleted
- **RECOVERED**: Resource has been recovered
- **Additional statuses**: Defined in ErrorResponseStatusEnum

## Integration Points

### 1. Guard System Integration
- All responses integrate with NestJS guard system
- Token validation occurs at guard level
- Device approval status checked in guards

### 2. Exception Filter Integration
- Standard NestJS exception handling
- Consistent error response formatting
- Automatic status code mapping

### 3. Swagger Documentation Integration
- Rich API documentation with markdown tables
- Enum value documentation
- Context-specific error descriptions

## Technical Specifications

### Documentation Generation Features
- **GitHub Flavored Markdown**: Generated tables for enum values
- **Line breaks**: Proper formatting in API docs
- **Contextual descriptions**: Error-specific guidance
- **Interactive documentation**: Swagger UI integration

### Validation Features
- **Required field validation**: All message fields required
- **Optional context**: Type and status fields optional
- **Nullable handling**: Explicit null value support

### Pattern Consistency
- All classes follow identical naming convention
- Consistent `@ApiProperty` decorator usage
- Uniform error message structure
- Standardized optional field handling

## Reconstruction Guidelines

### Adding New Error Response Types

1. **Create new response class**:
```typescript
export class NewErrorResponse {
  @ApiProperty({
    description: `Detailed description with context`,
    required: true,
    nullable: false,
  })
  message: string;
}
```

2. **Add token type support** (if applicable):
```typescript
@ApiProperty({
  description: `Token type documentation with table`,
  required: false,
  nullable: true,
})
type?: string;
```

3. **Include enum integration** (if using status codes):
```typescript
import { ErrorResponseStatusEnum } from '../enums/ErrorResponseStatusEnum';
import { getKenAndValueArrayFromEnum } from '../utils/EnumUtil';
```

4. **Generate documentation tables**:
```typescript
${generateGFMTable([
  ['value', 'description'],
  ...getKenAndValueArrayFromEnum(SomeEnum)
])}
```

### Best Practices

1. **Documentation consistency**: Use Korean descriptions for business context
2. **Table generation**: Leverage markdown utilities for enum documentation
3. **Token type mapping**: Include all five user types where applicable
4. **Error context**: Provide clear guidance for client-side error handling
5. **Status code integration**: Use appropriate HTTP status codes

### Error Response Strategy

1. **Graceful degradation**: Provide fallback responses for unknown errors
2. **Client guidance**: Clear instructions for refresh vs re-login scenarios
3. **Context preservation**: Maintain user context through error responses
4. **Documentation completeness**: Ensure all error scenarios are documented

## Performance Considerations

- **Minimal overhead**: Simple DTO classes with no complex logic
- **Documentation caching**: Swagger generates docs at build time
- **Memory efficiency**: No state management in response classes
- **Fast serialization**: Standard JSON serialization through NestJS

## Security Considerations

- **Information disclosure**: Careful balance of error detail vs security
- **Token type exposure**: Safe to expose user type for client routing
- **Error message sanitization**: No sensitive data in error messages
- **Attack vector mitigation**: Rate limiting responses prevent abuse

---

**Integration with System Architecture**: This component implements the standardized error handling strategy outlined in the system patterns, providing consistent API responses across all 67 business domain modules. It serves as the foundation for reliable error communication between the NestJS backend and client applications.

✅ **Created documentation**: `./docs/src/baseResponse/README.md`