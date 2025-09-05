# Auth Temporary Authorization Code Entities

## Component Overview

**Path**: `./src/handler/auth-temporary-authorization-code/entities`  
**Type**: Database Entity Layer  
**Priority**: P2 (Supporting functionality)  
**Domain**: Authentication/Authorization  

This module contains the database entity and interface definitions for the temporary authorization code system, which manages time-limited verification codes for two-factor authentication in the HongTong system.

## Purpose

The auth-temporary-authorization-code/entities component provides:
- Database entity definition for temporary authorization codes
- Interface contract for authorization code data structure
- Type-safe access to authentication code properties
- Integration with TypeORM for database operations

## Technical Architecture

### File Structure
```
entities/
├── auth-temporary-authorization-code.entity.ts    # TypeORM entity definition
└── auth-temporary-authorization-code.interface.ts # Interface contract
```

### Core Components

#### 1. AuthTemporaryAuthorizationCode Entity
- **Purpose**: TypeORM entity for database persistence
- **Features**:
  - Extends RemoBaseEntity (UUID, timestamps)
  - Dual-channel support (phone/email)
  - Purpose-based code classification
  - Expiration time management

#### 2. IAuthTemporaryAuthorizationCode Interface
- **Purpose**: Type contract for authorization code data
- **Features**:
  - Defines required and optional fields
  - Ensures type safety across the module
  - Provides abstraction from database implementation

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity with common fields
- `../enum/authorization-purpose.enum` - Purpose enumeration

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `typeorm` - ORM entity decorators and types

## Core Implementation Details

### AuthTemporaryAuthorizationCode Entity

**Base Properties (inherited from RemoBaseEntity):**
- `id`: Primary key (auto-generated)
- `uuid`: Unique identifier (UUID v4)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

**Entity-Specific Properties:**
- `phone` (optional): Mobile number for SMS verification
- `email` (optional): Email address for email verification
- `code` (required): The verification code string
- `purpose` (required): Purpose of the authorization code
- `certifiedAt` (optional): Timestamp when code was verified
- `expired` (required): Expiration timestamp

**Database Configuration:**
- Table name: `auth_temporary_authorization_code` (auto-generated)
- Primary key: `id` (inherited)
- Unique identifier: `uuid` (inherited)
- Indexes: Standard indexes on UUID and timestamps

### Field Specifications

#### phone (VARCHAR, nullable)
- **Type**: String
- **Purpose**: Mobile number that received SMS code
- **Constraints**: Nullable (for email-based codes)
- **Format**: International or local format
- **Usage**: SMS verification channel

#### email (VARCHAR, nullable)
- **Type**: String  
- **Purpose**: Email address that received email code
- **Constraints**: Nullable (for SMS-based codes)
- **Format**: Standard email format
- **Usage**: Email verification channel

#### code (VARCHAR, NOT NULL)
- **Type**: String
- **Purpose**: The actual verification code
- **Constraints**: Non-nullable, required
- **Format**: Alphanumeric string
- **Security**: Should be randomly generated

#### purpose (ENUM, NOT NULL)
- **Type**: AUTHORIZATION_PURPOSE_ENUM
- **Purpose**: Classification of code usage
- **Values**: 
  - `SIGN_UP`: User registration verification
  - `RESET_PASSWORD`: Password reset verification
- **Constraints**: Non-nullable, required

#### certifiedAt (TIMESTAMP, nullable)
- **Type**: Date
- **Purpose**: Timestamp when code was successfully verified
- **Constraints**: Nullable (until verified)
- **Precision**: 6 decimal places for microseconds
- **Usage**: Verification tracking

#### expired (TIMESTAMP, NOT NULL)
- **Type**: Date
- **Purpose**: Expiration deadline for code validity
- **Constraints**: Non-nullable, required
- **Precision**: 6 decimal places for microseconds
- **Usage**: Time-based security enforcement

## Business Logic and Rules

### Channel Selection Rules
- Exactly one of `phone` or `email` must be populated
- Both cannot be null simultaneously
- Both cannot be populated simultaneously
- Channel determines delivery method

### Code Lifecycle Rules
1. **Creation**: Code created with future expiration time
2. **Delivery**: Code sent via SMS or email
3. **Verification**: Code validated against stored value
4. **Certification**: `certifiedAt` timestamp set on success
5. **Expiration**: Code becomes invalid after `expired` time

### Purpose-Based Rules
- **SIGN_UP**: Used for new user registration
- **RESET_PASSWORD**: Used for password recovery
- Purpose determines validation context
- Different purposes may have different expiration times

### Security Rules
- Codes are single-use (implied by certification)
- Time-based expiration prevents replay attacks
- Channel validation prevents cross-channel attacks
- Purpose validation prevents misuse

## Integration Points

### With Service Layer
- Used by `auth-temporary-authorization-code.service.ts`
- CRUD operations via TypeORM repository
- Business logic validation

### With DTO Layer
- Maps to/from `CreateAuthTemporaryAuthorizationCodeDto`
- Maps to/from `UpdateAuthTemporaryAuthorizationCodeDto`
- Provides data for API responses

### With Database Layer
- TypeORM entity for MySQL persistence
- Automatic table creation and migration
- Index optimization for queries

### With Authentication System
- Integrates with user registration flow
- Supports password reset functionality
- Provides verification for sensitive operations

## Technical Specifications

### Database Schema
```sql
CREATE TABLE auth_temporary_authorization_code (
    id INT AUTO_INCREMENT PRIMARY KEY,
    uuid VARCHAR(36) UNIQUE NOT NULL,
    phone VARCHAR(255) NULL,
    email VARCHAR(255) NULL,
    code VARCHAR(255) NOT NULL,
    purpose ENUM('SIGN_UP', 'RESET_PASSWORD') NOT NULL,
    certifiedAt TIMESTAMP(6) NULL,
    expired TIMESTAMP(6) NOT NULL,
    createdAt TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP(6),
    updatedAt TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
);
```

### Swagger Documentation
- All fields documented with `@ApiProperty`
- Type information for API consumers
- Nullable and required field specifications
- Enum value documentation

### TypeORM Configuration
- Entity decorator configuration
- Column type and constraint definitions
- Timestamp precision configuration
- Nullable field handling

## Interface Contract

### IAuthTemporaryAuthorizationCode Interface
```typescript
export interface IAuthTemporaryAuthorizationCode {
  phone?: string;           // Optional phone number
  email?: string;           // Optional email address
  code: string;             // Required verification code
  purpose: AUTHORIZATION_PURPOSE_ENUM;  // Required purpose
  certifiedAt?: Date;       // Optional certification timestamp
  expired: Date;            // Required expiration timestamp
}
```

### Type Safety Benefits
- Compile-time type checking
- IDE autocomplete support
- Refactoring safety
- Documentation through types

## Usage Examples

### Creating a New Code
```typescript
const authCode = new AuthTemporaryAuthorizationCode();
authCode.phone = '01012345678';
authCode.code = '123456';
authCode.purpose = AUTHORIZATION_PURPOSE_ENUM.SIGN_UP;
authCode.expired = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
```

### Verifying a Code
```typescript
const authCode = await repository.findOne({
  where: { 
    phone: '01012345678', 
    code: '123456',
    purpose: AUTHORIZATION_PURPOSE_ENUM.SIGN_UP
  }
});

if (authCode && authCode.expired > new Date()) {
  authCode.certifiedAt = new Date();
  await repository.save(authCode);
}
```

### Email-based Code
```typescript
const authCode = new AuthTemporaryAuthorizationCode();
authCode.email = 'user@example.com';
authCode.code = '654321';
authCode.purpose = AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD;
authCode.expired = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
```

## Query Patterns

### Common Query Operations
```typescript
// Find active code by phone
const activeCode = await repository.findOne({
  where: { 
    phone: phoneNumber, 
    purpose: purpose,
    expired: MoreThan(new Date()),
    certifiedAt: IsNull()
  }
});

// Find expired codes for cleanup
const expiredCodes = await repository.find({
  where: { expired: LessThan(new Date()) }
});

// Find verified codes
const verifiedCodes = await repository.find({
  where: { certifiedAt: Not(IsNull()) }
});
```

## Reconstruction Guidelines

### Setting Up the Entity
1. Ensure base entity is available
2. Configure TypeORM connection
3. Run database migrations
4. Set up repository providers

### Adding New Fields
1. Add field to interface
2. Add field to entity with proper decorators
3. Update database schema
4. Update DTOs and services

### Extending Purpose Types
1. Add new values to enum
2. Update entity documentation
3. Update business logic
4. Test new purpose flows

### Database Optimization
1. Add indexes for common queries
2. Optimize timestamp queries
3. Consider partitioning for large datasets
4. Monitor query performance

## Security Considerations

### Data Protection
- Codes should be hashed or encrypted
- Sensitive data proper handling
- Audit trail for code usage
- Secure deletion of expired codes

### Access Control
- Repository-level access control
- Service-layer validation
- Proper error handling
- Rate limiting integration

### Audit and Compliance
- Track code generation and usage
- Monitor for suspicious patterns
- Compliance with data retention policies
- Secure logging practices

## Performance Considerations

### Database Performance
- Index on (phone, purpose, expired)
- Index on (email, purpose, expired)
- Cleanup job for expired codes
- Connection pooling optimization

### Memory Usage
- Efficient timestamp handling
- Proper object lifecycle management
- Avoid memory leaks in long-running processes

### Scalability
- Consider horizontal scaling
- Database sharding strategies
- Caching layer integration
- Async processing for non-critical operations

## Related Components

### Parent Module
- `../auth-temporary-authorization-code.module.ts`
- `../auth-temporary-authorization-code.service.ts`
- `../auth-temporary-authorization-code.controller.ts`

### Related Enums
- `../enum/authorization-purpose.enum.ts`

### Base Classes
- `../../../base/remoBaseEntity.ts`

### External Services
- SMS service integration
- Email service integration
- User management system

## Future Enhancements

### Potential Improvements
1. **Code Encryption**: Encrypt stored codes
2. **Audit Trail**: Enhanced logging and tracking
3. **Multi-Purpose**: Support for additional purposes
4. **Flexible Expiration**: Dynamic expiration times
5. **Usage Analytics**: Track code usage patterns

### Technical Debt
1. **Security Enhancement**: Code encryption/hashing
2. **Performance**: Index optimization
3. **Cleanup**: Automated expired code cleanup
4. **Monitoring**: Health checks and metrics

---

*This entity module provides the persistent storage foundation for secure, time-limited temporary authorization codes in the HongTong authentication system.*