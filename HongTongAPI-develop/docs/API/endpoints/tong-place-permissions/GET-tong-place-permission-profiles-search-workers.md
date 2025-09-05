# GET /v1/tong-place-permission-profiles/search/workers

## 1. Endpoint Overview
Searches and retrieves TongPlace permission profiles for workers through the standard user interface. This endpoint provides worker search capabilities for site managers, contractors, and authorized personnel within construction sites. Includes demographic filtering, attendance tracking, and permission status verification for effective workforce management and operational oversight.

**Primary Purpose**: Construction site worker search and management for authorized personnel with role-based access control and operational filtering capabilities.

## 2. HTTP Method & URL
```
GET /v1/tong-place-permission-profiles/search/workers
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/tong-place-permission-profiles/search/workers`

## 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guard**: `JWTUserGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner
- `CO_OWNER` - Co-owner with full access
- `MANAGER` - Site manager
- `VIEWER` - Read-only access

**Role Hierarchy**: Minimum hierarchy strength of 2
**Additional Guards**:
- `HealthStatusCheckGuard` - System health verification
- `EmergencySirenGuard` - Emergency status check

## 4. Request Parameters

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `page` | number | No | Page number for pagination | 1 |
| `count` | number | No | Number of items per page | 10 |
| `keyword` | string | No | Search keyword for name, phone, or organization | - |
| `tongPlaceUUID` | string (UUID v4) | Yes | Construction site identifier | - |
| `contractorUUID` | string (UUID v4) | No | Filter by specific contractor | - |
| `partnerCompanyUUID` | string (UUID v4) | No | Filter by specific partner company | - |
| `userState` | string | No | User status: 'ACTIVE', 'INACTIVE', 'SUSPENDED' | - |
| `permissionState` | string | No | Permission state: 'REQUESTED', 'ALLOWED', 'DISALLOWED' | - |
| `underlyingDiseases` | boolean | No | Filter by underlying health conditions | - |
| `elderly` | boolean | No | Filter by elderly status (65+ years) | - |
| `companyType` | string | No | Company affiliation type | - |
| `role` | string | No | Permission role filter | - |

## 5. Request/Response Examples

### Request Example
```http
GET /v1/tong-place-permission-profiles/search/workers?tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000&page=1&count=15&keyword=김&permissionState=ALLOWED&underlyingDiseases=false
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Worker search completed successfully",
  "data": {
    "tongPlacePermissionProfile": [
      {
        "permissionProfile": {
          "uuid": "789e1234-e89b-12d3-a456-426614174002",
          "userUUID": "456e7890-e89b-12d3-a456-426614174001",
          "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
          "name": "김현장작업자",
          "phone": "01087654321",
          "birthDay": "1990-05-15",
          "age": 34,
          "gender": "MALE",
          "nationality": "대한민국",
          "emergencyContact": {
            "name": "김배우자",
            "relationship": "배우자",
            "phone": "01098765432"
          },
          "profileImage": "https://s3.amazonaws.com/profiles/worker-profile-789e1234.jpg",
          "isProfileComplete": true,
          "createdAt": "2024-07-01T09:00:00.000Z",
          "lastUpdated": "2024-08-21T14:00:00.000Z"
        },
        "permission": {
          "uuid": "abc1234e-e89b-12d3-a456-426614174003",
          "role": "COMMON_MEMBER",
          "state": "ALLOWED",
          "requestedAt": "2024-07-01T09:00:00.000Z",
          "approvedAt": "2024-07-01T10:30:00.000Z",
          "isActive": true
        },
        "userInfo": {
          "userUUID": "456e7890-e89b-12d3-a456-426614174001",
          "userType": "USER",
          "isActive": true,
          "lastSignInAt": "2024-08-21T07:30:00.000Z",
          "userState": "ACTIVE"
        },
        "organizationInfo": {
          "contractorUUID": null,
          "contractorName": null,
          "partnerCompanyUUID": "456789ab-cdef-1234-5678-90abcdef1234",
          "partnerCompanyName": "파트너건설주식회사",
          "companyType": "PARTNER_COMPANY",
          "jobTitle": "일반작업자",
          "department": "시공팀"
        },
        "healthInfo": {
          "underlyingDiseases": false,
          "elderly": false,
          "healthCheckDate": "2024-06-15",
          "healthCheckStatus": "CLEARED_FOR_WORK",
          "healthCertificateExpiry": "2025-06-15"
        },
        "safetyInfo": {
          "safetyEducationCompleted": true,
          "safetyEducationDate": "2024-06-20",
          "safetyEducationExpiry": "2025-06-20",
          "ppeProvided": true,
          "emergencyTrainingCompleted": true
        },
        "workInfo": {
          "startDate": "2024-07-01",
          "currentProject": "A구역 기초공사",
          "workLocation": "A구역 1-3번",
          "supervisor": "박현장관리자",
          "workShift": "DAY_SHIFT",
          "specialSkills": ["건설기계운전", "용접"]
        },
        "attendanceInfo": {
          "firstAttendanceDate": "2024-07-02T08:00:00.000Z",
          "lastAttendanceDate": "2024-08-21T08:00:00.000Z",
          "totalWorkingDays": 35,
          "attendanceRate": 94.6,
          "averageArrivalTime": "07:55:00",
          "punctualityRate": 88.5
        },
        "contactInfo": {
          "primaryPhone": "01087654321",
          "emergencyContactVerified": true,
          "preferredContactMethod": "SMS",
          "languagePreference": "ko-KR"
        },
        "complianceStatus": {
          "documentStatus": "COMPLETE",
          "requiredDocumentsSubmitted": 5,
          "totalRequiredDocuments": 5,
          "complianceScore": 100,
          "lastComplianceCheck": "2024-08-20T10:00:00.000Z"
        }
      },
      {
        "permissionProfile": {
          "uuid": "def5678e-e89b-12d3-a456-426614174004",
          "userUUID": "890e1234-e89b-12d3-a456-426614174005",
          "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
          "name": "김기술자",
          "phone": "01076543210",
          "birthDay": "1978-08-22",
          "age": 46,
          "gender": "MALE",
          "nationality": "대한민국",
          "emergencyContact": {
            "name": "김어머니",
            "relationship": "모친",
            "phone": "01054321098"
          },
          "profileImage": null,
          "isProfileComplete": true,
          "createdAt": "2024-06-15T11:00:00.000Z",
          "lastUpdated": "2024-08-20T16:30:00.000Z"
        },
        "permission": {
          "uuid": "ghi9012e-e89b-12d3-a456-426614174006",
          "role": "MANAGER",
          "state": "ALLOWED",
          "requestedAt": "2024-06-15T11:00:00.000Z",
          "approvedAt": "2024-06-15T12:00:00.000Z",
          "isActive": true
        },
        "userInfo": {
          "userUUID": "890e1234-e89b-12d3-a456-426614174005",
          "userType": "USER",
          "isActive": true,
          "lastSignInAt": "2024-08-21T08:15:00.000Z",
          "userState": "ACTIVE"
        },
        "organizationInfo": {
          "contractorUUID": "987fcdeb-51a2-43d7-8f9e-123456789abc",
          "contractorName": "대한건설주식회사",
          "partnerCompanyUUID": null,
          "partnerCompanyName": null,
          "companyType": "CONTRACTOR",
          "jobTitle": "현장기술자",
          "department": "기술팀"
        },
        "healthInfo": {
          "underlyingDiseases": false,
          "elderly": false,
          "healthCheckDate": "2024-06-10",
          "healthCheckStatus": "CLEARED_FOR_WORK",
          "healthCertificateExpiry": "2025-06-10"
        },
        "safetyInfo": {
          "safetyEducationCompleted": true,
          "safetyEducationDate": "2024-06-12",
          "safetyEducationExpiry": "2025-06-12",
          "ppeProvided": true,
          "emergencyTrainingCompleted": true
        },
        "workInfo": {
          "startDate": "2024-06-16",
          "currentProject": "전체현장관리",
          "workLocation": "현장사무소",
          "supervisor": "이현장소장",
          "workShift": "DAY_SHIFT",
          "specialSkills": ["현장관리", "품질관리", "안전관리"]
        },
        "attendanceInfo": {
          "firstAttendanceDate": "2024-06-16T07:30:00.000Z",
          "lastAttendanceDate": "2024-08-21T07:30:00.000Z",
          "totalWorkingDays": 48,
          "attendanceRate": 97.2,
          "averageArrivalTime": "07:25:00",
          "punctualityRate": 95.8
        },
        "contactInfo": {
          "primaryPhone": "01076543210",
          "emergencyContactVerified": true,
          "preferredContactMethod": "PHONE",
          "languagePreference": "ko-KR"
        },
        "complianceStatus": {
          "documentStatus": "COMPLETE",
          "requiredDocumentsSubmitted": 7,
          "totalRequiredDocuments": 7,
          "complianceScore": 100,
          "lastComplianceCheck": "2024-08-21T09:00:00.000Z"
        }
      }
    ],
    "count": 2,
    "pagination": {
      "totalCount": 2,
      "totalPages": 1,
      "currentPage": 1,
      "itemsPerPage": 15,
      "hasNextPage": false,
      "hasPreviousPage": false
    },
    "searchSummary": {
      "searchCriteria": {
        "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
        "keyword": "김",
        "permissionState": "ALLOWED",
        "underlyingDiseases": false
      },
      "resultStats": {
        "totalWorkers": 2,
        "activeWorkers": 2,
        "contractorWorkers": 1,
        "partnerCompanyWorkers": 1,
        "managementRoles": 1,
        "workerRoles": 1,
        "averageAge": 40,
        "averageAttendanceRate": 95.9
      }
    }
  }
}
```

### Error Response (400 Bad Request)
```json
{
  "statusCode": 400,
  "message": ["tongPlaceUUID is required"],
  "error": "Bad Request"
}
```

### Error Response (403 Forbidden)
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to search workers in this construction site",
  "error": "Forbidden"
}
```

## 6. Business Logic

### Worker Search Framework
- **Role-based Access**: Search results filtered by user's permission level
- **Construction Site Scope**: Workers limited to user's accessible sites
- **Multi-criteria Filtering**: Name, organization, health, and status filters
- **Permission Verification**: Real-time permission state validation

### Search Result Filtering
- **Hierarchical Access**: Higher roles see more worker details
- **Organization Filtering**: Users see workers from their affiliated organizations
- **Status-based Visibility**: Active workers prioritized in search results
- **Health Information**: Conditional access to health data based on role

### Data Privacy Controls
- **Role-based Field Visibility**: Sensitive information restricted by user role
- **Organization Boundaries**: Workers only visible within permitted organizations
- **Permission State Filtering**: Only approved workers shown unless specifically requested
- **Emergency Contact Privacy**: Restricted access to emergency contact information

### Search Optimization
1. Indexed searches across name, phone, and organization
2. Real-time permission validation
3. Efficient pagination for large worker lists
4. Cached organization and role data

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Missing required tongPlaceUUID | Bad Request with parameter requirements |
| 400 | Invalid UUID format | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized access message |
| 403 | Insufficient role for worker search | Forbidden access to worker data |
| 404 | Construction site not found | Not Found with site identifier |
| 422 | Invalid search parameters | Unprocessable entity with parameter errors |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Database query failure | Internal server error |

### Validation Rules
- `tongPlaceUUID` is required and must be valid UUID v4
- `page` must be positive integer
- `count` must be between 1 and 100
- Boolean parameters must be true/false values
- User must have access to specified construction site

## 8. Database Operations

### Primary Tables
- **MySQL**: `tong_place_permission_profiles` for worker profile data
- **MySQL**: `tong_place_permissions` for permission verification
- **MySQL**: `users` for user account information
- **MySQL**: `contractors` and `partner_companies` for organization data

### Query Pipeline
1. User permission verification for construction site access
2. Multi-table join across profiles, permissions, and users
3. Role-based field filtering and visibility control
4. Dynamic WHERE clause construction based on search parameters
5. Organization boundary enforcement
6. Pagination and result ordering

### Performance Optimizations
- Compound indexes on frequently searched fields
- Role-based query optimization
- Connection pooling for concurrent searches
- Result caching for common search patterns

## 9. Integration Points

### External Dependencies
- **Redis**: Search result caching and session management
- **AWS S3**: Profile image access with role-based URLs
- **Audit System**: Worker search activity logging
- **Permission System**: Real-time permission validation

### Related API Endpoints
- `GET /v1/tong-place-permission-profiles/back-office/search/workers` - Admin search
- `GET /v1/tong-place-permission-profiles/{uuid}` - Individual worker details
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - Attendance tracking
- `GET /v1/safety-educations/list/{tongPlaceUUID}` - Safety training status

### Operational Integration
- **Attendance System**: Real-time attendance status integration
- **Safety Management**: Safety training and compliance tracking
- **Communication System**: Worker notification and messaging
- **Emergency Response**: Emergency contact and evacuation planning

## 10. Performance Considerations

### Search Performance
- **Database Indexing**: Optimized indexes for search fields and filters
- **Query Optimization**: Role-based query planning and execution
- **Result Caching**: Redis caching for frequent search patterns
- **Pagination Efficiency**: Optimized large dataset handling

### Role-based Optimization
- **Permission Caching**: User permission and role caching
- **Field-level Filtering**: Efficient data filtering based on user roles
- **Organization Scoping**: Optimized queries within organizational boundaries
- **Access Control**: Fast permission verification with cached data

### Monitoring and Analytics
- Search performance metrics by role and organization
- Most common search patterns and usage analytics
- Database query optimization for worker searches
- User behavior analysis for search interface improvements

## 11. Security & Compliance

### Data Protection
- **Role-based Access Control**: Strict role verification for worker data access
- **Field-level Security**: Sensitive information protected by role hierarchy
- **Organization Boundaries**: Workers only accessible within permitted organizations
- **Search Audit Trail**: Complete logging of worker search activities

### Privacy Controls
- **PII Protection**: Personal information access controlled by role
- **Health Data Privacy**: Medical information restricted to authorized roles
- **Contact Information**: Emergency contact access limited to management roles
- **Search Logging**: Comprehensive audit trail without exposing search results

### Compliance Requirements
- **Data Privacy Laws**: GDPR/CCPA compliant worker data access
- **Employment Regulations**: Worker information access control
- **Construction Safety Standards**: Health and safety data protection
- **Audit Requirements**: Complete search activity documentation

### Security Measures
- **Input Sanitization**: All search parameters validated and sanitized
- **SQL Injection Protection**: Parameterized queries with ORM protection
- **Rate Limiting**: Search frequency limits by user role
- **Access Control**: Multi-layer permission verification
- **Session Security**: Secure session management with activity tracking

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0