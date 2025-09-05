# POST /v1/users/back-office/admins/create-account

## 1. Endpoint Overview
Creates a new back-office administrator account in the HongTong construction management system. This endpoint requires administrative privileges and a secret key for account creation. The created admin account initially requires phone verification and password setup before full activation. This is a critical security endpoint for system administration and user management.

**Primary Purpose**: Create new administrative accounts for back-office system management with security verification requirements.

## 2. HTTP Method & URL
```
POST /v1/users/back-office/admins/create-account
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/users/back-office/admins/create-account`

## 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guard**: `InternalAuthGuard`  
**Bearer Token**: Required in Authorization header (GUARD_IGNORE_KEY)  

**Required Access**: 
- Internal administrative access with `GUARD_IGNORE_KEY`
- Valid `adminSecretKey` in request body

**Additional Guards**:
- `HealthStatusCheckGuard` - System health verification

## 4. Request Parameters

### Request Headers
```
Authorization: Bearer <GUARD_IGNORE_KEY>
Content-Type: application/json
```

### Request Body
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `locale` | string | Yes | Phone number locale (e.g., 'ko-KR', 'en-US') |
| `phone` | string | Yes | Administrator phone number (digits only, no hyphens) |
| `adminSecretKey` | string | Yes | Secret key for admin account creation |

### Request Body Example
```json
{
  "locale": "ko-KR",
  "phone": "01012345678",
  "adminSecretKey": "your-admin-secret-key-here"
}
```

## 5. Request/Response Examples

### Request Example
```http
POST /v1/users/back-office/admins/create-account
Authorization: Bearer <GUARD_IGNORE_KEY>
Content-Type: application/json

{
  "locale": "ko-KR",
  "phone": "01012345678",
  "adminSecretKey": "admin-secret-2024-secure-key"
}
```

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "Admin account created successfully",
  "data": {
    "user": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "phone": "01012345678",
      "locale": "ko-KR",
      "userType": "ADMIN",
      "isActive": false,
      "isPhoneVerified": false,
      "isPasswordSet": false,
      "createdAt": "2024-08-21T10:00:00.000Z",
      "updatedAt": "2024-08-21T10:00:00.000Z"
    },
    "profile": {
      "uuid": "456e7890-e89b-12d3-a456-426614174001",
      "userUUID": "123e4567-e89b-12d3-a456-426614174000",
      "name": null,
      "email": null,
      "profileImage": null,
      "isProfileComplete": false,
      "createdAt": "2024-08-21T10:00:00.000Z"
    },
    "nextSteps": {
      "phoneVerification": {
        "required": true,
        "endpoint": "/v1/auth/temporary-authorization-code/request-code",
        "description": "Admin must verify phone number before account activation"
      },
      "passwordSetup": {
        "required": true,
        "endpoint": "/v1/users/set-password",
        "description": "Admin must set secure password after phone verification"
      },
      "profileCompletion": {
        "required": true,
        "endpoint": "/v1/profiles",
        "description": "Complete admin profile with name and contact information"
      }
    }
  }
}
```

### Error Response (400 Bad Request - Invalid Phone)
```json
{
  "statusCode": 400,
  "message": "Bad request. phone(01012345) must be a valid mobile phone number from ko-KR",
  "error": "Bad Request"
}
```

### Error Response (403 Forbidden - Invalid Secret Key)
```json
{
  "statusCode": 403,
  "message": "Forbidden. invalid admin secret key",
  "error": "Forbidden"
}
```

### Error Response (409 Conflict - User Already Exists)
```json
{
  "statusCode": 409,
  "message": "User with this phone number already exists",
  "error": "Conflict"
}
```

## 6. Business Logic

### Account Creation Workflow
1. **Secret Key Validation**: Verify provided `adminSecretKey` against system configuration
2. **Phone Number Validation**: Validate phone format according to specified locale
3. **Duplicate Check**: Ensure no existing user with the same phone number
4. **User Creation**: Create user record with ADMIN role
5. **Profile Initialization**: Create empty admin profile
6. **Security Setup**: Configure initial security settings and requirements

### User Types and Roles
- **ADMIN**: Full system administrative access
- **SALES_MANAGER**: Limited administrative access for sales operations
- **USER**: Regular construction site users

### Account Activation Process
1. Phone number verification via SMS
2. Secure password setup
3. Profile completion with administrative details
4. Role-specific permission assignment
5. System access activation

### Security Features
- **Two-Factor Authentication**: Phone verification required
- **Strong Password Policy**: Enforced during password setup
- **Role-Based Access Control**: Automatic admin permission assignment
- **Audit Logging**: Complete account creation tracking

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid phone number format | Bad Request with validation details |
| 400 | Missing required fields | Bad Request with field validation errors |
| 401 | Invalid or missing authorization | Unauthorized access message |
| 403 | Invalid admin secret key | Forbidden with secret key validation error |
| 409 | Phone number already registered | Conflict with existing user message |
| 422 | Invalid locale format | Unprocessable entity with locale validation |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Database transaction failure | Internal server error |

### Validation Rules
- `phone` must be a valid mobile phone number for the specified locale
- `locale` must be one of supported locale codes (ko-KR, en-US, etc.)
- `adminSecretKey` must match configured system admin secret
- Phone number must not already exist in the system

## 8. Database Operations

### Primary Tables
- **MySQL**: `users` table for user account creation
- **MySQL**: `admin_profiles` table for administrative profile data
- **MySQL**: `permissions` table for role assignment

### Transaction Operations
1. Begin database transaction
2. Create user record with ADMIN role
3. Create corresponding admin profile
4. Assign administrative permissions
5. Log account creation event
6. Commit transaction or rollback on failure

### Performance Optimizations
- Unique index on phone number for duplicate detection
- Prepared statements for user and profile creation
- Batch permission assignment for efficiency

## 9. Integration Points

### External Dependencies
- **AWS Cognito**: User identity management integration
- **SMS Service**: Phone verification code delivery
- **Redis**: Session management and temporary data storage
- **Audit System**: Administrative action logging

### Related API Endpoints
- `POST /v1/auth/temporary-authorization-code/request-code` - Phone verification
- `POST /v1/users/set-password` - Password setup
- `PATCH /v1/profiles` - Profile completion
- `POST /v1/users/back-office/admins/sign-in` - Admin authentication

### Security Integration
- **Authentication System**: JWT token generation for admin access
- **Permission System**: Role-based access control assignment
- **Audit System**: Complete administrative action tracking
- **Monitoring**: Real-time security event monitoring

## 10. Performance Considerations

### Processing Efficiency
- **Transaction Optimization**: Minimal database operations in single transaction
- **Validation Caching**: Locale and secret key validation results cached
- **Async Operations**: Non-critical operations (logging, notifications) handled asynchronously

### Rate Limiting
- **Account Creation**: 5 attempts per hour per IP address
- **Secret Key Validation**: 3 attempts per 10 minutes per IP
- **Global Rate Limit**: 100 admin operations per day per organization

### Resource Management
- Database connection pooling for high concurrency
- Memory-efficient user object creation
- Optimized query patterns for user existence checks

## 11. Security & Compliance

### Data Protection
- **PII Handling**: Phone numbers encrypted at rest
- **Secret Key Security**: Admin secret keys stored in secure configuration
- **Access Logging**: Complete audit trail for admin account creation

### Compliance Requirements
- **Data Privacy Laws**: GDPR/CCPA compliant data handling
- **Construction Industry Standards**: Administrative role compliance tracking
- **Financial Regulations**: Administrative access controls for payment systems

### Security Measures
- **Input Sanitization**: All input parameters validated and sanitized
- **SQL Injection Protection**: Parameterized queries and ORM protection
- **Rate Limiting**: Aggressive rate limiting for administrative endpoints
- **Access Control**: Multi-layer authorization with secret key validation
- **Audit Logging**: Complete administrative action logging with timestamps

### Monitoring and Alerts
- **Failed Creation Attempts**: Real-time alerts for invalid secret key usage
- **Suspicious Activity**: Multiple failed attempts from same IP
- **Account Activation Tracking**: Monitoring for incomplete activation flows
- **Security Events**: Integration with SIEM for administrative activity monitoring

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0