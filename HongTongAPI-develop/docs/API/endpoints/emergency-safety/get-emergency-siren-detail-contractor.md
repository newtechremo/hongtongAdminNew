# Get Emergency Siren Detail for Contractor

## 1. Endpoint Overview

**Purpose:** Retrieves comprehensive emergency siren details specifically for contractor organization users, including detailed evacuation statistics aggregated by contractor and partner company organizations. This API provides contractor managers and supervisors with complete emergency response information including evacuation progress, organizational breakdowns, and detailed emergency incident data.

**Business Context:** This endpoint is designed for contractor management personnel who need detailed emergency response oversight capabilities. It provides comprehensive evacuation statistics broken down by organizational units, enabling contractor supervisors to understand evacuation progress across all companies working at their construction sites and coordinate multi-organizational emergency response efforts.

**Life-Safety Impact:** Critical for contractor emergency response coordination, providing detailed organizational breakdowns that enable effective resource allocation and ensure comprehensive evacuation coverage across all organizational units. Helps prevent oversight of entire companies or teams during emergency situations.

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Role-based access control

**Authorization Requirements:**
- User must have contractor organization access
- Permission to view detailed emergency response information
- Role-based access control for emergency management data

**Permission Levels:**
- **Contractor Roles**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Hierarchy Strength**: 0 (direct contractor access required)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ Yes | Contractor organization identifier |
| `tongPlaceUUID` | string (UUID v4) | ✅ Yes | Construction site identifier where emergency is active |
| `emergencySirenId` | string (MongoDB ObjectId) | ✅ Yes | Emergency siren document identifier |

### Query Parameters

None required.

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
  "emergencySiren": {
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
    "accidentStateName": "Activating",
    "accidentState": 1,
    "accidentLocation": {
      "type": "Point",
      "coordinates": [127.0276, 37.4979]
    },
    "accidentLocationDescription": "3층 동쪽 계단 근처",
    "situationTerminatorName": null,
    "situationTerminatorPhone": null,
    "situationTerminatorJobTitle": null,
    "situationTerminatorAffiliatedCompany": null,
    "initiatedAtLocal": "2024-08-24T10:30:00.000Z",
    "initiatedAtUTC": "2024-08-24T01:30:00.000Z",
    "terminatedAtLocal": null,
    "terminatedAtUTC": null,
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:30:00.000Z"
  },
  "contractorAggregate": [
    {
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "name": "ABC건설(주)",
      "totalTargetCount": 25,
      "evacueeCount": 22,
      "NonEvacueeCount": 3
    }
  ],
  "partnerCompanyAggregate": [
    {
      "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174001", 
      "name": "XYZ협력사",
      "totalTargetCount": 15,
      "evacueeCount": 12,
      "NonEvacueeCount": 3
    },
    {
      "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174002",
      "name": "DEF전문업체",
      "totalTargetCount": 8,
      "evacueeCount": 8,
      "NonEvacueeCount": 0
    }
  ]
}
```

**Response Field Descriptions:**

**Emergency Siren Object:**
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
- `accidentState`: Numeric emergency status code
- `accidentLocation`: GPS coordinates of emergency location
- `accidentLocationDescription`: Text description of emergency location
- `situationTerminatorName`: Name of person who deactivated emergency (if applicable)
- `situationTerminatorPhone`: Contact phone of terminator (if applicable)
- `situationTerminatorJobTitle`: Job title of terminator (if applicable)
- `situationTerminatorAffiliatedCompany`: Company of terminator (if applicable)
- `initiatedAtLocal`: Emergency activation time (local timezone)
- `initiatedAtUTC`: Emergency activation time (UTC)
- `terminatedAtLocal`: Emergency termination time (local timezone, if applicable)
- `terminatedAtUTC`: Emergency termination time (UTC, if applicable)
- `createdAt`: Record creation timestamp
- `updatedAt`: Record last modification timestamp

**Contractor Aggregate Array:**
- `contractorUUID`: Contractor organization identifier
- `name`: Contractor organization name
- `totalTargetCount`: Total evacuation targets from this contractor
- `evacueeCount`: Number of workers who have confirmed evacuation
- `NonEvacueeCount`: Number of workers who have not confirmed evacuation

**Partner Company Aggregate Array:**
- `partnerCompanyUUID`: Partner company organization identifier
- `name`: Partner company organization name
- `totalTargetCount`: Total evacuation targets from this partner company
- `evacueeCount`: Number of workers who have confirmed evacuation
- `NonEvacueeCount`: Number of workers who have not confirmed evacuation

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Emergency siren not found or invalid parameters",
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
  "message": "Insufficient contractor permissions to access emergency details",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Emergency siren, contractor, or construction site not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### Emergency Detail Retrieval
1. **Contractor Validation**: Verifies the requesting user has contractor organization access
2. **Emergency Lookup**: Retrieves complete emergency siren document from MongoDB
3. **Data Enrichment**: Enhances emergency data with human-readable information
4. **Permission Verification**: Confirms user permissions for detailed emergency information

### Organizational Aggregation
1. **Contractor Statistics**: Aggregates evacuation statistics for the contractor organization
2. **Partner Company Data**: Compiles evacuation statistics for all associated partner companies
3. **Name Resolution**: Resolves organization UUIDs to human-readable names
4. **Count Calculations**: Calculates evacuation progress metrics for each organization

### Data Compilation
1. **Multi-source Integration**: Combines emergency data with organizational statistics
2. **Real-time Updates**: Provides current evacuation status information
3. **Comprehensive View**: Delivers complete emergency response overview for contractors

## 7. Integration Points

### Contractor Management Systems
- **Emergency Dashboards**: Provides data for contractor emergency management dashboards
- **Oversight Tools**: Supports contractor oversight of multi-organizational emergencies
- **Reporting Systems**: Enables comprehensive emergency response reporting

### Emergency Response Coordination
- **Command Centers**: Supports emergency response command center operations
- **Resource Allocation**: Enables informed resource allocation decisions
- **Communication**: Facilitates communication with organizational units

### Compliance and Documentation
- **Regulatory Reporting**: Supports regulatory compliance documentation
- **Incident Records**: Provides detailed incident documentation
- **Audit Trails**: Maintains comprehensive emergency response records

## 8. Error Handling

### Access Validation
- **Contractor Authorization**: Validates user access to contractor organization
- **Emergency Permissions**: Verifies permissions for emergency detail access
- **Data Integrity**: Ensures emergency data consistency and accuracy

### System Resilience
- **Database Connectivity**: Handles database connection issues gracefully
- **Aggregation Failures**: Manages failures in statistical aggregation processes
- **Performance Degradation**: Handles high-load emergency situations

## 9. Performance Considerations

### Query Optimization
- **Aggregation Performance**: Optimized MongoDB aggregation pipelines for statistics
- **Data Caching**: Strategic caching of organizational data for performance
- **Concurrent Access**: Efficient handling of multiple emergency detail requests

### Emergency Response Speed
- **Sub-second Response**: Optimized for emergency response time requirements
- **High Availability**: Designed for 99.9% uptime during emergencies
- **Scalability**: Handles concurrent access from multiple emergency coordinators

## 10. Security Considerations

### Emergency Data Protection
- **Contractor Access**: Restricts access to authorized contractor personnel
- **Detailed Information**: Protects sensitive emergency and personal information
- **Organizational Privacy**: Ensures appropriate access to organizational statistics

### Emergency Authorization
- **Emergency Access**: Balances security with emergency response needs
- **Audit Logging**: Maintains detailed logs of emergency detail access
- **Data Integrity**: Ensures accuracy of emergency response information

## 11. Usage Examples

### Get Complete Emergency Details
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/123e4567-e89b-12d3-a456-426614174000/sirens/66c9a8f7b8c1234567890abc" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Response with Completed Emergency
```json
{
  "emergencySiren": {
    "_id": "66c9a8f7b8c1234567890abc",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceName": "부산시 해운대 복합건물 신축공사",
    "initiatorName": "이영수",
    "initiatorPhone": "+82-10-2345-6789",
    "initiatorJobTitle": "안전관리자 - 현장관리자",
    "initiatorAffiliatedCompany": "ABC건설(주)",
    "initiatorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "initiatorPermissionProfileUUID": "123e4567-e89b-12d3-a456-426614174000",
    "initiatorPermissionProfileType": "ContractorPermissionProfile",
    "accidentStateName": "Deactivated",
    "accidentState": 2,
    "accidentLocation": {
      "type": "Point",
      "coordinates": [129.1603, 35.1595]
    },
    "accidentLocationDescription": "지하 1층 기계실 입구",
    "situationTerminatorName": "박현주",
    "situationTerminatorPhone": "+82-10-3456-7890", 
    "situationTerminatorJobTitle": "현장소장 - 총괄관리자",
    "situationTerminatorAffiliatedCompany": "ABC건설(주)",
    "initiatedAtLocal": "2024-08-24T14:15:00.000Z",
    "initiatedAtUTC": "2024-08-24T05:15:00.000Z",
    "terminatedAtLocal": "2024-08-24T14:45:00.000Z",
    "terminatedAtUTC": "2024-08-24T05:45:00.000Z",
    "createdAt": "2024-08-24T14:15:00.000Z",
    "updatedAt": "2024-08-24T14:45:00.000Z"
  },
  "contractorAggregate": [
    {
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "name": "ABC건설(주)",
      "totalTargetCount": 32,
      "evacueeCount": 32,
      "NonEvacueeCount": 0
    }
  ],
  "partnerCompanyAggregate": [
    {
      "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174001",
      "name": "전기설비전문업체",
      "totalTargetCount": 12,
      "evacueeCount": 12,
      "NonEvacueeCount": 0
    },
    {
      "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174002",
      "name": "배관전문업체",
      "totalTargetCount": 6,
      "evacueeCount": 6,
      "NonEvacueeCount": 0
    }
  ]
}
```

## 12. Emergency Response Use Cases

### Contractor Emergency Management
- **Comprehensive Oversight**: Provides complete emergency response overview for contractor management
- **Multi-organizational Coordination**: Enables coordination across contractor and partner organizations
- **Progress Monitoring**: Tracks evacuation progress across all organizational units

### Emergency Response Command
- **Command Center Support**: Provides detailed information for emergency response command centers
- **Resource Planning**: Enables informed resource allocation and emergency response planning
- **Incident Documentation**: Supports comprehensive incident documentation and reporting

### Compliance and Reporting
- **Regulatory Compliance**: Supports compliance with emergency response regulations
- **Audit Documentation**: Provides detailed records for emergency response audits
- **Performance Analysis**: Enables analysis of emergency response effectiveness

This endpoint is essential for contractor emergency management, providing the comprehensive organizational oversight needed for effective multi-company emergency response coordination and ensuring no organizational units are overlooked during emergency situations.