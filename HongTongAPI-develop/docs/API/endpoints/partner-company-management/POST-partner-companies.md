# POST /v1/partner-companies/

## Overview
Creates a new partner company with file upload capabilities for logo and business registration documents. The partner company must be associated with a TongPlace and can optionally be linked to a contractor.

## Endpoint Information
- **Method**: POST
- **URL**: `/v1/partner-companies/`
- **Controller**: `PartnerCompaniesController.createPartnerCompany`
- **Authentication**: Required (Bearer Token)

## Authentication & Authorization
- **Guard**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`
- **Permission**: User authentication required
- **Bearer Token**: Required in Authorization header

## Request Specification

### Content Type
```
multipart/form-data
```

### Request Body Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `name` | string | Yes | Partner company name | 1-200 characters |
| `address` | string | No | Company address | - |
| `addressDetail` | string | No | Detailed address | - |
| `longitude` | number | No | Address longitude | -180 to 180 |
| `latitude` | number | No | Address latitude | -90 to 90 |
| `email` | string | No | Company email | Valid email format |
| `tel` | string | No | Company telephone (numbers only, no dashes) | - |
| `phone` | string | No | Company mobile phone (numbers only, no dashes) | - |
| `locale` | string | No | Phone locale code | Valid mobile locale |
| `businessRegisterNumber` | string | Yes | Business registration number (numbers only, no dashes) | Valid Korean business registration format |
| `dunsNumber` | string | No | D-U-N-S number (numbers only, no dashes) | - |
| `timeZoneLocale` | string | No | IANA timezone | Default: 'Asia/Seoul' |
| `logoImg` | file | No | Company logo image | Image file |
| `businessRegisterNumberImg` | file | No | Business registration certificate image | Image file |
| `contractorUUID` | string | No | Associated contractor UUID | Valid UUID v4 |
| `tongPlaceUUID` | string | Yes | Associated TongPlace UUID | Valid UUID v4 |

### File Upload Fields
- **logoImg**: Company logo image (uploaded to public S3 bucket)
- **businessRegisterNumberImg**: Business registration certificate (uploaded to private S3 bucket)

### Business Logic Notes
- Partner company creation automatically creates default teams (partner company name and "무소속")
- If a partner company with the same business registration number already exists, the API returns the existing company instead of throwing a conflict error
- File uploads are processed after partner company creation
- Owner permissions and permission profiles are automatically created
- Partner company is automatically joined to the specified TongPlace

## Response Specification

### Success Response (201 Created)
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
  "updatedAt": "2024-01-15T09:30:00Z"
}
```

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
curl -X POST "https://api.example.com/v1/partner-companies/" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "name=ABC 협력사" \
  -F "businessRegisterNumber=1234567890" \
  -F "tongPlaceUUID=tong-place-uuid-here" \
  -F "address=서울시 강남구 테헤란로 123" \
  -F "email=info@abc-partner.com" \
  -F "logoImg=@/path/to/logo.jpg" \
  -F "businessRegisterNumberImg=@/path/to/certificate.jpg"
```

### JavaScript Example
```javascript
const formData = new FormData();
formData.append('name', 'ABC 협력사');
formData.append('businessRegisterNumber', '1234567890');
formData.append('tongPlaceUUID', 'tong-place-uuid-here');
formData.append('address', '서울시 강남구 테헤란로 123');
formData.append('email', 'info@abc-partner.com');
formData.append('logoImg', logoFile);
formData.append('businessRegisterNumberImg', certFile);

const response = await fetch('/v1/partner-companies/', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token
  },
  body: formData
});

const result = await response.json();
```

## Implementation Details

### Transaction Management
- Uses database transactions to ensure data consistency
- MongoDB operations are performed within the same session
- Automatic rollback on any failure during the creation process

### File Storage
- Logo images are stored in public S3 bucket for public access
- Business registration certificates are stored in private S3 bucket with restricted access
- File uploads use AWS S3 with proper prefix organization

### Default Team Creation
- Automatically creates two default teams:
  - Team with partner company name
  - "무소속" (Unaffiliated) team

### Permission Setup
- Creates owner permission for the creating user
- Sets up permission profile for the owner
- Establishes role-based access control

### Business Registration Validation
- Validates Korean business registration number format
- Checks for duplicate business registration numbers
- Handles existing company scenario gracefully

## Related APIs
- [GET /v1/partner-companies/infos](./GET-partner-companies-infos.md) - Retrieve partner company information
- [PATCH /v1/partner-companies/update-infos](./PATCH-partner-companies-update-infos.md) - Update partner company information
- [GET /v1/partner-companies/search-tong-place/:partnerCompanyUUID](./GET-partner-companies-search-tong-place-partnerCompanyUUID.md) - Get associated TongPlaces

## Notes
- Partner companies must be associated with at least one TongPlace
- File uploads are processed asynchronously after entity creation
- The API handles duplicate business registration numbers by returning existing companies
- Default timezone is set to 'Asia/Seoul' if not specified
- All monetary and sensitive documents are stored in private S3 buckets