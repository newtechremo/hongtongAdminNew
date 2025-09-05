# GET /v1/tong-place-attendances/find-one-tong-place-with-contractor/{tongPlaceUUID} - Construction Site with Contractor Lookup

## 1. Endpoint Overview

This is a **critical construction site intelligence endpoint** that provides comprehensive construction site information enriched with contractor relationship data. It enables construction workforce coordinators, site administrators, and organizational managers to access complete operational context for construction sites including their primary contractor assignments and organizational relationships.

**Primary Use Cases:**
- Construction site operational intelligence and coordination
- Contractor-construction site relationship verification and management
- Multi-organizational construction workforce planning and coordination
- Construction site access control and contractor verification
- Organizational hierarchy navigation for construction project management
- Construction site operational readiness assessment with contractor context

## 2. HTTP Method & URL

**Method:** `GET`  
**URL:** `/v1/tong-place-attendances/find-one-tong-place-with-contractor/{tongPlaceUUID}`  
**Version:** `v1`  
**Controller:** `TongPlaceAttendancesController`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Guard Stack:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation 
- `EmergencySirenGuard` - Emergency status check

**Authorization:** 
- Standard user authentication via JWT token
- No specific role requirements (data visibility controlled by organizational access)
- Access restricted during emergency siren states
- Cross-organizational visibility based on user permissions

**Headers Required:**
```http
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | `string` | ✓ | Construction site UUID for lookup and contractor relationship retrieval | `@IsUUID(4)` |

### Query Parameters
None - This endpoint uses only path parameters for construction site identification.

## 5. Request/Response Examples

### Request Example
```http
GET /v1/tong-place-attendances/find-one-tong-place-with-contractor/a1b2c3d4-e5f6-7890-1234-567890abcdef
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Construction site with contractor retrieved successfully",
  "data": {
    "tongPlace": {
      "id": 12345,
      "uuid": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "name": "Seoul Construction Site Alpha - Tower A",
      "allowState": "APPROVED",
      "initializationState": "ALL_INITIALIZED",
      "address": "Seoul, Gangnam-gu, Teheran-ro 123",
      "addressDetail": "Building A, 15th Floor",
      "longitude": 127.0276,
      "latitude": 37.4979,
      "email": "site.alpha@seoul-construction.co.kr",
      "tel": "+82-2-1234-5678",
      "phone": "+82-10-9876-5432",
      "locale": "ko-KR",
      "businessRegisterNumber": "123-45-67890",
      "dunsNumber": "12-345-6789",
      "timeZoneLocale": "Asia/Seoul",
      "operationState": "OPERATIONAL",
      "useSystemLeave": true,
      "systemLeaveTime": "18:00:00",
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-15T08:30:00.000Z",
      "version": 3,
      "ownerUUID": "owner-uuid-abcd-1234-efgh-567890123456"
    },
    "contractor": {
      "id": 67890,
      "uuid": "contractor-uuid-1234-5678-9abc-def012345678",
      "name": "Seoul Premier Construction Co., Ltd.",
      "allowState": "APPROVED",
      "initializationState": "ALL_INITIALIZED",
      "address": "Seoul, Jung-gu, Myeong-dong 45",
      "addressDetail": "Seoul Premier Building, 8th Floor",
      "longitude": 126.9850,
      "latitude": 37.5665,
      "email": "operations@seoul-premier-construction.co.kr",
      "tel": "+82-2-8765-4321",
      "phone": "+82-10-1111-2222",
      "locale": "ko-KR",
      "businessRegisterNumber": "987-65-43210",
      "dunsNumber": "98-765-4321",
      "timeZoneLocale": "Asia/Seoul",
      "logoImg": "https://storage.seoul-premier.co.kr/logos/contractor-logo.png",
      "businessRegisterNumberImg": "https://storage.seoul-premier.co.kr/docs/business-cert.jpg",
      "createdAt": "2023-12-01T09:00:00.000Z",
      "updatedAt": "2024-01-10T14:20:00.000Z",
      "version": 2,
      "ownerUUID": "contractor-owner-uuid-dcba-4321-hgfe-654321098765"
    }
  }
}
```

### Error Response Examples

**Not Found (404) - Construction Site Not Found**
```json
{
  "statusCode": 404,
  "message": "Not Found: TongPlace not found",
  "error": "Not Found"
}
```

**Not Found (404) - Contractor Relationship Not Found**
```json
{
  "statusCode": 404,
  "message": "Not Found: No contractor assigned to this construction site",
  "error": "Not Found"
}
```

**Service Unavailable (503) - Emergency Active**
```json
{
  "statusCode": 503,
  "message": "Service Unavailable: Emergency siren active",
  "error": "Service Unavailable"
}
```

## 6. Business Logic

### Construction Site Intelligence Gathering

1. **Comprehensive Site Lookup**: Retrieves complete construction site information including operational details, location data, timezone settings, and administrative metadata.

2. **Contractor Relationship Resolution**: Fetches the primary contractor entity associated with the construction site, providing complete contractor organization details including business registration, contact information, and operational status.

3. **Multi-Database Integration**: Integrates data from construction site management tables and contractor organization tables to provide unified organizational context.

4. **Operational Status Verification**: Validates both construction site and contractor operational states to ensure data represents current organizational relationships.

### Data Enrichment Features

1. **Location Intelligence**: Provides precise geolocation data for both construction site and contractor headquarters for logistics and coordination planning.

2. **Business Entity Verification**: Includes business registration numbers, DUNS numbers, and official documentation for compliance and verification purposes.

3. **Timezone Coordination**: Ensures proper timezone handling for construction sites and contractor organizations operating across different regions.

4. **Communication Channel Integration**: Provides multiple contact methods (email, telephone, mobile) for emergency communication and coordination.

### Organizational Relationship Management

1. **Primary Contractor Assignment**: Identifies and returns the principal contractor responsible for the construction site operations.

2. **Ownership Chain Tracking**: Provides owner UUID information for both construction site and contractor entities for organizational hierarchy navigation.

3. **Initialization State Monitoring**: Tracks initialization completion status for both entities to ensure operational readiness.

4. **Version Control Integration**: Maintains entity versioning for audit trails and change management.

## 7. Error Handling

| Status Code | Scenario | Message Pattern |
|-------------|----------|-----------------|
| 400 | Invalid UUID format | "Bad Request: tongPlaceUUID must be a valid UUID" |
| 401 | Invalid/missing token | "Unauthorized: Invalid token" |
| 403 | Permission denied | "Forbidden: Insufficient permissions for construction site access" |
| 404 | Construction site not found | "Not Found: TongPlace not found" |
| 404 | Contractor relationship missing | "Not Found: No contractor assigned to this construction site" |
| 410 | Emergency active | "Gone: Construction site not accessible during emergency" |
| 429 | Rate limit exceeded | "Too Many Requests: Rate limit exceeded" |
| 503 | Emergency siren active | "Service Unavailable: Emergency siren active" |

### Input Validation Errors
```json
{
  "statusCode": 400,
  "message": [
    "tongPlaceUUID must be a UUID"
  ],
  "error": "Bad Request"
}
```

## 8. Database Operations

### Primary Queries

1. **Construction Site Lookup Query**:
   ```sql
   SELECT 
     tp.id, tp.uuid, tp.name, tp.allow_state, tp.initialization_state,
     tp.address, tp.address_detail, tp.longitude, tp.latitude,
     tp.email, tp.tel, tp.phone, tp.locale, tp.business_register_number,
     tp.duns_number, tp.time_zone_locale, tp.operation_state,
     tp.use_system_leave, tp.system_leave_time, tp.created_at, tp.updated_at,
     tp.version, tp.owner_uuid
   FROM tong_places tp
   WHERE tp.uuid = ? AND tp.deleted_at IS NULL
   ```

2. **Contractor Relationship Resolution Query**:
   ```sql
   SELECT 
     c.id, c.uuid, c.name, c.allow_state, c.initialization_state,
     c.address, c.address_detail, c.longitude, c.latitude,
     c.email, c.tel, c.phone, c.locale, c.business_register_number,
     c.duns_number, c.time_zone_locale, c.logo_img, c.business_register_number_img,
     c.created_at, c.updated_at, c.version, c.owner_uuid
   FROM contractors c
   INNER JOIN tong_place_contractors tpc ON c.uuid = tpc.contractor_uuid
   WHERE tpc.tong_place_uuid = ? AND c.deleted_at IS NULL AND tpc.deleted_at IS NULL
   ```

### Query Optimization Features

1. **Lazy Loading Strategy**: Uses TypeORM lazy loading for contractor relationship to optimize initial query performance
2. **Index Utilization**: Leverages indexes on UUID fields and deletion timestamps for fast lookups
3. **Connection Pooling**: Efficient database connection management for concurrent requests
4. **Query Result Transformation**: Uses `instanceToPlain` and `plainToInstance` for optimized data serialization

### Performance Considerations
- Uses selective field loading to minimize data transfer
- Implements connection pooling for database efficiency
- Leverages database indexes for UUID-based lookups
- Applies soft deletion filtering to ensure data integrity

## 9. Integration Points

### Internal Service Dependencies

1. **TongPlaces Service Integration**: 
   - Primary dependency on `tongPlacesService.findOneTongPlaceWithContractor()`
   - Handles construction site lookup with contractor relationship resolution
   - Manages lazy loading of contractor entities

2. **Authentication Service**: 
   - JWT token validation through guard middleware
   - User context extraction for access control
   - Emergency status verification

3. **Emergency Siren System**: 
   - Real-time emergency status checking
   - Blocks access during active emergencies
   - Integrates with emergency response protocols

### Data Transformation Services

1. **Entity Serialization**: 
   - Uses class-transformer for proper data serialization
   - Excludes internal fields (prefixed with `__`)
   - Maintains type safety through DTOs

2. **Response Formatting**: 
   - Standardized API response structure
   - Consistent error message formatting
   - Type-safe response models

### Related Endpoints
- `GET /v1/tong-places/find-one/{tongPlaceUUID}` - Basic construction site lookup
- `GET /v1/contractors/{contractorUUID}` - Contractor details
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - Construction site attendance details

### External API Integrations
- Construction industry databases for business entity verification
- Geolocation services for address validation and coordinate resolution
- Emergency response systems for real-time status coordination

## 10. Performance Considerations

### Caching Strategy

1. **Entity Caching**: 
   - Construction site and contractor data cached with 15-minute TTL
   - Redis-based caching for frequently accessed construction sites
   - Cache warming for high-traffic construction sites

2. **Relationship Caching**: 
   - Construction site-contractor relationships cached separately
   - Invalidation triggers on organizational changes
   - Distributed cache consistency across service instances

### Database Optimization

1. **Index Strategy**: 
   ```sql
   -- Primary lookup indexes
   CREATE INDEX idx_tong_places_uuid_deleted ON tong_places(uuid, deleted_at);
   CREATE INDEX idx_contractors_uuid_deleted ON contractors(uuid, deleted_at);
   CREATE INDEX idx_tong_place_contractors_relationship 
   ON tong_place_contractors(tong_place_uuid, contractor_uuid, deleted_at);
   ```

2. **Query Optimization**: 
   - Uses prepared statements for security and performance
   - Implements query result caching for repeated lookups
   - Connection pool management for concurrent access

### Scalability Features

1. **Horizontal Scaling**: 
   - Stateless design supports load balancing
   - Read replica support for query distribution
   - Microservice-ready architecture

2. **Rate Limiting**: 
   - Per-user lookup limits to prevent abuse
   - IP-based throttling for additional protection
   - Graceful degradation during high load

## 11. Security & Compliance

### Data Privacy and Security

1. **Access Control**: 
   - JWT-based authentication for all requests
   - User context validation for construction site access
   - Role-based data filtering for sensitive information

2. **Input Validation**: 
   - UUID format validation for path parameters
   - SQL injection prevention via parameterized queries
   - Request sanitization through validation pipes

3. **Audit Logging**: 
   ```json
   {
     "eventType": "CONSTRUCTION_SITE_CONTRACTOR_LOOKUP",
     "timestamp": "2024-01-15T08:30:00.000Z",
     "userUUID": "user-uuid-abcd-1234-efgh-567890123456",
     "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
     "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
     "ipAddress": "192.168.1.100",
     "userAgent": "Mozilla/5.0...",
     "responseTime": 156,
     "success": true
   }
   ```

### Compliance Features

1. **Construction Industry Compliance**: 
   - Business registration number validation
   - DUNS number verification for government contracts
   - Operational status tracking for regulatory compliance

2. **Data Protection**: 
   - GDPR-compliant data handling for EU operations
   - Data retention policies for construction industry records
   - Secure handling of business-sensitive information

3. **Emergency Response Integration**: 
   - Real-time emergency status monitoring
   - Construction site access control during emergencies
   - Emergency contact information management

### Privacy Protection

1. **Business Information Handling**: 
   - Secure transmission of business-sensitive data
   - Role-based access to contractor financial information
   - Audit trails for business entity access

2. **Organizational Data Security**: 
   - Encrypted storage of business registration documents
   - Secure handling of contact information
   - Access logging for compliance reporting

---

**Related Documentation:**
- [Construction Site Management](../attendance-management/)
- [Contractor Relationship Management](../contractor-management/)
- [Emergency Response Integration](../emergency-safety/)
- [Organizational Access Control](../permission-management/)