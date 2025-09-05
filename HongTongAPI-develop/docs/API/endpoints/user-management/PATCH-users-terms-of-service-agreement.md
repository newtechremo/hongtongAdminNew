# PATCH /users/terms-of-service-agreement

Accept terms of service and privacy agreements.

## Summary
Processes user acceptance of required legal agreements including service terms, privacy policy, and location-based service terms. This endpoint is a critical step in the user registration process and is required before account activation.

## HTTP Method and URL
```
PATCH /users/terms-of-service-agreement
```

## Authentication
**Required**: None (Public endpoint for account setup)

## Request Parameters

### Request Body
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `phone` | string | Yes | User phone number (ID) |
| `service` | boolean | Yes | Agreement to service terms of use |
| `privacy` | boolean | Yes | Agreement to privacy policy |
| `location` | boolean | Yes | Agreement to location-based service terms |

#### Agreement Requirements
All three agreement fields must be set to `true` to proceed:
- **Service Terms**: General terms and conditions of service usage
- **Privacy Policy**: Data collection and processing agreement
- **Location Services**: Location-based features and data usage agreement

## Request Example
```bash
curl -X PATCH \
  'https://api.tongpeople.com/users/terms-of-service-agreement' \
  -H 'Content-Type: application/json' \
  -d '{
    "phone": "01012345678",
    "service": true,
    "privacy": true,
    "location": true
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Terms of service agreement recorded successfully",
  "agreements": {
    "service": {
      "agreed": true,
      "agreedAt": "2024-08-24T15:00:00.000Z"
    },
    "privacy": {
      "agreed": true,
      "agreedAt": "2024-08-24T15:00:00.000Z"
    },
    "location": {
      "agreed": true,
      "agreedAt": "2024-08-24T15:00:00.000Z"
    }
  },
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "state": "terms_agreed",
    "updatedAt": "2024-08-24T15:00:00.000Z"
  },
  "nextSteps": {
    "signatureInitialize": true,
    "canSignIn": false
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `agreements` | object | Details of each agreement acceptance |
| `agreements.service` | object | Service terms agreement details |
| `agreements.privacy` | object | Privacy policy agreement details |
| `agreements.location` | object | Location services agreement details |
| `agreements.*.agreed` | boolean | Whether the agreement was accepted |
| `agreements.*.agreedAt` | string | Timestamp of agreement acceptance |
| `user` | object | Updated user information |
| `user.state` | string | Updated account state |
| `nextSteps` | object | Remaining steps to complete account setup |

## Error Responses

### 400 Bad Request
Missing required fields or invalid phone format:
```json
{
  "statusCode": 400,
  "message": [
    "phone must be a string",
    "service must be a boolean value",
    "privacy must be a boolean value",
    "location must be a boolean value"
  ],
  "error": "Bad Request"
}
```

### 403 Forbidden
Required agreements not accepted (any field is false):
```json
{
  "statusCode": 403,
  "message": "All terms must be accepted to proceed",
  "error": "Forbidden",
  "details": {
    "service": true,
    "privacy": false,
    "location": true,
    "message": "Privacy policy agreement is required"
  }
}
```

### 404 Not Found
User not found or not in correct state:
```json
{
  "statusCode": 404,
  "message": "User with phone number 01012345678 not found or not ready for terms agreement",
  "error": "Not Found"
}
```

### 409 Conflict
Terms already agreed for this user:
```json
{
  "statusCode": 409,
  "message": "Terms of service already agreed for this user",
  "error": "Conflict"
}
```

### 500 Internal Server Error
Server error during agreement processing:
```json
{
  "statusCode": 500,
  "message": "Failed to process terms agreement",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **User Lookup**: Finds user by phone number
2. **State Validation**: Ensures user is in `profile_initialized` state
3. **Agreement Validation**: Validates all required agreements are accepted
4. **Agreement Recording**: Records each agreement with timestamp
5. **State Update**: Updates user state to reflect terms acceptance
6. **Transaction**: Ensures atomic agreement recording and state update
7. **Legal Compliance**: Creates audit trail for legal requirements
8. **Audit Logging**: Records agreement event for compliance

## Legal Agreement Types

### Service Terms of Use
- General platform terms and conditions
- User responsibilities and obligations
- Service availability and limitations
- Account usage policies
- Termination conditions

### Privacy Policy
- Data collection practices
- Data usage and processing
- Data sharing policies
- User rights regarding personal data
- Data retention policies

### Location-Based Services
- Location data collection
- Location feature usage
- Location data sharing
- GPS and geolocation permissions
- Location-based notifications

## Account State Progression
- **Before**: `profile_initialized` (profile set, no terms)
- **After**: `terms_agreed` (terms accepted, signature needed)
- **Next**: `active` (after signature initialization)

## Compliance Features
- **Timestamp Recording**: Each agreement is timestamped for legal records
- **Individual Tracking**: Each agreement type is tracked separately
- **Audit Trail**: Complete agreement history is maintained
- **Version Control**: Agreement versions can be tracked over time
- **Withdrawal Rights**: Framework supports future agreement withdrawal

## Legal Considerations
- All agreements must be accepted to proceed with account activation
- Agreement timestamps provide legal evidence of consent
- Users can potentially withdraw consent through other endpoints
- Different jurisdictions may have varying agreement requirements
- Agreement text and versions should be maintained separately

## Usage Notes
- All three agreement fields must be `true` to succeed
- Agreement cannot be partially accepted
- Once recorded, agreements typically cannot be changed through this endpoint
- Agreement details are permanently logged for compliance
- User must progress through previous registration steps first

## Security and Privacy
- Agreement data is securely stored and encrypted
- Access to agreement data is logged and monitored
- Agreement history is maintained for legal compliance
- Personal data handling follows privacy policy terms
- Location permissions enable location-based features

## Related Endpoints
- `POST /users/profile-initialize` - Initialize profile (previous step)
- `PATCH /users/signature-initialize` - Add signature (next step)
- `GET /consent-links` - Get current agreement text and versions
- `POST /users/sign-in` - Sign in after account completion