# POST /v1/users/back-office/admins/sales-managers/create-account

## 1. Endpoint Overview
Creates a new sales manager account in the HongTong back-office system. Sales managers have specialized access for managing construction project sales, client relationships, and partnership operations. This endpoint requires back-office admin authentication and creates a fully functional sales manager account with complete profile information and immediate access capabilities.

**Primary Purpose**: Create new sales manager accounts for construction project sales and partnership management with comprehensive profile setup.

## 2. HTTP Method & URL
```
POST /v1/users/back-office/admins/sales-managers/create-account
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/users/back-office/admins/sales-managers/create-account`

## 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guard**: `JWTBackOfficeAdminGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `ADMIN` - Back-office administrator access

**Additional Guards**:
- `HealthStatusCheckGuard` - System health verification

## 4. Request Parameters

### Request Headers
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Request Body
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `locale` | string | Yes | Phone number locale (e.g., 'ko-KR', 'en-US') |
| `phone` | string | Yes | Sales manager phone number (digits only, no hyphens) |
| `password` | string | Yes | Secure password meeting complexity requirements |
| `name` | string | Yes | Full name of the sales manager |
| `email` | string | No | Email address for communications |
| `address` | string | No | Physical address |
| `addressDetail` | string | No | Detailed address information |
| `nationality` | string | No | Nationality information |
| `salesPartnerCompanyName` | string | No | Associated sales partner company |
| `representativeIndustry` | string | No | Primary industry specialization |

### Request Body Example
```json
{
  "locale": "ko-KR",
  "phone": "01098765432",
  "password": "SecurePass123!",
  "name": "김세일즈매니저",
  "email": "sales.manager@partner.com",
  "address": "서울특별시 강남구 테헤란로 123",
  "addressDetail": "ABC빌딩 5층",
  "nationality": "대한민국",
  "salesPartnerCompanyName": "파트너세일즈컴퍼니",
  "representativeIndustry": "건설업"
}
```

## 5. Request/Response Examples

### Request Example
```http
POST /v1/users/back-office/admins/sales-managers/create-account
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "locale": "ko-KR",
  "phone": "01098765432",
  "password": "SecurePass123!",
  "name": "김세일즈매니저",
  "email": "sales.manager@partner.com",
  "address": "서울특별시 강남구 테헤란로 123",
  "addressDetail": "ABC빌딩 5층",
  "nationality": "대한민국",
  "salesPartnerCompanyName": "파트너세일즈컴퍼니",
  "representativeIndustry": "건설업"
}
```

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "Sales manager account created successfully",
  "data": {
    "user": {
      "uuid": "789e1234-e89b-12d3-a456-426614174002",
      "phone": "01098765432",
      "locale": "ko-KR",
      "userType": "SALES_MANAGER",
      "isActive": true,
      "isPhoneVerified": true,
      "isPasswordSet": true,
      "permissions": [
        "SALES_MANAGEMENT",
        "CLIENT_RELATIONSHIP",
        "PARTNERSHIP_MANAGEMENT",
        "REPORTING_ACCESS"
      ],
      "createdAt": "2024-08-21T11:00:00.000Z",
      "updatedAt": "2024-08-21T11:00:00.000Z"
    },
    "profile": {
      "uuid": "abc1234e-e89b-12d3-a456-426614174003",
      "userUUID": "789e1234-e89b-12d3-a456-426614174002",
      "name": "김세일즈매니저",
      "email": "sales.manager@partner.com",
      "address": "서울특별시 강남구 테헤란로 123",
      "addressDetail": "ABC빌딩 5층",
      "nationality": "대한민국",
      "salesPartnerCompanyName": "파트너세일즈컴퍼니",
      "representativeIndustry": "건설업",
      "profileImage": null,
      "isProfileComplete": true,
      "createdAt": "2024-08-21T11:00:00.000Z"
    },
    "accessCapabilities": {
      "dashboardAccess": true,
      "clientManagement": true,
      "partnershipTools": true,
      "salesReporting": true,
      "projectProposals": true,
      "contractManagement": false,
      "financialReports": false
    },
    "onboardingSteps": {
      "accountSetup": "COMPLETED",
      "profileCompletion": "COMPLETED",
      "systemTraining": "PENDING",
      "firstClientAssignment": "PENDING"
    }
  }
}
```

### Error Response (400 Bad Request - Invalid Password)
```json
{
  "statusCode": 400,
  "message": ["password must meet complexity requirements: minimum 8 characters, include uppercase, lowercase, number, and special character"],
  "error": "Bad Request"
}
```

### Error Response (409 Conflict - Phone Already Exists)
```json
{
  "statusCode": 409,
  "message": "Sales manager with this phone number already exists",
  "error": "Conflict"
}
```

### Error Response (403 Forbidden - Insufficient Permissions)
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to create sales manager accounts",
  "error": "Forbidden"
}
```

## 6. Business Logic

### Sales Manager Role Definition
- **Client Relationship Management**: Direct client communication and support
- **Partnership Development**: New partner onboarding and relationship maintenance
- **Sales Process Management**: Lead qualification and conversion tracking
- **Reporting and Analytics**: Sales performance and pipeline reporting

### Account Creation Workflow
1. **Admin Authentication**: Verify back-office admin credentials
2. **Input Validation**: Validate phone number, password complexity, and required fields
3. **Duplicate Prevention**: Check for existing users with same phone/email
4. **User Creation**: Create user record with SALES_MANAGER role
5. **Profile Setup**: Create complete sales manager profile
6. **Permission Assignment**: Assign sales-specific permissions
7. **Immediate Activation**: Account is immediately active and usable

### Permission Structure
- **SALES_MANAGEMENT**: Access to sales dashboard and tools
- **CLIENT_RELATIONSHIP**: Client communication and management capabilities
- **PARTNERSHIP_MANAGEMENT**: Partner onboarding and relationship tools
- **REPORTING_ACCESS**: Sales performance and analytics reporting

### Password Security Requirements
- Minimum 8 characters length
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character
- No common dictionary words or patterns

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid phone number format | Bad Request with phone validation details |
| 400 | Password complexity failure | Bad Request with password requirements |
| 400 | Missing required name field | Bad Request with field validation errors |
| 401 | Invalid or expired admin token | Unauthorized access message |
| 403 | Insufficient admin permissions | Forbidden access to sales manager creation |
| 409 | Phone number already registered | Conflict with existing user message |
| 409 | Email address already in use | Conflict with existing email message |
| 422 | Invalid email format | Unprocessable entity with email validation |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Database transaction failure | Internal server error |

### Validation Rules
- `phone` must be valid mobile number for specified locale
- `password` must meet HongTong password complexity requirements
- `name` must be between 1 and 50 characters
- `email` must be valid email format if provided
- `locale` must be supported locale code

## 8. Database Operations

### Primary Tables
- **MySQL**: `users` table for user account creation
- **MySQL**: `sales_manager_profiles` table for sales manager specific data
- **MySQL**: `permissions` table for role and permission assignment

### Transaction Operations
1. Begin database transaction
2. Create user record with SALES_MANAGER role
3. Hash and store password securely
4. Create sales manager profile with all provided information
5. Assign sales manager permissions
6. Log account creation event
7. Commit transaction or rollback on failure

### Performance Optimizations
- Unique indexes on phone and email for duplicate detection
- Prepared statements for secure user and profile creation
- Batch permission assignment for efficiency
- Connection pooling for concurrent operations

## 9. Integration Points

### External Dependencies
- **AWS Cognito**: User identity management and authentication
- **Password Hashing Service**: Secure password storage with bcrypt
- **Redis**: Session management for immediate login capability
- **Audit System**: Sales manager activity logging

### Related API Endpoints
- `POST /v1/users/back-office/sales-managers/sign-in` - Sales manager authentication
- `GET /v1/users/sales-manager-profile-detail` - Profile management
- `PATCH /v1/users/back-office/admins/users/permissions` - Permission updates
- `GET /v1/sales-dashboard` - Sales manager dashboard access

### Sales System Integration
- **CRM Integration**: Automatic sales manager addition to CRM system
- **Partnership Platform**: Integration with partner management tools
- **Reporting System**: Sales analytics and performance tracking
- **Communication System**: Email and notification setup

## 10. Performance Considerations

### Processing Efficiency
- **Single Transaction**: All operations completed in one database transaction
- **Password Hashing**: Asynchronous bcrypt hashing to prevent blocking
- **Profile Creation**: Optimized queries for complete profile setup
- **Permission Assignment**: Batch operations for role-based permissions

### Rate Limiting
- **Account Creation**: 10 sales manager accounts per hour per admin
- **Admin Endpoint**: 50 administrative operations per hour
- **Global Limit**: 200 back-office operations per day per organization

### Resource Management
- Database connection pooling for multiple concurrent creations
- Memory-efficient profile object creation
- Optimized validation processes for large batches

## 11. Security & Compliance

### Data Protection
- **Password Security**: Salted and hashed with bcrypt (12 rounds)
- **PII Handling**: Personal information encrypted at rest
- **Access Control**: Sales manager permissions carefully scoped
- **Audit Trail**: Complete creation and access logging

### Compliance Requirements
- **Data Privacy Laws**: GDPR/CCPA compliant personal data handling
- **Employment Regulations**: Sales manager role compliance tracking
- **Financial Regulations**: Limited financial access controls
- **Construction Industry Standards**: Sales role authorization tracking

### Security Measures
- **Input Sanitization**: All parameters validated and sanitized
- **SQL Injection Protection**: Parameterized queries throughout
- **Rate Limiting**: Aggressive limits on account creation endpoints
- **Authorization Layers**: Multi-level permission verification
- **Audit Logging**: Complete sales manager activity tracking

### Monitoring and Compliance
- **Account Usage Monitoring**: Track sales manager system usage
- **Permission Auditing**: Regular review of sales manager permissions
- **Security Events**: Integration with security monitoring systems
- **Performance Tracking**: Sales manager productivity and system usage analytics

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0