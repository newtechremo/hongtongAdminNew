# PATCH /users/back-office/admins/:salesManagerUUID/sales-managers/profiles

Update sales manager profile information by admin.

## Summary
Allows back-office administrators to update sales manager profile information including personal details, contact information, and company information. This endpoint provides full administrative control over sales manager profiles.

## HTTP Method and URL
```
PATCH /users/back-office/admins/:salesManagerUUID/sales-managers/profiles
```

## Authentication
**Required**: Sales Manager Authentication
- **Guard**: `JWTSalesManagerGuard`
- **Token Type**: Sales manager access token
- **Header**: `Authorization: Bearer <sales_manager_token>`

## Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `salesManagerUUID` | string | Yes | UUID of the sales manager to update |

### Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer token for sales manager authentication |

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `userUUID` | string | Yes | UUID v4 | UUID of the user to update |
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
  'https://api.tongpeople.com/users/back-office/admins/123e4567-e89b-12d3-a456-426614174000/sales-managers/profiles' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "name": "김업데이트",
    "email": "updated@partner.com",
    "address": "서울시 서초구 강남대로 456",
    "addressDetail": "XYZ타워 10층",
    "nationality": "대한민국",
    "representativeIndustry": "IT서비스",
    "salesPartnerCompanyName": "뉴파트너컴퍼니"
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Sales manager profile updated successfully",
  "updatedProfile": {
    "uuid": "prof-123e4567-e89b-12d3-a456-426614174000",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "name": "김업데이트",
    "email": "updated@partner.com",
    "address": "서울시 서초구 강남대로 456",
    "addressDetail": "XYZ타워 10층",
    "nationality": "대한민국",
    "representativeIndustry": "IT서비스",
    "salesPartnerCompanyName": "뉴파트너컴퍼니",
    "updatedAt": "2024-08-24T12:00:00.000Z"
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success message |
| `updatedProfile` | object | Updated profile information |
| `updatedProfile.uuid` | string | Profile UUID |
| `updatedProfile.userUUID` | string | Associated user UUID |
| `updatedProfile.name` | string | Updated name |
| `updatedProfile.email` | string | Updated email |
| `updatedProfile.address` | string | Updated address |
| `updatedProfile.addressDetail` | string | Updated address detail |
| `updatedProfile.nationality` | string | Updated nationality |
| `updatedProfile.representativeIndustry` | string | Updated representative industry |
| `updatedProfile.salesPartnerCompanyName` | string | Updated company name |
| `updatedProfile.updatedAt` | string | Timestamp of update |

## Error Responses

### 400 Bad Request
Invalid UUID format or missing required fields:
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
Insufficient permissions:
```json
{
  "statusCode": 403,
  "message": "Sales manager privileges required",
  "error": "Forbidden"
}
```

### 404 Not Found
Sales manager not found:
```json
{
  "statusCode": 404,
  "message": "Sales manager with UUID 123e4567-e89b-12d3-a456-426614174000 not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
Server error during update:
```json
{
  "statusCode": 500,
  "message": "Failed to update sales manager profile",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **Authentication**: Validates sales manager access token
2. **Authorization**: Verifies user can update the specified profile
3. **Validation**: Validates all input fields according to constraints
4. **Profile Update**: Updates profile information in database
5. **Transaction**: Ensures atomic update operation
6. **Response**: Returns updated profile information

## Validation Rules
- `userUUID`: Must be valid UUID v4 format
- `name`: 1-50 characters when provided
- `email`: Must be valid email format when provided
- All string fields are trimmed and validated for length
- Optional fields can be set to `null` to clear values

## Usage Notes
- All fields except `userUUID` are optional - only provided fields are updated
- Setting a field to `null` will clear the existing value
- The `userUUID` must match an existing user with sales manager role
- Changes are immediately reflected in the system
- Email updates may trigger additional verification processes

## Related Endpoints
- `GET /users/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail` - Get sales manager profile
- `GET /users/back-office/sales-managers/profiles/detail` - Get own profile
- `PATCH /users/back-office/sales-managers/profiles` - Update own profile