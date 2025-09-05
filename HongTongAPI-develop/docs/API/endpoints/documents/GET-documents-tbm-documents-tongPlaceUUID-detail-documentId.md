# GET /v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}

## 1. Endpoint Overview
Retrieves comprehensive details for a specific TBM (Tool Box Meeting) document including complete attendee information, safety discussions, work plans, accident reports, and all associated meeting artifacts. This endpoint provides full meeting documentation for review, compliance verification, and safety analysis.

**Primary Purpose**: Get complete TBM document details for meeting review, safety compliance, and incident tracking.

## 2. HTTP Method & URL
```
GET /v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}`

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
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the TBM document |

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/tbm-documents/123e4567-e89b-12d3-a456-426614174000/detail/60f1b2e4d4f5a6b7c8d9e0f1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "document": {
    "_id": "60f1b2e4d4f5a6b7c8d9e0f1",
    "kind": "tbm-document",
    "workingDay": "2024-08-21",
    "meetingStartTime": "2024-08-21T07:30:00.000Z",
    "meetingEndTime": "2024-08-21T08:15:00.000Z",
    "meetingDuration": 45,
    "meetingType": "DAILY_MORNING_BRIEFING",
    "meetingLeader": {
      "uuid": "leader-123e4567-e89b-12d3-a456-426614174000",
      "name": "김현장관리자",
      "jobTitle": "현장소장",
      "phoneNumber": "010-1234-5678",
      "organization": "대한건설(주)",
      "certificationLevel": "LEVEL_3"
    },
    "attendees": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f2",
        "userUUID": "attendee-987fcdeb-51a2-43d7-8f9e-123456789abc",
        "name": "박굴착기사",
        "jobTitle": "굴착기운전사",
        "phoneNumber": "010-2345-6789",
        "contractorUUID": "987fcdeb-51a2-43d7-8f9e-123456789abc",
        "contractorName": "대한건설(주)",
        "teamName": "토공팀",
        "isPresent": true,
        "checkInTime": "2024-08-21T07:32:00.000Z",
        "signatureImage": {
          "uuid": "sig-123e4567-e89b-12d3-a456-426614174000",
          "signedAt": "2024-08-21T07:35:00.000Z"
        },
        "safetyEquipmentCheck": {
          "helmet": true,
          "safetyVest": true,
          "safetyShoes": true,
          "gloves": true,
          "additionalEquipment": ["고글"]
        }
      },
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f3",
        "userUUID": "attendee-456789ab-cdef-1234-5678-90abcdef1234",
        "name": "이일반작업자",
        "jobTitle": "일반작업자",
        "phoneNumber": "010-3456-7890",
        "partnerCompanyUUID": "456789ab-cdef-1234-5678-90abcdef1234",
        "partnerCompanyName": "안전시공업체",
        "teamName": "일반작업팀",
        "isPresent": true,
        "checkInTime": "2024-08-21T07:33:00.000Z",
        "signatureImage": {
          "uuid": "sig-456789ab-cdef-1234-5678-90abcdef1234",
          "signedAt": "2024-08-21T07:36:00.000Z"
        },
        "safetyEquipmentCheck": {
          "helmet": true,
          "safetyVest": true,
          "safetyShoes": true,
          "gloves": false,
          "additionalEquipment": []
        }
      },
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f4",
        "userUUID": "attendee-789abcde-f123-4567-8901-23456789abcd",
        "name": "최용접공",
        "jobTitle": "용접공",
        "phoneNumber": "010-4567-8901",
        "contractorUUID": "987fcdeb-51a2-43d7-8f9e-123456789abc",
        "contractorName": "대한건설(주)",
        "teamName": "철골팀",
        "isPresent": false,
        "absentReason": "개인사정",
        "absentNotifiedBy": "팀장",
        "absentNotificationTime": "2024-08-21T07:00:00.000Z"
      }
    ],
    "safetyTopics": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f5",
        "topicOrder": 1,
        "category": "EQUIPMENT_SAFETY",
        "topic": "중장비 안전작업",
        "description": "굴착기 운행 시 안전거리 유지 및 신호수 배치",
        "presenter": "김현장관리자",
        "presentationTime": "2024-08-21T07:40:00.000Z",
        "duration": 8,
        "keyPoints": [
          "굴착기 반경 3m 내 출입금지",
          "신호수와 운전자 간 무전기 소통",
          "후진 시 경고음 확인"
        ],
        "questionAndAnswers": [
          {
            "question": "굴착기 점검주기는?",
            "questioner": "박굴착기사",
            "answer": "매일 작업 전 점검, 주 1회 정밀점검",
            "answerer": "김현장관리자"
          }
        ],
        "relatedDocuments": ["risk-assessment-001", "safety-manual-002"]
      },
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f6",
        "topicOrder": 2,
        "category": "PERSONAL_PROTECTION",
        "topic": "개인보호구 착용",
        "description": "안전모, 안전화, 안전조끼 필수 착용 및 점검",
        "presenter": "박안전관리자",
        "presentationTime": "2024-08-21T07:48:00.000Z",
        "duration": 5,
        "keyPoints": [
          "작업 전 개인보호구 점검",
          "불량 보호구 즉시 교체",
          "추가 보호구 필요시 요청"
        ],
        "questionAndAnswers": [],
        "relatedDocuments": ["ppe-guideline-001"]
      }
    ],
    "todaysWorkPlan": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f7",
        "workOrder": 1,
        "workCategory": "EXCAVATION",
        "work": "기초굴착 작업",
        "detailedDescription": "A구역 1-3번 기초부분 굴착 및 정리",
        "location": "A구역 1-3번",
        "coordinates": {
          "startPoint": { "x": 100, "y": 200 },
          "endPoint": { "x": 150, "y": 250 }
        },
        "responsibleTeam": "굴착팀",
        "teamLeader": "박굴착기사",
        "assignedWorkers": [
          "박굴착기사",
          "이일반작업자"
        ],
        "estimatedStartTime": "2024-08-21T08:30:00.000Z",
        "estimatedEndTime": "2024-08-21T17:00:00.000Z",
        "estimatedHours": 8,
        "equipmentRequired": [
          "굴착기 1대",
          "덤프트럭 2대"
        ],
        "materialsRequired": [
          "연료",
          "표시기"
        ],
        "riskFactors": [
          "지하매설물 손상 위험",
          "중장비 충돌 위험"
        ],
        "safetyPrecautions": [
          "지하매설물 위치 재확인",
          "안전거리 유지",
          "신호수 배치"
        ],
        "priority": "HIGH",
        "weatherDependency": true
      },
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f8",
        "workOrder": 2,
        "workCategory": "STRUCTURAL",
        "work": "철근 배근 작업",
        "detailedDescription": "기초 콘크리트용 철근 배근",
        "location": "A구역 4-6번",
        "responsibleTeam": "철근팀",
        "teamLeader": "최철근공",
        "assignedWorkers": [
          "최철근공",
          "정배근공"
        ],
        "estimatedStartTime": "2024-08-21T09:00:00.000Z",
        "estimatedEndTime": "2024-08-21T16:00:00.000Z",
        "estimatedHours": 7,
        "equipmentRequired": [
          "크레인 1대",
          "철근커터"
        ],
        "materialsRequired": [
          "D25 철근",
          "결속선"
        ],
        "riskFactors": [
          "철근 낙하 위험",
          "크레인 충돌 위험"
        ],
        "safetyPrecautions": [
          "안전모 착용",
          "크레인 작업반경 통제"
        ],
        "priority": "MEDIUM",
        "weatherDependency": false
      }
    ],
    "weatherConditions": {
      "observationTime": "2024-08-21T07:30:00.000Z",
      "temperature": 28.5,
      "humidity": 65,
      "precipitation": 0,
      "windSpeed": 5.2,
      "windDirection": "SW",
      "visibility": "GOOD",
      "cloudCover": 20,
      "atmosphericPressure": 1013.2,
      "uvIndex": 7,
      "workSuitability": "SUITABLE",
      "specialWeatherNotes": "오후 소나기 가능성 있음"
    },
    "specialNotes": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f9",
        "noteOrder": 1,
        "category": "ENVIRONMENTAL",
        "note": "인근 학교 등교시간(08:00-08:30) 소음 주의",
        "reporter": "김현장관리자",
        "reportTime": "2024-08-21T07:35:00.000Z",
        "priority": "HIGH",
        "actionRequired": true,
        "deadline": "2024-08-21T08:30:00.000Z",
        "responsiblePerson": "박굴착기사",
        "status": "ACKNOWLEDGED"
      },
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0fa",
        "noteOrder": 2,
        "category": "LOGISTICS",
        "note": "오후 콘크리트 납품 예정 (14:00)",
        "reporter": "이자재관리자",
        "reportTime": "2024-08-21T07:38:00.000Z",
        "priority": "MEDIUM",
        "actionRequired": false,
        "status": "INFORMATION"
      }
    ],
    "accidentReports": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0fb",
        "reportOrder": 1,
        "type": "NEAR_MISS",
        "severity": "LOW",
        "title": "중장비 후진 시 작업자 발견",
        "description": "굴착기 후진 중 작업자가 안전거리 내 진입하여 신호수가 즉시 정지 신호",
        "location": "A구역 2번",
        "occurredAt": "2024-08-20T15:30:00.000Z",
        "reporter": "박작업자",
        "reportTime": "2024-08-21T07:45:00.000Z",
        "involvedPersons": [
          {
            "name": "박굴착기사",
            "role": "운전자",
            "injuryStatus": "NONE"
          },
          {
            "name": "이일반작업자",
            "role": "작업자",
            "injuryStatus": "NONE"
          }
        ],
        "immediateActions": [
          "작업 즉시 중단",
          "안전거리 재확인",
          "신호수 추가 배치"
        ],
        "rootCause": "작업자 안전의식 부족",
        "correctiveActions": [
          "전체 작업자 안전교육 실시",
          "안전거리 표시 강화",
          "신호수 2명 배치"
        ],
        "actionTaken": "안전교육 재실시 완료",
        "actionCompletedAt": "2024-08-21T07:50:00.000Z",
        "followUpRequired": true,
        "followUpDate": "2024-08-28T07:30:00.000Z",
        "status": "RESOLVED"
      }
    ],
    "emergencyProcedures": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0fc",
        "procedureType": "FIRE",
        "title": "화재 발생 시 대응절차",
        "steps": [
          "즉시 작업 중단",
          "119 신고",
          "현장 대피",
          "집합장소 이동"
        ],
        "emergencyContacts": [
          {
            "role": "현장소장",
            "name": "김현장관리자",
            "phoneNumber": "010-1234-5678"
          },
          {
            "role": "안전관리자",
            "name": "박안전관리자",
            "phoneNumber": "010-2345-6789"
          }
        ],
        "evacuationRoute": "A구역 → 주출입구 → 임시대피소",
        "assemblyPoint": "현장 정문 주차장"
      }
    ],
    "attachmentImages": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0fd",
        "uuid": "img-123e4567-e89b-12d3-a456-426614174000",
        "originalName": "TBM_현장사진_20240821_0730.jpg",
        "description": "TBM 회의 진행 모습",
        "mimeType": "image/jpeg",
        "size": 1536000,
        "takenAt": "2024-08-21T07:30:00.000Z",
        "takenBy": "김현장관리자",
        "location": "현장사무소 회의실",
        "s3Url": "https://bucket.s3.amazonaws.com/images/tbm/img-123e4567-e89b-12d3-a456-426614174000.jpg",
        "thumbnailUrl": "https://bucket.s3.amazonaws.com/images/tbm/thumbnails/img-123e4567-e89b-12d3-a456-426614174000_thumb.jpg"
      },
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0fe",
        "uuid": "img-456789ab-cdef-1234-5678-90abcdef1234",
        "originalName": "안전점검_현장_20240821_0745.jpg",
        "description": "현장 안전점검 사진",
        "mimeType": "image/jpeg",
        "size": 2048000,
        "takenAt": "2024-08-21T07:45:00.000Z",
        "takenBy": "박안전관리자",
        "location": "A구역 작업현장",
        "s3Url": "https://bucket.s3.amazonaws.com/images/tbm/img-456789ab-cdef-1234-5678-90abcdef1234.jpg",
        "thumbnailUrl": "https://bucket.s3.amazonaws.com/images/tbm/thumbnails/img-456789ab-cdef-1234-5678-90abcdef1234_thumb.jpg"
      }
    ],
    "attachmentDocuments": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0ff",
        "uuid": "doc-789abcde-f123-4567-8901-23456789abcd",
        "originalName": "일일작업계획서_20240821.pdf",
        "description": "상세 작업계획서",
        "mimeType": "application/pdf",
        "size": 524288,
        "uploadedAt": "2024-08-21T07:25:00.000Z",
        "uploadedBy": "김현장관리자",
        "s3Url": "https://bucket.s3.amazonaws.com/documents/tbm/doc-789abcde-f123-4567-8901-23456789abcd.pdf"
      }
    ],
    "meetingNotes": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e100",
        "noteType": "DISCUSSION",
        "timestamp": "2024-08-21T07:52:00.000Z",
        "speaker": "박굴착기사",
        "content": "굴착 중 예상보다 많은 지하수 발견됨. 배수 계획 수정 필요",
        "category": "TECHNICAL_ISSUE",
        "actionItem": true,
        "assignedTo": "이기술팀장",
        "dueDate": "2024-08-22T09:00:00.000Z"
      },
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e101",
        "noteType": "FEEDBACK",
        "timestamp": "2024-08-21T07:55:00.000Z",
        "speaker": "이일반작업자",
        "content": "새로 설치된 안전난간이 작업에 도움됨",
        "category": "SAFETY_IMPROVEMENT",
        "actionItem": false
      }
    ],
    "approvalWorkflow": {
      "approvalLine": {
        "_id": "60f1b2e4d4f5a6b7c8d9e102",
        "category": "TBM_DOCUMENT",
        "approvers": [
          {
            "order": 1,
            "approver": {
              "uuid": "123e4567-e89b-12d3-a456-426614174001",
              "name": "김현장관리자",
              "role": "MANAGER"
            },
            "approvedAt": "2024-08-21T08:15:00.000Z",
            "status": "APPROVED",
            "comments": "안전교육 내용 양호"
          }
        ]
      },
      "currentApprovalStep": 1,
      "finalApprovalStatus": "APPROVED"
    },
    "approveState": "APPROVED",
    "isEnded": true,
    "endedAt": "2024-08-21T08:15:00.000Z",
    "contractor": {
      "uuid": "987fcdeb-51a2-43d7-8f9e-123456789abc",
      "name": "대한건설(주)",
      "businessNumber": "123-45-67890"
    },
    "partnerCompanies": [
      {
        "uuid": "456789ab-cdef-1234-5678-90abcdef1234",
        "name": "안전시공업체",
        "businessNumber": "098-76-54321"
      }
    ],
    "tongPlace": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "서울역 복합개발 현장",
      "address": "서울시 중구 봉래동 2가 122"
    },
    "createdAt": "2024-08-21T07:30:00.000Z",
    "updatedAt": "2024-08-21T08:20:00.000Z",
    "deletedAt": null
  }
}
```

### Error Response (404 Not Found)
```json
{
  "statusCode": 404,
  "message": "TBM document not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### TBM Meeting Structure
- **Pre-meeting Setup**: Agenda preparation, attendee notification
- **Meeting Execution**: Safety topics, work plan review, Q&A sessions
- **Post-meeting Actions**: Follow-up assignments, documentation
- **Approval Process**: Meeting leader approval and final sign-off

### Attendee Management
- Real-time attendance tracking with digital signatures
- Safety equipment verification for each attendee
- Absent worker tracking with notification requirements
- Role-based access to sensitive attendee information

### Safety Topic Integration
- Structured safety presentations with key points
- Interactive Q&A session recording
- Reference to related safety documents and procedures
- Safety topic effectiveness tracking

### Incident Reporting Integration
- Near-miss and accident reporting during meetings
- Immediate corrective action documentation
- Follow-up requirement tracking
- Root cause analysis integration

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid ObjectId format | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized access message |
| 403 | Insufficient document permissions | Forbidden access to TBM document |
| 404 | Document not found | TBM document not found message |
| 404 | Construction site not found | TongPlace not found message |
| 500 | Database query failure | Internal server error |

### Validation Rules
- `tongPlaceUUID` must be a valid UUID v4 format
- `documentId` must be a valid MongoDB ObjectId
- User must have access to the specified construction site
- TBM document must belong to the specified construction site

## 8. Database Operations

### Primary Collections
- **MongoDB**: `tbm-documents` with complete document population
- **MySQL**: `tong_places`, `contractors`, `partner_companies` for relationship validation
- **MongoDB**: `approval_lines` for approval workflow data

### Query Operations
1. Document existence and access validation
2. Complete TBM document population with all subdocuments
3. Attendee data enrichment from MySQL databases
4. Weather data integration
5. File attachment URL generation

### Performance Optimizations
- Single aggregation pipeline for complete document retrieval
- Lazy loading for large image attachments
- Cached weather data for repeated access

## 9. Integration Points

### External Dependencies
- **Weather API**: Real-time weather condition data
- **AWS S3**: Pre-signed URLs for images and documents
- **Redis**: TBM document detail caching
- **FCM**: Meeting notification system

### Related API Endpoints
- `GET /v1/documents/tbm-documents/{tongPlaceUUID}` - TBM listing
- `POST /v1/documents/contractors/{contractorUUID}/tbm-documents` - Create TBM
- `PATCH /v1/documents/tbm-documents/{documentId}/attendees` - Update attendance

### Integration Systems
- **Attendance System**: Real-time worker presence tracking
- **Safety Management**: Incident reporting and follow-up
- **Equipment Management**: Equipment requirement tracking

## 10. Performance Considerations

### Caching Strategy
- **Redis TTL**: 900 seconds for complete TBM document details
- **Cache Keys**: Document ID with version hash
- **Cache Invalidation**: Triggered on document modifications or approvals

### Response Optimization
- Image thumbnail generation for quick loading
- Conditional field inclusion based on user permissions
- Compressed response encoding for large documents

### Database Performance
- MongoDB aggregation pipeline optimization
- Indexed queries on document ID and construction site UUID
- Connection pooling for high-concurrency access

## 11. Security & Compliance

### Data Protection
- **PII Masking**: Attendee phone numbers masked for unauthorized users
- **Document Encryption**: S3 server-side encryption for sensitive files
- **Access Logging**: Comprehensive audit trails for document access

### Compliance Requirements
- **Construction Safety Standards**: TBM meetings required by Korean safety regulations
- **Documentation Retention**: 5-year retention for TBM meeting records
- **Audit Requirements**: Complete meeting history with participant verification

### Security Measures
- **Input Validation**: Strict validation for all path parameters
- **Rate Limiting**: 30 requests per minute per user for detailed TBM access
- **File Security**: Virus scanning for all uploaded attachments
- **Access Control**: Role-based visibility for sensitive meeting information

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0