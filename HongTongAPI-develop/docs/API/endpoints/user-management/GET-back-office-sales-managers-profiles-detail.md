# GET /v1/users/back-office/sales-managers/profiles/detail

## Overview
영업 관리자가 자신의 상세 프로필 정보를 조회하는 API입니다. 개인정보, 소속 파트너사 정보, 추천 코드 및 실적 통계를 포함한 완전한 프로필 데이터를 제공하며, 영업 관리자의 개인 대시보드 및 성과 관리에 활용됩니다.

## Technical Specification

### Method & Path
- **Method**: `GET`
- **Path**: `/v1/users/back-office/sales-managers/profiles/detail`
- **Authentication**: `JWTSalesManagerGuard` (Sales Manager JWT token required)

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

## Request Example
```bash
curl -X GET \
  'https://api.tongpeople.com/users/back-office/sales-managers/profiles/detail' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

## Response

### Success Response (200 OK)
Based on actual implementation, the response structure is:

```json
{
  "userProfile": {
    "user": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "phone": "+821087654321",
      "state": "ACTIVE",
      "isAdmin": true,
      "adminRole": "SALES_MANAGER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-08-27T03:30:00.000Z"
    },
    "uuid": "550e8400-e29b-41d4-a716-446655440001",
    "name": "김영업",
    "email": "sales@partner.co.kr",
    "address": "서울특별시 강남구 테헤란로 123",
    "addressDetail": "ABC빌딩 5층",
    "nationality": "KR",
    "representativeIndustry": "건설업",
    "salesPartnerCompanyName": "파트너컴퍼니 주식회사",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-08-27T03:30:00.000Z"
  },
  "referralCode": {
    "uuid": "550e8400-e29b-41d4-a716-446655440002",
    "code": "SALES2024ABCD",
    "ownerUUID": "550e8400-e29b-41d4-a716-446655440000",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-08-27T03:30:00.000Z"
  },
  "registerContractorTotalCount": 25,
  "registerTongPlaceTotalCount": 18
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `userProfile` | object | Complete user profile information |
| `userProfile.user` | object | Basic user account information |
| `userProfile.user.uuid` | string | User unique identifier |
| `userProfile.user.phone` | string | Phone number (ID) |
| `userProfile.user.state` | string | Account state (active/inactive) |
| `userProfile.user.role` | string | User role (sales_manager) |
| `userProfile.name` | string | Sales manager full name |
| `userProfile.email` | string | Email address |
| `userProfile.address` | string | Primary address |
| `userProfile.addressDetail` | string | Detailed address |
| `userProfile.nationality` | string | Nationality |
| `userProfile.representativeIndustry` | string | Representative industry |
| `userProfile.salesPartnerCompanyName` | string | Sales partner company name |
| `referralCode` | object/null | Associated referral code information |
| `referralCode.code` | string | Referral code value |
| `referralCode.isActive` | boolean | Whether referral code is active |
| `referralCode.usageCount` | number | Total times code has been used |
| `performance` | object | Performance metrics (optional) |

## Error Responses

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
Insufficient permissions (non-sales-manager):
```json
{
  "statusCode": 403,
  "message": "Sales manager privileges required",
  "error": "Forbidden"
}
```

### 404 Not Found
Profile not found for authenticated user:
```json
{
  "statusCode": 404,
  "message": "Sales manager profile not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
Server error during profile retrieval:
```json
{
  "statusCode": 500,
  "message": "Failed to retrieve profile information",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **Authentication**: Validates sales manager access token
2. **User Context**: Extracts user UUID from token
3. **Profile Retrieval**: Fetches complete profile information
4. **Referral Code**: Retrieves associated referral code and statistics
5. **Performance Metrics**: Calculates performance data (optional)
6. **Response Assembly**: Combines all information for response

## Usage Notes
- Sales manager can only access their own profile information
- The `referralCode` field may be `null` if no referral code is assigned
- Profile information includes both basic user data and extended sales manager details
- Performance metrics may be included for business intelligence purposes
- All sensitive information is included since this is the user's own data

## Security Considerations
- Token must be valid and belong to a sales manager role
- Profile data is filtered to include only information belonging to the authenticated user
- No access to other sales managers' information through this endpoint

## Related Endpoints
- `PATCH /users/back-office/sales-managers/profiles` - Update own profile
- `PATCH /users/back-office/sales-managers/password` - Update password
- `GET /users/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail` - Admin view of profile