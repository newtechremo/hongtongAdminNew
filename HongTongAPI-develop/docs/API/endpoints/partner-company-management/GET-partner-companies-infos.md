# GET /v1/partner-companies/infos

## Overview
Retrieves detailed information about a specific partner company. This endpoint supports querying by partner company UUID, business registration number, or company name.

## Endpoint Information
- **Method**: GET
- **URL**: `/v1/partner-companies/infos`
- **Controller**: `PartnerCompaniesController.findPartnerCompany`
- **Authentication**: Required (Bearer Token)

## Authentication & Authorization
- **Guard**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Permission**: Role-based access control
- **Bearer Token**: Required in Authorization header

### Role Requirements
- **Contractor**: OWNER, CO_OWNER, MANAGER (hierarchy strength: 0)
- **PartnerCompany**: OWNER, CO_OWNER, MANAGER (hierarchy strength: 1)

## Request Specification

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `partnerCompanyUUID` | string | No | Partner company UUID | Valid UUID v4 |
| `businessRegisterNumber` | string | No | Business registration number | String |
| `name` | string | No | Partner company name | String |

**Note**: At least one query parameter must be provided to identify the partner company.

### Example Requests
```
GET /v1/partner-companies/infos?partnerCompanyUUID=550e8400-e29b-41d4-a716-446655440000
GET /v1/partner-companies/infos?businessRegisterNumber=1234567890
GET /v1/partner-companies/infos?name=ABC협력사
```

## Response Specification

### Success Response (200 OK)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "name": "ABC 협력사",
  "address": "서울시 강남구 테헤란로 123",
  "addressDetail": "456호",
  "longitude": 127.0276,
  "latitude": 37.5665,
  "email": "info@abc-partner.com",
  "tel": "0212345678",
  "phone": "01012345678",
  "locale": "ko-KR",
  "businessRegisterNumber": "1234567890",
  "dunsNumber": "123456789",
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://public-bucket.s3.amazonaws.com/partner-company/logo.jpg",
  "businessRegisterNumberImg": "https://private-bucket.s3.amazonaws.com/partner-company/cert.jpg",
  "version": 1,
  "ownerUUID": "user-uuid-here",
  "createdAt": "2024-01-15T09:30:00Z",
  "updatedAt": "2024-01-15T09:30:00Z",
  "deletedAt": null
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Partner company unique identifier |
| `name` | string | Partner company name |
| `address` | string | Company address |
| `addressDetail` | string | Detailed address |
| `longitude` | number | Address longitude (-180 to 180) |
| `latitude` | number | Address latitude (-90 to 90) |
| `email` | string | Company email address |
| `tel` | string | Company telephone number |
| `phone` | string | Company mobile phone number |
| `locale` | string | Phone locale code |
| `businessRegisterNumber` | string | Business registration number |
| `dunsNumber` | string | D-U-N-S number |
| `timeZoneLocale` | string | IANA timezone |
| `logoImg` | string | Company logo image URL |
| `businessRegisterNumberImg` | string | Business registration certificate URL |
| `version` | number | Entity version for optimistic locking |
| `ownerUUID` | string | Owner user UUID |
| `createdAt` | string | Creation timestamp (ISO 8601) |
| `updatedAt` | string | Last update timestamp (ISO 8601) |
| `deletedAt` | string\|null | Soft delete timestamp (ISO 8601) |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다.",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 요청입니다.",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "접근 권한이 없습니다.",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "해당 리소스를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "요청 시간이 초과되었습니다.",
  "error": "Request Timeout"
}
```

#### 410 Gone
```json
{
  "statusCode": 410,
  "message": "해당 리소스는 더 이상 사용할 수 없습니다.",
  "error": "Gone"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "너무 많은 요청입니다.",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류입니다.",
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

## Example Usage

### cURL Example
```bash
# Query by UUID
curl -X GET "https://api.example.com/v1/partner-companies/infos?partnerCompanyUUID=550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Query by business registration number
curl -X GET "https://api.example.com/v1/partner-companies/infos?businessRegisterNumber=1234567890" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Query by name
curl -X GET "https://api.example.com/v1/partner-companies/infos?name=ABC협력사" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### JavaScript Example
```javascript
// Query by UUID
const response = await fetch('/v1/partner-companies/infos?partnerCompanyUUID=550e8400-e29b-41d4-a716-446655440000', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  }
});

const partnerCompany = await response.json();

// Query by business registration number
const responseByBRN = await fetch('/v1/partner-companies/infos?businessRegisterNumber=1234567890', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  }
});

const partnerCompanyByBRN = await responseByBRN.json();
```

### TypeScript Interface
```typescript
interface PartnerCompanyInfo {
  uuid: string;
  name: string;
  address?: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  locale?: string;
  businessRegisterNumber: string;
  dunsNumber?: string;
  timeZoneLocale: string;
  logoImg?: string;
  businessRegisterNumberImg?: string;
  version: number;
  ownerUUID: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}
```

## Implementation Details

### Database Query
- Uses TypeORM with optimized select fields
- Supports querying by multiple identifier types
- Implements soft delete awareness

### Role-Based Access Control
- Validates user permissions before returning data
- Supports hierarchical permission checking
- Different access levels for contractors vs partner companies

### Data Selection
- Returns only essential fields for performance
- Excludes sensitive internal data
- Includes version for optimistic locking support

## Business Rules

### Access Control
1. **Contractor Users**: Can view partner companies with OWNER, CO_OWNER, or MANAGER roles
2. **Partner Company Users**: Can view their own company with OWNER, CO_OWNER, or MANAGER roles
3. **Hierarchy**: Contractor permissions have higher strength (0) than partner company permissions (1)

### Query Flexibility
- Multiple identifier types supported for different use cases
- Business registration number for regulatory compliance
- Name-based queries for user-friendly searches
- UUID for precise system-level operations

### Privacy Considerations
- Business registration certificate images are stored in private S3 buckets
- Access to sensitive documents requires proper authorization
- Personal contact information is protected by role-based access

## Related APIs
- [POST /v1/partner-companies/](./POST-partner-companies.md) - Create new partner company
- [PATCH /v1/partner-companies/update-infos](./PATCH-partner-companies-update-infos.md) - Update partner company information
- [GET /v1/partner-companies/search-tong-place/:partnerCompanyUUID](./GET-partner-companies-search-tong-place-partnerCompanyUUID.md) - Get associated TongPlaces

## Notes
- This endpoint returns a single partner company object, not an array
- The `version` field is used for optimistic locking in update operations
- Soft-deleted partner companies will not be returned unless specifically accessed by authorized users
- Logo images are publicly accessible, while business registration documents require authentication