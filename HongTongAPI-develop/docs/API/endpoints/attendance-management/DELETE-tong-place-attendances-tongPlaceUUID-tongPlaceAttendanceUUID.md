# API 14: Attendance Record Deletion

## 1. Endpoint Overview

**Purpose**: Permanently removes attendance records from construction sites with comprehensive data cleanup, counter adjustments, and related record management for administrative oversight and error correction.

**Functionality**: This advanced administrative API performs complete deletion of attendance records, including cascading cleanup of related contractor and partner company attendance data, attendance counters, and attendance information records. It maintains data integrity through transactional operations and handles complex business logic for first-time attendance scenarios.

**Use Cases**:
- Administrative error correction for incorrect attendance entries
- Compliance-driven record removal requirements
- Data cleanup for system maintenance and optimization
- Attendance record management for audit and reporting accuracy

**⚠️ Deprecated Warning**: This API is marked as deprecated in favor of attendance rejection workflows.

---

## 2. HTTP Method & URL

```
DELETE /v1/tong-place-attendances/{tongPlaceUUID}/{tongPlaceAttendanceUUID}
```

**URL Parameters**:
- `tongPlaceUUID` (string, required): UUID of the construction site
- `tongPlaceAttendanceUUID` (string, required): UUID of the specific attendance record to delete

---

## 3. Authentication & Authorization

**Authentication**: 
- Bearer Token (JWT) required
- Guards: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

**Authorization Roles**:
- **Contractor**: OWNER, CO_OWNER, MANAGER (hierarchyStrength: 0)
- **PartnerCompany**: OWNER, CO_OWNER, MANAGER (hierarchyStrength: 1)  
- **TongPlace**: OWNER, CO_OWNER, MANAGER (hierarchyStrength: 2)

**Role Hierarchy**: Administrative-level permissions required across contractor, partner company, and site management levels.

---

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | Unique identifier of the construction site |
| tongPlaceAttendanceUUID | string (UUID) | Yes | Unique identifier of the attendance record to delete |

**No Request Body Required**: All necessary information provided through path parameters.

---

## 5. Request/Response Examples

### Request Example
```http
DELETE /v1/tong-place-attendances/987fcdeb-51a2-4bc3-9876-543210987654/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer <jwt_token>
```

### Success Response Example (200 OK)
```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "user": {
    "uuid": "user-uuid-456",
    "name": "John Smith",
    "email": "john.smith@company.com"
  },
  "tongPlace": {
    "uuid": "987fcdeb-51a2-4bc3-9876-543210987654",
    "name": "Construction Site Alpha"
  },
  "attendanceTime": "2024-01-15T08:30:00.000Z",
  "attendanceDateLocal": "2024-01-15T08:30:00.000Z",
  "attendanceDateUTC": "2024-01-14T23:30:00.000Z",
  "isFirstAttendance": false,
  "attendanceApproved": true,
  "role": "COMMON_MEMBER",
  "contractorRole": "COMMON_MEMBER",
  "partnerCompanyRole": "COMMON_MEMBER",
  "deletedAt": "2024-01-15T16:45:00.000Z",
  "status": "DELETED"
}
```

### Error Response Examples

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid attendance record parameters",
  "error": "Bad Request"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to delete attendance records",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Attendance record not found",
  "error": "Not Found"
}
```

---

## 6. Business Logic

### Deletion Process Overview
1. **Record Validation**: Validates existence of attendance record and associated metadata
2. **Attendance Information Management**: Handles first-time vs. recurring attendance scenarios
3. **Counter Adjustments**: Updates all relevant attendance counters
4. **Cascading Cleanup**: Removes or updates related contractor and partner company records

### First-Time Attendance Handling
- **Complete Removal**: If attendance is first-time and only occurrence, removes attendance info entirely
- **Record Updates**: If multiple attendance records exist, updates last attendance time to previous record

### Counter Recalculation
- **Approved Attendance Only**: Only decreases counters for previously approved attendance
- **Role-Based Counting**: Separate counters for administrators vs. common members
- **Age-Based Classifications**: Handles elderly worker (65+) counter adjustments
- **First-Time Tracking**: Adjusts new worker counters appropriately

### Cascading Operations
1. **TongPlace Records**: Primary attendance record deletion
2. **Contractor Records**: Related contractor attendance and info cleanup
3. **Partner Company Records**: Associated partner company attendance management
4. **Background Jobs**: Cleanup of scheduled background processing jobs

---

## 7. Error Handling

| Status Code | Scenario | Response |
|-------------|----------|----------|
| 400 | Invalid UUID parameters | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized |
| 403 | Insufficient deletion permissions | Forbidden |
| 404 | Attendance record not found | Not Found |
| 408 | Request timeout during deletion | Request Timeout |
| 429 | Rate limit exceeded | Too Many Requests |
| 500 | Internal server error | Internal Server Error |
| 503 | Service unavailable | Service Unavailable |

**Transaction Safety**:
- All operations wrapped in database transactions
- Automatic rollback on any operation failure
- Data integrity maintained throughout deletion process

---

## 8. Database Operations

### Primary Entity Deletion
- **TongPlaceAttendance**: Main attendance record removal
- **TongPlaceAttendanceInfo**: Attendance information cleanup or update
- **ContractorAttendance**: Related contractor attendance records
- **PartnerCompanyAttendance**: Associated partner company records

### Counter Updates
- **TongPlaceAttendanceCount**: Site-level attendance statistics
- **ContractorAttendanceCount**: Contractor-level statistics
- **PartnerCompanyAttendanceCount**: Partner company statistics

### Transaction Management
- **ACID Compliance**: All operations within single transaction
- **Rollback Capability**: Complete rollback on any failure
- **Consistency Maintenance**: Ensures data integrity across all related tables

### Background Job Cleanup
- Removes scheduled leave-work processing jobs
- Environment-specific job removal (development vs. production)
- Queue management for attendance-related background processing

---

## 9. Integration Points

### Internal Service Dependencies
- **TongPlaceAttendancesService**: Primary attendance management
- **TongPlaceAttendanceInfosService**: Attendance metadata management
- **ContractorAttendancesService**: Contractor attendance tracking
- **PartnerCompanyAttendancesService**: Partner company attendance
- **AttendanceCountsService**: Statistical counter management
- **ProfilesService**: User demographic data for counter calculations

### Background Processing
- **Queue Management**: BullMQ job removal for attendance processing
- **Environment Detection**: Development vs. production job handling
- **System Leave Jobs**: Cleanup of automated leave-work processing

### Downstream Effects
- Attendance statistics immediately reflect deletions
- Reporting systems updated with corrected data
- Analytics dashboards show adjusted metrics
- Background processing queues cleaned appropriately

---

## 10. Performance Considerations

### Optimization Strategies
- **Single Transaction**: All operations within one database transaction
- **Efficient Queries**: Optimized database operations with proper indexing
- **Parallel Processing**: Concurrent handling of related record updates
- **Background Job Efficiency**: Optimized queue cleanup operations

### Scalability Features
- **Connection Pooling**: Efficient database connection management
- **Transaction Optimization**: Minimal transaction scope for performance
- **Memory Management**: Efficient handling of related record operations

### Performance Metrics
- **Response Time**: 1-3 seconds for complex deletions with cascading operations
- **Memory Usage**: Optimized for complex multi-table operations
- **Database Load**: Managed through efficient query optimization

---

## 11. Security & Compliance

### Data Protection
- **Administrative Access Only**: Restricted to management-level roles
- **Complete Audit Trail**: All deletions logged with user identification
- **Data Recovery**: Soft delete patterns where applicable

### Access Control
- **Multi-Level Authorization**: Contractor, partner company, and site-level permissions
- **Role Validation**: Ensures adequate authority for deletion operations
- **Emergency Siren Guard**: Additional security layer for critical operations

### Compliance Features
- **Regulatory Compliance**: Supports construction industry record management
- **Data Retention**: Follows industry standards for record lifecycle
- **Audit Requirements**: Maintains complete deletion audit trails

### Security Measures
- **Input Validation**: Comprehensive parameter validation
- **SQL Injection Prevention**: Parameterized queries and ORM protection
- **Transaction Security**: Secure handling of sensitive deletion operations
- **Error Information Security**: No sensitive data in error responses

**Administrative Safeguards**:
- Requires elevated permissions across multiple organizational levels
- Complete transaction rollback on any operation failure
- Comprehensive logging for audit and compliance purposes
- Background job cleanup to prevent orphaned processing tasks