# API 13: Today's Attendance Status Check

## 1. Endpoint Overview

**Purpose**: Provides real-time attendance status verification for users at specific construction sites, primarily used for emergency siren notifications and operational monitoring systems.

**Functionality**: This lightweight status check API quickly determines if a user has attended a specific construction site today and whether their attendance has been approved. It's designed for high-frequency operational queries, emergency response systems, and dashboard status updates.

**Use Cases**:
- Emergency siren notification targeting (only notify users present on-site)
- Real-time dashboard attendance indicators
- Mobile app attendance status displays
- Operational safety compliance checks
- Automated attendance verification for safety protocols

---

## 2. HTTP Method & URL

```
GET /v1/tong-place-attendances/is-today-attendance
```

**Query Parameters**: Required query parameters for attendance verification

---

## 3. Authentication & Authorization

**Authentication**: 
- Bearer Token (JWT) required
- Guards: `HealthStatusCheckGuard`, `JWTUserGuard`

**Authorization**: 
- **Self-Service**: Users can check their own attendance status
- **No Role Restrictions**: Simplified authorization for operational queries
- **Token-Based Identity**: User identity extracted from JWT token

**Security Level**: Standard user authentication without complex role hierarchies for operational efficiency.

---

## 4. Request Parameters

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | UUID of the construction site to check attendance for |

**User Identification**: User UUID automatically extracted from JWT token for security and simplicity.

---

## 5. Request/Response Examples

### Request Example
```http
GET /v1/tong-place-attendances/is-today-attendance?tongPlaceUUID=987fcdeb-51a2-4bc3-9876-543210987654
Authorization: Bearer <jwt_token>
```

### Success Response Example - User Present and Approved
```json
{
  "isTodayAttendance": true,
  "attendanceApproved": true
}
```

### Success Response Example - User Present but Not Approved
```json
{
  "isTodayAttendance": true,
  "attendanceApproved": false
}
```

### Success Response Example - User Not Present
```json
{
  "isTodayAttendance": false,
  "attendanceApproved": false
}
```

### Error Response Examples

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid tongPlaceUUID format",
  "error": "Bad Request"
}
```

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Invalid or missing JWT token",
  "error": "Unauthorized"
}
```

---

## 6. Business Logic

### Attendance Verification Logic
1. **User Identification**: Extracts user UUID from authenticated JWT token
2. **Today's Date Calculation**: Determines current date based on server timezone
3. **Attendance Lookup**: Queries for any attendance record for the user at the specified site today
4. **Status Determination**: Returns both presence and approval status

### Response Logic Flow
```
if (attendance_record_exists) {
    return {
        isTodayAttendance: true,
        attendanceApproved: attendance.attendanceApproved
    }
} else {
    return {
        isTodayAttendance: false,
        attendanceApproved: false
    }
}
```

### Key Features
- **Real-Time Status**: Current day attendance verification
- **Approval Tracking**: Distinguishes between present and approved status
- **Lightweight Operation**: Optimized for high-frequency queries
- **Emergency System Integration**: Primary use case for emergency notifications

---

## 7. Error Handling

| Status Code | Scenario | Response |
|-------------|----------|----------|
| 400 | Invalid UUID format | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized |
| 403 | Token validation failure | Forbidden |
| 408 | Request timeout | Request Timeout |
| 429 | Rate limit exceeded | Too Many Requests |
| 500 | Internal server error | Internal Server Error |
| 503 | Service unavailable | Service Unavailable |

**Error Recovery**:
- Graceful handling of missing attendance records
- Default to safe state (not present) on errors
- Comprehensive logging for debugging

---

## 8. Database Operations

### Query Strategy
- **Single Table Query**: Efficient lookup in TongPlaceAttendance table
- **Index Optimization**: Uses composite index on (userUUID, tongPlaceUUID, date)
- **Minimal Data Retrieval**: Only fetches necessary fields for status check

### Database Entities
- **Primary Entity**: TongPlaceAttendance
- **Key Fields**: 
  - `userUUID`: User identifier
  - `tongPlaceUUID`: Construction site identifier  
  - `attendanceDateLocal`: Local attendance date
  - `attendanceApproved`: Approval status

### Performance Optimization
- **Without Relations**: Query excludes unnecessary joins for speed
- **Selective Fields**: Retrieves only required status information
- **Efficient Indexing**: Optimized database indexes for fast lookups

---

## 9. Integration Points

### Internal Service Dependencies
- **TongPlaceAttendancesService**: Core attendance record management
- **JWT Authentication**: Token validation and user identification
- **Date/Time Services**: Current date calculation and timezone handling

### Primary Integration Uses
- **Emergency Siren System**: Main consumer for targeting on-site users
- **Mobile Applications**: Attendance status displays
- **Dashboard Systems**: Real-time status indicators
- **Safety Compliance**: Verification of worker presence

### API Characteristics
- **High-Frequency Usage**: Designed for frequent operational queries
- **Low Latency**: Optimized for quick response times
- **Stateless Operation**: No side effects or state modifications

---

## 10. Performance Considerations

### Optimization Strategies
- **Lightweight Queries**: Minimal database operations
- **Efficient Indexing**: Optimized database indexes for quick lookups
- **Response Caching**: Potential for short-term caching (minutes)
- **Connection Pooling**: Efficient database connection management

### Scalability Features
- **High Throughput**: Supports frequent status checks
- **Minimal Resource Usage**: Low memory and CPU footprint
- **Concurrent Handling**: Supports multiple simultaneous requests

### Performance Metrics
- **Response Time**: < 100ms typical response
- **Memory Usage**: Minimal memory footprint
- **Database Load**: Single, efficient query per request
- **Concurrency**: High concurrent request capacity

---

## 11. Security & Compliance

### Data Protection
- **User Privacy**: Only returns user's own attendance status
- **Token Security**: Comprehensive JWT validation
- **Minimal Data Exposure**: Returns only necessary status information

### Security Measures
- **Input Validation**: UUID format validation
- **Authentication Required**: No anonymous access allowed
- **Rate Limiting**: Protection against abuse
- **Health Checks**: System availability verification

### Operational Security
- **Emergency Response**: Secure integration with emergency notification systems
- **Audit Logging**: Request logging for security monitoring
- **Error Handling**: No sensitive information in error responses

### Compliance Features
- **Privacy Protection**: No exposure of other users' data
- **Access Control**: User can only check their own status
- **Data Minimization**: Returns only required status information
- **Operational Compliance**: Supports safety and emergency response protocols

**Integration Security**:
- Secure token handling for high-frequency requests
- Protection against information disclosure
- Comprehensive error handling without data leakage
- Support for operational security requirements in emergency scenarios