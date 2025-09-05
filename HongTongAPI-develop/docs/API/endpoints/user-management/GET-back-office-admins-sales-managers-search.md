# GET /users/back-office/admins/sales-managers/search

Search sales managers by keyword with pagination.

## Summary
Allows back-office administrators to search and filter sales managers using various criteria including name, email, company name, and other profile information. Supports pagination and returns comprehensive sales manager information including referral code statistics.

## HTTP Method and URL
```
GET /users/back-office/admins/sales-managers/search
```

## Authentication
**Required**: Back-office Admin Authentication
- **Guard**: `JWTBackOfficeAdminGuard`
- **Token Type**: Admin access token
- **Header**: `Authorization: Bearer <admin_token>`

## Request Parameters

### Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer token for admin authentication |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `keyword` | string | No | - | Search keyword for name, email, or company |
| `page` | number | No | 1 | Page number (1-based) |
| `limit` | number | No | 20 | Number of results per page (max 100) |
| `sortBy` | string | No | 'createdAt' | Sort field (createdAt, name, email) |
| `sortOrder` | string | No | 'desc' | Sort order (asc, desc) |
| `status` | string | No | - | Filter by user status (active, inactive) |
| `companyName` | string | No | - | Filter by sales partner company name |

## Request Example
```bash
curl -X GET \
  'https://api.tongpeople.com/users/back-office/admins/sales-managers/search?keyword=김&page=1&limit=10&sortBy=name&sortOrder=asc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

## Response

### Success Response (200 OK)
```json
{
  "userProfiles": [
    {
      "user": {
        "uuid": "123e4567-e89b-12d3-a456-426614174000",
        "phone": "+821012345678",
        "state": "active",
        "role": "sales_manager",
        "createdAt": "2024-08-24T00:00:00.000Z",
        "updatedAt": "2024-08-24T00:00:00.000Z"
      },
      "profile": {
        "name": "김세일즈",
        "email": "sales@partner.com",
        "address": "서울시 강남구 테헤란로 123",
        "nationality": "대한민국",
        "representativeIndustry": "건설업",
        "salesPartnerCompanyName": "파트너컴퍼니"
      }
    }
  ],
  "referralCodes": [
    {
      "userUUID": "123e4567-e89b-12d3-a456-426614174000",
      "code": "SALES2024",
      "usageCount": 25,
      "isActive": true,
      "createdAt": "2024-08-24T00:00:00.000Z"
    }
  ],
  "totalCount": 15,
  "page": 1,
  "limit": 10,
  "totalPages": 2,
  "hasNext": true,
  "hasPrevious": false
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `userProfiles` | array | Array of sales manager profiles |
| `userProfiles[].user` | object | Basic user information |
| `userProfiles[].user.uuid` | string | User unique identifier |
| `userProfiles[].user.phone` | string | Phone number |
| `userProfiles[].user.state` | string | User status (active/inactive) |
| `userProfiles[].user.role` | string | User role (sales_manager) |
| `userProfiles[].profile` | object | Extended profile information |
| `userProfiles[].profile.name` | string | Sales manager name |
| `userProfiles[].profile.email` | string | Email address |
| `userProfiles[].profile.salesPartnerCompanyName` | string | Company name |
| `referralCodes` | array | Associated referral codes |
| `referralCodes[].userUUID` | string | User UUID for referral code |
| `referralCodes[].code` | string | Referral code value |
| `referralCodes[].usageCount` | number | Number of times used |
| `referralCodes[].isActive` | boolean | Whether code is active |
| `totalCount` | number | Total number of matching results |
| `page` | number | Current page number |
| `limit` | number | Results per page |
| `totalPages` | number | Total number of pages |
| `hasNext` | boolean | Whether there are more pages |
| `hasPrevious` | boolean | Whether there are previous pages |

## Error Responses

### 400 Bad Request
Invalid query parameters:
```json
{
  "statusCode": 400,
  "message": [
    "limit must not be greater than 100",
    "page must be a positive number"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
Invalid or missing admin token:
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
Insufficient permissions (non-admin):
```json
{
  "statusCode": 403,
  "message": "Admin privileges required",
  "error": "Forbidden"
}
```

### 500 Internal Server Error
Server error during search:
```json
{
  "statusCode": 500,
  "message": "Failed to search sales managers",
  "error": "Internal Server Error"
}
```

## Search Capabilities
- **Keyword Search**: Searches across name, email, and company name
- **Exact Match**: Company name can be filtered exactly
- **Status Filter**: Filter by active/inactive users
- **Case Insensitive**: All text searches are case insensitive
- **Partial Match**: Supports partial keyword matching
- **Multiple Fields**: Single keyword searches multiple profile fields

## Sorting Options
| Sort By | Description |
|---------|-------------|
| `createdAt` | Account creation date (default) |
| `name` | Sales manager name |
| `email` | Email address |
| `updatedAt` | Last profile update |

## Pagination Details
- **Default Page Size**: 20 results per page
- **Maximum Page Size**: 100 results per page
- **Page Numbers**: 1-based indexing
- **Navigation**: Includes hasNext/hasPrevious flags
- **Total Count**: Shows total matching results across all pages

## Business Logic
1. **Authentication**: Validates admin access token
2. **Parameter Validation**: Validates all query parameters
3. **Search Query**: Builds database query with filters and search criteria
4. **Profile Lookup**: Retrieves matching sales manager profiles
5. **Referral Code Mapping**: Fetches associated referral codes
6. **Pagination**: Applies pagination and calculates metadata
7. **Result Assembly**: Combines profiles and referral codes in response

## Performance Considerations
- **Database Indexing**: Searches use optimized database indexes
- **Result Limiting**: Maximum page size prevents excessive memory usage
- **Query Optimization**: Efficient joins between user and profile tables
- **Caching**: Frequently searched results may be cached

## Usage Notes
- Empty keyword returns all sales managers (with pagination)
- Referral codes are matched to users in the response array
- Inactive users are included unless explicitly filtered out
- Search is performed across multiple profile fields simultaneously
- Results are sorted consistently for pagination stability

## Related Endpoints
- `GET /users/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail` - Get specific profile
- `GET /users/back-office/admins/users/search` - Search all users
- `POST /users/back-office/admins/sales-managers/create-account` - Create sales manager