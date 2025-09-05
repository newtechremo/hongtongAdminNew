# POST /users/profile-initialize

Initialize user profile with personal information.

## Summary
Initializes a user's profile with essential personal information including name, birthday, gender, and nationality. This endpoint is the third step in the user registration process and creates the comprehensive user profile that enables full system functionality.

## HTTP Method and URL
```
POST /users/profile-initialize
```

## Authentication
**Required**: None (Public endpoint for account setup)

## Request Parameters

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `phone` | string | Yes | Phone format | User phone number (ID) |
| `locale` | string | No | Mobile locale | Phone number locale/region code |
| `name` | string | Yes | 1-50 chars | User's full name |
| `birthDay` | string | Yes | ISO date string | User's birth date (YYYY-MM-DD) |
| `gender` | string | Yes | Enum | User's gender (male, female, other) |
| `nationality` | string | Yes | - | User's nationality |
| `linkUser` | boolean | No | - | Whether this is from a link-based registration |

#### Gender Options
| Value | Description |
|-------|-------------|
| `male` | Male |
| `female` | Female |
| `other` | Other/Prefer not to say |

## Request Example
```bash
curl -X POST \
  'https://api.tongpeople.com/users/profile-initialize' \
  -H 'Content-Type: application/json' \
  -d '{
    "phone": "01012345678",
    "locale": "ko-KR",
    "name": "홍길동",
    "birthDay": "1990-05-15",
    "gender": "male",
    "nationality": "대한민국",
    "linkUser": false
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Profile initialized successfully",
  "profile": {
    "uuid": "prof-123e4567-e89b-12d3-a456-426614174000",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "name": "홍길동",
    "birthDay": "1990-05-15",
    "gender": "male",
    "nationality": "대한민국",
    "isLinkUser": false,
    "createdAt": "2024-08-24T14:30:00.000Z"
  },
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "state": "profile_initialized",
    "updatedAt": "2024-08-24T14:30:00.000Z"
  },
  "nextSteps": {
    "termsAgreement": true,
    "signatureInitialize": true,
    "canSignIn": false
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `profile` | object | Created profile information |
| `profile.uuid` | string | Profile unique identifier |
| `profile.userUUID` | string | Associated user UUID |
| `profile.name` | string | User's full name |
| `profile.birthDay` | string | Birth date |
| `profile.gender` | string | Gender |
| `profile.nationality` | string | Nationality |
| `profile.isLinkUser` | boolean | Whether user came from link registration |
| `user` | object | Updated user information |
| `user.state` | string | Updated account state |
| `nextSteps` | object | Remaining steps to complete account setup |
| `nextSteps.termsAgreement` | boolean | Whether terms acceptance is needed |
| `nextSteps.signatureInitialize` | boolean | Whether signature is needed |
| `nextSteps.canSignIn` | boolean | Whether user can sign in yet |

## Error Responses

### 400 Bad Request
Invalid phone format or missing required fields:
```json
{
  "statusCode": 400,
  "message": [
    "phone must be a valid mobile phone number for locale ko-KR",
    "name must be longer than or equal to 1 characters",
    "birthDay must be a valid ISO 8601 date string"
  ],
  "error": "Bad Request"
}
```

### 404 Not Found
User not found or not in correct state:
```json
{
  "statusCode": 404,
  "message": "User with phone number 01012345678 not found or not ready for profile initialization",
  "error": "Not Found"
}
```

### 409 Conflict
Profile already initialized for this user:
```json
{
  "statusCode": 409,
  "message": "Profile already initialized for this user",
  "error": "Conflict"
}
```

### 422 Unprocessable Entity
Invalid data format or constraint violation:
```json
{
  "statusCode": 422,
  "message": "Invalid gender value. Must be one of: male, female, other",
  "error": "Unprocessable Entity"
}
```

### 500 Internal Server Error
Server error during profile creation:
```json
{
  "statusCode": 500,
  "message": "Failed to initialize user profile",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **User Lookup**: Finds user by phone number
2. **State Validation**: Ensures user is in `password_set` state
3. **Phone Validation**: Validates phone number against locale if provided
4. **Data Validation**: Validates all profile fields according to constraints
5. **Profile Creation**: Creates new user profile record
6. **State Update**: Updates user state to `profile_initialized`
7. **Transaction**: Ensures atomic profile creation and state update
8. **Audit Logging**: Records profile initialization event

## Data Validation Rules
- **Name**: 1-50 characters, required
- **Birthday**: Valid ISO 8601 date string, required
- **Gender**: Must be one of the defined enum values
- **Nationality**: Required string field
- **Phone**: Must be valid for specified locale
- **LinkUser**: Optional boolean flag for registration tracking

## Account State Progression
- **Before**: `password_set` (password set, no profile)
- **After**: `profile_initialized` (profile created, terms needed)
- **Next**: `active` (after terms acceptance and signature)

## Profile Features
- **Complete Personal Data**: Captures essential user information
- **Locale Support**: Handles international phone number formats
- **Gender Inclusive**: Supports multiple gender options
- **Link Tracking**: Tracks users from referral/invitation links
- **State Management**: Integrates with account state progression

## Privacy and Compliance
- All personal data is securely stored and encrypted
- Birth date information is used for age verification when needed
- Gender information supports inclusive options
- Nationality data enables location-based features
- Data handling complies with privacy regulations

## Usage Notes
- Profile can only be initialized once per user account
- User must have set password before initializing profile
- Phone number validation depends on provided locale
- LinkUser flag affects certain business logic flows
- Profile data becomes part of user's permanent record

## Integration Points
- **Age Verification**: Birth date used for age-restricted features
- **Localization**: Nationality and locale affect UI/UX
- **Compliance**: Profile completeness required for certain functions
- **Personalization**: Name and preferences enhance user experience

## Related Endpoints
- `PATCH /users/set-password` - Set password (previous step)
- `PATCH /users/terms-of-service-agreement` - Accept terms (next step)
- `PATCH /users/signature-initialize` - Add signature (next step)
- `GET /profiles/me` - Get current user profile (after activation)