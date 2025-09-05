# Advanced Authentication & Security Systems Documentation

## Overview

The HongTong API implements a comprehensive, multi-layered authentication and security system designed for construction site management. The system supports multiple user types, role-based access control, rate limiting, emergency protocols, and advanced authorization patterns.

## Authentication Guards Overview

### 1. JWT User Guard (`JWTUserGuard`)

**File**: `/src/guard/JWTUserGuard.ts`

**Purpose**: Primary authentication guard for regular users
- Validates JWT access tokens
- Verifies user existence in database
- Sets up decoded token context

**Implementation Details**:
```typescript
class JWTUserGuard implements CanActivate {
  // JWT token verification with comprehensive error handling
  // User database lookup with validation
  // Request context setup with decoded token data
}
```

**Security Features**:
- JWT signature verification using configurable algorithms
- Token expiration checking
- User existence validation
- Comprehensive error handling for invalid/expired tokens
- Logging of user activities

**Token Verification Process**:
1. Extract bearer token from authorization header
2. Verify JWT signature using `JWT_SECRET`
3. Validate token subject (`ACCESS_TOKEN`) and issuer
4. Query database to confirm user exists
5. Set request context with decoded token data

### 2. JWT Back Office Admin Guard (`JWTBackOfficeAdminGuard`)

**File**: `/src/guard/JWTBackOfficeAdminGuard.ts`

**Purpose**: Authentication guard specifically for administrative users
- Same JWT validation as user guard
- Additional admin status verification (`isAdmin: true`)
- Enhanced logging for admin activities

**Key Differences from User Guard**:
- Database query includes `isAdmin: true` filter
- Specialized logging for administrative actions
- Identical JWT verification process but with admin context

### 3. JWT Temporary Authorization Guard (`JWTTemporaryAuthGuard`)

**File**: `/src/guard/JWTTemporaryAuthGuard.ts`

**Purpose**: Handles temporary access tokens for specific operations
- Phone-based temporary authentication
- Code-based verification system
- Different error response type (`TEMPORARY`)

**Use Cases**:
- Password reset flows
- Phone number verification
- Temporary access for specific operations

### 4. JWT Sales Manager Guard (`JWTSalesManagerGuard`)

**File**: `/src/guard/JWTSalesManagerGuard.ts`

**Purpose**: Specialized authentication for sales manager functions

## Role-Based Access Control (RBAC)

### Role Guard System (`RoleGuard`)

**File**: `/src/guard/RoleGuard.ts`

**Purpose**: Complex hierarchical role-based access control system
- Multi-resource permission checking
- Hierarchical role strength evaluation
- Dynamic database permission queries
- Cross-resource permission validation

**Key Features**:

#### 1. Multi-Resource Role Checking
```typescript
// Supports checking permissions across:
- TongPlace (construction sites)
- PartnerCompany (partner companies)  
- Contractor (individual contractors)
- Team (team-based permissions)
```

#### 2. Hierarchical Permission System
- Role strength evaluation using `hierarchyStrength` values
- Higher strength roles inherit lower strength permissions
- Configurable role hierarchy per resource type

#### 3. Dynamic Database Queries
- Real-time permission validation against database
- Cross-resource permission checking
- Complex relationship queries for multi-entity permissions

#### 4. Permission Resolution Logic
- Static permission checks from user token
- Database queries for unknown permissions
- Cross-reference validation between resources

**Role Guard DTO System**:

**File**: `/src/guard/dto/role-guard.dto.ts`

```typescript
// Base DTO for role-based access control
export class RoleGuardBaseDto {
  private readonly _in: TRequestPosition;      // 'body' | 'query' | 'params'
  private readonly _cls: TRoleGuardCls;        // Entity class type
  private readonly _role: TResourceRole;       // Required roles
  private readonly _parameterName: string;     // Parameter name
}

// Specialized DTOs for different request positions
export class RoleGuardBodyDto extends RoleGuardBaseDto;
export class RoleGuardParamDto extends RoleGuardBaseDto;
export class RoleGuardQueryDto extends RoleGuardBaseDto;
```

**Role Types and Hierarchy**:
```typescript
export type TRole = keyof typeof USER_TYPE;
export type TRoleGuardParam = {
  roles: TRole[];
  hierarchyStrength: 0 | 1 | 2 | 3 | number;
};
```

## Rate Limiting & Throttling

### 1. Common Throttler Guard (`CommonThrottlerGuard`)

**File**: `/src/guard/CommonThrottlerGuard.ts`

**Purpose**: HTTP request rate limiting with Redis storage
- IP-based request tracking
- Configurable limits per endpoint
- Custom error responses

**Features**:
- IP extraction with proxy support
- Redis-based request counting
- Block duration enforcement
- Custom error messages

### 2. WebSocket Throttler Guard (`WsThrottlerGuard`)

**File**: `/src/guard/WsThrottlerGuard.ts`

**Purpose**: WebSocket connection rate limiting
- Client IP-based throttling
- Connection attempt limiting
- WebSocket-specific throttling logic

## Internal & System Guards

### 1. Internal Auth Guard (`InternalAuthGuard`)

**File**: `/src/guard/InternalAuthGuard.ts`

**Purpose**: Internal service-to-service authentication
- Configuration-based auth key validation
- Simple bearer token verification
- No database lookups required

**Implementation**:
```typescript
canActivate(context: ExecutionContext): boolean {
  const authGuardIgnoreKey = this.configService.get('GUARD_IGNORE_KEY');
  return removeBearerStringFromAuthorization(authorization) === authGuardIgnoreKey;
}
```

### 2. Health Status Check Guard (`HealthStatusCheckGuard`)

**File**: `/src/guard/HealthStatusCheckGuard.ts`

**Purpose**: System health-based request blocking
- Monitors system operational status
- Blocks requests during system issues
- Service unavailable responses

**Health Check Logic**:
```typescript
canActivate(context: ExecutionContext): boolean {
  if (!request.isOperatingNormallyInfo.isOperatingNormally) {
    throw new ServiceUnavailableException({
      message: JSON.stringify(request.isOperatingNormallyInfo),
      type: ErrorResponseTypeEnum.IsOperatingUnNormally,
    });
  }
  return true;
}
```

## Emergency & Safety Guards

### Emergency Siren Guard (`EmergencySirenGuard`)

**File**: `/src/guard/EmergencySirenGuard.ts`

**Purpose**: Emergency protocol enforcement for construction sites
- Blocks non-essential API access during emergencies
- Maintains whitelist of critical endpoints
- Construction site-specific emergency handling

**Key Features**:

#### 1. Emergency Detection
- Monitors for active emergency sirens per construction site
- TongPlace-specific emergency state checking
- Database queries for active emergency situations

#### 2. API Whitelisting
```typescript
private readonly WHITE_LIST = [
  RESOURCE_ENUM['/emergency-sirens'],
  'back-office',
];

private readonly PC_ADMIN_WHITE_LIST = [
  '/tong-place-permission-profiles/search/workers',
  '/tong-place-attendances/search-partner-company',
  // ... other critical endpoints
];
```

#### 3. User Escape Targeting
- Identifies users who need to evacuate
- Provides escape target information in responses
- Personalized emergency responses

#### 4. Client Type Differentiation
- Different handling for web vs mobile clients
- Admin interface access during emergencies
- Mobile app emergency restrictions

## Authentication Data Types

### Auth Guard Data Types (`AuthGuardDataTypes`)

**File**: `/src/types/AuthGuardDataTypes.ts`

**Key Data Structures**:

```typescript
// Main authentication data type
export type TAuthGuardDataTypes = {
  isPassAuthGuard?: {
    AuthGuard?: boolean;
  };
  user?: TJWTUserDataType;
  admin?: TJWTAdminDataType;
};

// Permission-based data structure
export type TPermissionGuardDataTypes = {
  isPassAuthGuard?: {
    AuthGuard?: boolean;
  };
  user?: TJWTUserDataType;
  permission?: TJWTPermissionType;
};

// JWT permission structure
export type TJWTPermissionType = {
  Contractor?: TJWTOrganizationPermissionItemType;
  PartnerCompany?: TJWTOrganizationPermissionItemType;
  TongPlace?: TJWTOrganizationPermissionItemType;
  Team?: TJWTOrganizationPermissionItemType;
};
```

## Guard Utilities

### JWT Auth Guard Utilities (`JWTAuthGuardUtiles`)

**File**: `/src/guard/JWTAuthGuardUtiles.ts`

**Purpose**: Shared JWT verification logic
- Common JWT verification function
- Standardized error handling
- Reusable across multiple guards

**Key Function**:
```typescript
export const verifyJWTAuthGuard = async (
  authorization: string,
  subject: AccessTokenSubjectEnum,
  logger: RemoLogger,
) => {
  // JWT verification with comprehensive error handling
  // Standard error responses for different failure types
}
```

## Security Patterns

### 1. Defense in Depth
- Multiple authentication layers (JWT + Role + Resource)
- Request-level and system-level security checks
- Emergency protocol overrides

### 2. Hierarchical Authorization
- Role strength-based permission inheritance
- Multi-resource permission validation
- Cross-entity authorization checks

### 3. Rate Limiting Strategy
- Different throttling for HTTP vs WebSocket
- IP-based and user-based limiting
- Configurable limits per endpoint

### 4. Emergency Protocols
- Construction site safety prioritization
- Critical endpoint preservation during emergencies
- User evacuation tracking

## Integration Points

### Database Integration
- User verification queries
- Permission relationship queries
- Emergency status monitoring
- Real-time permission validation

### Redis Integration
- Rate limiting storage
- Session management
- WebSocket scaling support

### Error Handling
- Standardized error response types
- Comprehensive logging system
- User-friendly error messages

## Configuration

### Environment Variables
```
JWT_SECRET - JWT signing secret
JWT_ALG - JWT algorithm (RS256, HS256, etc.)
HOST - JWT issuer
GUARD_IGNORE_KEY - Internal service authentication key
```

### Guard Registration
Guards are typically registered at the controller level using NestJS decorators:
```typescript
@UseGuards(JWTUserGuard, RoleGuard)
@SetMetadata('roles', [roleGuardConfig])
```

## Best Practices

### 1. Guard Ordering
- Authentication guards first (JWT validation)
- Authorization guards second (role checking)
- System guards last (health, emergency)

### 2. Error Handling
- Specific error types for different failure modes
- Comprehensive logging for security events
- User-friendly error messages

### 3. Performance Considerations
- Efficient database queries for permission checking
- Redis-based caching for rate limiting
- Minimal database lookups per request

### 4. Security Considerations
- Never log sensitive authentication data
- Implement proper token expiration
- Use strong JWT signing algorithms
- Regular security audits of guard logic

## Monitoring & Observability

### Logging
- User authentication events
- Failed authentication attempts
- Emergency protocol activations
- Rate limiting violations

### Metrics
- Authentication success/failure rates
- Emergency protocol activation frequency
- Guard execution performance
- Rate limiting effectiveness

This comprehensive authentication and security system provides robust protection for the construction site management platform while maintaining flexibility for different user types and emergency scenarios.