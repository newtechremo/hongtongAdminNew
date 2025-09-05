# Get Emergency Siren List for Contractor

## 1. Endpoint Overview

**Purpose:** Retrieves a paginated list of emergency sirens with aggregated escape target counts for a specific contractor organization and construction site. This API provides contractor managers with historical emergency response data, evacuation statistics, and emergency siren settings for comprehensive emergency response oversight and analysis.

**Business Context:** This endpoint is designed for contractor management personnel who need access to historical emergency response data, evacuation performance analytics, and emergency settings management. It provides comprehensive emergency response oversight capabilities including historical incidents, evacuation effectiveness analysis, and emergency preparedness monitoring.

**Life-Safety Impact:** Critical for emergency response planning and preparedness, providing historical emergency data that enables analysis of evacuation effectiveness, identification of improvement areas, and planning for future emergency response procedures. Helps improve overall emergency response capabilities through data-driven insights.

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/siren-list
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Complex hierarchical role-based access control

**Authorization Requirements:**
- User must have appropriate contractor organization access
- Complex hierarchical permission validation across multiple organization types
- Role-based access control with hierarchical strength validation

**Permission Levels:**
- **Contractor Roles**: OWNER, CO_OWNER, MANAGER (hierarchy strength: 0)
- **Partner Company Roles**: OWNER, CO_OWNER, MANAGER (hierarchy strength: 1)
- **TongPlace Roles**: OWNER, CO_OWNER, MANAGER (hierarchy strength: 2)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ Yes | Contractor organization identifier |
| `tongPlaceUUID` | string (UUID v4) | ✅ Yes | Construction site identifier |

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | number | ❌ No | Page number for pagination (default: 1) |
| `count` | number | ❌ No | Number of items per page (default: 20) |

### Request Headers

| Header | Value | Required | Description |
|--------|-------|----------|-------------|
| `Authorization` | `Bearer {JWT_TOKEN}` | ✅ Yes | JWT authentication token |
| `Content-Type` | `application/json` | ✅ Yes | Content type specification |

### Request Body

None required (GET request).

## 5. Response Format

### Success Response (200 OK)

**Response Structure:**
```json
{
  "list": [
    {
      "_id": "66c9a8f7b8c1234567890abc",
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceName": "서울시 강남구 신축공사 현장",
      "initiatorName": "김철수",
      "initiatorPhone": "+82-10-1234-5678",
      "initiatorJobTitle": "현장관리자 - 안전관리자",
      "initiatorAffiliatedCompany": "ABC건설(주)",
      "initiatorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "initiatorPermissionProfileUUID": "123e4567-e89b-12d3-a456-426614174000",
      "initiatorPermissionProfileType": "ContractorPermissionProfile",
      "accidentStateName": "Deactivated",
      "accidentState": 2,
      "accidentLocation": {
        "type": "Point",
        "coordinates": [127.0276, 37.4979]
      },
      "accidentLocationDescription": "3층 동쪽 계단 근처",
      "situationTerminatorName": "박현주",
      "situationTerminatorPhone": "+82-10-3456-7890",
      "situationTerminatorJobTitle": "현장소장 - 총괄관리자",
      "situationTerminatorAffiliatedCompany": "ABC건설(주)",
      "initiatedAtLocal": "2024-08-24T10:30:00.000Z",
      "initiatedAtUTC": "2024-08-24T01:30:00.000Z",
      "terminatedAtLocal": "2024-08-24T11:15:00.000Z",
      "terminatedAtUTC": "2024-08-24T02:15:00.000Z",
      "totalTargetCount": 48,
      "evacueeCount": 46,
      "NonEvacueeCount": 2,
      "createdAt": "2024-08-24T10:30:00.000Z",
      "updatedAt": "2024-08-24T11:15:00.000Z"
    }
  ],
  "setting": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "emergencyShelter": "동쪽 대피소 - 주차장 A구역",
    "emergencyShelterCoordinates": {
      "type": "Point",
      "coordinates": [127.0285, 37.4975]
    },
    "images": [
      {
        "uuid": "123e4567-e89b-12d3-a456-426614174001",
        "name": "evacuation-map.jpg",
        "type": "TONG_PLACE_FILE",
        "url": "https://s3.amazonaws.com/bucket/evacuation-map.jpg",
        "userUUID": "123e4567-e89b-12d3-a456-426614174000",
        "createdAt": "2024-08-20T09:00:00.000Z",
        "updatedAt": "2024-08-20T09:00:00.000Z"
      }
    ],
    "possibleInitiateStartedAt": "2024-08-24T00:00:00.000Z",
    "possibleInitiateEndedAt": "2024-08-24T23:59:59.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "createdAt": "2024-08-20T09:00:00.000Z",
    "updatedAt": "2024-08-22T14:30:00.000Z"
  },
  "totalCount": 127
}
```

**Response Field Descriptions:**

**List Array (Emergency Sirens with Aggregated Counts):**
- `_id`: MongoDB document identifier for the emergency siren
- `contractorUUID`: Contractor organization identifier
- `tongPlaceUUID`: Construction site identifier
- `tongPlaceName`: Human-readable construction site name
- `initiatorName`: Name of person who activated the emergency siren
- `initiatorPhone`: Contact phone number of emergency initiator
- `initiatorJobTitle`: Job title/role of the initiator
- `initiatorAffiliatedCompany`: Company/organization of the initiator
- `initiatorUUID`: User identifier of emergency initiator
- `initiatorPermissionProfileUUID`: Permission profile identifier for initiator
- `initiatorPermissionProfileType`: Type of permission profile
- `accidentStateName`: Human-readable emergency status description
- `accidentState`: Numeric emergency status code (1 = Activating, 2 = Deactivated)
- `accidentLocation`: GPS coordinates of emergency location
- `accidentLocationDescription`: Text description of emergency location
- `situationTerminatorName`: Name of person who deactivated emergency
- `situationTerminatorPhone`: Contact phone of terminator
- `situationTerminatorJobTitle`: Job title of terminator
- `situationTerminatorAffiliatedCompany`: Company of terminator
- `initiatedAtLocal`: Emergency activation time (local timezone)
- `initiatedAtUTC`: Emergency activation time (UTC)
- `terminatedAtLocal`: Emergency termination time (local timezone)
- `terminatedAtUTC`: Emergency termination time (UTC)
- `totalTargetCount`: Total number of evacuation targets for this emergency
- `evacueeCount`: Number of workers who confirmed safe evacuation
- `NonEvacueeCount`: Number of workers who did not confirm evacuation
- `createdAt`: Record creation timestamp
- `updatedAt`: Record last modification timestamp

**Setting Object (Emergency Siren Configuration):**
- `uuid`: Settings configuration identifier
- `contractorUUID`: Contractor organization identifier
- `tongPlaceUUID`: Construction site identifier
- `emergencyShelter`: Name/description of designated emergency shelter
- `emergencyShelterCoordinates`: GPS coordinates of emergency shelter location
- `images`: Array of supporting images (evacuation maps, safety instructions, etc.)
- `possibleInitiateStartedAt`: Start time when emergency sirens can be activated
- `possibleInitiateEndedAt`: End time for emergency siren activation window
- `initiateMode`: Activation mode (ALL_DAYS or WEEK_DAYS_ONLY)
- `initiateModeNumber`: Numeric representation of initiate mode
- `createdAt`: Settings creation timestamp
- `updatedAt`: Settings last modification timestamp

**Pagination Information:**
- `totalCount`: Total number of emergency siren records matching the query

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid request parameters",
  "error": "Bad Request"
}
```

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired authentication token",
  "error": "Unauthorized"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient contractor permissions to access emergency siren list",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Contractor or construction site not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### Emergency List Retrieval
1. **Hierarchical Authorization**: Validates complex role hierarchies across contractor, partner company, and TongPlace levels
2. **Data Aggregation**: Aggregates evacuation statistics for each emergency siren
3. **Pagination**: Implements efficient pagination for large emergency datasets
4. **Settings Integration**: Includes current emergency siren configuration settings

### Statistical Compilation
1. **Evacuation Metrics**: Calculates evacuation statistics for each emergency incident
2. **Historical Analysis**: Provides historical emergency response performance data
3. **Trend Identification**: Enables identification of emergency response trends and patterns
4. **Performance Assessment**: Supports assessment of emergency response effectiveness

### Permission Validation
1. **Multi-level Authorization**: Validates permissions across multiple organizational hierarchies
2. **Role Strength Assessment**: Applies hierarchical strength validation for access control
3. **Complex Access Control**: Manages complex permission scenarios across organization types

## 7. Integration Points

### Emergency Management Dashboards
- **Historical Analysis**: Provides data for emergency response performance dashboards
- **Trend Monitoring**: Supports monitoring of emergency response trends over time
- **Performance Metrics**: Enables calculation of emergency response performance metrics

### Compliance and Reporting
- **Regulatory Reports**: Supports generation of regulatory compliance reports
- **Audit Documentation**: Provides comprehensive audit trail of emergency incidents
- **Performance Documentation**: Documents emergency response performance for analysis

### Emergency Preparedness Planning
- **Response Planning**: Supports emergency response planning based on historical data
- **Training Development**: Enables development of training programs based on response patterns
- **System Improvement**: Identifies areas for emergency response system improvements

## 8. Error Handling

### Access Control Validation
- **Complex Authorization**: Validates complex hierarchical permission structures
- **Role Verification**: Ensures appropriate role-based access across organization types
- **Data Access Control**: Restricts access to authorized contractor personnel

### System Performance
- **Large Dataset Handling**: Efficiently handles large emergency datasets
- **Aggregation Performance**: Optimizes statistical aggregation for performance
- **Concurrent Access**: Handles multiple simultaneous requests efficiently

## 9. Performance Considerations

### Query Optimization
- **Aggregation Pipelines**: Optimized MongoDB aggregation pipelines for statistics
- **Indexed Queries**: Uses database indexes for efficient contractor and site filtering
- **Pagination Efficiency**: Efficient pagination implementation for large datasets

### Data Processing
- **Statistical Calculations**: Efficient calculation of evacuation statistics
- **Historical Data**: Optimized access to historical emergency response data
- **Real-time Integration**: Balances historical data with real-time emergency information

## 10. Security Considerations

### Hierarchical Access Control
- **Complex Permissions**: Manages complex hierarchical permission structures
- **Organization Security**: Ensures appropriate organizational data access controls
- **Role-based Security**: Implements role-based security across multiple organization types

### Emergency Data Protection
- **Historical Privacy**: Protects historical emergency response information
- **Performance Data**: Secures emergency response performance metrics
- **Audit Security**: Maintains security of emergency response audit information

## 11. Usage Examples

### Get Emergency History with Default Pagination
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/123e4567-e89b-12d3-a456-426614174000/siren-list" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Get Specific Page of Emergency History
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/123e4567-e89b-12d3-a456-426614174000/siren-list?page=2&count=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Response with Multiple Emergency Records
```json
{
  "list": [
    {
      "_id": "66c9a8f7b8c1234567890abc",
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceName": "인천시 송도 오피스텔 신축공사",
      "initiatorName": "이상훈",
      "initiatorJobTitle": "안전관리자",
      "accidentStateName": "Deactivated",
      "accidentState": 2,
      "totalTargetCount": 35,
      "evacueeCount": 35,
      "NonEvacueeCount": 0,
      "initiatedAtLocal": "2024-08-23T14:20:00.000Z",
      "terminatedAtLocal": "2024-08-23T14:50:00.000Z"
    },
    {
      "_id": "66c9a8f7b8c1234567890def",
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceName": "인천시 송도 오피스텔 신축공사",
      "initiatorName": "박지영",
      "initiatorJobTitle": "작업반장",
      "accidentStateName": "Deactivated",
      "accidentState": 2,
      "totalTargetCount": 42,
      "evacueeCount": 40,
      "NonEvacueeCount": 2,
      "initiatedAtLocal": "2024-08-22T09:15:00.000Z",
      "terminatedAtLocal": "2024-08-22T09:45:00.000Z"
    }
  ],
  "setting": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "emergencyShelter": "서쪽 대피소 - 임시주차장",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1
  },
  "totalCount": 45
}
```

## 12. Emergency Response Use Cases

### Historical Analysis and Planning
- **Response Performance**: Analyze historical emergency response performance and effectiveness
- **Pattern Recognition**: Identify patterns in emergency incidents and response effectiveness
- **Planning Improvement**: Use historical data to improve emergency response planning

### Compliance and Audit
- **Regulatory Compliance**: Support compliance with emergency response regulations and reporting requirements
- **Audit Documentation**: Provide comprehensive documentation for emergency response audits
- **Performance Tracking**: Track emergency response performance metrics over time

### Training and Preparedness
- **Training Development**: Develop training programs based on historical emergency response patterns
- **Preparedness Assessment**: Assess emergency preparedness based on historical response data
- **System Optimization**: Optimize emergency response systems based on performance analysis

This endpoint is essential for contractor emergency management oversight, providing comprehensive historical emergency response data and performance analytics needed for effective emergency preparedness planning, compliance reporting, and continuous improvement of emergency response procedures.