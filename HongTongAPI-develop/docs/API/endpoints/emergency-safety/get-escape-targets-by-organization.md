# Get Escape Targets by Organization

## 1. Endpoint Overview

**Purpose:** Retrieves a filtered list of escape target users for a specific emergency siren, organized by company or contractor affiliation. This API enables emergency responders and supervisors to view evacuation progress and status by organizational unit, facilitating coordinated evacuation management and accountability by company, contractor, or partner organization.

**Business Context:** This endpoint is essential for organizational accountability during emergency evacuations, allowing supervisors and emergency coordinators to track evacuation progress by specific companies or contractors. It supports company-specific evacuation coordination, organizational reporting, and ensures no organizational unit is overlooked during emergency response procedures.

**Life-Safety Impact:** Critical for ensuring comprehensive evacuation coverage across all organizational units at a construction site. Enables emergency response coordinators to verify that all companies and contractors have been accounted for during evacuation procedures, reducing the risk of leaving behind entire organizational groups.

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users/organizations
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Role-based access control

**Authorization Requirements:**
- User must have valid access to the specified TongPlace
- Permission to access emergency evacuation information
- Role-based access control for emergency response data

**Permission Levels:**
- **TongPlace Roles**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Hierarchy Strength**: 0 (direct access required)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ Yes | Construction site identifier where emergency is active |
| `emergencySirenId` | string (MongoDB ObjectId) | ✅ Yes | Emergency siren document identifier |

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | 🔄 Conditional | Contractor organization identifier to filter by (required if partnerCompanyUUID not provided) |
| `partnerCompanyUUID` | string (UUID v4) | 🔄 Conditional | Partner company identifier to filter by (required if contractorUUID not provided) |
| `isEscape` | boolean | ❌ No | Filter by evacuation status: true = escaped, false = not escaped, omit = all users |
| `count` | number | ❌ No | Number of items to return (default: 20) |
| `cursor` | object | ❌ No | Cursor for pagination with _id and updatedAt fields |

**Note:** Either `contractorUUID` or `partnerCompanyUUID` must be provided, but not both. If `contractorUUID` is provided, `partnerCompanyUUID` is ignored.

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
  "escapeTargetUsers": [
    {
      "_id": "66c9a8f7b8c1234567890abc",
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "partnerCompanyUUID": null,
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "emergencySiren": "66c9a8f7b8c1234567890abc",
      "userUUID": "123e4567-e89b-12d3-a456-426614174000",
      "phone": "+82-10-1234-5678",
      "userName": "김철수",
      "jobTitle": "현장관리자 - 안전관리자",
      "affiliatedCompany": "ABC건설(주)",
      "role": "MANAGER",
      "permissionProfileUUID": "123e4567-e89b-12d3-a456-426614174000",
      "permissionProfileType": "ContractorPermissionProfile",
      "locationHistory": [
        {
          "_id": "66c9a8f7b8c1234567890def",
          "type": "Point",
          "coordinates": [127.0276, 37.4979],
          "accuracy": 10.5,
          "timestamp": "2024-08-24T10:35:00.000Z"
        }
      ],
      "isEscape": true,
      "isEscapeUpdatedAt": "2024-08-24T10:40:00.000Z",
      "createdAt": "2024-08-24T10:30:00.000Z",
      "updatedAt": "2024-08-24T10:40:00.000Z"
    }
  ],
  "totalCount": 15,
  "isEscapedCount": 12,
  "isNotEscapedCount": 3
}
```

**Response Field Descriptions:**

**Escape Target Users Array:**
- `_id`: MongoDB document identifier for the escape target record
- `contractorUUID`: Contractor organization identifier (null for partner company workers)
- `partnerCompanyUUID`: Partner company identifier (null for contractor workers)
- `tongPlaceUUID`: Construction site identifier
- `emergencySiren`: Emergency siren document reference
- `userUUID`: User identifier for the evacuation target
- `phone`: Contact phone number
- `userName`: Full name of the evacuation target
- `jobTitle`: Job title and role description
- `affiliatedCompany`: Company/organization name
- `role`: Permission role level
- `permissionProfileUUID`: Permission profile identifier
- `permissionProfileType`: Type of permission profile
- `locationHistory`: Array of recent GPS location data
- `isEscape`: Boolean indicating evacuation confirmation status
- `isEscapeUpdatedAt`: Timestamp of evacuation status update
- `createdAt`: Record creation timestamp
- `updatedAt`: Record last modification timestamp

**Summary Counts:**
- `totalCount`: Total number of escape targets in the specified organization
- `isEscapedCount`: Number of users who have confirmed safe evacuation
- `isNotEscapedCount`: Number of users who have not yet confirmed evacuation

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Must include contractorUUID or partnerCompanyUUID parameter",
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
  "message": "Insufficient permissions to access escape target information",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Emergency siren or construction site not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### Organization Filtering
1. **Parameter Validation**: Ensures either contractorUUID or partnerCompanyUUID is provided
2. **Priority Logic**: If both parameters provided, contractorUUID takes precedence
3. **Organization Match**: Filters escape targets by the specified organization
4. **Permission Verification**: Validates user access to organizational information

### Evacuation Status Filtering
1. **Status Filter**: Optional filtering by evacuation confirmation status
2. **Count Aggregation**: Calculates evacuation statistics for the organization
3. **Progress Tracking**: Provides real-time evacuation progress metrics
4. **Missing Personnel**: Identifies individuals who have not confirmed evacuation

### Pagination and Performance
1. **Cursor-based Pagination**: Supports efficient pagination for large organizations
2. **Optimized Queries**: Uses database indexes for fast organization-based filtering
3. **Location Data**: Includes recent location information for tracking purposes
4. **Real-time Updates**: Provides current evacuation status information

## 7. Integration Points

### Organizational Emergency Management
- **Company Coordination**: Enables company-specific evacuation coordination
- **Supervisor Tools**: Supports supervisor oversight of organizational units
- **Accountability Systems**: Provides organizational accountability during emergencies

### Emergency Response Coordination
- **Team Management**: Facilitates team-based evacuation management
- **Resource Allocation**: Supports allocation of emergency resources by organization
- **Communication**: Enables targeted communication with specific organizational groups

### Reporting and Analytics
- **Progress Reports**: Supports real-time evacuation progress reporting
- **Organizational Metrics**: Provides evacuation performance metrics by organization
- **Compliance Documentation**: Supports regulatory compliance reporting

## 8. Error Handling

### Parameter Validation
- **Organization Parameters**: Validates that at least one organization identifier is provided
- **UUID Validation**: Ensures proper format for organization identifiers
- **Emergency Status**: Verifies emergency siren is active and accessible

### Data Integrity
- **Organization Matching**: Handles cases where organization data may be inconsistent
- **User Assignment**: Manages users who may be assigned to multiple organizations
- **Status Synchronization**: Ensures evacuation status is consistently updated

## 9. Performance Considerations

### Query Optimization
- **Indexed Queries**: Uses optimized database indexes for organization-based filtering
- **Pagination Efficiency**: Implements cursor-based pagination for large datasets
- **Location Processing**: Optimizes location data retrieval for performance

### Emergency Response Requirements
- **Fast Filtering**: Sub-second response times for organization-based queries
- **High Concurrency**: Handles multiple supervisors accessing organizational data
- **Real-time Updates**: Supports real-time evacuation status updates

## 10. Security Considerations

### Organizational Data Protection
- **Access Control**: Restricts organizational data access based on user permissions
- **Data Segregation**: Ensures users only access data for authorized organizations
- **Privacy Compliance**: Balances emergency response needs with privacy requirements

### Emergency Authorization
- **Emergency Access**: Provides necessary access during emergency situations
- **Audit Logging**: Maintains logs of organizational data access during emergencies
- **Secure Communications**: Ensures secure transmission of organizational emergency data

## 11. Usage Examples

### Get All Contractor Employees
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/tong-places/123e4567-e89b-12d3-a456-426614174000/sirens/66c9a8f7b8c1234567890abc/escape-target-users/organizations?contractorUUID=123e4567-e89b-12d3-a456-426614174000&count=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Get Only Non-Evacuated Partner Company Workers
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/tong-places/123e4567-e89b-12d3-a456-426614174000/sirens/66c9a8f7b8c1234567890abc/escape-target-users/organizations?partnerCompanyUUID=123e4567-e89b-12d3-a456-426614174000&isEscape=false" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Response Showing Mixed Evacuation Status
```json
{
  "escapeTargetUsers": [
    {
      "_id": "66c9a8f7b8c1234567890abc",
      "contractorUUID": null,
      "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "emergencySiren": "66c9a8f7b8c1234567890abc",
      "userUUID": "123e4567-e89b-12d3-a456-426614174000",
      "phone": "+82-10-9876-5432",
      "userName": "박영희",
      "jobTitle": "작업자 - 철근공",
      "affiliatedCompany": "XYZ협력사",
      "role": "COMMON_MEMBER",
      "permissionProfileUUID": "123e4567-e89b-12d3-a456-426614174000",
      "permissionProfileType": "PartnerCompanyPermissionProfile",
      "locationHistory": [
        {
          "_id": "66c9a8f7b8c1234567890def",
          "type": "Point",
          "coordinates": [127.0298, 37.4965],
          "accuracy": 15.2,
          "timestamp": "2024-08-24T10:33:00.000Z"
        }
      ],
      "isEscape": false,
      "isEscapeUpdatedAt": null,
      "createdAt": "2024-08-24T10:30:00.000Z",
      "updatedAt": "2024-08-24T10:33:00.000Z"
    }
  ],
  "totalCount": 8,
  "isEscapedCount": 5,
  "isNotEscapedCount": 3
}
```

## 12. Emergency Response Use Cases

### Company Supervisor Coordination
- **Team Accountability**: Helps supervisors track evacuation progress of their team members
- **Resource Planning**: Enables allocation of emergency resources based on company needs
- **Communication Management**: Facilitates targeted communication with specific companies

### Emergency Response Command
- **Organizational Overview**: Provides command center with evacuation status by organization
- **Resource Deployment**: Supports deployment of rescue resources to specific organizational areas
- **Progress Monitoring**: Enables real-time monitoring of evacuation progress by company

### Regulatory Compliance
- **Documentation Requirements**: Supports documentation of evacuation procedures by organization
- **Audit Trails**: Provides detailed records of organizational evacuation coordination
- **Compliance Reporting**: Facilitates regulatory reporting of emergency response by organization

This endpoint is essential for organizational accountability during emergencies, ensuring that evacuation coordination and emergency response efforts are effectively organized by company and contractor affiliations, reducing the risk of overlooking entire organizational units during emergency situations.