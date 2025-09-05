# GET /v1/tong-place-attendances/search-contractor

## Overview

**Priority**: MEDIUM  
**Category**: Business Operations Admin  
**Description**: Search contractors by construction site - business operations search endpoint that allows finding contractors associated with specific construction sites, supporting attendance management and operational workflows.

This endpoint provides a way to discover and retrieve contractor information based on their association with specific TongPlaces (construction sites). It's primarily used in attendance management workflows, operational planning, and contractor selection processes.

---

## Authentication & Authorization

### Required Authentication
- **Type**: JWT Bearer Token
- **Header**: `Authorization: Bearer <token>`
- **Guard**: `JWTUserGuard` - Requires valid user authentication

### Required Permissions
- **User Role**: Authenticated users with valid JWT tokens
- **Access Level**: Standard user access to contractor information within associated TongPlaces
- **Emergency Siren Guard**: Applies emergency siren restrictions (whitelisted endpoint for PC admin access)

### Guard Stack
1. **HealthStatusCheckGuard**: Ensures system is operating normally
2. **JWTUserGuard**: Validates JWT token and user authentication
3. **EmergencySirenGuard**: Manages emergency mode access restrictions

---

## Request Specification

### HTTP Method
```
GET /v1/tong-place-attendances/search-contractor
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Optional | Construction site UUID to search contractors for |
| `businessRegisterNumber` | string | Optional | Business registration number for contractor search |
| `tongPlaceNumber` | string | Optional | TongPlace phone number for identification |

#### Query Parameter Details

**tongPlaceUUID**
- **Format**: UUID v4
- **Purpose**: Primary identifier for construction sites
- **Usage**: Most common search parameter for finding contractors associated with a specific site

**businessRegisterNumber**
- **Format**: String
- **Purpose**: Alternative search method using business registration details
- **Usage**: Secondary identification method

**tongPlaceNumber**
- **Format**: String
- **Purpose**: Phone-based identification for TongPlaces
- **Usage**: Alternative identification when UUID is not available

### Request Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Example
```bash
curl -X GET "https://api.example.com/v1/tong-place-attendances/search-contractor?tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Response Specification

### Success Response (200 OK)

Returns contractor information associated with the specified TongPlace.

#### Response Schema
```json
{
  "id": "number",
  "uuid": "string (UUID)",
  "createdAt": "string (ISO 8601)",
  "updatedAt": "string (ISO 8601)", 
  "deletedAt": "string (ISO 8601) | null",
  "name": "string",
  "allowState": "string (enum)",
  "initializationState": "number (enum)",
  "address": "string | null",
  "addressDetail": "string | null",
  "longitude": "number | null",
  "latitude": "number | null",
  "email": "string | null",
  "tel": "string | null",
  "phone": "string | null",
  "locale": "string | null",
  "businessRegisterNumber": "string",
  "dunsNumber": "string | null",
  "timeZoneLocale": "string (enum)",
  "logoImg": "string | null",
  "businessRegisterNumberImg": "string | null",
  "version": "number",
  "ownerUUID": "string (UUID)"
}
```

#### Field Descriptions

**Core Identification**
- `id`: Internal database ID
- `uuid`: Unique identifier for the contractor
- `name`: Contractor company name
- `businessRegisterNumber`: Business registration number

**Status & State**
- `allowState`: Permission state (`REQUESTED`, `ALLOWED`, `REJECTED`, `REVOKED`)
- `initializationState`: Setup completion status (template data initialization)

**Contact Information**
- `address`: Primary business address
- `addressDetail`: Detailed address information
- `longitude`/`latitude`: Geographic coordinates
- `email`: Contact email address
- `tel`: Landline phone number
- `phone`: Mobile phone number

**System Fields**
- `createdAt`/`updatedAt`/`deletedAt`: Timestamps
- `version`: Entity version for optimistic locking
- `ownerUUID`: Reference to contractor owner user
- `timeZoneLocale`: Timezone setting
- `locale`: Language/locale preference

**Media Files**
- `logoImg`: Company logo image URL
- `businessRegisterNumberImg`: Business registration certificate image

#### Allow State Values
| Value | Description |
|-------|-------------|
| `REQUESTED` | Initial state when contractor requests access |
| `ALLOWED` | Contractor is approved and can operate |
| `REJECTED` | Access request was denied |
| `REVOKED` | Previously allowed access was revoked |

#### Initialization State Values
| Value | Description |
|-------|-------------|
| `CREATED` | Contractor entity created |
| `TEMPLATE_DATA_INITIALIZED` | Template data setup completed |
| `ALL_INITIALIZED` | All initialization processes completed |

### Example Success Response
```json
{
  "id": 1,
  "uuid": "987fcdeb-51a2-43d1-9f4e-426614174000",
  "createdAt": "2024-01-15T09:30:00.000Z",
  "updatedAt": "2024-01-20T14:22:00.000Z", 
  "deletedAt": null,
  "name": "(주)리모",
  "allowState": "ALLOWED",
  "initializationState": 3,
  "address": "서울특별시 강남구 테헤란로 123",
  "addressDetail": "ABC빌딩 10층",
  "longitude": 127.0276,
  "latitude": 37.4979,
  "email": "contact@contractor.com",
  "tel": "02-1234-5678",
  "phone": "010-1234-5678",
  "locale": "ko-KR",
  "businessRegisterNumber": "123-45-67890",
  "dunsNumber": null,
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://s3.amazonaws.com/bucket/contractor-logo.png",
  "businessRegisterNumberImg": "https://s3.amazonaws.com/bucket/business-cert.jpg",
  "version": 1,
  "ownerUUID": "456e7890-e12b-34c5-d678-901234567890"
}
```

### Error Responses

#### 400 Bad Request
Invalid query parameters or malformed request.

```json
{
  "message": "Bad request. invalid parameter.",
  "statusCode": 400,
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

#### 401 Unauthorized
Invalid or missing JWT token.

```json
{
  "message": "Unauthorized.",
  "statusCode": 401,
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

#### 403 Forbidden
User lacks required permissions or emergency siren restrictions apply.

```json
{
  "message": "Forbidden.",
  "statusCode": 403,
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

#### 404 Not Found
No contractor found for the specified TongPlace.

```json
{
  "message": "Not found. contractor.",
  "statusCode": 404,
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

#### 503 Service Unavailable
System is temporarily unavailable or under maintenance.

```json
{
  "message": "Service temporarily unavailable",
  "statusCode": 503,
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

---

## Business Logic & Database Relationships

### Contractor-TongPlace Association
The endpoint searches for contractors based on their association with TongPlaces through the following relationship:

```typescript
// Database relationship query
const findOneOption: FindOneOptions<Contractor> = {
  select: ContractorDefaultSelect,
  where: {
    tongPlaceList: {
      uuid: In([params.tongPlaceUUID])
    }
  }
};
```

### Relationship Structure
- **One-to-Many**: One Contractor can be associated with multiple TongPlaces
- **Many-to-One**: Multiple TongPlaces can have the same Contractor
- **Junction**: The relationship is maintained through the `tongPlaceList` property on Contractor entity

### Search Algorithm
1. **Parameter Validation**: Validates UUID format and required parameters
2. **Database Query**: Searches contractors with associated TongPlace UUIDs
3. **Permission Check**: Ensures user has access to contractor information
4. **Data Selection**: Returns predefined contractor fields (ContractorDefaultSelect)
5. **Response Formatting**: Formats contractor data according to response schema

---

## Operational Workflows

### Attendance Management Integration
This endpoint supports several attendance management workflows:

**1. Site-Based Contractor Discovery**
- Administrators can find which contractor is associated with a construction site
- Used before creating attendance records or approving worker access
- Supports attendance approval workflows

**2. Operational Planning**
- Project managers can identify responsible contractors for specific sites
- Helps in resource allocation and workforce planning
- Supports contractor performance tracking

**3. Permission Management**
- Used to verify contractor permissions for site access
- Supports role-based access control decisions
- Integrates with permission profile management

### Business Use Cases

**Construction Site Operations**
- **Scenario**: Site supervisor needs to identify the contractor responsible for a construction site
- **Usage**: Query with `tongPlaceUUID` to get contractor details
- **Output**: Complete contractor information for contact and management

**Attendance Workflow**
- **Scenario**: Processing worker attendance requires contractor verification
- **Usage**: Retrieve contractor info to validate worker-contractor-site relationships  
- **Output**: Contractor data for attendance approval processes

**Reporting & Analytics**
- **Scenario**: Generate contractor performance reports by construction site
- **Usage**: Map contractors to specific sites for analytics
- **Output**: Structured contractor data for reporting systems

---

## Performance Considerations

### Database Optimization
- **Indexing**: TongPlace UUID fields are indexed for fast lookup
- **Query Efficiency**: Uses TypeORM `findOne` with specific field selection
- **Relationship Loading**: Lazy loading for associated entities to minimize data transfer

### Caching Strategy
- **Response Caching**: Contractor information can be cached short-term
- **Cache Keys**: Based on TongPlace UUID and contractor association
- **Invalidation**: Cache invalidated when contractor-site relationships change

### Query Performance
- **Single Query**: Efficient single-table lookup with relationship filter
- **Field Selection**: Returns only necessary contractor fields
- **Memory Usage**: Minimal memory footprint with selective field loading

---

## Security Implementation

### Access Control
- **Authentication**: JWT token validation ensures user identity
- **Authorization**: Users can only access contractors associated with their permitted sites
- **Emergency Mode**: Special access rules during emergency siren activation

### Data Protection
- **Sensitive Information**: Business registration numbers and contact details protected
- **File Access**: Logo and certificate images use secured S3 URLs
- **Audit Trail**: All contractor searches logged for compliance

### Input Validation
- **UUID Validation**: Strict UUID v4 format validation
- **Parameter Sanitization**: All query parameters sanitized
- **Injection Prevention**: TypeORM provides SQL injection protection

---

## Error Handling & Troubleshooting

### Common Issues

**1. No Contractor Found (404)**
- **Cause**: TongPlace has no associated contractor or invalid UUID
- **Solution**: Verify TongPlace UUID and contractor association
- **Debug**: Check `tong_place.contractorUUID` field

**2. Authentication Failures (401)**
- **Cause**: Invalid, expired, or missing JWT tokens
- **Solution**: Refresh authentication token
- **Debug**: Verify token signature and expiration

**3. Emergency Mode Restrictions (403)**
- **Cause**: Emergency siren active with access restrictions
- **Solution**: Wait for emergency mode to end or use admin access
- **Debug**: Check emergency siren status for the TongPlace

### Monitoring & Logging
- **Request Tracking**: All API calls logged with user and TongPlace context
- **Performance Monitoring**: Query execution time tracked
- **Error Aggregation**: Failed searches aggregated for pattern analysis

---

## Integration Examples

### Frontend Integration
```javascript
// React/JavaScript example
const searchContractor = async (tongPlaceUUID) => {
  try {
    const response = await fetch(
      `/v1/tong-place-attendances/search-contractor?tongPlaceUUID=${tongPlaceUUID}`,
      {
        headers: {
          'Authorization': `Bearer ${getJWTToken()}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const contractor = await response.json();
    return contractor;
  } catch (error) {
    console.error('Contractor search failed:', error);
    throw error;
  }
};
```

### Backend Integration
```typescript
// NestJS service integration example
@Injectable()
export class AttendanceService {
  async getContractorForSite(tongPlaceUUID: string) {
    const searchParams = new FindTongPlaceDto({ tongPlaceUUID });
    const contractor = await this.contractorsService
      .getContractorWithTongPlaceUUID(searchParams);
    
    return contractor;
  }
}
```

### Mobile App Integration
```dart
// Flutter/Dart example
class ContractorSearchService {
  Future<Contractor> searchContractor(String tongPlaceUUID) async {
    final response = await http.get(
      Uri.parse('$baseUrl/v1/tong-place-attendances/search-contractor')
          .replace(queryParameters: {'tongPlaceUUID': tongPlaceUUID}),
      headers: {
        'Authorization': 'Bearer ${await getToken()}',
        'Content-Type': 'application/json',
      },
    );
    
    if (response.statusCode == 200) {
      return Contractor.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to load contractor: ${response.statusCode}');
    }
  }
}
```

---

## Testing Guidelines

### Unit Testing
```typescript
describe('ContractorsService.getContractorWithTongPlaceUUID', () => {
  it('should return contractor for valid TongPlace UUID', async () => {
    const params = new FindTongPlaceDto();
    params.tongPlaceUUID = 'valid-uuid';
    
    const result = await service.getContractorWithTongPlaceUUID(params);
    
    expect(result).toBeInstanceOf(Contractor);
    expect(result.name).toBeDefined();
    expect(result.businessRegisterNumber).toBeDefined();
  });
  
  it('should throw NotFoundException for non-existent contractor', async () => {
    const params = new FindTongPlaceDto();
    params.tongPlaceUUID = 'non-existent-uuid';
    
    await expect(service.getContractorWithTongPlaceUUID(params))
      .rejects.toThrow(NotFoundException);
  });
});
```

### Integration Testing
```bash
# Test valid contractor search
curl -X GET "http://localhost:3000/v1/tong-place-attendances/search-contractor?tongPlaceUUID=test-uuid" \
  -H "Authorization: Bearer test-token"

# Test invalid UUID format
curl -X GET "http://localhost:3000/v1/tong-place-attendances/search-contractor?tongPlaceUUID=invalid" \
  -H "Authorization: Bearer test-token"
```

---

## Related Endpoints

### Attendance Management
- `POST /v1/tong-place-attendances` - Create attendance records
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - View attendance details
- `PATCH /v1/tong-place-attendances/approve-attendance` - Approve attendance

### Contractor Management  
- `GET /v1/contractors/infos` - Get contractor details
- `GET /v1/contractors/{contractorUUID}/permission-profiles/me` - Contractor permissions

### TongPlace Operations
- `GET /v1/tong-places/search` - Search construction sites
- `GET /v1/tong-places/{tongPlaceUUID}` - Get site details

---

## Changelog

### Version 1.0
- Initial implementation of contractor search by TongPlace
- JWT authentication integration
- Basic error handling and validation
- Support for UUID-based contractor lookup

### Future Enhancements
- **Advanced Search**: Support for multiple search criteria
- **Pagination**: Handle large result sets
- **Filtering**: Additional contractor status filters
- **Caching**: Implement response caching for performance
- **Audit Logging**: Enhanced search audit trails

---

## Support Information

### API Versioning
- **Current Version**: v1
- **Deprecation Policy**: 6 months notice before breaking changes
- **Backward Compatibility**: Maintained within major versions

### Rate Limiting
- **Default Limit**: 1000 requests per hour per user
- **Burst Limit**: 100 requests per minute
- **Headers**: Rate limit information in response headers

### Documentation Updates
- **Last Updated**: 2024-01-20
- **Review Cycle**: Monthly
- **Contact**: API Team <api-team@company.com>