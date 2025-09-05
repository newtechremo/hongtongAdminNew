# POST /v1/users/back-office/sales-managers/sign-in

## 1. Endpoint Overview
Authenticates sales managers for back-office system access in the HongTong construction management platform. This endpoint provides secure authentication for sales personnel who manage client relationships, partnerships, and construction project sales. Returns JWT tokens for subsequent API access and sales dashboard functionality.

**Primary Purpose**: Authenticate sales managers for back-office access with specialized sales management permissions and dashboard capabilities.

## 2. HTTP Method & URL
```
POST /v1/users/back-office/sales-managers/sign-in
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/users/back-office/sales-managers/sign-in`

## 3. Authentication & Authorization

**Authentication Required**: No (This is the authentication endpoint)  
**Authorization Guard**: None (Public endpoint for authentication)  
**Bearer Token**: Not required  

**Access Requirements**: 
- Valid sales manager account
- Correct phone number and password combination
- Account must be active and not suspended

## 4. Request Parameters

### Request Headers
```
Content-Type: application/json
```

### Request Body
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `phone` | string | Yes | Sales manager phone number (digits only, no hyphens) |
| `password` | string | Yes | Sales manager account password |
| `deviceInfo` | object | No | Device information for security tracking |
| `staySignedIn` | boolean | No | Extended session duration preference |

### Device Info Object (Optional)
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `deviceType` | string | No | Device type (MOBILE, DESKTOP, TABLET) |
| `deviceId` | string | No | Unique device identifier |
| `appVersion` | string | No | Application version |
| `platform` | string | No | Operating system platform |

### Request Body Example
```json
{
  "phone": "01098765432",
  "password": "SecurePass123!",
  "deviceInfo": {
    "deviceType": "DESKTOP",
    "deviceId": "device-uuid-12345",
    "appVersion": "1.2.0",
    "platform": "Windows"
  },
  "staySignedIn": true
}
```

## 5. Request/Response Examples

### Request Example
```http
POST /v1/users/back-office/sales-managers/sign-in
Content-Type: application/json

{
  "phone": "01098765432",
  "password": "SecurePass123!",
  "deviceInfo": {
    "deviceType": "DESKTOP",
    "deviceId": "device-uuid-12345",
    "appVersion": "1.2.0",
    "platform": "Windows"
  },
  "staySignedIn": false
}
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Sales manager authentication successful",
  "data": {
    "authentication": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyVVVJRCI6Ijc4OWUxMjM0LWU4OWItMTJkMy1hNDU2LTQyNjYxNDE3NDAwMiIsInJvbGUiOiJTQUxFU19NQU5BR0VSIiwiaWF0IjoxNjkyNjE0NDAwLCJleHAiOjE2OTI3MDA4MDB9.example-signature",
      "refreshToken": "refresh-token-example-12345",
      "tokenType": "Bearer",
      "expiresIn": 86400,
      "refreshExpiresIn": 604800
    },
    "user": {
      "uuid": "789e1234-e89b-12d3-a456-426614174002",
      "phone": "01098765432",
      "userType": "SALES_MANAGER",
      "isActive": true,
      "lastSignInAt": "2024-08-21T12:00:00.000Z",
      "signInCount": 15,
      "permissions": [
        "SALES_MANAGEMENT",
        "CLIENT_RELATIONSHIP",
        "PARTNERSHIP_MANAGEMENT",
        "REPORTING_ACCESS",
        "PROPOSAL_CREATION"
      ]
    },
    "profile": {
      "uuid": "abc1234e-e89b-12d3-a456-426614174003",
      "name": "김세일즈매니저",
      "email": "sales.manager@partner.com",
      "salesPartnerCompanyName": "파트너세일즈컴퍼니",
      "representativeIndustry": "건설업",
      "profileImage": "https://s3.amazonaws.com/profiles/sales-manager-profile.jpg",
      "isProfileComplete": true
    },
    "dashboard": {
      "activeClients": 12,
      "monthlyLeads": 45,
      "conversionRate": 23.5,
      "pendingProposals": 8,
      "activePartnerships": 5,
      "monthlyRevenue": 125000000,
      "lastActivity": "2024-08-21T11:45:00.000Z"
    },
    "accessRights": {
      "salesDashboard": true,
      "clientManagement": true,
      "partnershipTools": true,
      "proposalGeneration": true,
      "reportingAccess": true,
      "contractNegotiation": true,
      "financialReports": false,
      "systemAdministration": false
    },
    "session": {
      "sessionId": "session-12345-sales-manager",
      "deviceId": "device-uuid-12345",
      "ipAddress": "192.168.1.100",
      "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      "signInTime": "2024-08-21T12:00:00.000Z",
      "expiresAt": "2024-08-22T12:00:00.000Z"
    }
  }
}
```

### Error Response (401 Unauthorized - Invalid Credentials)
```json
{
  "statusCode": 401,
  "message": "Invalid phone number or password",
  "error": "Unauthorized",
  "details": {
    "attemptCount": 3,
    "remainingAttempts": 2,
    "lockoutTime": null
  }
}
```

### Error Response (423 Locked - Account Locked)
```json
{
  "statusCode": 423,
  "message": "Sales manager account is temporarily locked due to multiple failed sign-in attempts",
  "error": "Locked",
  "details": {
    "lockoutDuration": 900,
    "unlockTime": "2024-08-21T12:15:00.000Z",
    "contactSupport": true
  }
}
```

### Error Response (403 Forbidden - Account Suspended)
```json
{
  "statusCode": 403,
  "message": "Sales manager account is suspended. Contact administrator.",
  "error": "Forbidden",
  "details": {
    "suspensionReason": "Policy violation",
    "contactEmail": "admin@hongtong.com"
  }
}
```

## 6. Business Logic

### Sales Manager Authentication Flow
1. **Credential Validation**: Verify phone number and password combination
2. **Account Status Check**: Ensure account is active and not suspended
3. **Security Verification**: Check for suspicious activity or multiple failed attempts
4. **Session Creation**: Generate secure JWT tokens and session data
5. **Dashboard Preparation**: Load sales performance metrics and active data
6. **Access Rights Assignment**: Configure sales manager specific permissions

### Session Management
- **Access Token**: 24-hour expiration for API access
- **Refresh Token**: 7-day expiration for token renewal
- **Device Tracking**: Associate session with specific device for security
- **Activity Monitoring**: Track sales manager actions and system usage

### Security Features
- **Brute Force Protection**: Account lockout after 5 failed attempts
- **Device Fingerprinting**: Track and verify device information
- **IP Address Logging**: Monitor sign-in locations for security
- **Session Timeout**: Automatic logout after inactivity periods

### Sales Dashboard Data
- Real-time sales metrics and KPIs
- Active client and partnership information
- Pending proposals and contract status
- Monthly revenue and conversion tracking

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Missing phone or password | Bad Request with validation details |
| 400 | Invalid phone number format | Bad Request with phone validation error |
| 401 | Incorrect credentials | Unauthorized with attempt tracking |
| 403 | Account suspended or deactivated | Forbidden with suspension details |
| 423 | Account temporarily locked | Locked with lockout duration |
| 429 | Too many sign-in attempts | Too many requests with retry timing |
| 500 | Authentication service failure | Internal server error |

### Security Measures
- Progressive delays between failed attempts
- Account lockout escalation (15 min, 1 hour, 24 hours)
- IP-based rate limiting for protection
- Automated security alerts for suspicious activity

## 8. Database Operations

### Primary Tables
- **MySQL**: `users` table for credential verification
- **MySQL**: `sales_manager_profiles` table for profile information
- **MySQL**: `user_sessions` table for session management
- **Redis**: Session storage for fast access and management

### Authentication Process
1. Query user by phone number
2. Verify password hash with bcrypt
3. Check account status and permissions
4. Create session record in database
5. Generate JWT tokens with user claims
6. Store session data in Redis for quick access

### Performance Optimizations
- Indexed phone number lookups
- Redis caching for session management
- Optimized dashboard data queries
- Connection pooling for concurrent authentications

## 9. Integration Points

### External Dependencies
- **AWS Cognito**: Token validation and user identity management
- **Redis**: Session storage and management
- **Audit System**: Authentication event logging
- **Monitoring System**: Security event tracking

### Related API Endpoints
- `POST /v1/users/refresh-token` - Token renewal
- `POST /v1/users/sign-out` - Session termination
- `GET /v1/sales-dashboard` - Sales manager dashboard data
- `PATCH /v1/users/change-password` - Password management

### Sales System Integration
- **CRM Integration**: Automatic sales activity tracking
- **Dashboard Services**: Real-time sales metrics
- **Communication System**: Email and notification preferences
- **Reporting System**: Sales performance analytics

## 10. Performance Considerations

### Authentication Speed
- **Database Optimization**: Indexed queries for fast credential lookup
- **Redis Sessions**: Sub-millisecond session data access
- **Token Generation**: Optimized JWT creation and signing
- **Dashboard Caching**: Pre-computed sales metrics for immediate display

### Scalability Features
- **Connection Pooling**: Efficient database connection management
- **Load Balancing**: Distributed authentication across multiple servers
- **Session Clustering**: Redis cluster for session high availability
- **Rate Limiting**: Protection against authentication abuse

### Monitoring and Metrics
- Authentication success and failure rates
- Average authentication response times
- Session duration and activity patterns
- Device and location analytics

## 11. Security & Compliance

### Data Protection
- **Password Security**: Salted bcrypt hashing with high work factor
- **Token Security**: JWT tokens with secure signing and short expiration
- **Session Security**: Secure session storage with automatic cleanup
- **Device Tracking**: Comprehensive device fingerprinting and monitoring

### Compliance Requirements
- **Data Privacy Laws**: GDPR/CCPA compliant authentication logging
- **Employment Regulations**: Sales manager access control compliance
- **Financial Regulations**: Audit trails for sales-related system access
- **Construction Industry Standards**: Role-based access verification

### Security Measures
- **Multi-Factor Authentication Ready**: Framework for MFA implementation
- **Brute Force Protection**: Progressive delays and account lockouts
- **Anomaly Detection**: Unusual sign-in pattern detection
- **Audit Logging**: Complete authentication event tracking
- **Security Headers**: Comprehensive security header implementation

### Incident Response
- **Failed Authentication Alerts**: Real-time notifications for security teams
- **Account Lockout Management**: Automated and manual unlock procedures
- **Suspicious Activity Detection**: Machine learning-based anomaly detection
- **Emergency Access Procedures**: Secure administrator override capabilities

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0