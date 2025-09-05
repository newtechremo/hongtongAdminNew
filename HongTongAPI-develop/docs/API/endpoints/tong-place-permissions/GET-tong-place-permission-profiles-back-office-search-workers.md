# GET /v1/tong-place-permission-profiles/back-office/search/workers

## 1. Endpoint Overview
Searches and retrieves TongPlace permission profiles for workers through the back-office administrative interface. This endpoint provides comprehensive worker search capabilities for administrators, including filtering by demographics, attendance history, health conditions, and permission status. Essential for administrative oversight of construction site worker management and compliance tracking.

**Primary Purpose**: Administrative search and management of construction site worker permission profiles with advanced filtering and analytics capabilities.

## 2. HTTP Method & URL
```
GET /v1/tong-place-permission-profiles/back-office/search/workers
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/tong-place-permission-profiles/back-office/search/workers`

## 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guard**: `JWTBackOfficeAdminGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `ADMIN` - Back-office administrator access

**Additional Guards**:
- `HealthStatusCheckGuard` - System health verification

## 4. Request Parameters

### Request Headers
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `page` | number | No | Page number for pagination | 1 |
| `count` | number | No | Number of items per page | 10 |
| `keyword` | string | No | Search keyword for name, phone, or organization | - |
| `tongPlaceUUID` | string (UUID v4) | No | Filter by specific construction site | - |
| `contractorUUID` | string (UUID v4) | No | Filter by specific contractor | - |
| `partnerCompanyUUID` | string (UUID v4) | No | Filter by specific partner company | - |
| `userState` | string | No | User status: 'ACTIVE', 'INACTIVE', 'SUSPENDED' | - |
| `permissionState` | string | No | Permission state: 'REQUESTED', 'ALLOWED', 'DISALLOWED' | - |
| `underlyingDiseases` | boolean | No | Filter by underlying health conditions | - |
| `elderly` | boolean | No | Filter by elderly status (65+ years) | - |
| `companyType` | string | No | Company affiliation type | - |
| `firstAttendanceStartDate` | string (ISO Date) | No | Filter by first attendance start date | - |
| `firstAttendanceEndDate` | string (ISO Date) | No | Filter by first attendance end date | - |

### Request Headers
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/tong-place-permission-profiles/back-office/search/workers?page=1&count=20&keyword=김&tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000&underlyingDiseases=true&permissionState=ALLOWED
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Worker search completed successfully",
  "data": {
    "workers": [
      {
        "permissionProfile": {
          "uuid": "789e1234-e89b-12d3-a456-426614174002",
          "userUUID": "456e7890-e89b-12d3-a456-426614174001",
          "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
          "name": "김현장작업자",
          "phone": "01087654321",
          "birthDay": "1985-03-15",
          "age": 39,
          "gender": "MALE",
          "nationality": "대한민국",
          "address": "서울특별시 강서구 화곡동 123-45",
          "emergencyContact": {
            "name": "김배우자",
            "relationship": "배우자",
            "phone": "01098765432"
          },
          "profileImage": "https://s3.amazonaws.com/profiles/worker-profile-789e1234.jpg",
          "isProfileComplete": true,
          "createdAt": "2024-07-01T09:00:00.000Z",
          "updatedAt": "2024-08-21T14:00:00.000Z"
        },
        "permission": {
          "uuid": "abc1234e-e89b-12d3-a456-426614174003",
          "userUUID": "456e7890-e89b-12d3-a456-426614174001",
          "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
          "role": "COMMON_MEMBER",
          "state": "ALLOWED",
          "requestedAt": "2024-07-01T09:00:00.000Z",
          "approvedAt": "2024-07-01T10:30:00.000Z",
          "approvedBy": "site-manager-uuid-12345"
        },
        "userInfo": {
          "userUUID": "456e7890-e89b-12d3-a456-426614174001",
          "phone": "01087654321",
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
          "jobTitle": "일반작업자"
        },
        "healthInfo": {
          "underlyingDiseases": true,
          "diseaseTypes": ["DIABETES", "HYPERTENSION"],
          "medications": ["혈당강하제", "혈압약"],
          "elderly": false,
          "healthCheckDate": "2024-06-15",
          "healthCheckStatus": "CLEARED_FOR_WORK",
          "restrictions": ["중량물 취급 제한"]
        },
        "safetyInfo": {
          "safetyEducationCompleted": true,
          "safetyEducationDate": "2024-06-20",
          "safetyEducationExpiry": "2025-06-20",
          "ppeProvided": true,
          "ppeItems": ["HELMET", "SAFETY_SHOES", "SAFETY_VEST", "GLOVES"],
          "certifications": [
            {
              "type": "기초안전보건교육",
              "issueDate": "2024-06-20",
              "expiryDate": "2025-06-20",
              "issuer": "한국산업안전보건공단"
            }
          ]
        },
        "attendanceStats": {
          "firstAttendanceDate": "2024-07-02T08:00:00.000Z",
          "lastAttendanceDate": "2024-08-21T08:00:00.000Z",
          "totalAttendanceDays": 35,
          "averageWorkingHours": 8.2,
          "attendanceRate": 94.6,
          "punctualityRate": 88.5
        },
        "complianceStatus": {
          "documentStatus": "COMPLETE",
          "requiredDocuments": [
            {
              "type": "HEALTH_CERTIFICATE",
              "status": "SUBMITTED",
              "submittedAt": "2024-06-15T10:00:00.000Z"
            },
            {
              "type": "SAFETY_EDUCATION_CERTIFICATE",
              "status": "SUBMITTED",
              "submittedAt": "2024-06-20T14:00:00.000Z"
            }
          ],
          "riskAssessmentCompleted": true,
          "emergencyContactVerified": true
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
          "address": "경기도 부천시 원미구 중동 567-89",
          "emergencyContact": {
            "name": "김어머니",
            "relationship": "모친",
            "phone": "01054321098"
          },
          "profileImage": null,
          "isProfileComplete": true,
          "createdAt": "2024-06-15T11:00:00.000Z",
          "updatedAt": "2024-08-20T16:30:00.000Z"
        },
        "permission": {
          "uuid": "ghi9012e-e89b-12d3-a456-426614174006",
          "userUUID": "890e1234-e89b-12d3-a456-426614174005",
          "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
          "role": "MANAGER",
          "state": "ALLOWED",
          "requestedAt": "2024-06-15T11:00:00.000Z",
          "approvedAt": "2024-06-15T12:00:00.000Z",
          "approvedBy": "contractor-manager-uuid-67890"
        },
        "userInfo": {
          "userUUID": "890e1234-e89b-12d3-a456-426614174005",
          "phone": "01076543210",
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
          "jobTitle": "현장기술자"
        },
        "healthInfo": {
          "underlyingDiseases": false,
          "diseaseTypes": [],
          "medications": [],
          "elderly": false,
          "healthCheckDate": "2024-06-10",
          "healthCheckStatus": "CLEARED_FOR_WORK",
          "restrictions": []
        },
        "safetyInfo": {
          "safetyEducationCompleted": true,
          "safetyEducationDate": "2024-06-12",
          "safetyEducationExpiry": "2025-06-12",
          "ppeProvided": true,
          "ppeItems": ["HELMET", "SAFETY_SHOES", "SAFETY_VEST"],
          "certifications": [
            {
              "type": "건설기술자교육",
              "issueDate": "2024-06-12",
              "expiryDate": "2025-06-12",
              "issuer": "대한건설협회"
            }
          ]
        },
        "attendanceStats": {
          "firstAttendanceDate": "2024-06-16T07:30:00.000Z",
          "lastAttendanceDate": "2024-08-21T07:30:00.000Z",
          "totalAttendanceDays": 48,
          "averageWorkingHours": 9.1,
          "attendanceRate": 97.2,
          "punctualityRate": 95.8
        },
        "complianceStatus": {
          "documentStatus": "COMPLETE",
          "requiredDocuments": [
            {
              "type": "TECHNICAL_CERTIFICATION",
              "status": "SUBMITTED",
              "submittedAt": "2024-06-12T09:00:00.000Z"
            }
          ],
          "riskAssessmentCompleted": true,
          "emergencyContactVerified": true
        }
      }
    ],
    "pagination": {
      "totalCount": 2,
      "totalPages": 1,
      "currentPage": 1,
      "itemsPerPage": 20,
      "hasNextPage": false,
      "hasPreviousPage": false
    },
    "aggregatedStats": {
      "totalWorkers": 2,
      "activeWorkers": 2,
      "workersWithHealthConditions": 1,
      "elderlyWorkers": 0,
      "contractorWorkers": 1,
      "partnerCompanyWorkers": 1,
      "averageAge": 42.5,
      "complianceRate": 100.0,
      "averageAttendanceRate": 95.9
    },
    "filterSummary": {
      "appliedFilters": {
        "keyword": "김",
        "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
        "underlyingDiseases": true,
        "permissionState": "ALLOWED"
      },
      "availableFilters": {
        "userStates": ["ACTIVE", "INACTIVE", "SUSPENDED"],
        "permissionStates": ["REQUESTED", "ALLOWED", "DISALLOWED"],
        "companyTypes": ["CONTRACTOR", "PARTNER_COMPANY"],
        "roles": ["OWNER", "CO_OWNER", "MANAGER", "VIEWER", "COMMON_MEMBER"]
      }
    }
  }
}
```

### Error Response (400 Bad Request)
```json
{
  "statusCode": 400,
  "message": ["Invalid UUID format for tongPlaceUUID"],
  "error": "Bad Request"
}
```

### Error Response (401 Unauthorized)
```json
{
  "statusCode": 401,
  "message": "Invalid or expired admin token",
  "error": "Unauthorized"
}
```

## 6. Business Logic

### Worker Search Framework
- **Multi-criteria Search**: Name, phone, organization, and demographic filtering
- **Health-based Filtering**: Underlying diseases and elderly status identification
- **Permission State Management**: Track approval workflows and access levels
- **Attendance Analytics**: Historical attendance patterns and performance metrics

### Administrative Search Capabilities
- **Cross-organizational Search**: Search across contractors and partner companies
- **Compliance Monitoring**: Document status and safety requirement tracking
- **Performance Analytics**: Attendance rates and punctuality measurements
- **Health and Safety Oversight**: Medical conditions and safety training status

### Data Aggregation
- Real-time statistics calculation for administrative dashboards
- Compliance rate monitoring across all construction sites
- Demographic analysis for workforce planning
- Risk assessment data for safety management

### Search Optimization
1. Indexed keyword searches across multiple fields
2. Efficient filtering with database query optimization
3. Pagination for large worker datasets
4. Real-time aggregation calculations

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid UUID format | Bad Request with validation details |
| 400 | Invalid date range | Bad Request with date validation error |
| 401 | Missing or invalid admin token | Unauthorized access message |
| 403 | Insufficient admin permissions | Forbidden access to worker data |
| 422 | Invalid search parameters | Unprocessable entity with parameter errors |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Database query failure | Internal server error |

### Validation Rules
- `page` must be a positive integer
- `count` must be between 1 and 100
- `tongPlaceUUID`, `contractorUUID`, `partnerCompanyUUID` must be valid UUIDs
- Date ranges must be valid ISO date strings
- Boolean parameters must be true/false

## 8. Database Operations

### Primary Tables
- **MySQL**: `tong_place_permission_profiles` for worker profile data
- **MySQL**: `tong_place_permissions` for permission information
- **MySQL**: `users` for user account data
- **MySQL**: `contractors` and `partner_companies` for organization data

### Query Pipeline
1. Multi-table join across permission profiles, permissions, and users
2. Dynamic WHERE clause construction based on search parameters
3. Keyword search across name, phone, and organization fields
4. Health condition and demographic filtering
5. Attendance statistics aggregation
6. Pagination and result ordering

### Performance Optimizations
- Compound indexes on search fields (name, phone, tongPlaceUUID)
- Separate aggregation queries for statistics
- Query result caching for common search patterns
- Connection pooling for concurrent admin searches

## 9. Integration Points

### External Dependencies
- **Redis**: Search result caching and session management
- **AWS S3**: Profile image access with pre-signed URLs
- **Audit System**: Administrative search activity logging
- **Analytics Service**: Workforce statistics and reporting

### Related API Endpoints
- `GET /v1/tong-place-permission-profiles/search/workers` - Public worker search
- `GET /v1/tong-place-permission-profiles/{uuid}` - Individual worker details
- `PATCH /v1/users/back-office/admins/users/permissions` - Permission management
- `GET /v1/attendance-analytics/workers` - Detailed attendance analytics

### Administrative Integration
- **Dashboard Services**: Real-time workforce analytics
- **Compliance System**: Regulatory requirement tracking
- **HR System**: Employee data synchronization
- **Safety Management**: Health and safety status integration

## 10. Performance Considerations

### Search Performance
- **Database Indexing**: Optimized indexes for all searchable fields
- **Query Caching**: Redis caching for frequent administrative searches
- **Result Pagination**: Efficient large dataset handling
- **Aggregation Optimization**: Separate queries for statistics to improve response times

### Scalability Features
- **Connection Pooling**: Efficient database connection management
- **Load Balancing**: Distributed search processing across multiple servers
- **Cache Clustering**: Redis cluster for high availability search caching
- **Query Optimization**: Dynamic query building with performance monitoring

### Monitoring and Analytics
- Search performance metrics and query timing
- Most common search patterns and administrative usage
- Database query optimization recommendations
- Real-time search load and concurrency tracking

## 11. Security & Compliance

### Data Protection
- **PII Access Control**: Administrative role verification for personal data access
- **Search Logging**: Complete audit trail of administrative searches
- **Data Masking**: Sensitive information protection based on admin permissions
- **Session Security**: Secure admin session management with activity tracking

### Compliance Requirements
- **Data Privacy Laws**: GDPR/CCPA compliant worker data access
- **Employment Regulations**: Worker information access control
- **Construction Safety Standards**: Health and safety data protection
- **Audit Requirements**: Complete administrative activity documentation

### Security Measures
- **Input Sanitization**: All search parameters validated and sanitized
- **SQL Injection Protection**: Parameterized queries with ORM protection
- **Rate Limiting**: Administrative search frequency limits
- **Access Control**: Role-based field visibility and data filtering
- **Audit Logging**: Comprehensive administrative search activity tracking

### Privacy and Compliance Controls
- **Data Minimization**: Return only necessary worker information
- **Consent Tracking**: Worker consent for data access and processing
- **Retention Policies**: Automated data retention and cleanup
- **Right to Access**: Worker data access request fulfillment

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0