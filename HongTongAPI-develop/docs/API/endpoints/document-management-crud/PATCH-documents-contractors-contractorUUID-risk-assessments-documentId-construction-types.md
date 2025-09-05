# PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/construction-types

## Overview

This endpoint updates construction types in first and regular risk assessment documents for contractors. It allows modification of construction work classifications, risk categories, sub-categories, risk factors, and countermeasures within existing risk assessment documents, ensuring proper safety compliance categorization according to Korean construction standards.

**Priority**: MEDIUM PRIORITY  
**Business Impact**: Critical for accurate safety compliance categorization and construction work type management  
**Security Level**: CONTRACTOR_DOCUMENT_MANAGEMENT (Role-based access control required)

---

## Endpoint Details

- **Method**: PATCH
- **Path**: `/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/construction-types`
- **Controller**: `DocumentsContractorsController.modifyContractorRiskAssessmentDocumentConstructionTypes`
- **Service**: `DocumentsService.updateConstructionTypesFirstAndRegularDocument`

---

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Unique identifier for the contractor owning the risk assessment document |
| `documentId` | string (MongoDB ObjectId) | Yes | Unique identifier for the risk assessment document to update |

### Path Parameter Validation
- `contractorUUID`: Must be a valid UUID v4 format
- `documentId`: Must be a valid MongoDB ObjectId format
- Document must exist and belong to the specified contractor
- Document must be of type "First Risk Assessment" or "Regular Risk Assessment"

---

## Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | string (UUID v4) | No | Optional partner company UUID for cross-organization document access |

### Query Parameter Details
- **partnerCompanyUUID**: When provided, allows partner companies to modify contractor risk assessment documents if they have proper permissions
- If not provided, only the contractor specified in the path can modify the document

---

## Request Body

The request body follows the `ModifyFirstAndRegularRiskAssessmentDocumentBodyDto` structure:

```typescript
{
  "constructionTypes": [
    {
      "_id": "string", // Optional: ObjectId for existing construction type items
      "createdAt": "2024-01-15T09:00:00.000Z", // Optional: Creation timestamp
      "updatedAt": "2024-01-15T09:00:00.000Z", // Optional: Update timestamp
      "majorCategory": {
        "_id": "string", // Optional: ObjectId for existing major category
        "uuid": "string", // Optional: UUID for predefined categories
        "text": "string", // Required: Major category description (max 500 characters)
        "createdAt": "2024-01-15T09:00:00.000Z", // Optional
        "updatedAt": "2024-01-15T09:00:00.000Z", // Optional
        "subRiskCategories": [
          {
            "_id": "string", // Optional: ObjectId for existing sub category
            "uuid": "string", // Optional: UUID for predefined sub-categories
            "text": "string", // Required: Sub-category description (max 500 characters)
            "createdAt": "2024-01-15T09:00:00.000Z", // Optional
            "updatedAt": "2024-01-15T09:00:00.000Z", // Optional
            "riskFactorCategories": [
              {
                "_id": "string", // Optional: ObjectId for existing risk factor
                "uuid": "string", // Optional: UUID for predefined risk factors
                "text": "string", // Required: Risk factor description (max 500 characters)
                "constructionStartDate": "2024-01-15", // Required: Construction work start date
                "constructionEndDate": "2024-01-30", // Required: Construction work end date
                "riskLevel": "HIGH", // Required: Risk level (HIGH, MIDDLE, LOW)
                "createdAt": "2024-01-15T09:00:00.000Z", // Optional
                "updatedAt": "2024-01-15T09:00:00.000Z", // Optional
                "counterMeasureCategory": {
                  "_id": "string", // Optional: ObjectId for existing countermeasure
                  "uuid": "string", // Optional: UUID for predefined countermeasures
                  "text": "string", // Required: Countermeasure description (max 500 characters)
                  "createdAt": "2024-01-15T09:00:00.000Z", // Optional
                  "updatedAt": "2024-01-15T09:00:00.000Z" // Optional
                }
              }
            ]
          }
        ]
      }
    }
  ]
}
```

### Request Body Validation Rules

**Array Constraints**:
- `constructionTypes`: 1-50 items (FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH)
- `subRiskCategories`: 1-20 items per major category (SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH)
- `riskFactorCategories`: 1-20 items per sub-category

**String Constraints**:
- All `text` fields: 0-500 characters (MAJOR_CATEGORY_LENGTH_CONSTANT)
- UUID fields: Valid UUID v4 format when provided
- ObjectId fields: Valid MongoDB ObjectId format when provided

**Date Constraints**:
- `constructionStartDate` and `constructionEndDate`: ISO 8601 date string format
- Construction end date must be after or equal to start date

**Risk Level Enum**:
- `HIGH`: High risk level
- `MIDDLE`: Medium risk level  
- `LOW`: Low risk level

---

## Authentication & Authorization

### Required Guards (Applied in Order)
1. **HealthStatusCheckGuard**: Ensures system health before processing
2. **JWTUserGuard**: Validates JWT token and user authentication
3. **EmergencySirenGuard**: Checks for emergency situations that may restrict operations
4. **RoleGuard**: Enforces role-based access control

### Role Requirements
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
```

**Authorized Roles**:
- **OWNER**: Contractor owner with full document management rights
- **CO_OWNER**: Contractor co-owner with full document management rights
- **MANAGER**: Contractor manager with document modification rights

### Authorization Logic
- User must have valid JWT token with active session
- User must have one of the required roles for the specified contractor
- If `partnerCompanyUUID` is provided in query, user must also have appropriate permissions for partner company document access
- Document must belong to the specified contractor or be accessible via partner company relationship

---

## Response Format

### Success Response (200 OK)
```typescript
{
  "document": {
    "_id": "507f1f77bcf86cd799439011",
    "kind": "firstriskassessmentdocuments",
    "isSingleTongPlaceDocument": true,
    "authorName": "김현장",
    "jobTitle": "안전관리자",
    "contractor": {
      "uuid": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "name": "ABC건설",
      // ... contractor details
    },
    "partnerCompany": null, // or partner company details if applicable
    "tongPlace": {
      "uuid": "b2c3d4e5-f6g7-8901-bcde-f23456789012",
      "name": "서울역 재개발 현장",
      // ... tong place details
    },
    "approvalLine": {
      // ... approval line details
    },
    "constructionTypes": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "majorCategory": {
          "_id": "507f1f77bcf86cd799439013",
          "uuid": "c3d4e5f6-g7h8-9012-cdef-g34567890123",
          "text": "토목공사",
          "subRiskCategories": [
            {
              "_id": "507f1f77bcf86cd799439014",
              "uuid": "d4e5f6g7-h8i9-0123-defg-h45678901234",
              "text": "굴착작업",
              "riskFactorCategories": [
                {
                  "_id": "507f1f77bcf86cd799439015",
                  "uuid": "e5f6g7h8-i9j0-1234-efgh-i56789012345",
                  "text": "지반 붕괴 위험",
                  "constructionStartDate": "2024-01-15T00:00:00.000Z",
                  "constructionEndDate": "2024-01-30T00:00:00.000Z",
                  "riskLevel": "HIGH",
                  "counterMeasureCategory": {
                    "_id": "507f1f77bcf86cd799439016",
                    "uuid": "f6g7h8i9-j0k1-2345-fghi-j67890123456",
                    "text": "안전지주 설치 및 정기점검",
                    "createdAt": "2024-01-15T09:00:00.000Z",
                    "updatedAt": "2024-01-15T09:00:00.000Z"
                  },
                  "createdAt": "2024-01-15T09:00:00.000Z",
                  "updatedAt": "2024-01-15T09:00:00.000Z"
                }
              ],
              "createdAt": "2024-01-15T09:00:00.000Z",
              "updatedAt": "2024-01-15T09:00:00.000Z"
            }
          ],
          "createdAt": "2024-01-15T09:00:00.000Z",
          "updatedAt": "2024-01-15T09:00:00.000Z"
        },
        "createdAt": "2024-01-15T09:00:00.000Z",
        "updatedAt": "2024-01-15T09:00:00.000Z"
      }
    ],
    "riskLevelMode": 0, // 0 = Frequency mode, 1 = Risk Level mode
    "createdAt": "2024-01-15T08:00:00.000Z",
    "updatedAt": "2024-01-15T09:00:00.000Z"
  }
}
```

### Error Responses

#### 400 Bad Request
```typescript
{
  "statusCode": 400,
  "message": "Bad Request Response Message invalid document id or resource uuid",
  "error": "Bad Request"
}
```

**Common 400 Error Scenarios**:
- Invalid `contractorUUID` or `documentId` format
- Document does not exist
- Document does not belong to the specified contractor
- Document is not a first or regular risk assessment type
- Request body validation failures (array size limits, string length limits, invalid enums)

#### 401 Unauthorized
```typescript
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

**Causes**: Missing or invalid JWT token

#### 403 Forbidden
```typescript
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

**Causes**: 
- User does not have required role (OWNER, CO_OWNER, or MANAGER)
- Insufficient permissions for cross-organization access
- Emergency siren restrictions in effect

#### 429 Too Many Requests
```typescript
{
  "statusCode": 429,
  "message": "ThrottlerException: Too Many Requests",
  "error": "Too Many Requests"
}
```

**Causes**: Rate limiting exceeded (throttling applied)

---

## Business Logic & Construction Type Classification

### Korean Construction Standards Integration

The construction type classification system integrates with Korean construction industry standards:

**Major Categories (대분류)**:
- 토목공사 (Civil Engineering)
- 건축공사 (Building Construction)  
- 전기공사 (Electrical Work)
- 통신공사 (Communication Work)
- 소방공사 (Fire Protection Work)
- 기계공사 (Mechanical Work)

**Sub Categories (소분류)**:
Each major category contains specific sub-categories relevant to Korean construction practices:
- 굴착작업 (Excavation Work)
- 콘크리트작업 (Concrete Work)
- 철근작업 (Reinforcement Work)
- 용접작업 (Welding Work)
- 고소작업 (High-altitude Work)

### Risk Assessment Integration

**Risk Factor Categories (위험요인)**:
- Each sub-category contains specific risk factors identified in Korean safety regulations
- Risk factors include detailed descriptions of potential hazards
- Construction period specification (start/end dates) for temporal risk management
- Risk level classification (HIGH, MIDDLE, LOW) for priority assessment

**Countermeasures (개선대책)**:
- Specific safety measures corresponding to each risk factor
- Based on Korean Occupational Safety and Health Act requirements
- Detailed implementation guidance for construction site safety

### Data Transformation Process

The service performs several transformations:

1. **DTO to Document Mapping**: Converts request DTOs to MongoDB documents
2. **Model Initialization**: Initializes mongoose models for each nested structure
3. **Validation**: Ensures data integrity and business rule compliance
4. **Relationship Management**: Maintains proper relationships between categories and subcategories
5. **Audit Trail**: Updates timestamps and maintains change history

---

## Usage Examples

### Example 1: Update Construction Types for Excavation Work

```bash
curl -X PATCH \
  'https://api.hongtong.co.kr/v1/documents/contractors/a1b2c3d4-e5f6-7890-abcd-ef1234567890/risk-assessments/507f1f77bcf86cd799439011/construction-types' \
  -H 'Authorization: Bearer your-jwt-token' \
  -H 'Content-Type: application/json' \
  -d '{
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "토목공사",
          "subRiskCategories": [
            {
              "text": "굴착작업",
              "riskFactorCategories": [
                {
                  "text": "지반 붕괴 위험",
                  "constructionStartDate": "2024-02-01",
                  "constructionEndDate": "2024-02-15",
                  "riskLevel": "HIGH",
                  "counterMeasureCategory": {
                    "text": "안전지주 설치 및 정기점검 (매일 2회)"
                  }
                },
                {
                  "text": "매설물 파손 위험",
                  "constructionStartDate": "2024-02-01",
                  "constructionEndDate": "2024-02-15",
                  "riskLevel": "MIDDLE",
                  "counterMeasureCategory": {
                    "text": "굴착 전 매설물 탐지 및 표시"
                  }
                }
              ]
            }
          ]
        }
      }
    ]
  }'
```

### Example 2: Update with Existing Category UUIDs

```bash
curl -X PATCH \
  'https://api.hongtong.co.kr/v1/documents/contractors/a1b2c3d4-e5f6-7890-abcd-ef1234567890/risk-assessments/507f1f77bcf86cd799439011/construction-types' \
  -H 'Authorization: Bearer your-jwt-token' \
  -H 'Content-Type: application/json' \
  -d '{
    "constructionTypes": [
      {
        "majorCategory": {
          "uuid": "c3d4e5f6-g7h8-9012-cdef-g34567890123",
          "text": "건축공사",
          "subRiskCategories": [
            {
              "uuid": "d4e5f6g7-h8i9-0123-defg-h45678901234",
              "text": "콘크리트 타설작업",
              "riskFactorCategories": [
                {
                  "text": "콘크리트 펌프차 전복 위험",
                  "constructionStartDate": "2024-02-10",
                  "constructionEndDate": "2024-02-25",
                  "riskLevel": "HIGH",
                  "counterMeasureCategory": {
                    "text": "아웃트리거 완전 전개 및 지반 보강"
                  }
                }
              ]
            }
          ]
        }
      }
    ]
  }'
```

### Example 3: Partner Company Cross-Organization Update

```bash
curl -X PATCH \
  'https://api.hongtong.co.kr/v1/documents/contractors/a1b2c3d4-e5f6-7890-abcd-ef1234567890/risk-assessments/507f1f77bcf86cd799439011/construction-types?partnerCompanyUUID=b2c3d4e5-f6g7-8901-bcde-f23456789012' \
  -H 'Authorization: Bearer partner-company-jwt-token' \
  -H 'Content-Type: application/json' \
  -d '{
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "전기공사",
          "subRiskCategories": [
            {
              "text": "고압전기작업",
              "riskFactorCategories": [
                {
                  "text": "감전 위험",
                  "constructionStartDate": "2024-02-05",
                  "constructionEndDate": "2024-02-20",
                  "riskLevel": "HIGH",
                  "counterMeasureCategory": {
                    "text": "정전작업 원칙 및 검전기 사용"
                  }
                }
              ]
            }
          ]
        }
      }
    ]
  }'
```

---

## Integration Points

### Related Endpoints
- `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}` - List risk assessment documents
- `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}` - Get document details
- `POST /v1/documents/contractors/{contractorUUID}/risk-assessments` - Create new risk assessment
- `PATCH /v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/approval-state` - Update approval state

### Risk Category Management
- `GET /v1/documents/contractors/{contractorUUID}/risk-categories/major` - Get major risk categories
- `POST /v1/documents/contractors/{contractorUUID}/risk-categories/major` - Create major risk category
- `GET /v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor` - Get risk factor categories

### Safety Compliance Workflow
1. **Document Creation**: Risk assessment documents are created with initial construction types
2. **Construction Type Updates**: This endpoint allows modification of construction work classifications
3. **Approval Process**: Updated documents go through approval workflow
4. **Safety Education**: Construction types determine required safety education content
5. **Attendance Management**: Construction types affect attendance tracking and safety requirements

---

## Korean Construction Work Classifications

### Standard Classification System

The system implements Korean Standard Construction Classification (한국표준건설공사분류):

**Level 1 - Major Categories (대분류)**:
- **100**: 토목공사 (Civil Engineering Works)
- **200**: 건축공사 (Building Construction Works)
- **300**: 전문공사 (Specialized Construction Works)

**Level 2 - Sub Categories (중분류)**:
- **110**: 토공사 (Earthwork)
- **120**: 콘크리트공사 (Concrete Work)
- **130**: 철근공사 (Reinforcement Work)
- **210**: 건축구조공사 (Building Structure Work)
- **220**: 건축마감공사 (Building Finishing Work)

**Level 3 - Detailed Work Types (세분류)**:
- **111**: 굴착공사 (Excavation Work)
- **112**: 성토공사 (Embankment Work)
- **121**: 철근콘크리트공사 (Reinforced Concrete Work)
- **122**: 프리캐스트콘크리트공사 (Precast Concrete Work)

### Safety Risk Mapping

Each construction type is mapped to specific safety risks as defined by Korean occupational safety regulations:

**Risk Level Classification**:
- **HIGH (고위험)**: Requires daily safety briefings and specialized safety equipment
- **MIDDLE (중위험)**: Requires regular safety monitoring and standard protective equipment  
- **LOW (저위험)**: Requires basic safety awareness and minimal protective equipment

**Countermeasure Standards**:
- Based on Korean Occupational Safety and Health Act (산업안전보건법)
- Aligned with Construction Safety Management Guidelines (건설안전관리지침)
- Incorporates Ministry of Employment and Labor safety standards

---

## Performance Considerations

### Database Operations
- **Transaction Management**: All updates are performed within database transactions to ensure data consistency
- **Document Validation**: Large document structures require careful validation to prevent performance degradation
- **Index Usage**: MongoDB queries utilize indexes on contractor UUID, document ID, and document type for optimal performance

### Rate Limiting
- Standard API rate limiting applies (CommonThrottlerGuard)
- Construction type updates are resource-intensive operations and may have additional throttling

### Caching Considerations
- Updated documents may be cached for faster retrieval
- Cache invalidation occurs after successful updates
- Risk category templates may be cached to improve validation performance

---

## Monitoring & Logging

### Audit Trail
- All construction type modifications are logged for compliance purposes
- User activity tracking for document changes
- Timestamp tracking for construction work period management

### Performance Metrics
- Document update processing time
- Validation error rates
- User permission check performance
- Database transaction success rates

### Error Monitoring
- Business rule violation tracking
- Authentication and authorization failure monitoring
- Data validation error categorization

---

## Migration & Versioning

### Schema Evolution
- Construction type schema changes require careful migration planning
- Backward compatibility maintained for existing documents
- Version tracking for risk assessment document formats

### Data Migration
- Existing documents can be updated to new construction type structures
- Bulk update operations supported for large-scale modifications
- Migration scripts available for major schema changes

---

## Implementation Notes

### File References
- **Controller**: `/src/handler/documents/documents-contractors.controller.ts` (Line 6272-6298)
- **Service**: `/src/handler/documents/documents.service.ts` (Line 4905-4943)
- **DTOs**: `/src/handler/documents/dto/update-document.dto.ts` (Lines 157-428)
- **Schema**: `/src/handler/documents/schemas/first-risk-assessment-document.schema.ts`

### Key Business Methods
- `transformToConstructionTypesDocumentForModifyConstructionTypes()`: Converts DTOs to MongoDB documents
- `isFirstAssessmentDocumentType()` / `isRegularAssessmentDocumentType()`: Document type validation
- `executeOperationWithTransaction()`: Transaction management wrapper

### Testing Considerations
- Mock data should reflect realistic Korean construction scenarios
- Test cases should cover all risk level combinations
- Performance testing with maximum array size limits (50 construction types, 20 sub-categories)
- Error handling testing for various validation failures

---

**Last Updated**: 2024-08-29  
**API Version**: v1  
**Documentation Version**: 1.0  
**Maintainer**: HongTong API Documentation Team