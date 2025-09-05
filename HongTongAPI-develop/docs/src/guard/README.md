# Guard Component Documentation

## Component Overview

**Path**: `./src/guard`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**Purpose**: Comprehensive authentication, authorization, and security guard system for API protection

The `guard` component implements NestJS's guard pattern to provide multi-layered security controls including JWT authentication, role-based authorization, rate limiting, health checks, and emergency protocols. This is the primary security gateway for all API requests in the HongTong system.

## Architecture and Structure

### Technical Architecture
- **Framework**: NestJS Guard pattern implementation
- **Security Model**: Multi-layered defense (Authentication → Authorization → Resource Control)
- **Token System**: JWT-based with multiple user types
- **Role System**: Hierarchical role-based access control (RBAC)
- **Rate Limiting**: Redis-backed throttling mechanism

### Directory Structure
```
src/guard/
├── CommonThrottlerGuard.ts         # Rate limiting guard with custom IP tracking
├── EmergencySirenGuard.ts          # Emergency protocol enforcement
├── HealthStatusCheckGuard.ts       # System health and maintenance checks  
├── InternalAuthGuard.ts            # Internal service authentication
├── JWTAuthGuardUtiles.ts           # JWT utility functions
├── JWTBackOfficeAdminGuard.ts      # Backend admin authentication
├── JWTSalesManagerGuard.ts         # Sales manager authentication
├── JWTTemporaryAuthGuard.ts        # Temporary access authentication
├── JWTUserGuard.ts                 # General user authentication
├── RoleGuard.ts                    # Complex role-based authorization
├── WsThrottlerGuard.ts             # WebSocket rate limiting
├── dto/
│   └── role-guard.dto.ts           # Role guard data structures
└── *.spec.ts                       # Comprehensive test files
```

## Core Implementation Details

### 1. JWT Authentication Guards

#### JWTUserGuard (`JWTUserGuard.ts`)

**Purpose**: Primary authentication guard for general users (contractors, partner companies, common members).

**Key Features**:
- **Token Verification**: JWT signature and payload validation
- **User Lookup**: Database verification of token user existence
- **Error Classification**: Detailed error types for client handling
- **Request Enhancement**: Adds decoded token to request object

**Implementation Flow**:
```typescript
async canActivate(context: ExecutionContext): Promise<boolean> {
  // 1. Extract authorization header
  // 2. Verify JWT token (signature, issuer, algorithm)
  // 3. Handle specific JWT errors (expired vs invalid)
  // 4. Database user lookup for existence verification
  // 5. Add decoded token to request context
  // 6. Log user activity
}
```

**Error Handling Matrix**:
| Error Type | Exception | Token Type | Action |
|------------|-----------|------------|---------|
| TokenExpiredError | UnauthorizedException | COMMON_MEMBER | Refresh needed |
| JsonWebTokenError | BadRequestException | COMMON_MEMBER | Re-authentication |
| User not found | BadRequestException | COMMON_MEMBER | Re-authentication |
| DB Error | InternalServerErrorException | COMMON_MEMBER | Retry |

#### JWTBackOfficeAdminGuard (`JWTBackOfficeAdminGuard.ts`)

**Purpose**: Authentication for backend office administrators with elevated privileges.

**Key Differences from JWTUserGuard**:
- **Admin Verification**: Additional `isAdmin: true` database check
- **Elevated Logging**: Enhanced activity logging for admin actions
- **Same Error Handling**: Consistent error response patterns

#### JWTTemporaryAuthGuard (`JWTTemporaryAuthGuard.ts`)

**Purpose**: Lightweight authentication for temporary access scenarios.

**Key Features**:
- **No Database Lookup**: Token-only verification for performance
- **Simplified Context**: Minimal request enhancement
- **Temporary Token Type**: Uses `ErrorResponseTypeEnum.TEMPORARY`

### 2. Role-Based Authorization System

#### RoleGuard (`RoleGuard.ts`)

**Purpose**: Sophisticated role-based access control system supporting hierarchical permissions across multiple resource types.

**Complex Permission Model**:
- **Resource Types**: TongPlace, Contractor, PartnerCompany, Team
- **Role Hierarchy**: OWNER > CO_OWNER > MANAGER > USER
- **Cross-Resource Permissions**: Complex relationship-based access control
- **Dynamic Database Lookup**: Real-time permission verification

**Key Components**:

##### Permission Resolution Strategy
```typescript
// 1. Static Permission Check (from JWT token)
// 2. Dynamic Database Lookup (for unknown resources)
// 3. Hierarchical Role Validation
// 4. Cross-Resource Relationship Verification
```

##### Resource Type Handling
1. **TongPlace-based requests**:
   - Contractor access: TongPlacePermissionProfile lookup
   - PartnerCompany access: PartnerCompanyJoinToTongPlace verification

2. **PartnerCompany-based requests**:
   - TongPlace access: Join relationship verification
   - Contractor access: TongPlacePermissionProfile cross-check

3. **Contractor-based requests**:
   - Direct permission verification only

##### Role Hierarchy System
```typescript
RoleHierarchyStrengthMap = {
  OWNER: 3,        // Highest authority
  CO_OWNER: 2,     // Shared management
  MANAGER: 1,      // Operational management  
  USER: 0          // Basic access
}
```

#### Role Guard DTO System (`dto/role-guard.dto.ts`)

**Purpose**: Type-safe role guard configuration and validation.

**Key Classes**:
- **RoleGuardBaseDto**: Base class for all role guards
- **RoleGuardBodyDto**: Body parameter role validation
- **RoleGuardParamDto**: URL parameter role validation  
- **RoleGuardQueryDto**: Query parameter role validation
- **RoleGuardDTOFactory**: Factory for creating appropriate guard DTOs

**Usage Pattern**:
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
  }),
])
```

### 3. System Protection Guards

#### HealthStatusCheckGuard (`HealthStatusCheckGuard.ts`)

**Purpose**: Prevents API access during maintenance periods and system issues.

**Implementation**:
```typescript
canActivate(context: ExecutionContext): boolean {
  const request: Request = context.switchToHttp().getRequest();
  if (!request.isOperatingNormallyInfo.isOperatingNormally) {
    throw new ServiceUnavailableException({
      message: JSON.stringify(request.isOperatingNormallyInfo),
      type: ErrorResponseTypeEnum.IsOperatingUnNormally,
    });
  }
  return true;
}
```

**Features**:
- **Maintenance Mode Detection**: Checks system operating status
- **Detailed Status Information**: Returns comprehensive status in error
- **Early Request Termination**: Prevents unnecessary processing

#### EmergencySirenGuard (`EmergencySirenGuard.ts`)

**Purpose**: Enforces emergency protocols when emergency sirens are activated at construction sites.

**Key Features**:
- **TongPlace Emergency Detection**: Monitors emergency siren status
- **API Whitelist**: Allows emergency-related endpoints during emergencies
- **Client Type Differentiation**: Different rules for mobile vs web clients
- **Escape Target Verification**: Checks if user is designated escape target

**Whitelist Management**:
```typescript
private readonly WHITE_LIST = [
  RESOURCE_ENUM['/emergency-sirens'],
  'back-office',
];

private readonly PC_ADMIN_WHITE_LIST = [
  '/tong-place-permission-profiles/search/workers',
  // ... additional admin endpoints
];
```

### 4. Rate Limiting Guards

#### CommonThrottlerGuard (`CommonThrottlerGuard.ts`)

**Purpose**: Implements sophisticated rate limiting with IP tracking and custom error handling.

**Key Features**:
- **IP Extraction**: Handles proxy IPs and direct connections
- **Custom Error Messages**: Detailed rate limit exceeded messages
- **Redis Storage**: Distributed rate limiting across instances
- **Configurable Throttling**: Multiple time windows (second, minute, hour)

**Implementation Details**:
```typescript
protected async getTracker(req: Record<string, any>): Promise<string> {
  const tracker = req.ips.length > 0 ? req.ips[0] : req.ip;
  return tracker;
}

protected async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
  // Custom rate limiting logic with Redis storage
  if (isBlocked) {
    throw new TooManyRequestException({
      message: `Rate limit exceeded ${limit} per ${throttler.name}`,
    });
  }
  return true;
}
```

#### WsThrottlerGuard (`WsThrottlerGuard.ts`)

**Purpose**: WebSocket-specific rate limiting for real-time communications.

## Dependencies

### Internal Dependencies
- `../utils/JWTUtil`: JWT token verification utilities
- `../utils/StringUtil`: String manipulation utilities  
- `../utils/ManageRoleRestrictChecker`: Role hierarchy utilities
- `../logger/RemoLogger`: Structured logging system
- `../constants/ProvideConstants`: Dependency injection constants
- `../enums/ErrorResponseTypeEnum`: Error type classifications
- `../handler/*/services`: Business logic services for permission checks

### External Dependencies
- `@nestjs/common`: Core NestJS decorators and exceptions
- `@nestjs/throttler`: Rate limiting framework
- `@nestjs/core`: Reflector for metadata access
- `jsonwebtoken`: JWT verification library
- `express`: Request/Response type definitions
- `typeorm`: Database repository access

## Business Logic and Rules

### Authentication Flow
1. **Header Extraction**: Authorization bearer token parsing
2. **JWT Verification**: Signature, issuer, subject, algorithm validation
3. **Database Lookup**: User existence and status verification
4. **Context Enhancement**: Request object decoration with user data
5. **Activity Logging**: Security audit trail creation

### Authorization Flow  
1. **Role Metadata Extraction**: Decorator-based role requirements
2. **Static Permission Check**: JWT token embedded permissions
3. **Dynamic Database Lookup**: Real-time permission verification
4. **Hierarchy Validation**: Role strength comparison
5. **Resource Relationship Check**: Cross-resource permission validation
6. **Constraint Generation**: Detailed failure reason collection

### Error Response Strategy
- **Consistent Error Types**: Standardized error response format
- **Client Guidance**: Clear instructions for error resolution
- **Token Type Preservation**: User type maintained through errors
- **Security Information**: Minimal exposure of internal details

## Integration Points

### 1. Controller Integration
```typescript
@UseGuards(
  HealthStatusCheckGuard,    // System health check
  JWTUserGuard,             // Authentication
  RoleGuard                 // Authorization
)
@Roles([/* role configuration */])
@Get('/protected-endpoint')
async protectedMethod() {
  // Method implementation
}
```

### 2. Request Enhancement
Guards add the following to the request object:
```typescript
interface EnhancedRequest extends Request {
  decodedToken: {
    user: any;                    // Decoded JWT user data
    permission: any;              // User permissions
    temporary?: any;              // Temporary auth data
    isPassAuthGuard: {           // Guard passage tracking
      AuthGuard: boolean;
    };
    isRoleGuardIgnore: boolean;  // Role guard bypass flag
    constraints: Array<any>;      // Authorization constraints
  };
  isOperatingNormallyInfo: {     // System health status
    isOperatingNormally: boolean;
  };
}
```

### 3. Database Integration
- **User Repository**: User existence and admin status verification
- **Permission Services**: Dynamic permission lookup across all business domains
- **Emergency Services**: Real-time emergency status monitoring

### 4. Redis Integration
- **Rate Limiting Storage**: Distributed throttling state
- **Session Management**: Token blacklisting and validation

## Technical Specifications

### JWT Token Structure
```typescript
interface JWTPayload {
  user: {
    uuid: string;
    // Additional user fields
  };
  permission: {
    [resourceType: string]: {
      [resourceUUID: string]: string[];  // Array of roles
    };
  };
  iss: string;        // Issuer (HOST environment variable)
  sub: string;        // Subject (ACCESS_TOKEN)
  alg: string;        // Algorithm (JWT_ALG environment variable)
}
```

### Role Configuration
```typescript
interface RoleConfiguration {
  [ResourceType: string]: {
    roles: string[];           // Required roles
    hierarchyStrength: number; // Minimum hierarchy level
  };
}
```

### Error Response Format
All guards use consistent error response structure:
```typescript
interface GuardErrorResponse {
  message: string;              // Human-readable error description
  type?: string;               // Token type for client routing
  status?: string;             // Detailed error status code
  [additionalFields]?: any;    // Context-specific error data
}
```

## Performance Considerations

### Guard Execution Order
1. **HealthStatusCheckGuard**: Fastest check, early termination
2. **CommonThrottlerGuard**: Redis lookup, moderate cost
3. **JWTUserGuard**: Database lookup, higher cost
4. **RoleGuard**: Complex database queries, highest cost
5. **EmergencySirenGuard**: Context-dependent MongoDB lookup

### Optimization Strategies
- **JWT Token Caching**: Permission data embedded in tokens
- **Static Permission Priority**: In-token permissions checked first
- **Database Query Optimization**: Selective field loading
- **Early Termination**: Failed checks prevent subsequent guard execution

### Caching Mechanisms
- **Redis Rate Limiting**: Distributed counter storage
- **JWT Verification**: Signature validation caching
- **User Lookup**: Database query result caching (when implemented)

## Security Considerations

### Token Security
- **Algorithm Validation**: Prevents algorithm confusion attacks
- **Issuer Verification**: Prevents token reuse from other services
- **Subject Validation**: Ensures correct token type usage
- **Expiration Handling**: Proper expired token rejection

### Authorization Security
- **Principle of Least Privilege**: Hierarchical role enforcement
- **Resource Isolation**: Cross-resource permission validation
- **Dynamic Verification**: Real-time permission status checking
- **Audit Trail**: Comprehensive security event logging

### Rate Limiting Security
- **DDoS Protection**: Request frequency limits
- **Resource Exhaustion Prevention**: Database lock detection
- **IP-based Tracking**: Proxy-aware client identification

### Emergency Protocol Security
- **Emergency Override**: Critical functionality preservation
- **Access Restriction**: Non-essential API blocking during emergencies
- **Escape Target Verification**: Safety-critical user identification

## Reconstruction Guidelines

### Adding New Authentication Guards

1. **Extend Base Pattern**:
```typescript
@Injectable()
export class CustomAuthGuard implements CanActivate {
  constructor(
    @Inject(REPOSITORY_TOKEN)
    private repository: Repository<Entity>,
    private readonly logger: RemoLogger,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Implementation following established patterns
  }
}
```

2. **Implement Error Handling**:
```typescript
try {
  // Authentication logic
} catch (e) {
  this.logger.error(e);
  if (e.name === 'SpecificError') {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} Specific reason`,
      type: ErrorResponseTypeEnum.CUSTOM_TYPE,
    });
  }
  // Handle other error types
}
```

3. **Request Enhancement**:
```typescript
if (!request.decodedToken) request.decodedToken = {} as TAuthGuardDataTypes;
request.decodedToken.customData = verifiedData;
request.decodedToken.isPassAuthGuard = { AuthGuard: true };
```

### Adding New Authorization Rules

1. **Extend Role System**:
```typescript
// Add new resource type to TResourceRoleKey
type TResourceRoleKey = 
  | TOrganizationResourceKey
  | 'PartnerCompany'
  | 'Team'
  | 'NewResourceType';  // Add here

// Implement permission checking logic in RoleGuard
```

2. **Create Permission Services**:
```typescript
// Follow pattern of existing permission services
export class NewResourcePermissionsService {
  async findPermissionForRoleGuard(params: any) {
    // Database lookup implementation
  }
}
```

### Best Practices

1. **Guard Ordering**: Place lightweight guards before expensive ones
2. **Error Consistency**: Use established error response patterns
3. **Logging Strategy**: Log security events with appropriate detail level
4. **Database Efficiency**: Minimize permission lookup queries
5. **Type Safety**: Leverage TypeScript for guard configuration
6. **Testing Coverage**: Comprehensive test scenarios for security edge cases

### Configuration Management

1. **Environment Variables**:
   - `JWT_SECRET`: Token signing secret
   - `JWT_ALG`: Signing algorithm
   - `HOST`: Token issuer verification

2. **Guard Registration**:
```typescript
// In controllers
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)

// In modules
providers: [
  CommonThrottlerGuard,
  EmergencySirenGuard,
  // ... other guards
]
```

## Testing Strategy

The guard system includes comprehensive test coverage:
- **Unit Tests**: Individual guard logic validation
- **Integration Tests**: Multi-guard interaction scenarios
- **Security Tests**: Authentication and authorization edge cases
- **Performance Tests**: Rate limiting and database query optimization

### Test Patterns
```typescript
describe('GuardName', () => {
  beforeEach(async () => {
    // Setup test module with dependencies
  });

  it('should allow valid requests', async () => {
    // Test successful authentication/authorization
  });

  it('should reject invalid requests', async () => {
    // Test security boundary enforcement
  });

  it('should handle edge cases', async () => {
    // Test error scenarios and boundary conditions
  });
});
```

---

**Integration with System Architecture**: This guard component implements the multi-layered security strategy outlined in the system patterns, providing authentication and authorization for all 67 business domain modules. It serves as the critical security gateway ensuring only authorized users can access appropriate resources with proper rate limiting and emergency protocol enforcement.

✅ **Created documentation**: `./docs/src/guard/README.md`