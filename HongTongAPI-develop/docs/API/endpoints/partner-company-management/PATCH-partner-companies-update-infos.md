# PATCH /v1/partner-companies/update-infos

## Overview
Updates partner company information. This endpoint allows modification of company details but explicitly excludes logo and business registration certificate images, which must be updated through separate file upload APIs.

## Endpoint Information
- **Method**: PATCH
- **URL**: `/v1/partner-companies/update-infos`
- **Controller**: `PartnerCompaniesController.updatePartnerCompany`
- **Authentication**: Required (Bearer Token)

## Authentication & Authorization
- **Guard**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Permission**: Role-based access control
- **Bearer Token**: Required in Authorization header

### Role Requirements
- **Contractor**: OWNER, CO_OWNER, MANAGER (hierarchy strength: 0)
- **PartnerCompany**: OWNER, CO_OWNER, MANAGER (hierarchy strength: 1)

## Request Specification

### Content Type
```
application/json
```

### Request Body Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `partnerCompanyUUID` | string | Yes | Partner company UUID to update | Valid UUID v4 |
| `name` | string | No | Partner company name | 1-200 characters |
| `address` | string | No | Company address | - |
| `addressDetail` | string | No | Detailed address | - |
| `longitude` | number | No | Address longitude | -180 to 180 |
| `latitude` | number | No | Address latitude | -90 to 90 |
| `email` | string | No | Company email | Valid email format |
| `tel` | string | No | Company telephone (numbers only, no dashes) | - |
| `phone` | string | No | Company mobile phone (numbers only, no dashes) | - |
| `locale` | string | No | Phone locale code | Valid mobile locale |
| `dunsNumber` | string | No | D-U-N-S number (numbers only, no dashes) | - |
| `timeZoneLocale` | string | No | IANA timezone | Valid timezone |

### Restricted Fields
The following fields are **NOT** allowed in update requests and will result in a 400 Bad Request error:
- `logoImg` - Must be updated through file upload API
- `businessRegisterNumberImg` - Must be updated through file upload API

### Request Body Example
```json
{
  "partnerCompanyUUID": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Updated ABC 협력사",
  "address": "서울시 서초구 강남대로 456",
  "addressDetail": "789호",
  "longitude": 127.0299,
  "latitude": 37.4999,
  "email": "updated@abc-partner.com",
  "tel": "0298765432",
  "phone": "01098765432",
  "dunsNumber": "987654321",
  "timeZoneLocale": "Asia/Seoul"
}
```

## Response Specification

### Success Response (200 OK)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Updated ABC 협력사",
  "address": "서울시 서초구 강남대로 456",
  "addressDetail": "789호",
  "longitude": 127.0299,
  "latitude": 37.4999,
  "email": "updated@abc-partner.com",
  "tel": "0298765432",
  "phone": "01098765432",
  "locale": "ko-KR",
  "businessRegisterNumber": "1234567890",
  "dunsNumber": "987654321",
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://public-bucket.s3.amazonaws.com/partner-company/logo.jpg",
  "businessRegisterNumberImg": "https://private-bucket.s3.amazonaws.com/partner-company/cert.jpg",
  "version": 2,
  "ownerUUID": "user-uuid-here",
  "createdAt": "2024-01-15T09:30:00Z",
  "updatedAt": "2024-01-15T10:45:00Z",
  "deletedAt": null
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Partner company unique identifier |
| `name` | string | Updated partner company name |
| `address` | string | Updated company address |
| `addressDetail` | string | Updated detailed address |
| `longitude` | number | Updated address longitude |
| `latitude` | number | Updated address latitude |
| `email` | string | Updated company email |
| `tel` | string | Updated company telephone |
| `phone` | string | Updated company mobile phone |
| `locale` | string | Phone locale code |
| `businessRegisterNumber` | string | Business registration number (unchanged) |
| `dunsNumber` | string | Updated D-U-N-S number |
| `timeZoneLocale` | string | Updated timezone |
| `logoImg` | string | Logo image URL (unchanged from update) |
| `businessRegisterNumberImg` | string | Certificate image URL (unchanged from update) |
| `version` | number | Incremented entity version |
| `ownerUUID` | string | Owner user UUID |
| `createdAt` | string | Original creation timestamp |
| `updatedAt` | string | Updated timestamp |
| `deletedAt` | string\|null | Soft delete timestamp |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. logoImg or businessRegisterNumberImg update is not supported.",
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

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "요청 시간이 초과되었습니다.",
  "error": "Request Timeout"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "중복된 리소스입니다.",
  "error": "Conflict"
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
curl -X PATCH "https://api.example.com/v1/partner-companies/update-infos" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "partnerCompanyUUID": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Updated ABC 협력사",
    "address": "서울시 서초구 강남대로 456",
    "email": "updated@abc-partner.com",
    "phone": "01098765432"
  }'
```

### JavaScript Example
```javascript
const updateData = {
  partnerCompanyUUID: "550e8400-e29b-41d4-a716-446655440000",
  name: "Updated ABC 협력사",
  address: "서울시 서초구 강남대로 456",
  addressDetail: "789호",
  email: "updated@abc-partner.com",
  phone: "01098765432",
  dunsNumber: "987654321"
};

const response = await fetch('/v1/partner-companies/update-infos', {
  method: 'PATCH',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(updateData)
});

const updatedPartnerCompany = await response.json();
```

### TypeScript Interface
```typescript
interface UpdatePartnerCompanyRequest {
  partnerCompanyUUID: string;
  name?: string;
  address?: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  locale?: string;
  dunsNumber?: string;
  timeZoneLocale?: string;
}

interface UpdatePartnerCompanyResponse {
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

### Transaction Management
- Uses database transactions to ensure data consistency
- MongoDB operations are performed within the same session
- Automatic rollback on any failure during the update process

### Field Validation
- Performs server-side validation on all input fields
- Longitude must be between -180 and 180
- Latitude must be between -90 and 90
- Email must be in valid format
- Phone locale must be from supported list

### Update Logic
- Only updates fields that are provided (not null/undefined)
- Preserves existing values for omitted fields
- Increments entity version for optimistic locking
- Updates both MySQL and MongoDB documents

### File Handling Restriction
- Explicitly blocks `logoImg` and `businessRegisterNumberImg` updates
- Returns 400 Bad Request if these fields are included
- Directs users to use dedicated file upload APIs

## Business Rules

### Access Control
1. **Contractor Users**: Can update partner companies with OWNER, CO_OWNER, or MANAGER roles
2. **Partner Company Users**: Can update their own company with OWNER, CO_OWNER, or MANAGER roles
3. **Hierarchy**: Contractor permissions have higher strength than partner company permissions

### Update Restrictions
1. Business registration number cannot be changed through this endpoint
2. Image fields require separate file upload processes
3. Owner UUID cannot be modified
4. Soft-deleted companies cannot be updated

### Data Synchronization
- Updates are synchronized between MySQL and MongoDB
- Geolocation data is updated in MongoDB for spatial queries
- Entity versioning prevents concurrent update conflicts

## Related APIs
- [POST /v1/partner-companies/](./POST-partner-companies.md) - Create new partner company
- [GET /v1/partner-companies/infos](./GET-partner-companies-infos.md) - Retrieve partner company information
- [GET /v1/partner-companies/search-tong-place/:partnerCompanyUUID](./GET-partner-companies-search-tong-place-partnerCompanyUUID.md) - Get associated TongPlaces

## Notes
- Image updates must be performed through dedicated file upload endpoints
- The `version` field is automatically incremented to support optimistic locking
- Geographic coordinates are updated in both relational and document databases
- Changes are logged for audit purposes
- All optional fields can be set to null to clear existing values