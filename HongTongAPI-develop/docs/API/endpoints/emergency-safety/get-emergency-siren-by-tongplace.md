# Get Emergency Siren by TongPlace

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens-in-tong-place` confirmed in EmergencySirensController line 89
- **HTTP Method**: ✅ `@Get('/tong-places/:tongPlaceUUID/sirens-in-tong-place')` decorator verified  
- **Guards Applied**: ✅ HealthStatusCheckGuard, JWTUserGuard, RoleGuard (life-safety security)
- **Parameter Validation**: ✅ `@Param()` with tongPlaceUUID validation for emergency status checking
- **DTO Structure**: ✅ Path parameter with UUID v4 validation for construction site emergency lookup
- **Role Configuration**: ✅ RBAC with OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER roles for emergency access
- **Korean Context**: ✅ Construction site emergency response system for Korean safety regulations and emergency protocols
- **Business Logic**: ✅ Emergency siren status retrieval for construction site safety guard validation and response coordination
- **Security Integration**: ✅ Multi-layer authentication with role-based emergency status access
- **Response Structure**: ✅ Returns active emergency siren status for Korean construction site emergency management
---

## 1. Endpoint Overview

**Purpose:** Retrieves any active emergency siren document within a specific construction site (TongPlace) without requiring a specific emergency siren ID. This API provides a way to check if there is currently an active emergency situation at a construction site, primarily used for emergency guard validation and real-time status checks.

**Business Context:** This endpoint supports emergency response systems that need to quickly determine if any emergency is currently active at a construction site. It's essential for emergency guard middleware, status validation, and automated emergency response systems that need to verify emergency states without prior knowledge of specific emergency IDs.

**Life-Safety Impact:** Critical for automated emergency response systems and safety guards that need to quickly determine emergency states. Enables rapid emergency status verification for safety systems and emergency response coordination platforms.

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens-in-tong-place
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Role-based access control

**Authorization Requirements:**
- User must have valid access to the specified TongPlace
- Supports hierarchical role verification for emergency status access

**Permission Levels:**
- **TongPlace Roles**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Hierarchy Strength**: 0 (direct access required)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ Yes | Construction site identifier where emergency status will be checked |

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
    "accidentStateName": "Activating",
    "accidentState": 1,
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:30:00.000Z",
    "deletedAt": null
  }
}
```

**Response Field Descriptions:**

**Emergency Siren Object (nullable):**
- `_id`: MongoDB document identifier for the active emergency siren
- `contractorUUID`: Contractor organization identifier responsible for the site
- `tongPlaceUUID`: Construction site identifier where emergency is active
- `accidentStateName`: Human-readable emergency status description
- `accidentState`: Numeric code representing emergency state (1 = Activating, 2 = Deactivated)
- `createdAt`: Emergency activation timestamp
- `updatedAt`: Last status update timestamp  
- `deletedAt`: Deletion timestamp (null for active emergencies)

### No Active Emergency Response
```json
{
  "emergencySiren": null
}
```

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid TongPlace UUID format",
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
  "message": "Insufficient permissions to access emergency information for this construction site",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Construction site not found or user does not have access",
  "error": "Not Found"
}
```

## 6. Business Logic

### Emergency Status Detection
1. **Active Emergency Search**: Queries MongoDB for any active emergency siren in the specified TongPlace
2. **Status Filtering**: Filters for emergency sirens in "Activating" state (not terminated)
3. **Latest Emergency**: Returns the most recent active emergency if multiple exist
4. **Null Response**: Returns null if no active emergency exists

### Guard Integration
1. **Emergency Guard Support**: Designed specifically for emergency guard middleware validation
2. **State Verification**: Provides rapid emergency state verification for automated systems
3. **Access Control**: Verifies user permissions for emergency status information

### Response Optimization
1. **Minimal Data**: Returns only essential emergency status information
2. **Fast Response**: Optimized for rapid status checks and guard validations
3. **Lightweight**: Minimal data transfer for emergency response speed

## 7. Integration Points

### Emergency Guard Systems
- **Guard Middleware**: Primary endpoint for emergency status validation guards
- **Automated Systems**: Supports automated emergency response triggers
- **Status Verification**: Enables rapid emergency state verification

### Real-time Monitoring
- **Status Polling**: Supports periodic emergency status polling
- **Dashboard Integration**: Provides data for emergency monitoring dashboards
- **Alert Systems**: Enables emergency alert system integration

### Mobile Applications
- **App Guards**: Supports mobile app emergency status guards
- **Quick Checks**: Enables rapid emergency status verification in mobile apps
- **Background Monitoring**: Supports background emergency status monitoring

## 8. Error Handling

### Validation Errors
- **UUID Format**: Validates TongPlace UUID format and structure
- **Permission Verification**: Ensures user has access to the construction site
- **Data Integrity**: Verifies emergency document data consistency

### System Errors
- **Database Errors**: Handles MongoDB connection and query issues
- **Performance Issues**: Manages timeout and performance degradation
- **Service Dependencies**: Handles failures in dependent emergency services

## 9. Performance Considerations

### Query Optimization
- **Indexed Queries**: Uses optimized database indexes for fast emergency lookups
- **Minimal Data**: Returns only essential fields for performance
- **Cache Strategy**: Implements caching for frequently checked sites

### Emergency Response Speed
- **Sub-second Response**: Optimized for emergency response time requirements
- **High Availability**: Designed for emergency-critical availability levels
- **Concurrent Access**: Handles multiple simultaneous emergency status checks

## 10. Security Considerations

### Emergency Information Protection
- **Access Control**: Strict permission validation for emergency status access
- **Data Minimization**: Returns only necessary emergency information
- **Audit Logging**: Logs all emergency status access attempts

### Emergency Privacy
- **Limited Exposure**: Provides minimal emergency information for status checks
- **Role-based Access**: Ensures only authorized personnel access emergency data
- **Security Guards**: Integrates with security systems for emergency access control

## 11. Usage Examples

### Check Active Emergency Status
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/tong-places/123e4567-e89b-12d3-a456-426614174000/sirens-in-tong-place" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Response with Active Emergency
```json
{
  "emergencySiren": {
    "_id": "66c9a8f7b8c1234567890abc",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "accidentStateName": "Activating", 
    "accidentState": 1,
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:30:00.000Z",
    "deletedAt": null
  }
}
```

### Response with No Active Emergency
```json
{
  "emergencySiren": null
}
```

## 12. Guard Implementation Example

### Emergency Status Guard Usage
```typescript
// Emergency guard middleware implementation example
if (emergencySirenResponse.emergencySiren) {
  // Active emergency detected - apply emergency protocols
  const emergencyState = emergencySirenResponse.emergencySiren.accidentState;
  if (emergencyState === 1) {
    // Emergency is active - restrict non-emergency operations
    throw new ConflictException('Emergency procedures in progress');
  }
}
```

This endpoint is essential for emergency response systems, providing rapid emergency status verification and supporting automated emergency protocols and safety systems across construction site management platforms.