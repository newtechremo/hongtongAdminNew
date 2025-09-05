# GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}

## 1. Endpoint Overview
Retrieves detailed information for a specific risk assessment document including complete risk factors, safety measures, approval workflow status, and all associated metadata. This endpoint provides comprehensive document data for review, approval, and compliance verification.

**Primary Purpose**: Get complete risk assessment document details for review, approval, and compliance management.

## 2. HTTP Method & URL
```
GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}`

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
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the risk assessment document |

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/all-risk-assessment-documents/123e4567-e89b-12d3-a456-426614174000/detail/60f1b2e4d4f5a6b7c8d9e0f1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "document": {
    "_id": "60f1b2e4d4f5a6b7c8d9e0f1",
    "kind": "first-risk-assessment-document",
    "isSingleTongPlaceDocument": true,
    "approvalLine": {
      "_id": "60f1b2e4d4f5a6b7c8d9e0f2",
      "category": "RISK_ASSESSMENT",
      "approver": {
        "uuid": "123e4567-e89b-12d3-a456-426614174001",
        "name": "김현장관리자",
        "phoneNumber": "010-1234-5678",
        "role": "MANAGER"
      },
      "pinCode": "1234",
      "isPinCodeVerified": true
    },
    "writerName": "박안전관리자",
    "writerPhoneNumber": "010-1234-5678",
    "writerJobTitle": "안전관리자",
    "targetsWorkingDates": ["2024-08-21", "2024-08-22"],
    "constructionTypes": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f3",
        "name": "토공사",
        "description": "굴착 및 성토 작업",
        "riskLevel": "HIGH",
        "frequencyLevel": "FREQUENT",
        "riskScore": 9.0,
        "safetyMeasures": [
          "굴착면 안전점검",
          "중장비 운행경로 설정",
          "작업자 안전거리 유지"
        ]
      },
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f4",
        "name": "콘크리트 타설",
        "description": "기초 콘크리트 타설 작업",
        "riskLevel": "MEDIUM",
        "frequencyLevel": "OCCASIONAL",
        "riskScore": 6.0,
        "safetyMeasures": [
          "타설장비 점검",
          "작업반경 통제",
          "보호구 착용"
        ]
      }
    ],
    "riskFactors": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f5",
        "name": "중장비 충돌",
        "description": "굴착기와 작업자 간 충돌 위험",
        "riskLevel": "HIGH",
        "probability": "LIKELY",
        "severity": "CATASTROPHIC",
        "riskScore": 10.0,
        "safetyMeasures": [
          {
            "measure": "작업자 안전모 착용",
            "responsible": "현장감독자",
            "implementationDate": "2024-08-21"
          },
          {
            "measure": "중장비 운행경로 분리",
            "responsible": "장비운전자",
            "implementationDate": "2024-08-21"
          }
        ]
      }
    ],
    "additionalRiskFactors": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f6",
        "name": "날씨 악화",
        "description": "비 또는 강풍으로 인한 작업 위험",
        "riskLevel": "MEDIUM",
        "probability": "POSSIBLE",
        "severity": "MODERATE",
        "riskScore": 6.0,
        "mitigationMeasures": [
          "기상예보 확인",
          "작업 중단 기준 설정"
        ]
      }
    ],
    "preliminaryResearch": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f7",
        "title": "지하매설물 조사",
        "description": "가스관, 전선 등 지하매설물 위치 확인",
        "investigationDate": "2024-08-20",
        "investigator": "조사전문업체",
        "findings": "가스관 2개소, 전력선 1개소 확인"
      }
    ],
    "reviewItems": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f8",
        "category": "SAFETY_EQUIPMENT",
        "item": "안전모 착용 상태",
        "checkResult": "PASS",
        "reviewer": "안전관리자",
        "reviewDate": "2024-08-21T08:00:00.000Z"
      }
    ],
    "optionalInformation": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0f9",
        "title": "특이사항",
        "content": "인근 학교로 인한 소음 제한",
        "category": "ENVIRONMENTAL"
      }
    ],
    "takeActionResults": [
      {
        "_id": "60f1b2e4d4f5a6b7c8d9e0fa",
        "action": "안전교육 실시",
        "implementationDate": "2024-08-21T07:00:00.000Z",
        "responsible": "현장소장",
        "result": "전체 작업자 20명 교육 완료",
        "effectiveness": "HIGH"
      }
    ],
    "attachmentFileList": [
      {
        "uuid": "file-123e4567-e89b-12d3-a456-426614174000",
        "originalName": "안전점검표.pdf",
        "mimeType": "application/pdf",
        "size": 1024000,
        "uploadDate": "2024-08-21T09:00:00.000Z",
        "uploader": "박안전관리자"
      },
      {
        "uuid": "file-987fcdeb-51a2-43d7-8f9e-123456789abc",
        "originalName": "현장사진.jpg",
        "mimeType": "image/jpeg",
        "size": 2048000,
        "uploadDate": "2024-08-21T09:15:00.000Z",
        "uploader": "김현장관리자"
      }
    ],
    "approveState": "APPROVED",
    "isEnded": true,
    "endedAt": "2024-08-21T17:00:00.000Z",
    "contractor": {
      "uuid": "987fcdeb-51a2-43d7-8f9e-123456789abc",
      "name": "대한건설(주)",
      "businessNumber": "123-45-67890"
    },
    "partnerCompany": {
      "uuid": "456789ab-cdef-1234-5678-90abcdef1234",
      "name": "안전시공업체",
      "businessNumber": "098-76-54321"
    },
    "tongPlace": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "서울역 복합개발 현장",
      "address": "서울시 중구 봉래동 2가 122"
    },
    "createdAt": "2024-08-21T09:00:00.000Z",
    "updatedAt": "2024-08-21T17:00:00.000Z",
    "deletedAt": null
  }
}
```

### Error Response (400 Bad Request)
```json
{
  "statusCode": 400,
  "message": ["documentId must be a valid MongoDB ObjectId"],
  "error": "Bad Request"
}
```

### Error Response (404 Not Found)
```json
{
  "statusCode": 404,
  "message": "Risk assessment document not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### Document Detail Retrieval
- Full document hydration with all nested subdocuments
- Real-time approval status verification
- Construction type and risk factor aggregation
- File attachment metadata with S3 pre-signed URLs

### Approval Workflow Status
- PIN code verification status for approvers
- Approval timeline and history tracking
- Multi-level approval requirement validation
- Emergency approval bypass mechanisms

### Risk Assessment Calculation
- Automatic risk score computation based on probability and severity
- Risk level categorization (LOW, MEDIUM, HIGH, CRITICAL)
- Safety measure effectiveness tracking
- Compliance gap identification

### Access Control Validation
- User permission verification for specific document access
- Role-based field visibility (sensitive data masking)
- Construction site membership validation
- Contractor/partner company association checks

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid ObjectId format | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized access message |
| 403 | Insufficient document permissions | Forbidden access to document |
| 404 | Document not found | Document not found message |
| 404 | Construction site not found | TongPlace not found message |
| 500 | Database query failure | Internal server error |

### Validation Rules
- `tongPlaceUUID` must be a valid UUID v4 format
- `documentId` must be a valid MongoDB ObjectId
- User must have access to the specified construction site
- Document must belong to the specified construction site

## 8. Database Operations

### Primary Collections
- **MongoDB**: `risk-assessment-documents` with full document population
- **MySQL**: `tong_places`, `contractors`, `partner_companies` for relationship validation
- **MongoDB**: `approval_lines` for approval workflow data

### Query Operations
1. Document existence and access validation
2. Full document population with nested subdocuments
3. Approval line data hydration
4. File attachment metadata enrichment
5. Related entity data population

### Performance Optimizations
- Single aggregation pipeline for complete document retrieval
- Selective field projection based on user permissions
- Cached approval line data for repeated access

## 9. Integration Points

### External Dependencies
- **AWS S3**: Pre-signed URLs for document attachments
- **Redis**: Document detail caching for frequently accessed documents
- **MongoDB**: Primary document storage with complex aggregations

### Related API Endpoints
- `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}` - Document listing
- `PATCH /v1/documents/contractors/{contractorUUID}/risk-assessment-documents/{documentId}` - Document updates
- `POST /v1/documents/all-risk-assessment-documents/{documentId}/approve` - Approval actions

### File Management Integration
- S3 bucket organization by construction site and document type
- File virus scanning and validation
- Automatic thumbnail generation for image attachments

## 10. Performance Considerations

### Caching Strategy
- **Redis TTL**: 600 seconds for complete document details
- **Cache Keys**: Document ID with version timestamp
- **Cache Invalidation**: Triggered on any document modifications

### Response Optimization
- Lazy loading for large attachment lists
- Conditional field inclusion based on user roles
- Compressed response encoding for large documents

### Database Performance
- MongoDB aggregation pipeline optimization
- Indexed queries on document ID and construction site UUID
- Connection pooling for high-concurrency access

## 11. Security & Compliance

### Data Protection
- **PII Masking**: Phone numbers masked for unauthorized users
- **Document Encryption**: End-to-end encryption for sensitive documents
- **Access Logging**: Detailed audit logs for document access

### Compliance Requirements
- **Construction Safety Standards**: Full compliance with Korean safety regulations
- **Document Retention**: 7-year retention for risk assessment documents
- **Audit Trail**: Complete change history with user attribution

### Security Measures
- **Input Validation**: Strict validation for all path parameters
- **SQL Injection Prevention**: Parameterized queries and input sanitization
- **XSS Protection**: Output encoding for all user-generated content
- **Rate Limiting**: 50 requests per minute per user for detailed document access

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0