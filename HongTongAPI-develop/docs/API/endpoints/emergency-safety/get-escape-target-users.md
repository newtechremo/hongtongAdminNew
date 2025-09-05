# Get Escape Target Users

## 1. Endpoint Overview

**Purpose:** Retrieves the list of all workers who are designated as escape targets for a specific emergency siren, providing comprehensive evacuation tracking and coordination information. This API enables emergency responders and site managers to monitor evacuation progress, track individual worker safety status, and coordinate rescue operations.

**Business Context:** This endpoint is critical for emergency response coordination, allowing incident commanders to see which workers need to evacuate, track their escape progress, and ensure accountability during emergency situations. It supports real-time evacuation management and worker safety verification.

**Life-Safety Impact:** Essential for ensuring no workers are left behind during emergencies. Provides real-time visibility into evacuation progress, individual worker locations, and escape status confirmation. Critical for search and rescue operations and emergency accountability procedures.

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Role-based access control

**Authorization:**
- **TongPlace Access Required:** User must have valid permissions for the specified TongPlace
- **Role Requirements:** All role levels authorized (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER)
- **Hierarchy Strength:** 0 (Emergency information accessible to all authorized personnel)

**Permission Levels:**
- **TongPlace:** OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Emergency Access Philosophy:** All authorized site personnel should have access to evacuation information for safety coordination

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | ✅ | Construction site UUID where the emergency is occurring |
| `emergencySirenId` | string (ObjectId) | ✅ | MongoDB ObjectId of the active emergency siren |

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | number | ❌ | Page number for pagination (default: 1) |
| `count` | number | ❌ | Items per page (default: 20) |

### Pagination Support

```typescript
interface PaginationQuery {
  page?: number;      // Page number (1-based, default: 1)  
  count?: number;     // Items per page (default: 20, max: 100)
}
```

## 5. Request/Response Examples

### Request Example

```http
GET /v1/emergency-sirens/tong-places/987fcdeb-51a2-43d7-8c9f-123456789abc/sirens/60f1b2c3d4e5f6789abc0123/escape-target-users?page=1&count=20
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response (200 OK)

```json
{
  "escapeTargetUsers": [
    {
      "_id": "60f1b2c3d4e5f6789abc0456",
      "emergencySiren": "60f1b2c3d4e5f6789abc0123",
      "tongPlaceUUID": "987fcdeb-51a2-43d7-8c9f-123456789abc",
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "userUUID": "user-uuid-worker-001",
      "userName": "김작업",
      "phone": "010-1111-2222",
      "jobTitle": "철근공 (현장팀장)",
      "affiliatedCompany": "대한건설(주)",
      "role": "COMMON_MEMBER",
      "permissionProfileUUID": "permission-uuid-worker-001",
      "permissionProfileType": "ContractorPermissionProfile",
      "locationHistory": [
        {
          "latitude": 37.5665,
          "longitude": 126.9780,
          "recordedAt": "2024-01-15T14:35:00.000Z"
        },
        {
          "latitude": 37.5670,
          "longitude": 126.9785,
          "recordedAt": "2024-01-15T14:40:00.000Z"
        }
      ],
      "attendanceAtLocal": "2024-01-15T08:00:00.000Z",
      "attendanceAtUTC": "2024-01-14T23:00:00.000Z",
      "isEscape": true,
      "escapedAtLocal": "2024-01-15T14:42:00.000Z",
      "escapedAtUTC": "2024-01-15T05:42:00.000Z",
      "createdAt": "2024-01-15T14:30:00.000Z",
      "updatedAt": "2024-01-15T14:42:00.000Z"
    },
    {
      "_id": "60f1b2c3d4e5f6789abc0457",
      "emergencySiren": "60f1b2c3d4e5f6789abc0123",
      "tongPlaceUUID": "987fcdeb-51a2-43d7-8c9f-123456789abc",
      "partnerCompanyUUID": "partner-uuid-abc123",
      "userUUID": "user-uuid-worker-002",
      "userName": "박기술",
      "phone": "010-3333-4444",
      "jobTitle": "전기공 (숙련기능사)",
      "affiliatedCompany": "파트너전기(주)",
      "role": "COMMON_MEMBER",
      "permissionProfileUUID": "permission-uuid-worker-002",
      "permissionProfileType": "PartnerCompanyPermissionProfile",
      "locationHistory": [
        {
          "latitude": 37.5668,
          "longitude": 126.9782,
          "recordedAt": "2024-01-15T14:33:00.000Z"
        }
      ],
      "attendanceAtLocal": "2024-01-15T08:30:00.000Z",
      "attendanceAtUTC": "2024-01-14T23:30:00.000Z",
      "isEscape": false,
      "createdAt": "2024-01-15T14:30:00.000Z",
      "updatedAt": "2024-01-15T14:33:00.000Z"
    }
  ]
}
```

### Success Response - No Escape Targets (200 OK)

```json
{
  "escapeTargetUsers": []
}
```

### Error Responses

#### 403 Forbidden - Insufficient Permissions
```json
{
  "message": "Insufficient permissions to access TongPlace emergency information"
}
```

#### 404 Not Found - Emergency Siren Not Found
```json
{
  "message": "Emergency siren not found or does not belong to specified TongPlace"
}
```

#### 400 Bad Request - Invalid Parameters
```json
{
  "message": "Bad Request Exception. Invalid emergencySirenId format"
}
```

## 6. Business Logic

### Escape Target Retrieval Process

1. **Authorization Validation:**
   - Validates user has TongPlace access permissions
   - Confirms emergency siren exists and belongs to specified TongPlace
   - Ensures user has legitimate need to access evacuation information

2. **Data Retrieval:**
   - Queries MongoDB EscapeTarget collection for all targets linked to emergency
   - Retrieves complete worker profiles and current status information
   - Includes real-time location history and escape confirmation status

3. **Response Formatting:**
   - Returns comprehensive worker information for evacuation coordination
   - Includes escape status, location tracking, and contact information
   - Supports pagination for large worker populations

### Escape Target Information Structure

```typescript
interface EscapeTargetUser {
  _id: ObjectId;                    // Unique escape target record ID
  emergencySiren: ObjectId;         // Reference to emergency siren
  tongPlaceUUID: string;            // Construction site identifier
  
  // Organization Information
  contractorUUID?: string;          // If contractor employee
  partnerCompanyUUID?: string;      // If partner company employee
  
  // Worker Information
  userUUID: string;                 // Unique user identifier
  userName: string;                 // Worker name
  phone: string;                    // Contact phone number
  jobTitle: string;                 // Job role and qualifications
  affiliatedCompany: string;        // Company name
  role: USER_TYPE;                  // Permission role
  
  // Permission Profile
  permissionProfileUUID: string;    // Permission profile reference
  permissionProfileType: PermissionProfileType; // Profile type
  
  // Location Tracking
  locationHistory: Point[];         // GPS coordinate history
  
  // Attendance Information
  attendanceAtLocal: Date;          // Check-in time (local)
  attendanceAtUTC: Date;            // Check-in time (UTC)
  
  // Escape Status
  isEscape: boolean;                // Escape confirmation status
  escapedAtLocal?: Date;            // Escape time (local, if confirmed)
  escapedAtUTC?: Date;              // Escape time (UTC, if confirmed)
  
  // Timestamps
  createdAt: Date;                  // Target creation time
  updatedAt: Date;                  // Last update time
}
```

### Location Tracking Structure

```typescript
interface Point {
  latitude: number;                 // GPS latitude coordinate
  longitude: number;                // GPS longitude coordinate  
  recordedAt: Date;                 // Timestamp of location update
}
```

### Escape Status Types

```typescript
enum USER_TYPE {
  OWNER = "OWNER",
  CO_OWNER = "CO_OWNER", 
  MANAGER = "MANAGER",
  COMMON_MEMBER = "COMMON_MEMBER",
  VIEWER = "VIEWER"
}

enum PermissionProfileType {
  ContractorPermissionProfile = "ContractorPermissionProfile",
  PartnerCompanyPermissionProfile = "PartnerCompanyPermissionProfile",
  TongPlacePermissionProfile = "TongPlacePermissionProfile"
}
```

## 7. Error Handling

### Validation Errors

| Error Code | Condition | Resolution |
|------------|-----------|------------|
| 400 | Invalid ObjectId format | Verify emergencySirenId is valid MongoDB ObjectId |
| 400 | Invalid UUID format | Confirm tongPlaceUUID is properly formatted |
| 400 | Invalid pagination parameters | Ensure page > 0 and count ≤ 100 |
| 403 | Insufficient TongPlace access | User must have valid permissions for the TongPlace |
| 404 | Emergency siren not found | Verify emergency exists and belongs to specified TongPlace |
| 404 | TongPlace not found | Confirm TongPlace UUID is valid and accessible |

### System Failures

- **MongoDB Connection Errors:** Return 503 Service Unavailable
- **Database Query Timeouts:** Return 408 Request Timeout with partial results
- **Large Dataset Timeouts:** Implement cursor-based pagination for large evacuations
- **Permission Resolution Failures:** Return 403 Forbidden

## 8. Database Operations

### MongoDB Operations
- **Query:** EscapeTargetSchema collection filtered by emergencySiren ObjectId
- **Sort:** By creation time to show evacuation order
- **Pagination:** Skip/limit based on page and count parameters
- **Projection:** Complete escape target document with all fields

### Query Pattern

```typescript
// MongoDB aggregation pipeline for escape targets
db.escapetargets.find({
  emergencySiren: ObjectId("60f1b2c3d4e5f6789abc0123")
})
.sort({ createdAt: 1 })
.skip((page - 1) * count)
.limit(count);
```

### Performance Optimization

```typescript
// Indexes for efficient querying
{
  emergencySiren: 1,     // Primary filter index
  createdAt: 1           // Sorting index
}
{
  emergencySiren: 1,     // Compound index for filtered sorts
  isEscape: 1,
  updatedAt: -1
}
```

### Entity Relationships

```
EscapeTargetDocument
├── emergencySiren (reference) - MongoDB EmergencySirenDocument
├── tongPlace (reference) - MySQL TongPlace
├── contractor (reference) - MySQL Contractor (optional)
├── partnerCompany (reference) - MySQL PartnerCompany (optional)
├── user (reference) - MySQL User
└── permissionProfile (reference) - MySQL Permission Profile
```

## 9. Integration Points

### Internal API Dependencies

- **EmergencySirenTargetUsersService:** Core escape target management and retrieval
- **EmergencySirensService:** Emergency validation and authorization
- **RoleGuard:** TongPlace access permission validation
- **JWTUserGuard:** User authentication and token validation

### External Dependencies

- **MongoDB Connection:** Direct access to EscapeTarget collection
- **Location Services:** GPS coordinate processing and validation
- **Real-time Systems:** WebSocket integration for live location updates

### Real-time Integration Support

This endpoint provides data that supports:
- **Live Location Tracking:** Real-time GPS coordinate updates
- **Evacuation Progress Monitoring:** Dynamic escape status updates
- **Emergency Coordination Dashboards:** Management console integration
- **Mobile Emergency Apps:** Worker safety status for field teams
- **Search and Rescue Systems:** Missing worker identification and location

## 10. Performance Considerations

### Optimization Strategies

1. **Database Indexing:**
   - Compound index on emergencySiren + createdAt for efficient pagination
   - Index on isEscape field for status-based filtering
   - Geospatial index on locationHistory for location-based queries

2. **Query Optimization:**
   - Pagination with skip/limit for memory efficiency
   - Projection limiting to essential fields for mobile clients
   - Connection pooling for high-frequency emergency queries

3. **Caching Strategies:**
   - Redis caching for active emergency escape target lists
   - Cache invalidation on escape status updates
   - TTL-based cache expiry for real-time accuracy

4. **Response Optimization:**
   - Minimal data transfer for mobile network efficiency
   - Compressed location history for bandwidth optimization
   - Batch processing for large evacuation scenarios

### Scalability Factors

- **Large Site Capacity:** 500+ workers per emergency supported
- **Response Time:** <500ms for typical queries (20-50 targets)
- **High Load Performance:** 100+ concurrent queries during emergencies
- **Location Update Frequency:** Support for 1-minute location updates per worker

## 11. Security & Compliance

### Data Access Controls

1. **Permission Validation:**
   - TongPlace-specific access control through RoleGuard
   - Emergency-specific data filtering by site authorization
   - Role hierarchy validation for information access

2. **Personal Data Protection:**
   - Worker contact information limited to emergency response needs
   - Location data access controlled by safety requirements
   - Secure transmission of all personal information

3. **Audit Trails:**
   - Access logging for escape target information queries
   - User activity tracking during emergency situations
   - Compliance monitoring for data access patterns

### Privacy Protection

1. **Location Data Handling:**
   - GPS coordinates encrypted in transit and storage
   - Location history limited to emergency duration
   - Automatic data retention management post-emergency

2. **Contact Information Security:**
   - Worker phone numbers and names protected under privacy laws
   - Access restricted to emergency response personnel
   - Data minimization principles applied to information sharing

### Compliance Requirements

1. **Emergency Response Standards:**
   - Real-time worker accountability for regulatory compliance
   - Evacuation tracking for safety audit requirements
   - Documentation support for incident investigation

2. **Data Protection Compliance:**
   - GDPR-compliant personal data processing during emergencies
   - Korean Personal Information Protection Act compliance
   - Construction industry worker safety data standards

3. **Workplace Safety Regulations:**
   - Korean Occupational Safety and Health Act compliance
   - Emergency evacuation documentation requirements
   - Worker tracking for safety accountability

## Additional Notes

**Real-time Usage Patterns:**
- High frequency access during active emergencies for status monitoring
- Periodic refresh by emergency coordination systems
- Integration with location tracking mobile applications
- Dashboard polling for evacuation progress visualization

**Emergency Coordination Support:**
- Provides comprehensive worker accountability during emergencies
- Supports incident command decision-making with real-time data
- Enables efficient search and rescue operations
- Facilitates communication with emergency responders

**Location Tracking Considerations:**
- GPS coordinates updated via separate location update API
- Location history preserved for post-incident analysis
- Battery-efficient location tracking for mobile devices
- Offline capability consideration for network interruptions

**Integration with Emergency Systems:**
- Supports integration with third-party emergency management systems
- Provides data for automated safety compliance reporting
- Enables connection with external rescue coordination systems
- Supports post-emergency analysis and improvement processes