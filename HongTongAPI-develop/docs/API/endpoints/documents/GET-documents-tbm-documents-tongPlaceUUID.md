# GET /v1/documents/tbm-documents/{tongPlaceUUID}

## 1. Endpoint Overview
Retrieves a paginated list of TBM (Tool Box Meeting) documents for a specific construction site. TBM documents record daily safety briefings and team meetings conducted before work begins. This endpoint supports filtering by working date, contractor, partner company, and includes sorting options for effective meeting management.

**Primary Purpose**: List and filter TBM documents for daily safety meeting management and compliance tracking.

## 2. HTTP Method & URL
```
GET /v1/documents/tbm-documents/{tongPlaceUUID}
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/documents/tbm-documents/{tongPlaceUUID}`

## 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guard**: `JWTUserGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner
- `CO_OWNER` - Co-owner with full access
- `MANAGER` - Site manager
- `VIEWER` - Read-only access
- `COMMON_MEMBER` - Basic member access

**Additional Guards**:
- `HealthStatusCheckGuard` - System health verification
- `EmergencySirenGuard` - Emergency status check

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | Yes | Construction site unique identifier |

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `page` | number | No | Page number for pagination | 1 |
| `take` | number | No | Number of items per page | 10 |
| `contractorUUID` | string (UUID v4) | No | Filter by specific contractor | - |
| `partnerCompanyUUID` | string (UUID v4) | No | Filter by specific partner company | - |
| `workingDay` | string (ISO Date) | No | Filter by specific working day (monthly range) | - |
| `sortKey` | string | No | Sort field: 'workingDay' or 'createdAt' | 'workingDay' |
| `withDeleted` | boolean | No | Include deleted documents | false |

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/tbm-documents/123e4567-e89b-12d3-a456-426614174000?page=1&take=15&workingDay=2024-08-21&sortKey=workingDay
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "documents": [
    {
      "_id": "60f1b2e4d4f5a6b7c8d9e0f1",
      "kind": "tbm-document",
      "workingDay": "2024-08-21",
      "meetingStartTime": "2024-08-21T07:30:00.000Z",
      "meetingEndTime": "2024-08-21T08:00:00.000Z",
      "meetingLeader": {
        "name": "김현장관리자",
        "jobTitle": "현장소장",
        "phoneNumber": "010-1234-5678"
      },
      "attendees": [
        {
          "name": "박기사",
          "jobTitle": "굴착기운전사",
          "contractorUUID": "987fcdeb-51a2-43d7-8f9e-123456789abc",
          "isPresent": true,
          "signatureTime": "2024-08-21T07:35:00.000Z"
        },
        {
          "name": "이작업자",
          "jobTitle": "일반작업자",
          "partnerCompanyUUID": "456789ab-cdef-1234-5678-90abcdef1234",
          "isPresent": true,
          "signatureTime": "2024-08-21T07:36:00.000Z"
        }
      ],
      "safetyTopics": [
        {
          "topic": "중장비 안전작업",
          "description": "굴착기 운행 시 안전거리 유지",
          "presenter": "김현장관리자"
        },
        {
          "topic": "개인보호구 착용",
          "description": "안전모, 안전화, 안전조끼 필수 착용",
          "presenter": "박안전관리자"
        }
      ],
      "todaysWorkPlan": [
        {
          "work": "기초굴착 작업",
          "location": "A구역 1-3번",
          "responsibleTeam": "굴착팀",
          "estimatedHours": 8
        }
      ],
      "weatherConditions": {
        "temperature": 28,
        "humidity": 65,
        "precipitation": 0,
        "windSpeed": 5,
        "visibility": "GOOD"
      },
      "specialNotes": [
        {
          "note": "인근 학교 등교시간 소음 주의",
          "reporter": "김현장관리자",
          "priority": "HIGH"
        }
      ],
      "accidentReports": [
        {
          "_id": "60f1b2e4d4f5a6b7c8d9e0f2",
          "type": "NEAR_MISS",
          "description": "중장비 후진 시 작업자 발견",
          "reporter": "박작업자",
          "actionTaken": "안전교육 재실시",
          "reportTime": "2024-08-21T07:45:00.000Z"
        }
      ],
      "attachmentImages": [
        {
          "uuid": "img-123e4567-e89b-12d3-a456-426614174000",
          "originalName": "TBM_현장사진_20240821.jpg",
          "mimeType": "image/jpeg",
          "size": 1536000,
          "takenAt": "2024-08-21T07:30:00.000Z"
        }
      ],
      "approveState": "APPROVED",
      "isEnded": true,
      "endedAt": "2024-08-21T08:00:00.000Z",
      "createdAt": "2024-08-21T07:30:00.000Z",
      "updatedAt": "2024-08-21T08:05:00.000Z"
    },
    {
      "_id": "60f1b2e4d4f5a6b7c8d9e0f3",
      "kind": "tbm-document",
      "workingDay": "2024-08-21",
      "meetingStartTime": "2024-08-21T13:00:00.000Z",
      "meetingEndTime": "2024-08-21T13:20:00.000Z",
      "meetingLeader": {
        "name": "최팀장",
        "jobTitle": "협력사팀장",
        "phoneNumber": "010-9876-5432"
      },
      "attendees": [
        {
          "name": "정배관공",
          "jobTitle": "배관공",
          "partnerCompanyUUID": "456789ab-cdef-1234-5678-90abcdef1234",
          "isPresent": true,
          "signatureTime": "2024-08-21T13:05:00.000Z"
        }
      ],
      "safetyTopics": [
        {
          "topic": "밀폐공간 작업안전",
          "description": "산소농도 측정 및 환기 확인",
          "presenter": "최팀장"
        }
      ],
      "todaysWorkPlan": [
        {
          "work": "급수배관 설치",
          "location": "지하1층 기계실",
          "responsibleTeam": "설비팀",
          "estimatedHours": 6
        }
      ],
      "weatherConditions": {
        "temperature": 29,
        "humidity": 70,
        "precipitation": 0,
        "windSpeed": 3,
        "visibility": "GOOD"
      },
      "specialNotes": [],
      "accidentReports": [],
      "attachmentImages": [],
      "approveState": "PENDING",
      "isEnded": false,
      "endedAt": null,
      "createdAt": "2024-08-21T13:00:00.000Z",
      "updatedAt": "2024-08-21T13:20:00.000Z"
    }
  ],
  "totalDocuments": 2,
  "totalPages": 1,
  "currentPage": 1,
  "hasNextPage": false,
  "hasPreviousPage": false
}
```

### Error Response (400 Bad Request)
```json
{
  "statusCode": 400,
  "message": ["tongPlaceUUID must be a valid UUID"],
  "error": "Bad Request"
}
```

### Error Response (404 Not Found)
```json
{
  "statusCode": 404,
  "message": "Construction site not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### TBM Document Types
- **Daily Morning Briefings**: Pre-work safety meetings
- **Afternoon Briefings**: Mid-day safety check-ins
- **Special Topic Meetings**: Focused safety discussions
- **Emergency Briefings**: Incident response meetings

### Working Day Filtering
- Monthly range queries when `workingDay` is specified
- Includes all TBM documents for the specified month
- Sorted by `workingDay` or `createdAt` based on `sortKey` parameter

### Attendance Tracking
- Real-time attendee presence verification
- Digital signature timestamps for meeting participation
- Integration with contractor and partner company worker databases

### Meeting Workflow
1. Meeting creation with planned agenda
2. Attendee check-in with digital signatures
3. Safety topic presentation and discussion
4. Work plan review and hazard identification
5. Meeting closure and approval

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid UUID format | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized access message |
| 403 | Insufficient permissions | Forbidden access to construction site |
| 404 | Construction site not found | TongPlace not found message |
| 422 | Invalid date format | Unprocessable entity with validation errors |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Database connection failure | Internal server error |

### Validation Rules
- `tongPlaceUUID` must be a valid UUID v4 format
- `workingDay` must be a valid ISO date string
- `sortKey` must be either 'workingDay' or 'createdAt'
- `page` must be a positive integer
- `take` must be between 1 and 100

## 8. Database Operations

### Primary Collections
- **MongoDB**: `tbm-documents` collection
- **MySQL**: `tong_places` table for construction site validation
- **MySQL**: `contractors` and `partner_companies` tables for attendee validation

### Query Pipeline
1. Construction site access permission validation
2. MongoDB aggregation with date range filtering
3. Attendee data population from MySQL
4. Weather data enrichment
5. Pagination and sorting application

### Performance Optimizations
- Compound indexes on `tongPlaceUUID`, `workingDay`, and `createdAt`
- Aggregation pipeline optimization for large datasets
- Selective field projection based on user permissions

## 9. Integration Points

### External Dependencies
- **Weather API**: Real-time weather condition data
- **AWS S3**: TBM meeting images and attachments
- **Redis**: Caching for frequently accessed TBM lists
- **FCM**: Push notifications for meeting reminders

### Related API Endpoints
- `GET /v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}` - TBM details
- `POST /v1/documents/contractors/{contractorUUID}/tbm-documents` - Create TBM
- `POST /v1/documents/tbm-documents/{documentId}/attendees` - Add attendees

### Attendance System Integration
- Real-time synchronization with attendance tracking
- Worker presence verification through QR codes
- Integration with contractor and partner company rosters

## 10. Performance Considerations

### Caching Strategy
- **Redis TTL**: 180 seconds for TBM document lists
- **Cache Keys**: Include construction site UUID, working day, and pagination
- **Cache Invalidation**: Triggered on TBM creation, updates, or completions

### Query Optimization
- Monthly date range queries optimized with proper indexing
- Lazy loading for attendee details and large image attachments
- Aggregation pipeline early filtering for better performance

### Response Size Management
- Limited attendee list size for initial response
- Image thumbnails for quick preview
- Full-size images available through separate endpoint

## 11. Security & Compliance

### Data Protection
- **PII Handling**: Attendee personal information access controlled by role
- **Meeting Privacy**: Confidential discussion notes restricted to authorized personnel
- **Image Security**: S3 bucket access with time-limited pre-signed URLs

### Compliance Requirements
- **Construction Safety Regulations**: TBM meetings mandatory for Korean construction sites
- **Documentation Standards**: Meeting records retained for regulatory compliance
- **Audit Requirements**: Complete attendance and safety topic tracking

### Security Measures
- **Input Sanitization**: All query parameters validated and sanitized
- **Rate Limiting**: 200 requests per minute per user
- **Access Control**: Role-based field visibility for sensitive information
- **Audit Logging**: All TBM access and modifications logged

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0