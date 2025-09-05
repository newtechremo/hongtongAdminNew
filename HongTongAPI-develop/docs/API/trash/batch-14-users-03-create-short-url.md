# User Registration URL Creation API

**API Endpoint**: `POST /v1/users/create-short-url`  
**API Name**: User registration URL creation  
**Category**: User Management Advanced  
**Priority**: High  
**Last Updated**: 2025-08-22

## Overview

Creates shortened URLs for user registration and invitation workflows in construction site management. This API handles complex user onboarding processes including role assignment, organizational affiliations, and attendance approval workflows with SMS delivery integration.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication validation
  - `EmergencySirenGuard` - Emergency state verification

## Request Specification

### HTTP Method
```
POST
```

### Route Pattern
```
/v1/users/create-short-url
```

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for authentication |
| `Content-Type` | string | Yes | Must be `application/json` |

### Request Body

```typescript
{
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;    // Company type classification
  affiliatedCompany: string;                         // Company name
  contractorUUID?: string;                          // Contractor UUID (if applicable)
  partnerCompanyUUID?: string;                      // Partner company UUID (if applicable)
  teamUUID: string;                                 // Team assignment UUID
  jobTitleUUID: string;                            // Job title/position UUID
  tongPlaceUUID: string;                           // Construction site UUID
  providerUUID: string;                            // Inviter's user UUID
  name: string;                                    // New user's full name
  birthDay: Date;                                  // Birth date (ISO format)
  locale: string;                                  // Phone number locale (e.g., 'ko-KR')
  phone: string;                                   // Phone number
  password?: string;                               // Optional password (auto-generated if not provided)
  gender: GENDER_ENUM;                            // Gender classification
  nationality: string;                             // Nationality
  attendanceApproved: boolean;                     // Immediate attendance approval
  role: USER_TYPE.CO_OWNER | USER_TYPE.COMMON_MEMBER; // User role assignment
  osType?: string;                                // Operating system type
  temporaryAccessToken?: string;                   // Optional temporary access token
}
```

#### Field Descriptions

**Organizational Fields:**
- **affiliatedCompanyType**: Company classification (CONTRACTOR, PARTNER_COMPANY, TONG_PLACE)
- **affiliatedCompany**: Name of the affiliated organization
- **contractorUUID**: Required if affiliatedCompanyType is CONTRACTOR
- **partnerCompanyUUID**: Required if affiliatedCompanyType is PARTNER_COMPANY
- **teamUUID**: Team within the organization
- **jobTitleUUID**: Job title/occupation assignment

**Site Assignment:**
- **tongPlaceUUID**: Target construction site
- **providerUUID**: User creating the invitation

**Personal Information:**
- **name**: Full name of the new user
- **birthDay**: Date of birth in ISO format
- **locale**: Phone number locale code
- **phone**: International phone number
- **gender**: Gender classification
- **nationality**: Country of nationality

**Access Control:**
- **attendanceApproved**: Whether user can attend immediately or needs approval
- **role**: User role (CO_OWNER for management, COMMON_MEMBER for workers)
- **password**: Optional password (system generates if not provided)

### Validation Rules

1. **Phone Number**: Must be valid mobile phone number for specified locale
2. **UUID Fields**: All UUID fields must be valid UUID v4 format
3. **Company Type Validation**: Must match organizational structure requirements
4. **Role Restrictions**: Only CO_OWNER and COMMON_MEMBER roles allowed
5. **Date Format**: birthDay must be valid ISO date string

## Response Specification

### Success Response (201 Created)

```typescript
{
  shortUrl: string;                    // Generated short URL for registration
  smsStatus: number;                   // SMS delivery status code (202 = success)
  userData: {
    phone: string;                     // User's phone number
    name: string;                      // User's name
    tongPlaceUUID: string;            // Construction site UUID
    role: string;                     // Assigned role
    attendanceApproved: boolean;       // Attendance approval status
  };
  expirationTime: string;             // URL expiration timestamp
  registrationToken: string;          // Token embedded in the URL
}
```

#### Response Field Details

- **shortUrl**: Shortened registration URL sent via SMS
- **smsStatus**: HTTP status code from SMS service (202 indicates successful queuing)
- **userData**: Summary of user information for confirmation
- **expirationTime**: When the registration link expires
- **registrationToken**: Encrypted token containing registration data

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
}
```

**Common Causes:**
- Invalid phone number format for specified locale
- Missing required organizational UUIDs
- Invalid role assignment
- Malformed date or UUID fields

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

#### 409 Conflict
```typescript
{
  statusCode: 409;
  message: string;
  error: "Conflict";
  state: CreateShortLinkUserErrorStateEnum;
}
```

**Conflict States:**
- `CONFLICT_ACCOUNT_TO_THIS_TONG_PLACE_PARTICIPATED`: User already has access to this site
- `CONFLICT_ACCOUNT_TO_OTHER_TONG_PLACE_PARTICIPATED`: User is active on other sites

#### 408 Request Timeout
```typescript
{
  statusCode: 408;
  message: string;
  error: "Request Timeout";
}
```

#### 429 Too Many Requests
```typescript
{
  statusCode: 429;
  message: string;
  error: "Too Many Requests";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **Input Validation**:
   - Validates phone number format using locale-specific rules
   - Verifies organizational structure (contractor/partner company/TongPlace)
   - Validates user permissions to invite to specified TongPlace

2. **Conflict Detection**:
   - Checks if user already exists with provided phone number
   - Verifies user isn't already participating in the target TongPlace
   - Handles existing user participation in other TongPlaces

3. **Registration Data Encryption**:
   - Encrypts user registration data into secure token
   - Generates short URL with embedded registration token
   - Sets appropriate expiration time for registration link

4. **SMS Delivery**:
   - Formats registration message with short URL
   - Sends SMS via integrated SMS service
   - Returns SMS delivery status

5. **Database Operations**:
   - Creates pending user registration record
   - Links registration to organizational structure
   - Sets up permission profiles for future activation

### URL Generation Process

1. **Data Serialization**: User registration data serialized and encrypted
2. **Token Creation**: Secure token containing registration information
3. **URL Construction**: Short URL with embedded token parameter
4. **Expiration Setting**: Time-limited link for security

### SMS Integration

- **Service Provider**: Integrated SMS gateway
- **Message Format**: Customized invitation message with registration link
- **Delivery Status**: Real-time status reporting
- **Locale Support**: Multi-language message support

## Usage Examples

### Basic User Invitation

```bash
curl -X POST "https://api.example.com/v1/users/create-short-url" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "affiliatedCompanyType": "CONTRACTOR",
    "affiliatedCompany": "ABC Construction Co.",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "teamUUID": "456e7890-e89b-12d3-a456-426614174001",
    "jobTitleUUID": "789e0123-e89b-12d3-a456-426614174002",
    "tongPlaceUUID": "012e3456-e89b-12d3-a456-426614174003",
    "providerUUID": "345e6789-e89b-12d3-a456-426614174004",
    "name": "김철수",
    "birthDay": "1990-05-15T00:00:00.000Z",
    "locale": "ko-KR",
    "phone": "01012345678",
    "gender": "MALE",
    "nationality": "한국",
    "attendanceApproved": true,
    "role": "COMMON_MEMBER"
  }'
```

### Partner Company Worker Invitation

```bash
curl -X POST "https://api.example.com/v1/users/create-short-url" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "affiliatedCompanyType": "PARTNER_COMPANY",
    "affiliatedCompany": "XYZ Partners Ltd.",
    "partnerCompanyUUID": "567e8901-e89b-12d3-a456-426614174005",
    "teamUUID": "890e1234-e89b-12d3-a456-426614174006",
    "jobTitleUUID": "234e5678-e89b-12d3-a456-426614174007",
    "tongPlaceUUID": "678e9012-e89b-12d3-a456-426614174008",
    "providerUUID": "901e2345-e89b-12d3-a456-426614174009",
    "name": "이영희",
    "birthDay": "1985-08-22T00:00:00.000Z",
    "locale": "ko-KR",
    "phone": "01087654321",
    "gender": "FEMALE",
    "nationality": "한국",
    "attendanceApproved": false,
    "role": "CO_OWNER"
  }'
```

### Response Example

```json
{
  "shortUrl": "https://short.example.com/r/abc123",
  "smsStatus": 202,
  "userData": {
    "phone": "01012345678",
    "name": "김철수",
    "tongPlaceUUID": "012e3456-e89b-12d3-a456-426614174003",
    "role": "COMMON_MEMBER",
    "attendanceApproved": true
  },
  "expirationTime": "2025-08-29T10:00:00.000Z",
  "registrationToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjoiZW5jcnlwdGVkX3JlZ2lzdHJhdGlvbl9kYXRhIiwiZXhwIjoxNjkzMjM0ODAwfQ.signature"
}
```

## Business Rules & Constraints

### Organizational Structure Rules

1. **Company Type Alignment**: UUID fields must match specified company type
2. **Hierarchy Validation**: Teams and job titles must belong to specified organization
3. **Permission Inheritance**: User permissions follow organizational hierarchy
4. **Role Restrictions**: Only specific roles allowed for each organization type

### User Participation Rules

1. **Single TongPlace Participation**: Users can typically participate in one active TongPlace
2. **Conflict Resolution**: Existing users require special handling for multi-site participation
3. **Role Assignment**: Roles must be appropriate for user's position and responsibilities
4. **Attendance Approval**: Immediate approval or pending approval based on site requirements

### Construction Industry Compliance

1. **Safety Requirements**: All users must meet safety training and certification requirements
2. **Legal Compliance**: User registration follows construction industry regulations
3. **Document Requirements**: Proper documentation for worker registration and site access
4. **Insurance Coverage**: User participation requires appropriate insurance coverage

## Error Handling & Edge Cases

### User Conflict Scenarios

1. **Existing User - Same Site**: User already has permission for target TongPlace
2. **Existing User - Different Site**: User active on different TongPlace requires transition
3. **Pending Registration**: User has pending registration that hasn't been completed
4. **Blocked User**: User has been blocked or restricted from site participation

### SMS Delivery Issues

1. **Invalid Phone Number**: Phone number format or carrier issues
2. **SMS Service Failure**: Temporary SMS gateway unavailability
3. **Message Delivery Failure**: Network or carrier-related delivery failures
4. **Quota Exceeded**: SMS service quota or rate limiting

### Registration Link Issues

1. **Token Expiration**: Registration links have limited validity periods
2. **Token Corruption**: Encrypted token data integrity issues
3. **Multiple Registrations**: Handling multiple registration attempts
4. **Link Sharing**: Preventing unauthorized registration link sharing

## Security Considerations

### Registration Security

1. **Token Encryption**: Registration data encrypted in URL tokens
2. **Time-Limited Links**: Registration URLs expire after reasonable time period
3. **Single-Use Tokens**: Registration tokens should be invalidated after use
4. **Phone Verification**: SMS delivery provides phone number verification

### Data Protection

1. **Personal Information**: Minimal exposure of personal data in URLs
2. **Organizational Security**: Proper validation of organizational permissions
3. **Access Control**: Role-based access control for invitation permissions
4. **Audit Trail**: Comprehensive logging of invitation and registration activities

### Abuse Prevention

1. **Rate Limiting**: Limits on invitation frequency per user/organization
2. **Spam Protection**: Mechanisms to prevent SMS spam and abuse
3. **Invitation Validation**: Verification of legitimate business relationships
4. **Duplicate Prevention**: Detection and handling of duplicate invitations

## Integration Patterns

### User Onboarding Flow

```mermaid
sequenceDiagram
    participant Admin as Site Admin
    participant API as Registration API
    participant SMS as SMS Service
    participant Worker as New Worker
    participant System as User System

    Admin->>API: POST /v1/users/create-short-url
    API->>API: Validate organizational structure
    API->>API: Check user conflicts
    API->>API: Generate registration token
    API->>SMS: Send invitation SMS
    SMS-->>Worker: SMS with registration link
    API->>Admin: Return short URL and status
    
    Worker->>System: Click registration link
    System->>System: Complete registration process
    System->>API: Activate user account
    API->>System: Setup permissions and profiles
```

### Related APIs

1. **User Registration Completion**: APIs for completing the registration process
2. **Permission Management**: Setting up user permissions and profiles
3. **Attendance Management**: Initial attendance setup and approval
4. **SMS Services**: Integration with SMS delivery systems

## Performance Characteristics

### Expected Performance

- **Response Time**: < 1000ms including SMS delivery initiation
- **Throughput**: 100+ invitations per second under normal load
- **SMS Delivery**: Near real-time SMS queue processing
- **Database Impact**: Optimized queries for organizational validation

### Scalability Considerations

1. **SMS Queue Management**: Asynchronous SMS processing for high volumes
2. **Token Generation**: Efficient cryptographic operations
3. **Database Optimization**: Indexes on organizational structure queries
4. **Cache Integration**: Caching of organizational data for faster validation

## Monitoring & Observability

### Key Metrics

1. **Invitation Rate**: Invitations sent per time period
2. **SMS Success Rate**: Percentage of successful SMS deliveries
3. **Registration Completion Rate**: Percentage of invitations resulting in completed registrations
4. **Error Distribution**: Types and frequencies of invitation errors

### Business Metrics

1. **User Onboarding Velocity**: Time from invitation to active participation
2. **Organizational Growth**: New user acquisition by organization
3. **Site Participation**: User participation across different TongPlaces
4. **Role Distribution**: Distribution of roles across invitations

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

This API serves the critical function of expanding construction site workforces through structured invitation processes. The complex organizational hierarchy (contractors, partner companies, individual sites) requires careful validation and permission management to ensure proper site access and safety compliance.

### Multi-Organizational Complexity

The system handles complex scenarios where workers might be affiliated with different organizational entities while working on the same construction site, requiring sophisticated permission and role management.

### Future Enhancements

1. **Batch Invitations**: Support for inviting multiple users simultaneously
2. **Template Messages**: Customizable SMS message templates
3. **Advanced Analytics**: Enhanced tracking and analytics for invitation effectiveness
4. **Multi-Language Support**: Internationalization for global construction operations