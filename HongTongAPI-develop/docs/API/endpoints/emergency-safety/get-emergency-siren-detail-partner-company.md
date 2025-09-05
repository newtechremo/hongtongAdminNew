# Get Emergency Siren Detail for Partner Company

## 1. Endpoint Overview

**Purpose:** Retrieves comprehensive emergency siren details specifically for partner company organization users, including detailed evacuation statistics aggregated by partner company organizations. This API provides partner company managers and supervisors with complete emergency response information focused on their organizational perspective and evacuation coordination needs.

**Business Context:** This endpoint is designed for partner company management personnel who need detailed emergency response oversight capabilities for their organization within the construction site. It provides evacuation statistics and emergency details from the partner company perspective, enabling effective coordination of evacuation procedures for partner company workers.

**Life-Safety Impact:** Critical for partner company emergency response coordination, providing organizational-specific emergency information that enables effective resource allocation and evacuation management for partner company personnel. Ensures partner companies can effectively coordinate their emergency response independently while integrating with overall site emergency procedures.

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Role-based access control

**Authorization Requirements:**
- User must have partner company organization access
- Permission to view detailed emergency response information
- Role-based access control for emergency management data

**Permission Levels:**
- **Partner Company Roles**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Hierarchy Strength**: 0 (direct partner company access required)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | string (UUID v4) | ✅ Yes | Partner company organization identifier |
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
  "message": "Insufficient partner company permissions to access emergency details",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Emergency siren, partner company, or construction site not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### Emergency Detail Retrieval
1. **Partner Company Validation**: Verifies the requesting user has partner company organization access
2. **Emergency Lookup**: Retrieves complete emergency siren document from MongoDB
3. **Data Enrichment**: Enhances emergency data with human-readable information
4. **Permission Verification**: Confirms user permissions for detailed emergency information

### Partner Company Aggregation
1. **Company Filtering**: Filters evacuation statistics to show only partner companies at the site
2. **Statistics Compilation**: Aggregates evacuation statistics for all partner companies
3. **Name Resolution**: Resolves partner company UUIDs to human-readable names
4. **Count Calculations**: Calculates evacuation progress metrics for each partner company

### Data Compilation
1. **Partner-focused View**: Provides emergency information from partner company perspective
2. **Real-time Updates**: Provides current evacuation status information
3. **Organizational Focus**: Emphasizes partner company coordination needs

## 7. Integration Points

### Partner Company Management Systems
- **Emergency Dashboards**: Provides data for partner company emergency management interfaces
- **Coordination Tools**: Supports partner company emergency coordination systems
- **Reporting Systems**: Enables partner company emergency response reporting

### Site-wide Emergency Coordination
- **Multi-organizational Integration**: Integrates with overall site emergency coordination
- **Communication Systems**: Facilitates communication between partner companies
- **Resource Coordination**: Supports resource coordination among partner companies

### Compliance and Documentation
- **Company Records**: Maintains partner company emergency response records
- **Incident Documentation**: Provides detailed incident records from partner company perspective
- **Performance Tracking**: Tracks partner company emergency response performance

## 8. Error Handling

### Access Validation
- **Partner Company Authorization**: Validates user access to partner company organization
- **Emergency Permissions**: Verifies permissions for emergency detail access
- **Data Integrity**: Ensures emergency data consistency and accuracy

### System Resilience
- **Database Connectivity**: Handles database connection issues gracefully
- **Aggregation Failures**: Manages failures in statistical aggregation processes
- **Performance Degradation**: Handles high-load emergency situations

## 9. Performance Considerations

### Query Optimization
- **Partner Company Focus**: Optimized queries focused on partner company data
- **Aggregation Performance**: Efficient MongoDB aggregation for partner company statistics
- **Data Filtering**: Efficient filtering of partner company specific information

### Emergency Response Speed
- **Sub-second Response**: Optimized for emergency response time requirements
- **High Availability**: Designed for 99.9% uptime during emergencies
- **Concurrent Access**: Handles multiple partner company emergency coordinators

## 10. Security Considerations

### Organizational Data Protection
- **Partner Company Access**: Restricts access to authorized partner company personnel
- **Detailed Information**: Protects sensitive emergency and organizational information
- **Access Logging**: Maintains audit trails of emergency detail access

### Emergency Authorization
- **Emergency Override**: Balances security with emergency response needs
- **Role Verification**: Ensures appropriate role-based access during emergencies
- **Data Privacy**: Protects partner company specific information appropriately

## 11. Usage Examples

### Get Partner Company Emergency Details
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/partner-companies/123e4567-e89b-12d3-a456-426614174001/tong-places/123e4567-e89b-12d3-a456-426614174000/sirens/66c9a8f7b8c1234567890abc" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Response with Active Emergency from Partner Company Perspective
```json
{
  "emergencySiren": {
    "_id": "66c9a8f7b8c1234567890abc",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceName": "대전시 유성구 연구시설 신축공사",
    "initiatorName": "박민수",
    "initiatorPhone": "+82-10-4567-8901",
    "initiatorJobTitle": "작업반장 - 철근공",
    "initiatorAffiliatedCompany": "철근전문업체",
    "initiatorUUID": "123e4567-e89b-12d3-a456-426614174003",
    "initiatorPermissionProfileUUID": "123e4567-e89b-12d3-a456-426614174003",
    "initiatorPermissionProfileType": "PartnerCompanyPermissionProfile",
    "accidentStateName": "Activating",
    "accidentState": 1,
    "accidentLocation": {
      "type": "Point",
      "coordinates": [127.3845, 36.3504]
    },
    "accidentLocationDescription": "2층 중앙 작업구역",
    "situationTerminatorName": null,
    "situationTerminatorPhone": null,
    "situationTerminatorJobTitle": null,
    "situationTerminatorAffiliatedCompany": null,
    "initiatedAtLocal": "2024-08-24T16:20:00.000Z",
    "initiatedAtUTC": "2024-08-24T07:20:00.000Z",
    "terminatedAtLocal": null,
    "terminatedAtUTC": null,
    "createdAt": "2024-08-24T16:20:00.000Z",
    "updatedAt": "2024-08-24T16:20:00.000Z"
  },
  "partnerCompanyAggregate": [
    {
      "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174001",
      "name": "철근전문업체",
      "totalTargetCount": 12,
      "evacueeCount": 8,
      "NonEvacueeCount": 4
    },
    {
      "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174002",
      "name": "배관설비업체",
      "totalTargetCount": 7,
      "evacueeCount": 7,
      "NonEvacueeCount": 0
    },
    {
      "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174003",
      "name": "전기공사업체",
      "totalTargetCount": 10,
      "evacueeCount": 9,
      "NonEvacueeCount": 1
    }
  ]
}
```

## 12. Emergency Response Use Cases

### Partner Company Emergency Management
- **Company-specific Oversight**: Provides emergency response overview tailored to partner company needs
- **Team Coordination**: Enables coordination of partner company teams during emergencies
- **Progress Monitoring**: Tracks evacuation progress for partner company workers

### Multi-company Coordination
- **Inter-company Awareness**: Provides awareness of other partner companies' evacuation status
- **Resource Sharing**: Enables coordination of resources between partner companies
- **Communication**: Facilitates communication among partner company supervisors

### Compliance and Documentation
- **Company Records**: Maintains detailed emergency response records for partner companies
- **Performance Analysis**: Enables analysis of partner company emergency response performance
- **Audit Support**: Provides documentation for emergency response audits and compliance

This endpoint is essential for partner company emergency management, providing the organizational perspective and coordination capabilities needed for effective emergency response while maintaining integration with overall site emergency procedures.