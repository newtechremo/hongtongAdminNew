# PATCH /users/back-office/sales-managers/profiles

Update sales manager's own profile information.

## Summary
Allows sales managers to update their own profile information including personal details, contact information, and company information. This endpoint provides self-service profile management capabilities for sales managers.

## HTTP Method and URL
```
PATCH /users/back-office/sales-managers/profiles
```

## Authentication
**Required**: Sales Manager Authentication
- **Guard**: `JWTSalesManagerGuard`
- **Token Type**: Sales manager access token
- **Header**: `Authorization: Bearer <sales_manager_token>`

## Request Parameters

### Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer token for sales manager authentication |

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `userUUID` | string | Yes | UUID v4 | UUID of the user to update (must match token) |
| `email` | string | No | Email format | Sales manager email address |
| `name` | string | No | 1-50 chars | Sales manager name |
| `address` | string | No | - | Primary address |
| `addressDetail` | string | No | - | Detailed address information |
| `nationality` | string | No | - | Nationality |
| `representativeIndustry` | string | No | - | Representative industry |
| `salesPartnerCompanyName` | string | No | - | Sales partner company name |

## Request Example
```bash
curl -X PATCH \
  'https://api.tongpeople.com/users/back-office/sales-managers/profiles' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "name": "김셀프업데이트",
    "email": "self-updated@partner.com",
    "address": "서울시 송파구 올림픽로 300",
    "addressDetail": "롯데월드타워 20층",
    "nationality": "대한민국",
    "representativeIndustry": "소프트웨어 개발",
    "salesPartnerCompanyName": "셀프업데이트파트너"
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Profile updated successfully",
  "profile": {
    "uuid": "prof-123e4567-e89b-12d3-a456-426614174000",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "name": "김셀프업데이트",
    "email": "self-updated@partner.com",
    "address": "서울시 송파구 올림픽로 300",
    "addressDetail": "롯데월드타워 20층",
    "nationality": "대한민국",
    "representativeIndustry": "소프트웨어 개발",
    "salesPartnerCompanyName": "셀프업데이트파트너",
    "updatedAt": "2024-08-24T12:30:00.000Z"
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success message |
| `profile` | object | Updated profile information |
| `profile.uuid` | string | Profile UUID |
| `profile.userUUID` | string | Associated user UUID |
| `profile.name` | string | Updated name |
| `profile.email` | string | Updated email |
| `profile.address` | string | Updated address |
| `profile.addressDetail` | string | Updated address detail |
| `profile.nationality` | string | Updated nationality |
| `profile.representativeIndustry` | string | Updated representative industry |
| `profile.salesPartnerCompanyName` | string | Updated company name |
| `profile.updatedAt` | string | Timestamp of update |

## Error Responses

### 400 Bad Request
Invalid input data or UUID mismatch:
```json
{
  "statusCode": 400,
  "message": [
    "userUUID must be a valid UUID",
    "name must be longer than or equal to 1 characters"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
Invalid or missing token:
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
UUID mismatch or insufficient permissions:
```json
{
  "statusCode": 403,
  "message": "You can only update your own profile",
  "error": "Forbidden"
}
```

### 404 Not Found
Profile not found:
```json
{
  "statusCode": 404,
  "message": "Sales manager profile not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
Server error during update:
```json
{
  "statusCode": 500,
  "message": "Failed to update profile",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **Authentication**: Validates sales manager access token
2. **Authorization**: Ensures userUUID matches token user
3. **Validation**: Validates all input fields according to constraints
4. **Profile Update**: Updates profile information in database
5. **Transaction**: Ensures atomic update operation
6. **Response**: Returns updated profile information

## Validation Rules
- `userUUID`: Must match the authenticated user's UUID
- `name`: 1-50 characters when provided
- `email`: Must be valid email format when provided
- All string fields are trimmed and validated for length
- Optional fields can be set to `null` to clear values

## Security Considerations
- Users can only update their own profiles
- The `userUUID` in the request body must match the user UUID from the token
- Email changes may require additional verification
- All input is validated and sanitized

## Usage Notes
- All fields except `userUUID` are optional - only provided fields are updated
- Setting a field to `null` will clear the existing value
- Changes are immediately reflected in the system
- Email updates may trigger additional verification processes
- Profile changes are logged for audit purposes

## Business Rules
- Sales managers can only modify their own profile information
- Company name changes may require administrative approval in some cases
- Email changes may affect login credentials and require re-verification

## Related Endpoints
- `GET /users/back-office/sales-managers/profiles/detail` - Get own profile
- `PATCH /users/back-office/sales-managers/password` - Update password
- `GET /users/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail` - Admin view of profile