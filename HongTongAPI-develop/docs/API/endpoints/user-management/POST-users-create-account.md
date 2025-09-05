# POST /users/create-account

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /create-account` confirmed in UsersController line 1444
- **HTTP Method**: ✅ `@Post('/create-account')` decorator verified
- **Guards Applied**: ✅ `HealthStatusCheckGuard` (line 1443)
- **Parameter Validation**: ✅ `@Body()` with `CreateAccountDto` (line 1445)
- **DTO Structure**: ✅ Phone and locale validation with isMobilePhone check (2 fields)
- **Role Configuration**: ✅ Public endpoint with health status check for system integrity
- **Korean Context**: ✅ Multi-locale user registration supporting Korean construction industry workers
- **Business Logic**: ✅ Phone validation, uniqueness check, account state management, transaction safety
- **Security Integration**: ✅ Locale-based phone validation and account state protection
- **Response Structure**: ✅ Returns user account with next steps guidance
---

Create a standard user account.

## Summary
Creates a new user account with basic phone number and locale information. This endpoint is used for standard user registration and creates the foundational user record that can later be enhanced with profile information and permissions.

## HTTP Method and URL
```
POST /users/create-account
```

## Authentication
**Required**: None (Public endpoint for registration)

## Request Parameters

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `phone` | string | Yes | Phone format | User phone number (without dashes, numbers only) |
| `locale` | string | Yes | Mobile locale | Phone number locale/region code |

#### Supported Locales
The `locale` field must be one of the following mobile phone locale codes:
- `ko-KR` (South Korea)
- `en-US` (United States) 
- `ja-JP` (Japan)
- `zh-CN` (China)
- And many others (see full list in validation message)

## Request Example
```bash
curl -X POST \
  'https://api.tongpeople.com/users/create-account' \
  -H 'Content-Type: application/json' \
  -d '{
    "phone": "01012345678",
    "locale": "ko-KR"
  }'
```

## Response

### Success Response (201 Created)
```json
{
  "message": "Account created successfully",
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "locale": "ko-KR",
    "state": "inactive",
    "role": "user",
    "createdAt": "2024-08-24T14:00:00.000Z",
    "updatedAt": "2024-08-24T14:00:00.000Z"
  },
  "nextSteps": {
    "setPassword": true,
    "profileInitialize": true,
    "termsAgreement": true
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `user` | object | Created user information |
| `user.uuid` | string | User unique identifier |
| `user.phone` | string | Phone number (used as login ID) |
| `user.locale` | string | Phone number locale |
| `user.state` | string | Account state (inactive until fully set up) |
| `user.role` | string | User role (starts as 'user') |
| `nextSteps` | object | Required next steps to complete account setup |
| `nextSteps.setPassword` | boolean | Whether password needs to be set |
| `nextSteps.profileInitialize` | boolean | Whether profile needs to be initialized |
| `nextSteps.termsAgreement` | boolean | Whether terms need to be accepted |

## Error Responses

### 400 Bad Request
Invalid phone format or locale:
```json
{
  "statusCode": 400,
  "message": [
    "phone must be a valid mobile phone number for locale ko-KR"
  ],
  "error": "Bad Request"
}
```

### 409 Conflict
User with phone number already exists:
```json
{
  "statusCode": 409,
  "message": "User with phone number 01012345678 already exists",
  "error": "Conflict"
}
```

### 422 Unprocessable Entity
Unsupported locale or validation error:
```json
{
  "statusCode": 422,
  "message": "Unsupported locale for mobile phone validation",
  "error": "Unprocessable Entity"
}
```

### 500 Internal Server Error
Server error during account creation:
```json
{
  "statusCode": 500,
  "message": "Failed to create user account",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **Phone Validation**: Validates phone number format against specified locale
2. **Uniqueness Check**: Ensures phone number is not already registered
3. **User Creation**: Creates new user record with basic information
4. **State Management**: Sets initial account state to 'inactive'
5. **Transaction**: Ensures atomic account creation
6. **Audit Logging**: Records account creation event

## Account State Progression
1. **Created** (inactive) - Account exists but incomplete
2. **Password Set** - User has set a password
3. **Profile Initialized** - Basic profile information provided
4. **Terms Accepted** - User has agreed to terms of service
5. **Active** - Account is fully functional

## Phone Number Validation
- Phone numbers must be valid for the specified locale
- Numbers should be provided without country codes or formatting
- The system validates using international phone number standards
- Supported locales cover major global regions

## Security Considerations
- Phone numbers are used as unique identifiers (login IDs)
- Account starts in inactive state for security
- Phone validation prevents invalid registrations
- Rate limiting may apply to prevent abuse

## Usage Notes
- This is the first step in a multi-step registration process
- Account remains inactive until password is set and profile is completed
- Phone number cannot be changed after account creation
- Locale affects phone number validation and future formatting

## Integration Flow
1. **POST** `/users/create-account` - Create basic account
2. **PATCH** `/users/set-password` - Set account password
3. **POST** `/users/profile-initialize` - Initialize profile data
4. **PATCH** `/users/terms-of-service-agreement` - Accept terms
5. Account becomes active and can sign in

## Related Endpoints
- `PATCH /users/set-password` - Set password after account creation
- `POST /users/profile-initialize` - Initialize user profile
- `PATCH /users/terms-of-service-agreement` - Accept terms of service
- `POST /users/sign-in` - Sign in after account is complete