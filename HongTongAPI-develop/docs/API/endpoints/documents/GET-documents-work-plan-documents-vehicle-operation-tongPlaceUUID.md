# GET /v1/documents/work-plan-documents/vehicle-operation/{tongPlaceUUID}

## 1. Endpoint Overview
Retrieves a paginated list of work plan documents specifically for vehicle operation activities within a construction site. These documents detail planned vehicle movements, safety protocols, operating procedures, and compliance requirements for construction vehicles and heavy machinery operations.

**Primary Purpose**: List and filter vehicle operation work plan documents for construction site traffic management and heavy machinery operation planning.

## 2. HTTP Method & URL
```
GET /v1/documents/work-plan-documents/vehicle-operation/{tongPlaceUUID}
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/documents/work-plan-documents/vehicle-operation/{tongPlaceUUID}`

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
| `sortKey` | string | No | Sort field: 'createdAt' or 'workingDay' | 'createdAt' |
| `withDeleted` | boolean | No | Include deleted documents | false |

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/work-plan-documents/vehicle-operation/123e4567-e89b-12d3-a456-426614174000?page=1&take=20&contractorUUID=987fcdeb-51a2-43d7-8f9e-123456789abc&sortKey=createdAt
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "documents": [
    {
      "_id": "60f1b2e4d4f5a6b7c8d9e0f1",
      "kind": "work-plan-for-vehicle-operations-document",
      "documentTitle": "굴착기 및 덤프트럭 운행계획서",
      "planningPeriod": {
        "startDate": "2024-08-21",
        "endDate": "2024-08-25"
      },
      "vehicleTypes": [
        {
          "category": "EXCAVATOR",
          "model": "CAT 320D",
          "licensePlate": "서울12가3456",
          "operatorName": "박굴착기사",
          "operatorLicense": "건설기계조종사면허",
          "insuranceStatus": "VALID",
          "inspectionDate": "2024-07-15"
        },
        {
          "category": "DUMP_TRUCK",
          "model": "현대 마이티",
          "licensePlate": "서울23나7890",
          "operatorName": "김운전기사",
          "operatorLicense": "대형운전면허",
          "insuranceStatus": "VALID",
          "inspectionDate": "2024-07-20"
        }
      ],
      "operationAreas": [
        {
          "areaName": "A구역 굴착현장",
          "coordinates": {
            "topLeft": { "latitude": 37.5665, "longitude": 126.9780 },
            "bottomRight": { "latitude": 37.5660, "longitude": 126.9785 }
          },
          "accessRoute": "정문 → 임시도로 → A구역",
          "restrictions": [
            "최대속도 10km/h",
            "보행자 우선통행",
            "경적사용 금지 (08:00-09:00, 17:00-18:00)"
          ]
        }
      ],
      "operatingSchedule": [
        {
          "date": "2024-08-21",
          "startTime": "08:00",
          "endTime": "17:00",
          "vehicleType": "EXCAVATOR",
          "operationDescription": "기초굴착 및 토사반출",
          "estimatedTrips": 15,
          "fuelRequirement": 80
        }
      ],
      "safetyMeasures": [
        {
          "category": "TRAFFIC_CONTROL",
          "measure": "신호수 배치",
          "location": "주출입구 및 교차지점",
          "responsible": "현장안전관리자"
        },
        {
          "category": "EQUIPMENT_SAFETY",
          "measure": "일일점검 실시",
          "description": "작업 전 차량 및 장비 점검",
          "responsible": "장비운전자"
        }
      ],
      "emergencyProcedures": [
        {
          "scenario": "차량사고 발생",
          "immediateActions": [
            "즉시 작업중단",
            "119 신고",
            "현장보존",
            "응급처치"
          ],
          "contactPerson": "김현장관리자 (010-1234-5678)"
        }
      ],
      "environmentalConsiderations": [
        {
          "factor": "소음관리",
          "restrictions": "학교 등하교시간 소음제한",
          "mitigationMeasures": [
            "해당시간 작업중단",
            "소음측정기 운영"
          ]
        },
        {
          "factor": "분진관리",
          "restrictions": "주거지역 인접",
          "mitigationMeasures": [
            "살수차 운영",
            "방진막 설치"
          ]
        }
      ],
      "workPlaceOperatingPathAndMethod": [
        {
          "pathName": "주출입로",
          "description": "차량 진입 및 퇴장 경로",
          "method": "일방통행",
          "signalPersonRequired": true,
          "maxSpeed": 10,
          "timeRestrictions": "07:00-18:00 운행 가능"
        }
      ],
      "workplaceSafetyCheckList": [
        {
          "checkItem": "차량 정비상태",
          "checkMethod": "육안점검 및 시동점검",
          "checkFrequency": "매일",
          "responsible": "장비운전자",
          "documentRequired": true
        },
        {
          "checkItem": "운행경로 안전성",
          "checkMethod": "현장순찰 및 위험요소 점검",
          "checkFrequency": "매일",
          "responsible": "현장안전관리자",
          "documentRequired": false
        }
      ],
      "attachmentFiles": [
        {
          "uuid": "file-123e4567-e89b-12d3-a456-426614174000",
          "originalName": "차량운행경로도.pdf",
          "mimeType": "application/pdf",
          "size": 2048000,
          "description": "상세 운행경로 및 신호체계 도면"
        }
      ],
      "approvalWorkflow": {
        "approvalLine": {
          "_id": "60f1b2e4d4f5a6b7c8d9e0f2",
          "category": "WORK_PLAN",
          "approvers": [
            {
              "order": 1,
              "approver": {
                "uuid": "123e4567-e89b-12d3-a456-426614174001",
                "name": "김현장관리자",
                "role": "MANAGER"
              },
              "status": "APPROVED",
              "approvedAt": "2024-08-21T10:30:00.000Z"
            }
          ]
        }
      },
      "approveState": "APPROVED",
      "isEnded": false,
      "contractor": {
        "uuid": "987fcdeb-51a2-43d7-8f9e-123456789abc",
        "name": "대한건설(주)",
        "businessNumber": "123-45-67890"
      },
      "createdAt": "2024-08-21T09:00:00.000Z",
      "updatedAt": "2024-08-21T10:30:00.000Z"
    },
    {
      "_id": "60f1b2e4d4f5a6b7c8d9e0f3",
      "kind": "work-plan-for-vehicle-operations-document",
      "documentTitle": "크레인 운행계획서",
      "planningPeriod": {
        "startDate": "2024-08-22",
        "endDate": "2024-08-26"
      },
      "vehicleTypes": [
        {
          "category": "MOBILE_CRANE",
          "model": "타다노 GR-550XL",
          "licensePlate": "서울34다5678",
          "operatorName": "최크레인기사",
          "operatorLicense": "기중기운전면허",
          "insuranceStatus": "VALID",
          "inspectionDate": "2024-08-01"
        }
      ],
      "operationAreas": [
        {
          "areaName": "B구역 철골설치현장",
          "coordinates": {
            "topLeft": { "latitude": 37.5670, "longitude": 126.9785 },
            "bottomRight": { "latitude": 37.5665, "longitude": 126.9790 }
          },
          "accessRoute": "정문 → 임시도로 → B구역",
          "restrictions": [
            "크레인 설치반경 30m 출입금지",
            "상공 전선 주의",
            "작업시간 제한 (09:00-17:00)"
          ]
        }
      ],
      "operatingSchedule": [
        {
          "date": "2024-08-22",
          "startTime": "09:00",
          "endTime": "17:00",
          "vehicleType": "MOBILE_CRANE",
          "operationDescription": "철골부재 양중 및 설치",
          "estimatedLifts": 20,
          "maxLiftWeight": 15000
        }
      ],
      "safetyMeasures": [
        {
          "category": "CRANE_SAFETY",
          "measure": "작업반경 표시 및 통제",
          "location": "크레인 설치지점 반경 30m",
          "responsible": "크레인운전자"
        }
      ],
      "emergencyProcedures": [
        {
          "scenario": "크레인 전도사고",
          "immediateActions": [
            "즉시 작업중단",
            "대피명령",
            "119 신고",
            "현장접근 금지"
          ],
          "contactPerson": "이안전관리자 (010-2345-6789)"
        }
      ],
      "environmentalConsiderations": [
        {
          "factor": "소음관리",
          "restrictions": "작업시간 제한",
          "mitigationMeasures": [
            "09:00-17:00 작업",
            "주말 작업 금지"
          ]
        }
      ],
      "workPlaceOperatingPathAndMethod": [
        {
          "pathName": "크레인 진입로",
          "description": "크레인 진입 및 설치 경로",
          "method": "전용통로",
          "signalPersonRequired": true,
          "maxSpeed": 5,
          "timeRestrictions": "08:00-18:00 진입 가능"
        }
      ],
      "workplaceSafetyCheckList": [
        {
          "checkItem": "크레인 안전장치",
          "checkMethod": "과부하방지장치, 권과방지장치 작동점검",
          "checkFrequency": "매일",
          "responsible": "크레인운전자",
          "documentRequired": true
        }
      ],
      "attachmentFiles": [],
      "approvalWorkflow": {
        "approvalLine": {
          "_id": "60f1b2e4d4f5a6b7c8d9e0f4",
          "category": "WORK_PLAN",
          "approvers": [
            {
              "order": 1,
              "approver": {
                "uuid": "123e4567-e89b-12d3-a456-426614174001",
                "name": "김현장관리자",
                "role": "MANAGER"
              },
              "status": "PENDING",
              "requestedAt": "2024-08-21T11:00:00.000Z"
            }
          ]
        }
      },
      "approveState": "PENDING",
      "isEnded": false,
      "contractor": {
        "uuid": "987fcdeb-51a2-43d7-8f9e-123456789abc",
        "name": "대한건설(주)",
        "businessNumber": "123-45-67890"
      },
      "createdAt": "2024-08-21T11:00:00.000Z",
      "updatedAt": "2024-08-21T11:00:00.000Z"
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

### Work Plan Document Types
- **Vehicle Operation Plans**: Heavy machinery and construction vehicle operation
- **Traffic Management Plans**: Site traffic flow and safety protocols
- **Equipment Deployment Plans**: Crane, excavator, and specialized equipment plans
- **Material Transport Plans**: Bulk material delivery and removal schedules

### Vehicle Category Management
- **Heavy Machinery**: Excavators, bulldozers, graders
- **Transport Vehicles**: Dump trucks, concrete mixers, delivery trucks
- **Lifting Equipment**: Mobile cranes, tower cranes, forklifts
- **Specialized Vehicles**: Pile drivers, compactors, asphalt pavers

### Operating Schedule Planning
- Time-based operation scheduling with conflict resolution
- Fuel and resource requirement calculations
- Environmental impact consideration and mitigation
- Safety zone establishment and maintenance

### Approval Workflow
1. Document creation by site manager or contractor
2. Safety review by designated safety officer
3. Environmental impact assessment
4. Final approval by construction site owner/manager
5. Implementation and monitoring

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid UUID format | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized access message |
| 403 | Insufficient permissions | Forbidden access to construction site |
| 404 | Construction site not found | TongPlace not found message |
| 422 | Invalid sort key | Unprocessable entity with validation errors |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Database connection failure | Internal server error |

### Validation Rules
- `tongPlaceUUID` must be a valid UUID v4 format
- `sortKey` must be either 'createdAt' or 'workingDay'
- `page` must be a positive integer
- `take` must be between 1 and 100
- UUID parameters must be valid UUID v4 format

## 8. Database Operations

### Primary Collections
- **MongoDB**: `work-plan-for-vehicle-operations-documents` collection
- **MySQL**: `tong_places` table for construction site validation
- **MySQL**: `contractors` and `partner_companies` tables for filtering

### Query Pipeline
1. Construction site access validation
2. MongoDB aggregation with filters and sorting
3. Vehicle information enrichment
4. Safety checklist data population
5. Approval workflow status integration

### Performance Optimizations
- Indexed queries on `tongPlaceUUID`, `kind`, and `createdAt`
- Aggregation pipeline optimization for complex vehicle data
- Cached approval line data for repeated access

## 9. Integration Points

### External Dependencies
- **Vehicle Registration Database**: License plate and insurance verification
- **Weather API**: Weather-dependent operation planning
- **AWS S3**: Work plan document and route map storage
- **Redis**: Caching for frequently accessed work plans

### Related API Endpoints
- `POST /v1/documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation` - Create work plan
- `PATCH /v1/documents/work-plan-documents/{documentId}` - Update work plan
- `GET /v1/documents/work-plan-documents/guide-data` - Get work plan templates

### Equipment Management Integration
- Real-time vehicle tracking and monitoring
- Equipment maintenance schedule integration
- Fuel consumption tracking and optimization
- Safety device status monitoring

## 10. Performance Considerations

### Caching Strategy
- **Redis TTL**: 300 seconds for work plan document lists
- **Cache Keys**: Include construction site UUID, contractor filter, and sorting
- **Cache Invalidation**: Triggered on document creation, updates, or approvals

### Pagination and Sorting
- Default sorting by creation date for newest-first listing
- Alternative sorting by working day for schedule-based views
- Optimized pagination with cursor-based options for large datasets

### Query Performance
- MongoDB compound indexes on frequently queried fields
- Lazy loading for detailed vehicle specifications and large attachments
- Pre-computed aggregation results for common filter combinations

## 11. Security & Compliance

### Data Protection
- **Vehicle Information Security**: License plates and operator details protected
- **Route Confidentiality**: Detailed route maps access-controlled
- **Insurance Data**: Vehicle insurance information encrypted and audited

### Compliance Requirements
- **Construction Vehicle Regulations**: Compliance with Korean construction vehicle laws
- **Environmental Regulations**: Noise and emission control compliance
- **Safety Standards**: Adherence to construction site safety protocols
- **Documentation Retention**: 3-year retention for work plan documents

### Security Measures
- **Input Validation**: Comprehensive validation for all query parameters
- **Rate Limiting**: 150 requests per minute per user
- **Access Logging**: Detailed logs for work plan access and modifications
- **File Security**: Virus scanning for uploaded route maps and attachments

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0