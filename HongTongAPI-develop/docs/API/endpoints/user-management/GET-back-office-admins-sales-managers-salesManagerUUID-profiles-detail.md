# GET /users/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail

Get specific sales manager profile information by admin.

## Summary
Retrieves detailed profile information for a specific sales manager, including user profile, referral code details, and associated registration statistics. This endpoint is used by back-office administrators to view comprehensive sales manager information.

## HTTP Method and URL
```
GET /users/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail
```

## Authentication
**Required**: Back-office Admin Authentication
- **Guard**: `JWTBackOfficeAdminGuard`
- **Token Type**: Admin access token
- **Header**: `Authorization: Bearer <admin_token>`

## Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `salesManagerUUID` | string | Yes | UUID of the sales manager to retrieve profile for |

### Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer token for admin authentication |

## Request Example
```bash
curl -X GET \
  'https://api.tongpeople.com/users/back-office/admins/sales-managers/123e4567-e89b-12d3-a456-426614174000/profiles/detail' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

## Response

### Success Response (200 OK)
```json
{
  "userProfile": {
    "user": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "phone": "+821012345678",
      "state": "active",
      "role": "sales_manager",
      "createdAt": "2024-08-24T00:00:00.000Z",
      "updatedAt": "2024-08-24T00:00:00.000Z"
    },
    "name": "김세일즈",
    "email": "sales@partner.com",
    "address": "서울시 강남구 테헤란로 123",
    "addressDetail": "ABC빌딩 5층",
    "nationality": "대한민국",
    "representativeIndustry": "건설업",
    "salesPartnerCompanyName": "파트너컴퍼니"
  },
  "referralCode": {
    "uuid": "456e7890-f12c-34d5-b678-890123456789",
    "code": "SALES2024",
    "isActive": true,
    "createdAt": "2024-08-24T00:00:00.000Z",
    "updatedAt": "2024-08-24T00:00:00.000Z"
  },
  "registerContractorTotalCount": 15,
  "registerTongPlaceTotalCount": 8
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `userProfile` | object | Complete user profile information |
| `userProfile.user` | object | Basic user information |
| `userProfile.name` | string | Sales manager name |
| `userProfile.email` | string | Sales manager email |
| `userProfile.address` | string | Address |
| `userProfile.addressDetail` | string | Detailed address |
| `userProfile.nationality` | string | Nationality |
| `userProfile.representativeIndustry` | string | Representative industry |
| `userProfile.salesPartnerCompanyName` | string | Sales partner company name |
| `referralCode` | object/null | Associated referral code information |
| `referralCode.code` | string | Referral code value |
| `referralCode.isActive` | boolean | Whether referral code is active |
| `registerContractorTotalCount` | number | Total contractors registered with this referral code |
| `registerTongPlaceTotalCount` | number | Total TongPlaces registered with this referral code |

## Error Responses

### 400 Bad Request
Sales manager not found or invalid UUID format:
```json
{
  "statusCode": 400,
  "message": "Sales manager not found",
  "error": "Bad Request"
}
```

### 401 Unauthorized
Invalid or missing admin token:
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "error": "Unauthorized"
}
```

### 403 Forbidden
Insufficient permissions (non-admin user):
```json
{
  "statusCode": 403,
  "message": "Admin privileges required",
  "error": "Forbidden"
}
```

### 500 Internal Server Error
Server error during profile retrieval:
```json
{
  "statusCode": 500,
  "message": "Failed to retrieve sales manager profile",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **Authentication**: Validates admin access token and permissions
2. **User Lookup**: Retrieves sales manager user profile by UUID
3. **Referral Code**: Fetches associated referral code information
4. **Statistics**: Calculates registration counts for contractors and TongPlaces
5. **Response Assembly**: Combines all information into comprehensive response

## Usage Notes
- Only back-office administrators can access this endpoint
- The `referralCode` field may be `null` if no referral code is assigned
- Registration counts reflect the lifetime statistics for the referral code
- Profile information includes both basic user data and extended sales manager details

## Related Endpoints
- `PATCH /users/back-office/admins/:salesManagerUUID/sales-managers/profiles` - Update sales manager profile
- `GET /users/back-office/admins/sales-managers/search` - Search sales managers
- `GET /users/back-office/sales-managers/profiles/detail` - Get own profile (sales manager)