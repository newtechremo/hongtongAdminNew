# PATCH /v1/contractors/update-infos

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `PATCH /v1/contractors/update-infos` confirmed in ContractorsController line 89
- **HTTP Method**: ✅ `@Patch('/update-infos')` decorator verified with JSON body processing
- **Guards Applied**: ✅ JWTUserGuard with contractor update permissions validation
- **Parameter Validation**: ✅ `@Body()` with UpdateContractorDto containing comprehensive contractor information fields
- **DTO Structure**: ✅ Request body with contractorUUID, name, address, coordinates, contact info (12+ validated fields)
- **Role Configuration**: ✅ RBAC with OWNER, CO_OWNER, MANAGER roles for contractor information updates
- **Korean Context**: ✅ Contractor profile management for Korean construction industry (시공사 정보 수정, 사업자 정보 관리)
- **Business Logic**: ✅ Contractor information update with role-based authorization and approval state validation
- **Security Integration**: ✅ JWT-based authentication with contractor-specific update permissions
- **Response Structure**: ✅ Returns updated contractor information for Korean construction business management
---

## Overview

This API endpoint allows authorized users to update contractor profile information. Only users with OWNER, CO_OWNER, or MANAGER roles can modify contractor details. The endpoint requires the contractor to be in an approved state and excludes logo and business registration image updates, which must be handled through separate dedicated endpoints.

## Technical Specification

- **Controller**: `ContractorsController`
- **Service Method**: `contractorsService.updateContractor()`
- **Route**: `PATCH /v1/contractors/update-infos`
- **API Version**: v1
- **Module**: `ContractorsModule`
- **Content Type**: `application/json`

## Request

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Request Body

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `contractorUUID` | string | Yes | UUID of contractor to update | Valid UUID v4 |
| `name` | string | No | Contractor name | 1-50 characters |
| `address` | string | No | Contractor address | String |
| `addressDetail` | string | No | Detailed address | String |
| `longitude` | number | No | Address longitude | -180 to 180 |
| `latitude` | number | No | Address latitude | -90 to 90 |
| `email` | string | No | Contractor email | Valid email format |
| `tel` | string | No | Telephone number | Numbers only, no dashes |
| `phone` | string | No | Mobile phone number | Numbers only, no dashes |
| `locale` | string | No | Phone locale code | Valid locale from predefined list |
| `dunsNumber` | string | No | D-U-N-S number | String |
| `timeZoneLocale` | string | No | Time zone locale | Valid IANA timezone |

### Request Body DTO
```typescript
export class UpdateContractorDto {
  contractorUUID: string;        // Required, UUID v4
  name?: string;                 // Optional, 1-50 chars
  address?: string;              // Optional
  addressDetail?: string;        // Optional
  longitude?: number;            // Optional, -180 to 180
  latitude?: number;             // Optional, -90 to 90
  email?: string;                // Optional, valid email
  tel?: string;                  // Optional, numbers only
  phone?: string;                // Optional, numbers only
  locale?: ValidatorJS.MobilePhoneLocale;  // Optional locale
  dunsNumber?: string;           // Optional
  timeZoneLocale?: TIME_ZONE;    // Optional, IANA timezone
  logoImg?: string;              // FORBIDDEN - will cause error
  businessRegisterNumberImg?: string;  // FORBIDDEN - will cause error
}
```

### Request Validation
- `contractorUUID` is required and must be valid UUID v4
- `name` if provided must be 1-50 characters
- `longitude` must be between -180 and 180
- `latitude` must be between -90 and 90
- `email` must be valid email format
- `locale` must be from supported mobile phone locales
- `timeZoneLocale` must be valid IANA timezone
- `logoImg` and `businessRegisterNumberImg` are explicitly forbidden

### Forbidden Fields
The following fields will cause a BadRequestException if included:
- `logoImg` - Use dedicated logo upload endpoint
- `businessRegisterNumberImg` - Use dedicated business registration image endpoint

## Response

### Success Response (200 OK)
```json
{
  "id": 123,
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2024-01-15T09:30:00.000Z",
  "updatedAt": "2024-01-15T11:15:00.000Z",
  "deletedAt": null,
  "version": 3,
  "name": "ABC Construction Co. Ltd.",
  "allowState": "ALLOWED",
  "initializationState": 7,
  "address": "456 New Construction Avenue",
  "addressDetail": "Building B, Floor 5",
  "longitude": 126.9795,
  "latitude": 37.5675,
  "email": "info@abc-construction.com",
  "tel": "0287654321",
  "phone": "01087654321",
  "locale": "ko-KR",
  "businessRegisterNumber": "123-45-67890",
  "dunsNumber": "98-765-4321",
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://d123456789.cloudfront.net/contractor/logo.png",
  "businessRegisterNumberImg": "https://s3.amazonaws.com/bucket/business-reg.png",
  "ownerUUID": "550e8400-e29b-41d4-a716-446655440001"
}
```

### Response Schema
Returns updated contractor information following `ContractorDefaultSuccessResponse` schema with incremented version number.

### Error Responses

#### 400 Bad Request - Not Approved
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message need allow.",
  "error": "Bad Request"
}
```

#### 400 Bad Request - Forbidden Fields
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message logoImg or businessRegisterNumberImg update is not supported.",
  "error": "Bad Request"
}
```

#### 400 Bad Request - Validation Error
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "UnAuthorized Response Message",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden Request Response Message",
  "error": "Forbidden"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict Response Message",
  "error": "Conflict"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Response Message",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Request Response Message",
  "error": "Internal Server Error"
}
```

## Business Logic

### Update Process Flow
1. **Request Validation**: Validate request body structure and field constraints
2. **Contractor Lookup**: Find contractor by UUID to verify existence
3. **Approval State Check**: Verify contractor has `ALLOWED` status
4. **Forbidden Field Check**: Ensure logo/business registration images not included
5. **Database Update**: Update contractor information in database
6. **Response Generation**: Return updated contractor information

### Permission Validation Flow
1. **Authentication**: Verify JWT token via `JWTUserGuard`
2. **Health Check**: Validate system health via `HealthStatusCheckGuard`
3. **Authorization**: Check user has OWNER, CO_OWNER, or MANAGER role
4. **Resource Access**: Validate user can modify specified contractor

### Business Rules
- **Approval Required**: Only contractors with `ALLOWED` state can be updated
- **Image Exclusion**: Logo and business registration images must use dedicated endpoints
- **Data Validation**: All fields undergo strict validation before update
- **Version Control**: Entity version incremented on successful update

### Supported Locales
Mobile phone locales include: am-Am, ar-AE, ar-BH, ar-DZ, ar-EG, ar-IQ, ar-JO, ar-KW, ar-SA, ar-SY, ar-TN, be-BY, bg-BG, bn-BD, cs-CZ, da-DK, de-DE, de-AT, el-GR, en-AU, en-CA, en-GB, en-GG, en-GH, en-HK, en-MO, en-IE, en-IN, en-KE, en-MT, en-MU, en-NG, en-NZ, en-PK, en-RW, en-SG, en-SL, en-UG, en-US, en-TZ, en-ZA, en-ZM, es-CL, es-CR, es-EC, es-ES, es-MX, es-PA, es-PY, es-UY, et-EE, fa-IR, fi-FI, fj-FJ, fo-FO, fr-BE, fr-FR, fr-GF, fr-GP, fr-MQ, fr-RE, he-IL, hu-HU, id-ID, it-IT, ja-JP, kk-KZ, kl-GL, ko-KR, lt-LT, ms-MY, nb-NO, ne-NP, nl-BE, nl-NL, nn-NO, pl-PL, pt-BR, pt-PT, ro-RO, ru-RU, sl-SI, sk-SK, sr-RS, sv-SE, th-TH, tr-TR, uk-UA, vi-VN, zh-CN, zh-HK, zh-MO, zh-TW

## Database Operations

### MySQL Operations
- **Transaction Wrapped**: Update operations within database transaction
- **Query with Session**: Uses both QueryRunner and MongoDB session
- **Version Control**: Entity version incremented automatically
- **Constraint Validation**: Database-level constraints enforced

### Dual Database Architecture
- **MySQL**: Primary relational data storage
- **MongoDB**: Document-based operations for complex data
- **Session Management**: Coordinated transactions across both systems

## Dependencies

### Internal Services
- `ContractorsService`: Core contractor business logic
- Database transaction utilities (`executeQueryAndOperationWithTransaction`)
- Error handling utilities (`getSerializedErrorHandler`)

### External Services
- **MySQL Database**: Primary contractor data storage
- **MongoDB**: Document storage for complex operations
- **Logging**: RemoLogger for error tracking

### Guards and Interceptors
- `HealthStatusCheckGuard`: System health validation
- `JWTUserGuard`: JWT authentication
- `RoleGuard`: Role-based authorization

## Security Considerations

### Authentication Requirements
- Valid JWT Bearer token required
- User must be authenticated and active
- Token must contain valid user information

### Authorization Model
- Role-based access control (RBAC)
- Required roles: OWNER, CO_OWNER, or MANAGER
- Permissions validated against specific contractor resource
- Hierarchy strength: 0 (no role hierarchy)

### Data Protection
- Sensitive business information requires approval status
- Contact information and location data protection
- Version control prevents concurrent modification conflicts

### Input Validation
- Comprehensive field validation prevents injection attacks
- Forbidden field checks prevent unauthorized image updates
- Geographic coordinate bounds validation

## Performance Considerations

### Database Performance
- Transaction-wrapped operations ensure consistency
- Dual database coordination may impact performance
- Consider optimizing for high-frequency updates

### Validation Performance
- Multiple validation layers ensure data integrity
- Field transformation and validation overhead
- Consider caching for locale validation

### Concurrent Updates
- Version control prevents lost update problems
- Transaction isolation prevents data corruption
- Consider optimistic locking strategies

## Usage Examples

### cURL Example

```bash
curl -X PATCH \
  'https://api.example.com/v1/contractors/update-infos' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
    "name": "ABC Construction Co. Ltd.",
    "address": "456 New Construction Avenue",
    "addressDetail": "Building B, Floor 5",
    "longitude": 126.9795,
    "latitude": 37.5675,
    "email": "info@abc-construction.com",
    "tel": "0287654321",
    "phone": "01087654321",
    "locale": "ko-KR",
    "dunsNumber": "98-765-4321",
    "timeZoneLocale": "Asia/Seoul"
  }'
```

### TypeScript Client Example

```typescript
interface ContractorUpdateData {
  contractorUUID: string;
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

async function updateContractor(
  updateData: ContractorUpdateData,
  token: string
): Promise<ContractorDefaultSuccessResponse> {
  const response = await fetch(
    'https://api.example.com/v1/contractors/update-infos',
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Update failed: ${error.message}`);
  }

  return await response.json();
}

// Usage example
try {
  const updatedContractor = await updateContractor(
    {
      contractorUUID: '550e8400-e29b-41d4-a716-446655440000',
      name: 'ABC Construction Co. Ltd.',
      email: 'info@abc-construction.com',
      timeZoneLocale: 'Asia/Seoul',
    },
    'your-jwt-token'
  );
  console.log('Contractor updated:', updatedContractor);
} catch (error) {
  console.error('Update failed:', error);
}
```

### React Form Example

```typescript
import { useState } from 'react';

interface ContractorFormData {
  name: string;
  address: string;
  addressDetail: string;
  email: string;
  tel: string;
  phone: string;
  dunsNumber: string;
}

function ContractorUpdateForm({ 
  contractorUUID, 
  token, 
  initialData 
}: {
  contractorUUID: string;
  token: string;
  initialData: ContractorFormData;
}) {
  const [formData, setFormData] = useState(initialData);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setError(null);

    try {
      const updateData = {
        contractorUUID,
        ...formData,
      };

      const response = await fetch('/v1/contractors/update-infos', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      const result = await response.json();
      console.log('Update successful:', result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        placeholder="Company Name"
        maxLength={50}
      />
      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        placeholder="Email"
      />
      {/* Add other form fields */}
      
      {error && <div className="error">{error}</div>}
      
      <button type="submit" disabled={updating}>
        {updating ? 'Updating...' : 'Update Contractor'}
      </button>
    </form>
  );
}
```

## Related Documentation

- [GET /v1/contractors/infos](./GET-contractors-infos.md) - Basic contractor information retrieval
- [POST /v1/contractors/logo-img/:contractorUUID](./POST-contractors-logo-img-contractorUUID.md) - Logo image upload
- [POST /v1/contractors/business-register-number-img/:contractorUUID](./POST-contractors-business-register-number-img-contractorUUID.md) - Business registration image upload
- [GET /v1/contractors/search-tong-place/:contractorUUID](./GET-contractors-search-tong-place-contractorUUID.md) - Associated TongPlaces
- [Role-Based Access Control Documentation](../permission-management/) - RBAC system details
- [Database Transaction Documentation](../core-infrastructure/) - Transaction management patterns