# Enums Module Documentation

## Overview

The `src/enums/` directory contains core enumeration definitions that provide type-safe, standardized value sets used throughout the HongTong API system. These enums serve as the foundation for consistent data representation, error handling, authentication, and system state management across all application domains.

## Purpose

- **Type Safety**: Provide compile-time type checking for predefined value sets
- **Standardization**: Ensure consistent value usage across the entire application
- **Error Prevention**: Eliminate magic strings and prevent invalid value assignments
- **Code Documentation**: Self-documenting code through descriptive enum names
- **Maintainability**: Centralized management of system-wide value definitions

## Technical Architecture

### Module Structure
```
src/enums/
├── ErrorResponseStatusEnum.ts        # Error response status categories
├── ErrorResponseTypeEnum.ts          # Error response type classifications
├── SocketErrorCodeEnum.ts           # WebSocket error codes
├── accessTokenExpiresInEnum.ts      # JWT token expiration settings
├── accessTokenSubjectEnum.ts        # JWT token subject types
├── genderEnum.ts                    # Gender value definitions
└── resetPasswordCallPositionEnum.ts # Password reset context
```

### Dependencies

#### Internal Dependencies
- None - This module provides foundational types used by other modules

#### External Dependencies
- No external dependencies - pure TypeScript enum definitions

## Core Implementation Details

### 1. Error Response Management

#### Error Response Status (`ErrorResponseStatusEnum.ts`)

**Purpose**: Defines the operational status of system entities and user accounts.

```typescript
export enum ErrorResponseStatusEnum {
  'TEMPORARY' = 'TEMPORARY',           // Temporary account status
  'NOT_APPROVAL' = 'NOT_APPROVAL',     // Awaiting approval
  'NOT_BEFORE' = 'NOT_BEFORE',         // Not yet valid
  'DELETED' = 'DELETED',               // Soft deleted
  'RECOVERED' = 'RECOVERED',           // Restored from deletion
  'EXPIRED_APPROVAL' = 'EXPIRED_APPROVAL', // Approval expired
  'NEED_SIGN_OUT' = 'NEED_SIGN_OUT',   // Requires sign out
  'EXCEEDED_LIMIT' = 'EXCEEDED_LIMIT',  // Quota/limit exceeded
}
```

**Business Logic**:
- **TEMPORARY**: Used for accounts pending verification or setup completion
- **NOT_APPROVAL**: Accounts awaiting admin approval in the approval workflow
- **NOT_BEFORE**: Accounts with future activation dates
- **DELETED**: Soft-deleted accounts that can be recovered
- **RECOVERED**: Accounts restored from soft deletion
- **EXPIRED_APPROVAL**: Accounts with expired approval status
- **NEED_SIGN_OUT**: Accounts requiring forced sign out (security)
- **EXCEEDED_LIMIT**: Accounts that have exceeded usage quotas

#### Error Response Type (`ErrorResponseTypeEnum.ts`)

**Purpose**: Categorizes the type of entity or token involved in an error response.

```typescript
export enum ErrorResponseTypeEnum {
  'ADMIN' = 'ADMIN',                   // Administrator accounts
  'COMMON_MEMBER' = 'COMMON_MEMBER',   // Regular user accounts
  'CONTRACTOR' = 'CONTRACTOR',         // Contractor accounts
  'PARTNER_COMPANY' = 'PARTNER_COMPANY', // Partner company accounts
  'TEAM' = 'TEAM',                     // Team-related errors
  'REFRESH' = 'REFRESH',               // Refresh token errors
  'TEMPORARY' = 'TEMPORARY',           // Temporary token errors
  'IsOperatingUnNormally' = 'IsOperatingUnNormally', // System malfunction
}
```

**Usage Pattern**:
- Used in conjunction with `ErrorResponseStatusEnum` to provide detailed error context
- Helps API consumers understand which type of entity has the error
- Enables proper error handling and user experience customization

### 2. WebSocket Error Handling (`SocketErrorCodeEnum.ts`)

**Purpose**: Standardized error codes for WebSocket communication.

```typescript
export enum SocketErrorCodeEnum {
  'Transport unknown',                 // Transport layer error
  'Session ID unknown',               // Invalid session ID
  'Bad handshake method',             // Handshake protocol error
  'Bad request',                      // Malformed request
  'Forbidden',                        // Access denied
  'Unsupported protocol version',     // Protocol version mismatch
}

export enum RemoSocketErrorCodeEnum {
  'Transport unknown',
  'Session ID unknown',
  'Bad handshake method',
  'Bad request',
  'Forbidden',
  'Unsupported protocol version',
  'Not found',                        // Resource not found
  'Conflict',                         // State conflict
  'Too many request',                 // Rate limit exceeded
  'Internal Server Error',            // Server error
  'Bad GateWay',                      // Gateway error
}
```

**Architecture Notes**:
- **SocketErrorCodeEnum**: Standard Socket.IO error codes
- **RemoSocketErrorCodeEnum**: Extended error codes for HongTong-specific scenarios
- Provides consistent error handling across WebSocket connections

### 3. JWT Token Management

#### Token Expiration Settings (`accessTokenExpiresInEnum.ts`)

**Purpose**: Defines token lifespan for different environments and token types.

```typescript
export enum AccessTokenExpiresInEnum {
  'ACCESS_TOKEN' = '1d',              // 1 day for production
  'REFRESH_TOKEN' = '30d',            // 30 days for production
  'ATTENDANCE_TOKEN' = '5m',          // 5 minutes for attendance
}

export enum TestAccessTokenExpiresInEnum {
  'ACCESS_TOKEN' = '1m',              // 1 minute for testing
  'REFRESH_TOKEN' = '3m',             // 3 minutes for testing
  'ATTENDANCE_TOKEN' = '5m',          // 5 minutes for testing
}

export enum TemporaryTokenExpiresInEnum {
  'ACCESS_TOKEN' = '10m',             // 10 minutes for temporary access
  'REFRESH_TOKEN' = '30m',            // 30 minutes for temporary refresh
  'ATTENDANCE_TOKEN' = '5m',          // 5 minutes for attendance
  'SALES_MANAGER_RESET_PASSWORD' = '5m', // 5 minutes for password reset
}
```

**Security Considerations**:
- **Short-lived tokens**: Minimize security exposure window
- **Environment-specific**: Different lifespans for production vs testing
- **Function-specific**: Different lifespans based on token purpose
- **Temporary tokens**: Extra-short lifespans for sensitive operations

#### Token Subject Types (`accessTokenSubjectEnum.ts`)

**Purpose**: Defines the purpose/subject of JWT tokens.

```typescript
export enum AccessTokenSubjectEnum {
  'ACCESS_TOKEN' = 'accessToken',      // Standard access token
  'REFRESH_TOKEN' = 'refreshToken',    // Token refresh
  'ATTENDANCE_TOKEN' = 'attendanceToken', // Attendance operations
  'SALES_MANAGER_RESET_PASSWORD' = 'SALES_MANAGER_RESET_PASSWORD', // Password reset
}
```

**Usage Pattern**:
- Used in JWT `sub` (subject) claim
- Enables token-type-specific validation and processing
- Provides clear identification of token purpose

### 4. User Data Enums

#### Gender Enumeration (`genderEnum.ts`)

**Purpose**: Standardized gender representation.

```typescript
export enum GenderEnum {
  MAN = 1,                            // Male
  WOMEN = 2,                          // Female
}
```

**Implementation Notes**:
- Uses numeric values for database storage efficiency
- Follows Korean naming conventions (`MAN`, `WOMEN`)
- Extensible for additional gender options if needed

#### Password Reset Context (`resetPasswordCallPositionEnum.ts`)

**Purpose**: Identifies the context from which password reset is initiated.

```typescript
export enum ResetPasswordCallPositionEnum {
  'PROFILE' = 'PROFILE',              // Reset from profile page
  'RESET_PASSWORD' = 'RESET_PASSWORD', // Reset from dedicated reset page
}
```

**Business Logic**:
- **PROFILE**: User initiating password change from their profile
- **RESET_PASSWORD**: User using forgot password functionality
- Enables different UX flows based on reset context

## Business Logic and Rules

### 1. Error Response Workflow
```typescript
// Example error response structure
{
  status: ErrorResponseStatusEnum.NOT_APPROVAL,
  type: ErrorResponseTypeEnum.CONTRACTOR,
  message: "Contractor account pending approval"
}
```

### 2. Token Lifecycle Management
```typescript
// Token configuration based on environment
const tokenConfig = {
  production: AccessTokenExpiresInEnum,
  test: TestAccessTokenExpiresInEnum,
  temporary: TemporaryTokenExpiresInEnum
};
```

### 3. WebSocket Error Handling
```typescript
// WebSocket error response
{
  code: RemoSocketErrorCodeEnum['Bad request'],
  message: "Invalid message format",
  timestamp: new Date().toISOString()
}
```

## Integration Points

### 1. With Authentication System
- **Token Management**: `accessTokenExpiresInEnum` and `accessTokenSubjectEnum` used in JWT service
- **Error Handling**: `ErrorResponseStatusEnum` and `ErrorResponseTypeEnum` used in auth guards
- **Password Reset**: `resetPasswordCallPositionEnum` used in password reset flow

### 2. With Error Handling System
- **HTTP Errors**: `ErrorResponseStatusEnum` used in exception filters
- **WebSocket Errors**: `SocketErrorCodeEnum` used in WebSocket gateways
- **Type Classification**: `ErrorResponseTypeEnum` used for error categorization

### 3. With Database Layer
- **Entity Status**: `ErrorResponseStatusEnum` values stored in database
- **User Profile**: `GenderEnum` used in user profile entities
- **Audit Logs**: Enum values used for tracking system events

### 4. With Business Logic
- **Approval Workflows**: `ErrorResponseStatusEnum` tracks approval states
- **Account Management**: Status enums manage account lifecycle
- **Token Security**: Expiration enums enforce security policies

## Technical Specifications

### 1. Type Safety Features
- **String Enums**: Provide readable values in JSON responses
- **Numeric Enums**: Efficient storage for frequently used values
- **Const Assertions**: Ensure immutability of enum values

### 2. Performance Considerations
- **Compile-time Resolution**: All enum values resolved at compile time
- **Memory Efficiency**: Enums use minimal runtime memory
- **Serialization**: String enums serialize naturally to JSON

### 3. Security Implications
- **Token Expiration**: Enforces security through time-based limitations
- **Error Information**: Prevents information leakage through standardized messages
- **Status Tracking**: Enables security auditing through status changes

### 4. Maintainability Features
- **Single Source of Truth**: All enum values defined in one location
- **Descriptive Names**: Self-documenting enum value names
- **Consistent Patterns**: Standardized naming across all enums

## Reconstruction Guidelines

### 1. Adding New Enum Values
1. **Choose Appropriate Enum**: Add to existing enum if semantically related
2. **Follow Naming Convention**: Use descriptive, uppercase names
3. **Consider Backward Compatibility**: Ensure existing code continues to work
4. **Update Documentation**: Document new value purpose and usage

### 2. Creating New Enums
1. **Justify Creation**: Ensure new enum serves a distinct purpose
2. **Choose Value Type**: String for readability, number for efficiency
3. **Follow File Naming**: Use descriptive names ending in `Enum.ts`
4. **Add Type Safety**: Export enum with appropriate TypeScript types

### 3. Modifying Existing Enums
1. **Impact Analysis**: Check all usages before making changes
2. **Deprecation Strategy**: Mark old values as deprecated before removal
3. **Migration Plan**: Provide migration path for breaking changes
4. **Testing**: Ensure all dependent code still functions correctly

### 4. Best Practices
1. **Immutability**: Use `const` enums where appropriate for performance
2. **Documentation**: Include JSDoc comments for complex enums
3. **Validation**: Create validation functions for enum values
4. **Testing**: Include enum values in unit tests

## Usage Examples

### 1. Error Response Handling
```typescript
// In an exception filter
if (user.status === ErrorResponseStatusEnum.NOT_APPROVAL) {
  throw new ForbiddenException({
    status: ErrorResponseStatusEnum.NOT_APPROVAL,
    type: ErrorResponseTypeEnum.CONTRACTOR,
    message: 'Account pending approval'
  });
}
```

### 2. JWT Token Configuration
```typescript
// In JWT service
const tokenConfig = {
  subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
  expiresIn: AccessTokenExpiresInEnum.ACCESS_TOKEN
};
```

### 3. WebSocket Error Handling
```typescript
// In WebSocket gateway
@SubscribeMessage('message')
handleMessage(client: Socket, payload: any) {
  if (!payload.isValid) {
    client.emit('error', {
      code: RemoSocketErrorCodeEnum['Bad request'],
      message: 'Invalid message format'
    });
  }
}
```

This enums module provides the foundational type system for the HongTong API, ensuring type safety, consistency, and maintainability across all application domains while supporting complex business logic and system requirements.