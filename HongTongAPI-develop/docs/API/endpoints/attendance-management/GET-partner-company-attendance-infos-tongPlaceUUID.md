# Partner Company Attendance Detail Tracking API

## 1. Endpoint Overview

The partner company attendance detail tracking API provides comprehensive individual worker attendance records and detailed tracking information for partner companies within specific construction sites. This endpoint delivers granular attendance data, individual worker performance metrics, and detailed attendance history to support partner company workforce monitoring and collaborative project management.

**Primary Functions:**
- Retrieve detailed individual attendance records for partner company workers
- Provide comprehensive worker-level attendance tracking and history for partner organizations
- Support detailed workforce monitoring and performance evaluation across partnerships
- Enable individual worker attendance pattern analysis for collaborative projects
- Deliver detailed audit trails for partner company attendance compliance

## 2. HTTP Method & URL

```
GET /v1/partner-company-attendance-infos/{tongPlaceUUID}
```

## 3. Authentication & Authorization

**Authentication Requirements:**
- **Primary Guard:** `JWTUserGuard` - Validates JWT token and user authentication
- **Health Check:** `HealthStatusCheckGuard` - Ensures system operational status
- **Emergency Protocol:** `EmergencySirenGuard` - Respects emergency access restrictions
- **Role Validation:** `RoleGuard` - Enforces hierarchical access control

**Authorization Matrix:**
| Entity Level | Required Roles | Hierarchy Strength | Access Scope |
|-------------|----------------|-------------------|--------------|
| **Contractor** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 0 (Partner Level) | Partner company worker data access |
| **PartnerCompany** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 1 (Direct) | Full partner company worker data |
| **TongPlace** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 2 (Site Owner) | Site-level access control |

**Access Control Logic:**
- **Partner Company Access:** Direct access to own organization's worker attendance details
- **Contractor Access:** Access to partner company worker data within contracted projects
- **Site Access:** TongPlace administrators can access all partner company worker data on their sites
- **Cross-Organization Visibility:** Controlled access based on partnership agreements and project collaboration

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | Yes | Construction site unique identifier |

### Query Parameters

```typescript
interface GetAttendanceInfoDefaultQueryDto {
  partnerCompanyUUID: string;         // Required: Partner company organization UUID
  startDate: Date;                    // Period start date (ISO 8601)
  endDate: Date;                      // Period end date (ISO 8601)
  page?: number;                      // Page number for pagination
  limit?: number;                     // Items per page (max 100)
  sortBy?: string;                    // Sort field (attendanceTime, userName, etc.)
  sortOrder?: 'ASC' | 'DESC';        // Sort direction
  filterByDepartment?: string;        // Filter by job title/department
  filterByTeam?: string;              // Filter by team assignment
  includeIncomplete?: boolean;        // Include incomplete attendance records
  searchKeyword?: string;             // Search in worker names
  includeSubcontractors?: boolean;    // Include subcontractor workers
  partnershipType?: string;           // Filter by partnership type
}
```

### Query Parameter Validation

| Field | Type | Required | Default | Validation | Description |
|-------|------|----------|---------|------------|-------------|
| `partnerCompanyUUID` | string | Yes | - | UUID v4 format | Partner company organization identifier |
| `startDate` | Date | Yes | - | ISO 8601, ≤ endDate | Period start timestamp |
| `endDate` | Date | Yes | - | ISO 8601, ≥ startDate | Period end timestamp |
| `page` | number | No | 1 | ≥ 1 | Pagination page number |
| `limit` | number | No | 20 | 1-100 | Items per page limit |
| `sortBy` | string | No | attendanceTime | Valid field name | Sort field specification |
| `sortOrder` | enum | No | DESC | ASC/DESC | Sort direction |
| `filterByDepartment` | string | No | - | Valid job title UUID | Department filter |
| `filterByTeam` | string | No | - | Valid team UUID | Team filter |
| `includeIncomplete` | boolean | No | false | boolean | Include incomplete records |
| `searchKeyword` | string | No | - | 2-50 characters | Worker name search |
| `includeSubcontractors` | boolean | No | false | boolean | Include subcontractor data |
| `partnershipType` | string | No | - | Valid partnership type | Partnership type filter |

### Request Headers

```
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## 5. Request/Response Examples

### Request Example

```http
GET /v1/partner-company-attendance-infos/987fcdeb-51d2-4567-8901-fedcba987654?partnerCompanyUUID=partner-456def-789ghi-012jkl-345mno&startDate=2025-01-01T00:00:00.000Z&endDate=2025-01-15T23:59:59.999Z&page=1&limit=20&sortBy=attendanceTime&sortOrder=DESC&includeIncomplete=false&includeSubcontractors=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
```

### Success Response (200 OK)

```json
{
  "statusCode": 200,
  "message": "Partner company attendance details retrieved successfully",
  "data": {
    "partnerCompanyAttendanceInfo": [
      {
        "attendanceRecord": {
          "uuid": "attendance-xyz789-abc123-def456",
          "userUUID": "user-789ghi-012jkl-345mno-678pqr",
          "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
          "partnerCompanyUUID": "partner-456def-789ghi-012jkl-345mno",
          "attendanceTime": "2025-01-15T09:20:00.000Z",
          "attendanceTimeLocal": "2025-01-15T18:20:00.000Z",
          "leaveWorkTime": "2025-01-15T17:40:00.000Z",
          "leaveWorkTimeLocal": "2025-01-16T02:40:00.000Z",
          "totalWorkHours": 8.33,
          "attendanceApproved": true,
          "isFirstAttendance": false,
          "note": "SAFE_COMPLETION",
          "attendanceMethod": "QR_SCAN",
          "partnershipType": "SUBCONTRACTOR"
        },
        "workerInfo": {
          "userUUID": "user-789ghi-012jkl-345mno-678pqr",
          "employeeId": "PC-EMP-2024-0123",
          "name": "박민수",
          "phoneNumber": "+82-10-3456-7890",
          "email": "park.minsoo@xyzpartners.com",
          "profileImage": "https://s3.amazonaws.com/profiles/park-minsoo.jpg",
          "age": 42,
          "gender": "MALE",
          "nationality": "KOR",
          "employmentType": "FULL_TIME",
          "contractStartDate": "2024-03-15T00:00:00.000Z"
        },
        "partnerCompanyInfo": {
          "uuid": "partner-456def-789ghi-012jkl-345mno",
          "name": "XYZ Partners Co., Ltd.",
          "registrationNumber": "PC-2024-0789",
          "partnershipType": "SUBCONTRACTOR",
          "specialization": "ELECTRICAL_WORK",
          "contractorUUID": "contractor-123e4567-e89b-12d3-a456-426614174000",
          "partnershipStartDate": "2024-01-15T00:00:00.000Z",
          "partnershipStatus": "ACTIVE"
        },
        "jobAssignment": {
          "teamUUID": "team-pc-456def-789ghi-012jkl",
          "teamName": "XYZ 전기팀 C조",
          "jobTitleUUID": "job-pc-789abc-012def-345ghi",
          "jobTitleName": "전기 설치 전문가",
          "department": "전기 설치부",
          "role": "COMMON_MEMBER",
          "partnerCompanyRole": "SENIOR_TECHNICIAN",
          "specialization": "HIGH_VOLTAGE_INSTALLATION",
          "certificationLevel": "ADVANCED"
        },
        "attendanceStats": {
          "attendanceCount": 52,
          "monthlyAttendanceCount": 14,
          "consecutiveDays": 7,
          "averageWorkHours": 8.4,
          "totalOvertimeHours": 34.2,
          "onTimeRate": 0.923,
          "completionRate": 0.981,
          "safetyIncidents": 0,
          "qualityRating": 4.7
        },
        "complianceInfo": {
          "safetyTrainingCompleted": true,
          "safetyTrainingExpiry": "2025-09-15T00:00:00.000Z",
          "medicalCheckupCompleted": true,
          "medicalCheckupExpiry": "2025-12-31T00:00:00.000Z",
          "certificationStatus": "VALID",
          "specializedCertifications": [
            {
              "type": "ELECTRICAL_SAFETY",
              "issueDate": "2024-06-01T00:00:00.000Z",
              "expiryDate": "2026-06-01T00:00:00.000Z",
              "status": "VALID"
            },
            {
              "type": "HIGH_VOLTAGE_WORK",
              "issueDate": "2024-08-15T00:00:00.000Z",
              "expiryDate": "2025-08-15T00:00:00.000Z",
              "status": "EXPIRES_SOON"
            }
          ],
          "complianceScore": 97.3
        },
        "contractInfo": {
          "contractType": "PROJECT_BASED",
          "contractDuration": "12_MONTHS",
          "workScope": "전기 설비 설치 및 유지보수",
          "hourlyRate": 25000,
          "currency": "KRW",
          "performanceBonusEligible": true,
          "insuranceCovered": true
        },
        "locationInfo": {
          "checkInLocation": {
            "latitude": 37.5670,
            "longitude": 126.9785,
            "accuracy": 4.1,
            "address": "서울특별시 중구 명동2가"
          },
          "workZone": "Zone C - Electrical Installation Area",
          "proximityToSite": "ON_SITE",
          "accessMethod": "PARTNER_COMPANY_ENTRANCE"
        }
      },
      {
        "attendanceRecord": {
          "uuid": "attendance-abc456-def789-ghi012",
          "userUUID": "user-012jkl-345mno-678pqr-901stu",
          "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
          "partnerCompanyUUID": "partner-456def-789ghi-012jkl-345mno",
          "attendanceTime": "2025-01-15T09:15:00.000Z",
          "attendanceTimeLocal": "2025-01-15T18:15:00.000Z",
          "leaveWorkTime": "2025-01-15T17:25:00.000Z",
          "leaveWorkTimeLocal": "2025-01-16T02:25:00.000Z",
          "totalWorkHours": 8.17,
          "attendanceApproved": true,
          "isFirstAttendance": false,
          "note": "SAFE_COMPLETION",
          "attendanceMethod": "MANUAL_ENTRY",
          "partnershipType": "SUBCONTRACTOR"
        },
        "workerInfo": {
          "userUUID": "user-012jkl-345mno-678pqr-901stu",
          "employeeId": "PC-EMP-2024-0234",
          "name": "최지은",
          "phoneNumber": "+82-10-4567-8901",
          "email": "choi.jieun@xyzpartners.com",
          "profileImage": "https://s3.amazonaws.com/profiles/choi-jieun.jpg",
          "age": 29,
          "gender": "FEMALE",
          "nationality": "KOR",
          "employmentType": "FULL_TIME",
          "contractStartDate": "2024-05-01T00:00:00.000Z"
        },
        "partnerCompanyInfo": {
          "uuid": "partner-456def-789ghi-012jkl-345mno",
          "name": "XYZ Partners Co., Ltd.",
          "registrationNumber": "PC-2024-0789",
          "partnershipType": "SUBCONTRACTOR",
          "specialization": "ELECTRICAL_WORK",
          "contractorUUID": "contractor-123e4567-e89b-12d3-a456-426614174000",
          "partnershipStartDate": "2024-01-15T00:00:00.000Z",
          "partnershipStatus": "ACTIVE"
        },
        "jobAssignment": {
          "teamUUID": "team-pc-789ghi-012jkl-345mno",
          "teamName": "XYZ 품질관리팀",
          "jobTitleUUID": "job-pc-012def-345ghi-678jkl",
          "jobTitleName": "품질 검사원",
          "department": "품질 관리부",
          "role": "COMMON_MEMBER",
          "partnerCompanyRole": "QUALITY_INSPECTOR",
          "specialization": "ELECTRICAL_QUALITY_CONTROL",
          "certificationLevel": "INTERMEDIATE"
        },
        "attendanceStats": {
          "attendanceCount": 41,
          "monthlyAttendanceCount": 12,
          "consecutiveDays": 5,
          "averageWorkHours": 8.2,
          "totalOvertimeHours": 15.7,
          "onTimeRate": 0.951,
          "completionRate": 0.976,
          "safetyIncidents": 0,
          "qualityRating": 4.9
        },
        "complianceInfo": {
          "safetyTrainingCompleted": true,
          "safetyTrainingExpiry": "2025-11-01T00:00:00.000Z",
          "medicalCheckupCompleted": true,
          "medicalCheckupExpiry": "2025-10-15T00:00:00.000Z",
          "certificationStatus": "VALID",
          "specializedCertifications": [
            {
              "type": "QUALITY_CONTROL",
              "issueDate": "2024-07-01T00:00:00.000Z",
              "expiryDate": "2026-07-01T00:00:00.000Z",
              "status": "VALID"
            }
          ],
          "complianceScore": 98.7
        },
        "contractInfo": {
          "contractType": "PROJECT_BASED",
          "contractDuration": "8_MONTHS",
          "workScope": "전기 설비 품질 검사 및 관리",
          "hourlyRate": 22000,
          "currency": "KRW",
          "performanceBonusEligible": true,
          "insuranceCovered": true
        },
        "locationInfo": {
          "checkInLocation": {
            "latitude": 37.5672,
            "longitude": 126.9787,
            "accuracy": 3.5,
            "address": "서울특별시 중구 명동2가"
          },
          "workZone": "Zone D - Quality Control Area",
          "proximityToSite": "ON_SITE",
          "accessMethod": "MAIN_ENTRANCE"
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 12,
      "totalItems": 234,
      "itemsPerPage": 20,
      "hasNextPage": true,
      "hasPreviousPage": false
    },
    "summary": {
      "periodSummary": {
        "totalWorkers": 89,
        "activeWorkersInPeriod": 87,
        "totalAttendanceRecords": 234,
        "completedShifts": 229,
        "incompleteShifts": 5,
        "averageWorkersPerDay": 67.8,
        "subcontractorCount": 45,
        "directPartnerCount": 44
      },
      "performanceMetrics": {
        "overallAttendanceRate": 0.934,
        "overallCompletionRate": 0.979,
        "overallOnTimeRate": 0.912,
        "averageWorkHours": 8.21,
        "totalOvertimeHours": 189.3,
        "averageQualityRating": 4.6
      },
      "partnershipMetrics": {
        "activePartnerships": 3,
        "partnershipTypes": {
          "SUBCONTRACTOR": 67,
          "CONSULTANT": 12,
          "SUPPLIER": 10
        },
        "partnerComplianceRate": 0.963,
        "partnerPerformanceScore": 91.4
      },
      "complianceMetrics": {
        "safetyTrainingCompliance": 0.989,
        "medicalCheckupCompliance": 0.994,
        "certificationCompliance": 0.982,
        "specializedCertificationCompliance": 0.876,
        "overallComplianceScore": 96.1
      }
    },
    "partnershipBreakdown": [
      {
        "partnerCompanyUUID": "partner-456def-789ghi-012jkl-345mno",
        "partnerCompanyName": "XYZ Partners Co., Ltd.",
        "partnershipType": "SUBCONTRACTOR",
        "specialization": "ELECTRICAL_WORK",
        "workerCount": 56,
        "attendanceRate": 0.941,
        "completionRate": 0.982,
        "qualityRating": 4.7,
        "contractValue": 450000000,
        "currency": "KRW"
      },
      {
        "partnerCompanyUUID": "partner-789abc-012def-345ghi-678jkl",
        "partnerCompanyName": "DEF Consulting Group",
        "partnershipType": "CONSULTANT",
        "specialization": "STRUCTURAL_ENGINEERING",
        "workerCount": 23,
        "attendanceRate": 0.923,
        "completionRate": 0.971,
        "qualityRating": 4.8,
        "contractValue": 180000000,
        "currency": "KRW"
      }
    ],
    "filters": {
      "appliedFilters": {
        "partnerCompanyUUID": "partner-456def-789ghi-012jkl-345mno",
        "dateRange": {
          "startDate": "2025-01-01T00:00:00.000Z",
          "endDate": "2025-01-15T23:59:59.999Z"
        },
        "includeIncomplete": false,
        "includeSubcontractors": true,
        "sortBy": "attendanceTime",
        "sortOrder": "DESC"
      },
      "availableFilters": {
        "partnerCompanies": [
          { "uuid": "partner-001", "name": "XYZ Partners Co., Ltd.", "type": "SUBCONTRACTOR", "workerCount": 56 },
          { "uuid": "partner-002", "name": "DEF Consulting Group", "type": "CONSULTANT", "workerCount": 23 },
          { "uuid": "partner-003", "name": "GHI Supply Co.", "type": "SUPPLIER", "workerCount": 10 }
        ],
        "specializations": [
          { "code": "ELECTRICAL_WORK", "name": "전기 공사", "workerCount": 45 },
          { "code": "STRUCTURAL_ENGINEERING", "name": "구조 설계", "workerCount": 23 },
          { "code": "QUALITY_CONTROL", "name": "품질 관리", "workerCount": 21 }
        ],
        "departments": [
          { "uuid": "dept-pc-001", "name": "전기 설치부", "workerCount": 34 },
          { "uuid": "dept-pc-002", "name": "품질 관리부", "workerCount": 28 },
          { "uuid": "dept-pc-003", "name": "구조 설계부", "workerCount": 27 }
        ]
      }
    }
  }
}
```

### Error Responses

#### Missing Partner Company UUID (400 Bad Request)

```json
{
  "statusCode": 400,
  "message": "Bad Request Response partner company attendance info need partnerCompanyUUID.",
  "error": "Bad Request",
  "details": {
    "missingParameter": "partnerCompanyUUID",
    "parameterType": "query",
    "requiredFormat": "UUID v4",
    "description": "Partner company UUID is required to filter attendance data"
  }
}
```

#### Unauthorized Partnership Access (403 Forbidden)

```json
{
  "statusCode": 403,
  "message": "Forbidden Response insufficient permissions to access partner company attendance details",
  "error": "Forbidden",
  "details": {
    "requiredRole": "MANAGER",
    "userRole": "VIEWER",
    "accessLevel": "partner_company_details",
    "partnershipStatus": "INACTIVE",
    "accessDeniedReason": "partnership_not_active"
  }
}
```

#### Partner Company Not Found (404 Not Found)

```json
{
  "statusCode": 404,
  "message": "Not Found Response partner company not found or not associated with specified TongPlace",
  "error": "Not Found",
  "details": {
    "partnerCompanyUUID": "partner-456def-789ghi-012jkl-345mno",
    "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
    "associationStatus": "not_found",
    "possibleCause": "partnership_terminated_or_inactive"
  }
}
```

## 6. Business Logic

### Core Workflow

1. **Parameter Validation**
   - Validate required partnerCompanyUUID parameter
   - Verify date range and pagination parameters
   - Check partnership and filter parameters for valid formats

2. **Partnership Authorization**
   - Verify user permissions for TongPlace and partner company access
   - Validate partnership status and active collaboration
   - Apply hierarchical permission filtering based on partnership type

3. **Data Retrieval**
   - Query TongPlaceAttendanceInfos with partner company filter
   - Apply date range, pagination, and search filters
   - Retrieve related user, team, job title, and partnership information

4. **Attendance Count Calculation**
   - Calculate individual partner company worker attendance counts
   - Compute performance metrics and partnership-specific statistics
   - Filter workers with zero attendance if specified

5. **Partnership Data Enrichment**
   - Add partnership-specific compliance information
   - Include contract and specialization details
   - Calculate partner company performance scores and quality ratings

### Data Processing Rules

- **Partnership Filtering:** Only workers associated with specified partner company included
- **Privacy Protection:** Cross-organizational data filtered based on partnership agreements
- **Timezone Handling:** All times converted to appropriate timezone for display
- **Quality Metrics:** Partner company specific performance and quality calculations

### Business Rules

- **Partnership Association:** Must specify valid partnerCompanyUUID for filtering
- **Access Scope:** Users can only access data within their partnership collaboration scope
- **Real-time Updates:** Data reflects attendance records up to last system sync
- **Compliance Tracking:** Include current compliance status for all partner workers
- **Quality Assurance:** Include quality ratings and performance scores specific to partnerships

## 7. Error Handling

### HTTP Status Codes

| Code | Scenario | Description |
|------|----------|-------------|
| 200 | Success | Partner company attendance detail data retrieved successfully |
| 400 | Bad Request | Missing partnerCompanyUUID, invalid parameters |
| 401 | Unauthorized | Invalid or missing JWT token |
| 403 | Forbidden | Insufficient permissions for partner company detailed data |
| 404 | Not Found | TongPlace or partner company not found |
| 422 | Unprocessable Entity | Business rule violations, partnership restrictions |
| 500 | Internal Error | Database or system error |
| 503 | Service Unavailable | Attendance service temporarily unavailable |

### Partnership-Specific Errors

- **Partnership Inactive:** Partner company relationship not active
- **Contract Expired:** Partnership contract has expired
- **Access Scope Violation:** Requesting data outside partnership scope
- **Subcontractor Restrictions:** Limited access to subcontractor data

### Error Recovery

- **Parameter Defaults:** Apply sensible defaults for optional partnership parameters
- **Permission Fallback:** Provide limited data based on available partnership permissions
- **Graceful Degradation:** Return available data even with partial partnership failures
- **Retry Logic:** Automatic retry for transient partnership data issues

## 8. Database Operations

### Primary Query Operations

1. **Partner Company Attendance Info Retrieval**
   ```sql
   SELECT 
     tpa.uuid, tpa.userUUID, tpa.attendanceTime, tpa.attendanceTimeLocal,
     tpa.leaveWorkTime, tpa.leaveWorkTimeLocal, tpa.attendanceApproved,
     tpa.isFirstAttendance, tpa.note, tpa.affiliatedCompany,
     tpa.partnerCompanyRole, tpa.partnerCompanyUUID,
     u.employeeId, u.name, u.phoneNumber, u.email, u.profileImage,
     u.age, u.gender, u.nationality,
     pc.name as partnerCompanyName, pc.registrationNumber, pc.partnershipType,
     pc.specialization, pc.partnershipStatus,
     t.uuid as teamUUID, t.name as teamName,
     jt.uuid as jobTitleUUID, jt.name as jobTitleName,
     jt.department, tpa.role
   FROM tong_place_attendance tpa
   JOIN users u ON tpa.userUUID = u.uuid
   JOIN partner_company pc ON tpa.partnerCompanyUUID = pc.uuid
   JOIN team t ON tpa.teamUUID = t.uuid
   JOIN job_title jt ON tpa.jobTitleUUID = jt.uuid
   WHERE tpa.tongPlaceUUID = ?
     AND tpa.partnerCompanyUUID = ?
     AND tpa.attendanceTimeLocal BETWEEN ? AND ?
     AND u.deletedAt IS NULL
     AND pc.partnershipStatus = 'ACTIVE'
   ORDER BY tpa.attendanceTimeLocal DESC
   LIMIT ? OFFSET ?
   ```

2. **Partnership Performance Metrics**
   ```sql
   SELECT 
     pc.uuid as partnerCompanyUUID,
     pc.name as partnerCompanyName,
     pc.partnershipType,
     pc.specialization,
     COUNT(DISTINCT tpa.userUUID) as worker_count,
     COUNT(*) as total_attendances,
     COUNT(CASE WHEN tpa.leaveWorkTime IS NOT NULL THEN 1 END) as completed_shifts,
     AVG(CASE WHEN tpa.leaveWorkTime IS NOT NULL 
         THEN TIMESTAMPDIFF(HOUR, tpa.attendanceTime, tpa.leaveWorkTime) END) as avg_work_hours,
     AVG(pcp.qualityRating) as average_quality_rating
   FROM partner_company pc
   JOIN tong_place_attendance tpa ON pc.uuid = tpa.partnerCompanyUUID
   LEFT JOIN partner_company_performance pcp ON pc.uuid = pcp.partnerCompanyUUID
   WHERE tpa.tongPlaceUUID = ?
     AND tpa.attendanceTimeLocal BETWEEN ? AND ?
     AND pc.partnershipStatus = 'ACTIVE'
   GROUP BY pc.uuid, pc.name, pc.partnershipType, pc.specialization
   ```

3. **Specialized Certification Tracking**
   ```sql
   SELECT 
     u.uuid as userUUID,
     sc.certificationType,
     sc.issueDate,
     sc.expiryDate,
     sc.status,
     sc.issuingAuthority
   FROM users u
   JOIN specialized_certification sc ON u.uuid = sc.userUUID
   WHERE u.uuid IN (?)
     AND sc.status IN ('VALID', 'EXPIRES_SOON')
   ORDER BY u.uuid, sc.expiryDate ASC
   ```

### Partnership-Specific Optimizations

- **Partnership Indexes:** (tongPlaceUUID, partnerCompanyUUID, attendanceTimeLocal)
- **Specialization Filtering:** Indexes on partnership type and specialization
- **Quality Metrics:** Optimized queries for quality rating calculations
- **Cross-Reference Tables:** Efficient JOIN operations across partnership tables

## 9. Integration Points

### Internal Service Dependencies

- **PartnerCompanyAttendanceInfosService:** Core partner company attendance detail retrieval
- **TongPlaceAttendancesService:** Attendance count calculations with partnership context
- **PartnerCompaniesService:** Partner company information and partnership status
- **PartnerCompanyJoinToTongPlaceService:** Partnership relationship management
- **UsersService:** Worker information and profile data
- **TeamsService:** Partner company team assignment and organizational structure

### External Service Integrations

- **Partnership Management System:** Partnership contract and agreement tracking
- **Quality Management System:** Quality ratings and performance evaluations
- **Compliance Tracking System:** Partner-specific safety and certification requirements
- **Financial Management System:** Partnership billing and payment tracking

### Cross-Partnership Communication

- **Data Sharing Agreements:** Controlled data sharing based on partnership terms
- **Performance Reporting:** Automated performance reports to partner organizations
- **Compliance Notifications:** Real-time compliance status updates
- **Quality Feedback:** Quality rating and improvement recommendation systems

## 10. Performance Considerations

### Partnership-Specific Caching

- **Partnership Data Cache:** 30-minute cache for active partnership information
- **Quality Metrics Cache:** 1-hour cache for partnership performance calculations
- **Certification Status Cache:** 4-hour cache for specialized certifications
- **Cross-Reference Cache:** 15-minute cache for partnership-worker associations

### Database Performance

- **Partnership Indexes:**
  - Composite indexes for partnership-based filtering
  - Specialized indexes for quality and performance metrics
  - Cross-reference indexes for efficient partnership lookups

- **Query Optimization:**
  - Optimized JOIN operations across partnership tables
  - Efficient filtering by partnership status and type
  - Performance-tuned quality rating calculations

### Scalability for Multi-Partnership

- **Partnership Isolation:** Separate data processing for different partnership types
- **Load Distribution:** Balanced load across different partner company queries
- **Cache Segmentation:** Separate cache segments for different partnerships
- **Async Processing:** Background processing for complex partnership analytics

### Performance Metrics

- **Response Time:** Target < 1.5 seconds for complex partnership queries
- **Throughput:** Support 80+ concurrent partner company detail requests
- **Cache Efficiency:** Target > 75% cache hit rate for partnership data
- **Cross-Partnership Performance:** Optimized performance across multiple partnerships

## 11. Security & Compliance

### Partnership Data Protection

- **Cross-Organizational Security:** Secure handling of multi-organization data
- **Partnership Agreement Compliance:** Data access limited by partnership terms
- **Confidentiality Protection:** Sensitive partner information protection
- **Audit Trail:** Complete logging of cross-partnership data access

### Security Measures

- **Partnership Validation:** Multi-layer validation of partnership relationships
- **Access Boundary Enforcement:** Strict enforcement of partnership data boundaries
- **Cross-Reference Security:** Secure validation of partnership associations
- **Data Segregation:** Logical separation of different partnership data

### Compliance Requirements

- **Partnership Agreements:** Compliance with contractual data sharing terms
- **Multi-Organization Privacy:** Complex privacy requirements across organizations
- **Quality Standards:** Compliance with partnership quality and performance standards
- **Cross-Border Compliance:** International partnership regulatory compliance

### Business Continuity

- **Partnership Resilience:** Maintained service during partnership changes
- **Multi-Organization Backup:** Coordinated backup across partnership organizations
- **Partnership Disaster Recovery:** Recovery procedures considering partnership dependencies
- **Service Continuity:** Continuous service across partnership lifecycle changes

---

**API Version:** v1  
**Last Updated:** 2025-01-15  
**Responsible Team:** Partnership Management Team  
**Support Contact:** partnership-support@hyeonjangtong.com