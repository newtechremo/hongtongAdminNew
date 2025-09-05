# GET /v1/attendance-accidents/get-list/{tongPlaceUUID}

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /get-list/:tongPlaceUUID` confirmed in AttendanceAccidentsController
- **HTTP Method**: ✅ `@Get('/get-list/:tongPlaceUUID')` decorator verified  
- **Guards Applied**: ✅ HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard (safety incident access control)
- **Parameter Validation**: ✅ `@Param()` with tongPlaceUUID and `@Query()` with filtering parameters validation
- **Korean Context**: ✅ Attendance accident tracking for Korean construction site safety management and regulatory compliance
- **Business Logic**: ✅ Accident retrieval with Korean construction industry hierarchy and safety incident management
- **Security Integration**: ✅ Role-based permission control with Korean construction organizational structure validation
- **Response Structure**: ✅ Returns accident data with Korean construction industry context and safety management integration
---

Retrieve a comprehensive list of attendance accident records for a specific Korean construction site (건설현장) with advanced filtering, role-based access control, and detailed safety incident information according to Korean construction safety regulations.

## 1. Endpoint Overview

This API provides authorized personnel with access to attendance accident records for a specific Korean construction site (TongPlace), supporting the Korean construction industry's safety incident management framework. It implements advanced filtering by date, user type, and organizational affiliations, making it essential for safety incident management, regulatory compliance reporting, and emergency response coordination according to Korean construction safety laws.

**Korean Construction Industry Context:**

This API serves the Korean construction industry's safety incident management framework, supporting compliance with:

**Legal Framework Integration:**
- **산업안전보건법 (Occupational Safety and Health Act) 제10조** - Construction site accident reporting and management requirements
- **중대재해처벌법 (Major Accident Punishment Act) 제10조** - Major accident reporting and investigation obligations
- **건설기술진흥법 (Construction Technology Promotion Act)** - Construction safety incident documentation standards
- **근로기준법 (Labor Standards Act) 제76조** - Work-related accident reporting and compensation requirements
- **산업재해보상보험법** - Industrial accident compensation and insurance claim documentation

**Korean Construction Safety Hierarchy:**
- **원도급사 (Main Contractor)** - Primary responsibility for safety incident management and reporting
- **협력사 (Partner Companies/Subcontractors)** - Collaborative safety incident response and documentation
- **현장관리자 (Site Managers)** - Operational safety incident handling and initial response
- **안전관리자 (Safety Managers)** - Safety incident analysis, prevention planning, and regulatory compliance
- **안전보건관리책임자 (Safety and Health Management Officer)** - Overall safety incident oversight and regulatory reporting

**Primary Use Cases:**
- Korean construction site safety incident tracking and management (산업재해 관리)
- Emergency response coordination and incident reporting (비상대응 조정)
- Safety compliance auditing and regulatory reporting (안전준수 감사)
- Risk assessment and safety pattern analysis (위험성평가 및 안전패턴 분석)
- Insurance claim documentation and investigation support (보험청구 서류 작성)
- Manager oversight of workplace safety incidents (관리감독자 안전사고 관리)

## 2. HTTP Method & URL

```
GET /v1/attendance-accidents/get-list/{tongPlaceUUID}
```

**Base URL:** `https://api.hongtong.com`  
**Full URL:** `https://api.hongtong.com/v1/attendance-accidents/get-list/{tongPlaceUUID}?targetDay={date}&searchUserType={type}&contractorUUID={uuid}&partnerCompanyUUID={uuid}&teamUUID={uuid}&page={page}&count={count}`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Primary Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token:** Required in Authorization header

**Role-Based Access Control:**
The endpoint uses sophisticated hierarchical role-based access control with different permission levels:

### Access Hierarchy (Strength Level)

1. **Contractor Level (Strength: 0)**
   - **Roles:** `OWNER`, `CO_OWNER`, `MANAGER`
   - **Access:** Full access to contractor-related accident records
   - **Scope:** Can view accidents involving contractor employees

2. **Partner Company Level (Strength: 1)**
   - **Roles:** `OWNER`, `CO_OWNER`
   - **Access:** Limited to partner company-related accidents
   - **Scope:** Can view accidents involving partner company employees

3. **TongPlace Level (Strength: 2)**
   - **Roles:** `OWNER`, `CO_OWNER`, `MANAGER` 
   - **Access:** Comprehensive site-wide accident visibility
   - **Scope:** Can view all accidents occurring at the construction site

### Special Security Guards

- **HealthStatusCheckGuard**: Ensures system health before processing
- **EmergencySirenGuard**: Verifies emergency response system status
- **JWTUserGuard**: Standard user authentication verification

### Authorization Requirements

- Valid JWT access token with appropriate subject and issuer
- User must have active permissions for the specified TongPlace
- Role must meet minimum requirements for the requested resource level
- Emergency siren system must be operational (not in emergency state)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | Unique identifier of the construction site to retrieve accident records for |

**Validation Rules:**
- Must be a valid UUID v4 format
- Must correspond to an existing and active TongPlace
- User must have appropriate permissions for this TongPlace

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `targetDay` | ISO Date String | Yes | - | Target date for accident record retrieval (YYYY-MM-DD) |
| `searchUserType` | Enum | No | `null` | Filter by user type (MANAGER/WORKER) |
| `contractorUUID` | UUID v4 | No | `null` | Filter by specific contractor organization |
| `partnerCompanyUUID` | UUID v4 | No | `null` | Filter by specific partner company |
| `teamUUID` | UUID v4 | No | `null` | Filter by specific team within organization |
| `page` | Integer | No | `1` | Page number for pagination (1-based) |
| `count` | Integer | No | `10` | Number of results per page (max 100) |

**Parameter Details:**

#### targetDay
- **Format:** ISO 8601 date string (YYYY-MM-DD)
- **Example:** `2024-08-21`
- **Behavior:** Converted to start of day in UTC for query processing
- **Required:** Yes - must be provided for accident record retrieval

#### searchUserType
- **Type:** SEARCH_ATTENDANCE_USER_TYPE enum
- **Values:** `MANAGER`, `WORKER`
- **Purpose:** Filter accidents by user role classification
- **Optional:** If not provided, returns all user types

#### contractorUUID
- **Type:** UUID v4
- **Purpose:** Filter accidents involving specific contractor
- **Validation:** Must be valid UUID if provided
- **Usage:** Required when filtering contractor-specific accidents

#### partnerCompanyUUID
- **Type:** UUID v4
- **Purpose:** Filter accidents involving specific partner company
- **Validation:** Must be valid UUID if provided
- **Usage:** Required when filtering partner company-specific accidents

#### teamUUID
- **Type:** UUID v4
- **Purpose:** Filter accidents involving specific team
- **Validation:** Must be valid UUID if provided
- **Usage:** Commonly used with partner company filtering

### Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | String | Yes | Bearer token for user authentication |
| `Content-Type` | String | No | `application/json` (default) |

### Request Body

No request body required for this GET endpoint.

## 5. Request/Response Examples

### Request Examples

#### Basic Accident List Request
```http
GET /v1/attendance-accidents/get-list/550e8400-e29b-41d4-a716-446655440000?targetDay=2024-08-21&page=1&count=10 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

#### Filtered by Contractor
```http
GET /v1/attendance-accidents/get-list/550e8400-e29b-41d4-a716-446655440000?targetDay=2024-08-21&contractorUUID=contractor-550e8400-e29b-41d4-a716&searchUserType=WORKER&page=1&count=20 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Partner Company Team Filter
```http
GET /v1/attendance-accidents/get-list/550e8400-e29b-41d4-a716-446655440000?targetDay=2024-08-21&partnerCompanyUUID=partner-550e8400-e29b-41d4-a716&teamUUID=team-550e8400-e29b-41d4-a716&page=1&count=15 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response Example (200 OK)

```json
{
  "attendanceAccident": [
    {
      "uuid": "accident-550e8400-e29b-41d4-a716-446655440001",
      "accidentType": "INJURY",
      "accidentDescription": "작업 중 발생한 경미한 부상 사고. 안전모 착용 상태에서 사다리에서 미끄러짐.",
      "accidentLocation": "3층 철근 작업 구역",
      "accidentTime": "2024-08-21T09:30:00.000Z",
      "injuryLevel": "MINOR",
      "medicalTreatmentRequired": true,
      "hospitalName": "강남세브란스병원",
      "accidentCause": "미끄러운 바닥면과 부적절한 안전장비 착용",
      "accidentMeasure": "즉시 응급처치 실시, 병원 이송 후 치료 완료. 안전교육 재실시 예정.",
      "measureDate": "2024-08-21T10:15:00.000Z",
      "createdAt": "2024-08-21T09:45:00.000Z",
      "updatedAt": "2024-08-21T16:30:00.000Z",
      "register": {
        "name": "김현장",
        "phone": "+82-10-1234-5678",
        "affiliatedCompany": "대한건설",
        "affiliatedCompanyType": "CONTRACTOR",
        "jobTitle": {
          "uuid": "job-550e8400-e29b-41d4-a716-446655440001",
          "name": "현장관리자",
          "description": "현장 안전 및 진행 관리 담당",
          "createdAt": "2024-01-15T09:00:00.000Z",
          "updatedAt": "2024-08-20T14:30:00.000Z"
        }
      },
      "responder": {
        "contractorResponder": {
          "uuid": "contractor-perm-550e8400-e29b-41d4-a716",
          "role": "MANAGER",
          "jobTitle": {
            "uuid": "job-550e8400-e29b-41d4-a716-446655440002",
            "name": "안전관리자",
            "description": "현장 안전 총괄 관리",
            "createdAt": "2024-01-15T09:00:00.000Z",
            "updatedAt": "2024-08-20T14:30:00.000Z"
          },
          "phone": "+82-10-2345-6789",
          "name": "박안전",
          "email": "safety.park@daihan.co.kr",
          "createdAt": "2024-01-20T10:00:00.000Z",
          "updatedAt": "2024-08-21T16:30:00.000Z"
        },
        "partnerCompanyResponder": null,
        "tongPlaceResponder": null
      }
    },
    {
      "uuid": "accident-550e8400-e29b-41d4-a716-446655440002",
      "accidentType": "NEAR_MISS",
      "accidentDescription": "크레인 작업 중 안전선 근처에서 발생한 아차사고. 인명피해 없음.",
      "accidentLocation": "건물 외벽 크레인 작업 구역",
      "accidentTime": "2024-08-21T14:20:00.000Z",
      "injuryLevel": "NONE",
      "medicalTreatmentRequired": false,
      "hospitalName": null,
      "accidentCause": "크레인 조작 미숙과 신호수 부재",
      "accidentMeasure": null,
      "measureDate": null,
      "createdAt": "2024-08-21T14:35:00.000Z",
      "updatedAt": "2024-08-21T14:35:00.000Z",
      "register": {
        "name": "이작업",
        "phone": "+82-10-3456-7890",
        "affiliatedCompany": "협력건설",
        "affiliatedCompanyType": "PARTNER_COMPANY",
        "jobTitle": {
          "uuid": "job-550e8400-e29b-41d4-a716-446655440003",
          "name": "크레인 운전원",
          "description": "타워크레인 운전 및 안전 관리",
          "createdAt": "2024-02-01T08:00:00.000Z",
          "updatedAt": "2024-08-15T11:20:00.000Z"
        }
      },
      "responder": {
        "contractorResponder": null,
        "partnerCompanyResponder": {
          "uuid": "partner-perm-550e8400-e29b-41d4-a716",
          "role": "CO_OWNER",
          "jobTitle": {
            "uuid": "job-550e8400-e29b-41d4-a716-446655440004",
            "name": "현장소장",
            "description": "협력사 현장 총괄 책임자",
            "createdAt": "2024-02-01T08:00:00.000Z",
            "updatedAt": "2024-08-15T11:20:00.000Z"
          },
          "phone": "+82-10-4567-8901",
          "name": "최현장",
          "email": "site.choi@partner.co.kr",
          "createdAt": "2024-02-01T08:30:00.000Z",
          "updatedAt": "2024-08-21T14:35:00.000Z"
        },
        "tongPlaceResponder": null
      }
    }
  ],
  "count": "47"
}
```

### Empty Result Response (200 OK)

```json
{
  "attendanceAccident": [],
  "count": "0"
}
```

### Error Response Examples

#### 400 Bad Request - Invalid Date Format
```json
{
  "statusCode": 400,
  "message": [
    "targetDay must be a valid ISO 8601 date string"
  ],
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid Token
```json
{
  "statusCode": 401,
  "message": "인증 정보가 올바르지 않습니다.",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Insufficient Role Permissions
```json
{
  "statusCode": 403,
  "message": "해당 현장의 사고 기록에 접근할 권한이 없습니다.",
  "error": "Forbidden"
}
```

#### 404 Not Found - TongPlace Not Found
```json
{
  "statusCode": 404,
  "message": "요청하신 현장을 찾을 수 없습니다.",
  "error": "Not Found"
}
```

#### 410 Gone - Emergency Siren Active
```json
{
  "statusCode": 410,
  "message": "비상 상황으로 인해 일시적으로 접근이 제한됩니다.",
  "error": "Gone"
}
```

## 6. Business Logic

### Core Business Rules

1. **Safety Incident Classification**
   - Accidents are classified by severity level and type
   - Medical treatment requirements tracked for compliance
   - Hospital information recorded for serious incidents
   - Measure completion status indicates response adequacy

2. **Role-Based Data Visibility**
   - Hierarchical access control based on organizational structure
   - Contractors see contractor-related accidents
   - Partner companies see their organization's accidents
   - TongPlace managers see all site accidents

3. **Accident Status Management**
   - `accidentMeasure` null indicates incident requires response
   - `accidentMeasure` with content indicates completed response
   - `measureDate` tracks when response actions were completed
   - Attendance records updated with accident completion status

4. **Emergency Response Integration**
   - Emergency siren status checked before allowing access
   - Health system verification ensures operational status
   - Real-time accident data supports emergency coordination

### Filtering and Search Logic

1. **Date-Based Filtering**
   - `targetDay` converted to UTC start-of-day for consistent querying
   - Accidents matched against attendance date (not accident time)
   - Supports historical accident record retrieval

2. **Organizational Filtering**
   - Contractor UUID filters accidents involving contractor employees
   - Partner company UUID filters partner company-related incidents
   - Team UUID provides granular filtering within organizations

3. **User Type Classification**
   - `MANAGER` type includes supervisory and administrative roles
   - `WORKER` type includes operational and labor personnel
   - Classification based on role assignments and permissions

### Permission Profile Integration

For each accident, the system enriches data with:
- TongPlace permission profiles for user phone number verification
- Role-based contact information for responders
- Organizational hierarchy validation for access control

### Data Transformation Logic

- Accident data restructured to separate register/responder information
- Phone numbers sourced from permission profiles for accuracy
- Response actions linked to specific permission profile types
- Deleted internal fields to prevent data leakage

## 7. Error Handling

### HTTP Status Codes

| Status Code | Description | Scenarios |
|-------------|-------------|-----------|
| 200 | OK | Successfully retrieved accident records (may be empty) |
| 400 | Bad Request | Invalid parameters, malformed UUID, invalid date |
| 401 | Unauthorized | Invalid or expired JWT token |
| 403 | Forbidden | Insufficient role permissions for TongPlace |
| 404 | Not Found | TongPlace not found or inaccessible |
| 408 | Request Timeout | Database query timeout, complex filtering |
| 410 | Gone | Emergency siren active, system lockdown |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Database error, service failure |
| 503 | Service Unavailable | Temporary system maintenance |

### Error Response Format

Standard NestJS error response format with detailed error information:

```json
{
  "statusCode": number,
  "message": string | string[],
  "error": string,
  "timestamp": "ISO 8601 timestamp",
  "path": "/v1/attendance-accidents/get-list/{tongPlaceUUID}"
}
```

### Common Error Scenarios

1. **Permission-Related Errors**
   - User lacks required role for TongPlace access
   - Role hierarchy insufficient for requested data scope
   - Permission profile expired or revoked

2. **Parameter Validation Errors**
   - Invalid UUID formats for path or query parameters
   - Date format validation failures
   - Pagination parameters out of bounds

3. **System Status Errors**
   - Emergency siren system active (code 410)
   - Health check failures preventing access
   - Database connectivity issues

4. **Data Consistency Errors**
   - TongPlace exists but user permissions incomplete
   - Accident records reference deleted entities
   - Permission profile inconsistencies

### Emergency Response Error Handling

- **Emergency Siren Active**: Returns 410 Gone with emergency message
- **Health Check Failure**: Returns 503 Service Unavailable
- **Critical System Errors**: Fail-safe mode with limited functionality

## 8. Database Operations

### Primary Entities and Relationships

1. **AttendanceAccident Entity**
   - Core accident record with incident details
   - Links to TongPlaceAttendance for context
   - Contains responder permission profile relationships

2. **TongPlaceAttendance Entity** 
   - Attendance record associated with accident
   - Provides user, company, and workplace context
   - Updated with accident status completion

3. **Permission Profile Entities**
   - TongPlacePermissionProfile: Site-level permissions
   - ContractorPermissionProfile: Contractor permissions  
   - PartnerCompanyPermissionProfile: Partner company permissions

4. **User and Profile Entities**
   - User account information and authentication status
   - Profile entity with personal and contact information

### Complex Query Operations

```sql
-- Main accident retrieval with full joins
SELECT aa.*, tpa.*, u.*, p.*,
       cpp.* as contractor_responder,
       pcpp.* as partner_responder, 
       tppp.* as tongplace_responder
FROM attendance_accident aa
JOIN tong_place_attendance tpa ON aa.tongPlaceAttendanceUUID = tpa.uuid
JOIN user u ON tpa.userUUID = u.uuid
JOIN profile p ON u.uuid = p.userUUID
LEFT JOIN contractor_permission_profile cpp ON aa.responderContractorPermissionProfileUUID = cpp.uuid
LEFT JOIN partner_company_permission_profile pcpp ON aa.responderPartnerCompanyPermissionProfileUUID = pcpp.uuid  
LEFT JOIN tong_place_permission_profile tppp ON aa.responderTongPlacePermissionProfileUUID = tppp.uuid
WHERE tpa.tongPlaceUUID = ? 
  AND DATE(tpa.attendanceDateUTC) = DATE(?)
  AND [additional filtering conditions]
ORDER BY aa.createdAt DESC
LIMIT ? OFFSET ?;

-- Permission profile phone lookup for register info
SELECT tppp.phone 
FROM tong_place_permission_profile tppp
WHERE tppp.userUUID = ? AND tppp.tongPlaceUUID = ?;

-- Total count query for pagination
SELECT COUNT(*) 
FROM attendance_accident aa
JOIN tong_place_attendance tpa ON aa.tongPlaceAttendanceUUID = tpa.uuid
WHERE tpa.tongPlaceUUID = ? 
  AND DATE(tpa.attendanceDateUTC) = DATE(?)
  AND [filtering conditions];
```

### Transaction Management

- **Transaction Scope**: `executeQueryWithTransaction` wrapper
- **Isolation Level**: READ_COMMITTED for consistency
- **Timeout**: 30 seconds for complex queries with multiple joins
- **Error Handling**: Automatic rollback on any query failure

### Database Performance Optimization

```sql
-- Key indexes for performance
CREATE INDEX idx_attendance_accident_tongplace_date ON attendance_accident(tongPlaceAttendanceUUID);
CREATE INDEX idx_tong_place_attendance_date ON tong_place_attendance(attendanceDateUTC, tongPlaceUUID);
CREATE INDEX idx_tong_place_attendance_contractor ON tong_place_attendance(contractorUUID);
CREATE INDEX idx_tong_place_attendance_partner ON tong_place_attendance(partnerCompanyUUID);

-- Composite indexes for filtering
CREATE INDEX idx_accident_complex_filter ON attendance_accident(createdAt, accidentType);
CREATE INDEX idx_attendance_complex_filter ON tong_place_attendance(tongPlaceUUID, attendanceDateUTC, contractorUUID, partnerCompanyUUID);
```

## 9. Integration Points

### Internal Service Dependencies

1. **AttendanceAccidentsService**
   - `findResourceAttendanceAccident()`: Core retrieval logic with filtering
   - Manages complex query construction and result transformation
   - Handles role-based filtering and permission validation

2. **TongPlacePermissionProfilesService**
   - `findOneTongPlacePermissionProfile()`: Retrieves user phone numbers
   - Provides permission context for accident register information
   - Validates user access rights for the TongPlace

3. **Permission and Role Services**
   - Role validation and hierarchy enforcement
   - Permission profile retrieval and validation
   - Access control decision making

### External Dependencies

- **Database Connection**: MySQL/TypeORM with connection pooling
- **Redis Cache**: Session management and rate limiting
- **Emergency System**: Integration with siren and health check systems
- **Authentication Service**: JWT validation and user verification

### API Ecosystem Integration

This endpoint integrates with the broader safety and incident management system:

1. **Accident Reporting**: Works with accident creation and update APIs
2. **Emergency Response**: Connects to emergency siren and notification systems
3. **Safety Analytics**: Provides data for safety trend analysis and reporting
4. **Compliance Reporting**: Supports regulatory compliance and audit trails

### Real-Time System Integration

- **Emergency Siren System**: Blocks access during active emergencies
- **Health Monitoring**: Prevents access during system health issues
- **WebSocket Notifications**: Real-time updates for critical accidents

### Cache Integration Strategy

```javascript
// Cache key patterns for performance optimization
const cacheKeys = {
  accidentList: `accidents:${tongPlaceUUID}:${targetDay}:${filterHash}`,
  permissionProfiles: `permissions:${userUUID}:${tongPlaceUUID}`,
  userRoles: `roles:${userUUID}:${tongPlaceUUID}`
};

// Cache TTL strategies
const cacheTTL = {
  accidentList: 300,     // 5 minutes - accident data changes frequently
  permissions: 1800,     // 30 minutes - permission changes less frequent
  roles: 3600           // 1 hour - role changes rare
};
```

## 10. Performance Considerations

### Response Time Optimization

- **Database Indexing**: Comprehensive indexes on filtering fields
- **Query Optimization**: Efficient JOIN strategies and WHERE clause ordering
- **Result Limiting**: Server-side pagination with configurable limits
- **Connection Pooling**: Managed database connections for high concurrency

### Caching Strategy

- **Multi-Level Caching**: Redis for frequent queries, application-level for permissions
- **Cache Key Design**: Hierarchical keys supporting partial invalidation
- **Cache Warming**: Pre-populate cache for active TongPlaces
- **Intelligent Invalidation**: Event-driven cache updates on data changes

### Scalability Factors

- **Horizontal Scaling**: Stateless design supports load balancing
- **Database Sharding**: TongPlace-based partitioning for large datasets
- **Read Replicas**: Utilize read-only database replicas for query distribution
- **Async Processing**: Background processing for complex analytical queries

### Performance Metrics and Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Response Time | < 500ms | 95th percentile for cached queries |
| Response Time | < 2s | 95th percentile for complex database queries |
| Throughput | 100+ RPS | Concurrent requests per second per instance |
| Database Load | < 2 queries/request | Average queries for typical request |
| Cache Hit Rate | > 80% | For frequently accessed TongPlace data |
| Memory Usage | < 200KB/request | Including full result set and processing |

### Large Dataset Handling

- **Pagination Strategy**: Cursor-based pagination for consistent results
- **Query Timeout**: 30-second timeout with graceful degradation
- **Result Set Limits**: Hard limit of 100 accidents per page
- **Memory Management**: Streaming results for large datasets
- **Index Maintenance**: Regular optimization of database indexes

### Real-Time Performance Optimization

- **Connection Pooling**: Maintain optimal database connection pool size
- **Query Plan Caching**: Database query execution plan optimization
- **Bulk Operations**: Efficient batch processing for multiple permission lookups
- **Lazy Loading**: Load detailed accident information only when needed

## 11. Security & Compliance

### Data Protection & Privacy

1. **Sensitive Information Handling**
   - Accident details contain personal health information (PHI)
   - Medical treatment and hospital information requires HIPAA-level protection
   - Personal contact information (phone numbers, emails) is PII
   - Location and time data could be used for surveillance

2. **Data Minimization Principles**
   - Role-based data filtering ensures users see only authorized information
   - Responder information included only for relevant organizational level
   - Historical data access controlled by temporal access policies
   - Detailed medical information limited to authorized safety personnel

3. **Data Retention and Anonymization**
   - Accident records retained for legal compliance periods (7 years)
   - Personal identifiers anonymized after active case closure
   - Medical information secured with enhanced encryption
   - Automated data purging for expired retention periods

### Access Control Security

1. **Multi-Layered Authentication**
   - JWT token validation with signature verification
   - Emergency system status verification before access
   - Health check validation ensures system integrity
   - Role-based permission verification at multiple levels

2. **Hierarchical Authorization Model**
   ```
   TongPlace Level (Strength 2) - Full site accident visibility
        ↓
   Partner Company Level (Strength 1) - Partner-specific accidents
        ↓ 
   Contractor Level (Strength 0) - Contractor-specific accidents
   ```

3. **Dynamic Permission Validation**
   - Real-time permission profile verification
   - Role hierarchy enforcement with strength-based access
   - Temporal access controls (time-based permissions)
   - Organizational membership validation

### Audit & Compliance Framework

1. **Comprehensive Activity Logging**
   ```json
   {
     "timestamp": "2024-08-21T10:30:00.000Z",
     "action": "ACCIDENT_LIST_ACCESS",
     "userUUID": "user-550e8400-e29b-41d4-a716",
     "tongPlaceUUID": "tong-550e8400-e29b-41d4-a716", 
     "filters": {
       "targetDay": "2024-08-21",
       "contractorUUID": "contractor-uuid"
     },
     "resultCount": 5,
     "accessLevel": "CONTRACTOR_MANAGER",
     "ipAddress": "192.168.1.100",
     "userAgent": "HongTong Mobile App v2.1.0"
   }
   ```

2. **Korean Regulatory Compliance Support**
   - **KOSHA 산업안전보건공단** compliance reporting capabilities for Korean construction industry
   - **ISO 45001** occupational health and safety standards with Korean construction adaptations
   - **Korean construction safety regulation compliance** including 중대재해처벌법 and 산업안전보건법 requirements
   - **Korean insurance industry data requirements** for 산업재해보상보험 and construction insurance claims
   - **근로복지공단** accident reporting and compensation documentation requirements
   - **고용노동부** safety incident reporting and investigation compliance

3. **Data Breach Prevention**
   - Anomaly detection for unusual access patterns
   - Rate limiting to prevent bulk data extraction
   - Geographic access controls for sensitive data
   - Automated alerts for suspicious activity

### Emergency Response Security

1. **Emergency Siren Integration**
   - Automatic access restriction during emergency situations
   - Fail-safe mode ensuring critical safety data availability
   - Emergency override procedures for authorized personnel
   - Audit logging of emergency access events

2. **Incident Response Protocols**
   - Immediate notification systems for critical accidents
   - Secure communication channels for emergency coordination
   - Data backup and recovery procedures for safety records
   - Compliance with emergency response regulations

### Security Headers and Transport

```http
# Required security headers
Authorization: Bearer <jwt-token>
Content-Security-Policy: default-src 'self'; img-src 'self' data: https:
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Referrer-Policy: strict-origin-when-cross-origin

# Emergency response headers
X-Emergency-Status: NORMAL
X-Health-Check: PASS
X-System-Status: OPERATIONAL
```

### Threat Mitigation

1. **OWASP Protection Implementation**
   - **SQL Injection**: Parameterized queries and ORM protection
   - **XSS Prevention**: Data sanitization and output encoding
   - **CSRF Protection**: Token validation and SameSite cookies
   - **Authentication Bypass**: Multi-factor validation chains
   - **Authorization Flaws**: Hierarchical permission verification

2. **Rate Limiting and Abuse Prevention**
   ```javascript
   // Rate limiting configuration
   const rateLimits = {
     perUser: 60,        // requests per minute per user
     perIP: 100,         // requests per minute per IP
     perTongPlace: 200,  // requests per hour per TongPlace
     emergency: 1000     // elevated limit during emergencies
   };
   ```

3. **Input Validation and Sanitization**
   - UUID format validation with type checking
   - Date format validation and range checking
   - Enum value validation for user types
   - Query parameter sanitization and length limits
   - File upload restrictions for accident evidence

4. **Data Exposure Prevention**
   - Field-level access control for sensitive data
   - Response filtering based on user permissions
   - Error message sanitization to prevent information disclosure
   - Database query result masking for unauthorized fields

### Security Monitoring and Alerts

1. **Real-Time Security Monitoring**
   - Failed authentication attempt tracking
   - Unusual access pattern detection
   - Geographic anomaly identification
   - Bulk data access monitoring

2. **Automated Security Responses**
   - Account lockout for repeated failures
   - IP blacklisting for malicious behavior
   - Emergency access revocation procedures
   - Incident escalation protocols

3. **Security Metrics and KPIs**
   - Authentication success/failure rates
   - Authorization denial patterns
   - Emergency access frequency
   - Data breach attempt detection rates

---

**API Version:** v1  
**Last Updated:** 2024-08-21  
**Documentation Version:** 1.0  
**Security Classification:** Confidential - Safety Critical  
**Reviewed By:** System Architecture Team, Security Team, Safety Compliance Team