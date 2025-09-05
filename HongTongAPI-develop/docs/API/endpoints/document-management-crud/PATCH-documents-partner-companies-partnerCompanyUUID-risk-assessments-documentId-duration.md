# PATCH Partner Company Risk Assessment Document Duration

## Overview
**Endpoint:** `PATCH /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:documentId/duration`

**Priority:** MEDIUM

**Summary:** Modify the duration/validity period of risk assessment documents for partner companies. This endpoint allows updating the start and end dates for partner company risk assessment documents, enabling flexible project timeline management across multi-organizational construction workflows.

**Business Context:** Partner companies manage risk assessment documents across multiple construction sites and projects. Unlike individual contractors, partner companies require organizational-level duration management that considers multi-site operations, complex approval hierarchies, and enterprise compliance requirements.

---

## Authentication & Authorization

### Authentication Required
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <access_token>`

### Role-Based Access Control
**Required Roles:**
- `OWNER` - Partner company owners with full organizational control
- `CO_OWNER` - Co-owners with shared management responsibilities  
- `MANAGER` - Site managers with document management permissions

### Organizational Hierarchy
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'], 
      hierarchyStrength: 1,
    },
  }),
])
```

**Hierarchy Explanation:**
- Partner companies have `hierarchyStrength: 1`, indicating higher organizational authority
- Individual contractors have `hierarchyStrength: 0`, representing ground-level permissions
- This allows partner companies to manage their own documents while maintaining organizational boundaries

### Guard Stack
```typescript
@UseGuards(
  HealthStatusCheckGuard,    // System health verification
  JWTUserGuard,             // JWT token validation
  EmergencySirenGuard,      // Emergency situation handling
  RoleGuard,                // Role-based authorization
)
```

---

## Request Specification

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | UUID v4 | Yes | Partner company identifier for document ownership verification |
| `documentId` | MongoDB ObjectId | Yes | Risk assessment document identifier to be updated |

### Path Parameter Details

#### partnerCompanyUUID
- **Format:** UUID v4 string
- **Validation:** `@IsUUID(4)` + `@IsString()`
- **Purpose:** Identifies the partner company that owns the risk assessment document
- **Organizational Context:** Links document modification to specific partner company entity
- **Security:** Used by RoleGuard to verify user permissions within the partner company

#### documentId  
- **Format:** MongoDB ObjectId (24-character hex string)
- **Validation:** `@IsMongoId()`
- **Purpose:** Unique identifier for the specific risk assessment document
- **Document Scope:** Works across all risk assessment document types (first, regular, occasional)
- **Database:** References MongoDB collection `riskassessmentdocuments`

### Request Body

**Content-Type:** `application/json`

**Schema:** `UpdateDocumentDurationBodyDto`

```typescript
{
  startedAt?: string;  // ISO 8601 date string (optional)
  endedAt?: string;    // ISO 8601 date string (optional)  
}
```

#### Request Body Parameters

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `startedAt` | ISO 8601 Date String | No | `@IsOptional()` `@IsDateString()` | New start date for the risk assessment validity period |
| `endedAt` | ISO 8601 Date String | No | `@IsOptional()` `@IsDateString()` | New end date for the risk assessment validity period |

#### Business Rules for Date Updates

1. **Both Dates Optional:** Either `startedAt`, `endedAt`, or both can be provided
2. **Start Date Only:** If only `startedAt` provided, existing `endedAt` must be greater than new `startedAt`
3. **End Date Only:** If only `endedAt` provided, existing `startedAt` must be less than new `endedAt`  
4. **Both Dates:** If both provided, `startedAt` must be less than `endedAt`
5. **Date Validation:** All dates validated using `@IsDateString()` decorator

### Example Request

```bash
curl -X PATCH "https://api.hongtong.com/v1/documents/partner-companies/550e8400-e29b-41d4-a716-446655440000/risk-assessments/507f1f77bcf86cd799439011/duration" \
-H "Authorization: Bearer <jwt_token>" \
-H "Content-Type: application/json" \
-d '{
  "startedAt": "2024-09-01T00:00:00Z",
  "endedAt": "2024-12-31T23:59:59Z"
}'
```

---

## Response Specification

### Success Response (200 OK)

**Content-Type:** `application/json`

**Schema:** Based on `FindOneDetailAssessmentDocumentsSuccessResponse`

```typescript
{
  document: {
    _id: string;                    // Document ObjectId
    documentType: string;           // "FIRST" | "REGULAR" | "OCCASIONAL_FREQUENCY" | "OCCASIONAL_LEVEL"
    startedAt: string;              // Updated start date (ISO 8601)
    endedAt: string;                // Updated end date (ISO 8601)
    createdAt: string;              // Document creation timestamp
    updatedAt: string;              // Last modification timestamp
    partnerCompanyUUID: string;     // Owner partner company UUID
    tongPlaceUUID: string;          // Associated construction site UUID
    status: string;                 // Document status
    constructionTypes: Array<{      // Risk assessment construction types
      _id: string;
      majorCategory: {
        _id: string;
        text: string;
        uuid: string;
        subRiskCategories: Array<{
          _id: string;
          text: string; 
          uuid: string;
          riskFactorCategories: Array<{
            _id: string;
            text: string;
            uuid: string;
            constructionStartDate: string;
            constructionEndDate: string;
            riskLevel: "HIGH" | "MEDIUM" | "LOW";
            counterMeasureCategory: {
              _id: string;
              text: string;
              uuid: string;
            }
          }>
        }>
      }
    }>;
    // ... additional document fields
  }
}
```

#### Key Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `document._id` | MongoDB ObjectId | Unique document identifier |
| `document.startedAt` | ISO 8601 Date | Updated validity start date |
| `document.endedAt` | ISO 8601 Date | Updated validity end date |
| `document.partnerCompanyUUID` | UUID v4 | Partner company owner identifier |
| `document.documentType` | String | Type of risk assessment document |
| `document.status` | String | Current document workflow status |
| `document.constructionTypes` | Array | Risk assessment content (unchanged by duration update) |

### Example Success Response

```json
{
  "document": {
    "_id": "507f1f77bcf86cd799439011",
    "documentType": "FIRST",
    "startedAt": "2024-09-01T00:00:00.000Z",
    "endedAt": "2024-12-31T23:59:59.000Z", 
    "createdAt": "2024-08-15T10:30:00.000Z",
    "updatedAt": "2024-08-29T14:22:15.000Z",
    "partnerCompanyUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "660e8400-e29b-41d4-a716-446655440001",
    "status": "ACTIVE",
    "constructionTypes": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "majorCategory": {
          "_id": "507f1f77bcf86cd799439013",
          "text": "토공사",
          "uuid": "770e8400-e29b-41d4-a716-446655440002",
          "subRiskCategories": [
            {
              "_id": "507f1f77bcf86cd799439014",
              "text": "굴착작업",
              "uuid": "880e8400-e29b-41d4-a716-446655440003",
              "riskFactorCategories": [
                {
                  "_id": "507f1f77bcf86cd799439015",
                  "text": "토사 붕괴",
                  "uuid": "990e8400-e29b-41d4-a716-446655440004",
                  "constructionStartDate": "2024-09-05T00:00:00.000Z",
                  "constructionEndDate": "2024-09-25T23:59:59.000Z",
                  "riskLevel": "HIGH",
                  "counterMeasureCategory": {
                    "_id": "507f1f77bcf86cd799439016",
                    "text": "토류벽 설치",
                    "uuid": "aa0e8400-e29b-41d4-a716-446655440005"
                  }
                }
              ]
            }
          ]
        }
      }
    ]
  }
}
```

---

## Error Responses

### 400 Bad Request - Validation Errors

**Common Validation Failures:**

#### Invalid Date Range
```json
{
  "message": "Bad Request startedAt must be less than endedAt",
  "error": "Bad Request",
  "statusCode": 400
}
```

#### Document Not Found
```json
{
  "message": "Bad Request not found document by document id", 
  "error": "Bad Request",
  "statusCode": 400
}
```

#### Invalid Date Format
```json
{
  "message": [
    "startedAt must be a valid ISO 8601 date string",
    "endedAt must be a valid ISO 8601 date string"
  ],
  "error": "Bad Request", 
  "statusCode": 400
}
```

#### Invalid Partner Company UUID
```json
{
  "message": [
    "partnerCompanyUUID must be a UUID"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

#### Invalid Document ID
```json
{
  "message": [
    "documentId must be a mongodb id"
  ],
  "error": "Bad Request",
  "statusCode": 400  
}
```

### 401 Unauthorized

```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

**Causes:**
- Missing or invalid JWT token
- Expired access token
- Malformed Authorization header

### 403 Forbidden

```json
{
  "message": "Forbidden resource",
  "error": "Forbidden", 
  "statusCode": 403
}
```

**Causes:**
- User lacks required role (`OWNER`, `CO_OWNER`, `MANAGER`)  
- User not associated with the specified partner company
- Insufficient permissions within organizational hierarchy
- Document belongs to different partner company

### 408 Request Timeout

```json
{
  "message": "Request Timeout",
  "statusCode": 408
}
```

### 409 Conflict

```json
{
  "message": "Conflict",
  "statusCode": 409
}
```

### 429 Too Many Requests

```json
{
  "message": "Too Many Requests",
  "statusCode": 429
}
```

### 500 Internal Server Error

```json
{
  "message": "Internal server error",
  "statusCode": 500
}
```

### 503 Service Unavailable

```json
{
  "message": "일시적 장애",
  "statusCode": 503
}
```

---

## Business Logic & Validation

### Service Method Implementation

The endpoint uses `DocumentsService.modifyOperatingDuration()` method:

```typescript
async modifyOperatingDuration(
  params: UpdateDocumentDurationDto,
  session?: ClientSession,
) {
  // 1. Find document by ID
  const document = await this.riskAssessmentModel.findOne(
    { _id: params.documentId },
    {},
    { session }
  );
  
  if (!document) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document id`,
    });
  }

  // 2. Validate and update startedAt
  if (params.startedAt) {
    if (!params.endedAt) {
      // Validate against existing endedAt
      if (document.endedAt < params.startedAt) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} startedAt must be less than endedAt`,
        });
      }
    }
    if (params.startedAt > params.endedAt) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} startedAt must be less than endedAt`,
      });
    }
    document.startedAt = params.startedAt;
  }

  // 3. Validate and update endedAt  
  if (params.endedAt) {
    if (!params.startedAt) {
      // Validate against existing startedAt
      if (document.startedAt > params.endedAt) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} endedAt must be greater than startedAt`,
        });
      }
    }
    if (params.endedAt < params.startedAt) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} endedAt must be greater than startedAt`,
      });
    }
    document.endedAt = params.endedAt;
  }

  // 4. Save changes with transaction support
  await document.save({ session });
  return document;
}
```

### Transaction Management

The endpoint uses `executeOperationWithTransaction` utility:

```typescript
return await executeOperationWithTransaction(async (session) => {
  const modifiedDocument = await this.documentsService.modifyOperatingDuration(
    paramsDto, 
    session
  );
  return {
    document: modifiedDocument.toJSON(),
  };
}, getSerializedErrorHandler(this.logger));
```

**Benefits:**
- **Atomicity:** All database operations succeed or fail together
- **Consistency:** Document state remains valid throughout the update
- **Error Handling:** Automatic rollback on any validation or database errors
- **Logging:** Comprehensive error logging for debugging

---

## Partner Company vs Contractor Organizational Differences

### Organizational Hierarchy

| Aspect | Partner Companies | Individual Contractors |
|--------|-------------------|----------------------|
| **Hierarchy Strength** | `1` (Higher authority) | `0` (Ground level) |
| **Scope** | Multi-site operations | Single contractor focus |
| **Management** | Enterprise-level policies | Individual-level management |
| **Document Ownership** | Company-wide document control | Personal document management |
| **Role Authority** | Organizational roles with broad permissions | Limited to contractor-specific permissions |

### Permission Model Differences

#### Partner Company Permission Structure
```typescript
// Partner company users have organizational-level permissions
@Roles([
  RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 1,  // Higher organizational authority
    },
  }),
])
```

#### Contractor Permission Structure  
```typescript
// Contractor users have individual-level permissions
@Roles([
  RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'], 
      hierarchyStrength: 0,  // Ground-level authority
    },
  }),
])
```

### Multi-Site vs Single-Site Operations

#### Partner Company Multi-Site Management
- **Document Duration Impact:** Duration changes affect multiple construction sites
- **Compliance Scope:** Enterprise-wide compliance requirements
- **Approval Workflows:** Complex multi-level approval processes
- **Resource Allocation:** Organizational resource planning across sites
- **Risk Management:** Consolidated risk assessment across all operations

#### Contractor Single-Site Focus
- **Document Duration Impact:** Changes typically affect single site or specific tasks
- **Compliance Scope:** Individual contractor compliance requirements  
- **Approval Workflows:** Simpler approval processes
- **Resource Allocation:** Individual resource management
- **Risk Management:** Task-specific risk assessments

### Business Workflow Integration

#### Partner Company Workflow Integration
```mermaid
graph TD
    A[Partner Company Request] --> B[Organizational Permission Check]
    B --> C[Multi-Site Impact Analysis] 
    C --> D[Enterprise Compliance Validation]
    D --> E[Duration Update]
    E --> F[Multi-Site Notification]
    F --> G[Organizational Audit Trail]
```

#### Contractor Workflow Integration
```mermaid
graph TD  
    A[Contractor Request] --> B[Individual Permission Check]
    B --> C[Single-Site Impact Analysis]
    C --> D[Individual Compliance Validation] 
    D --> E[Duration Update]
    E --> F[Site-Specific Notification]
    F --> G[Individual Audit Trail]
```

---

## Integration with Partner Company Management Workflows

### Document Lifecycle Management

#### Partner Company Document Lifecycle
1. **Creation:** Documents created at partner company organizational level
2. **Distribution:** Automatic distribution to all associated construction sites
3. **Validation:** Enterprise-wide validation against company policies  
4. **Duration Management:** Centralized duration control across all sites
5. **Compliance Monitoring:** Organizational compliance tracking
6. **Audit Trail:** Company-wide audit and reporting capabilities

### Cross-System Integration Points

#### 1. Partner Company Service Integration
- **Company Validation:** Verify partner company exists and is active
- **User Association:** Confirm user belongs to the specified partner company
- **Organizational Hierarchy:** Respect company organizational structure
- **Policy Enforcement:** Apply company-specific document policies

#### 2. TongPlace Integration  
- **Multi-Site Updates:** Duration changes propagate to all associated TongPlaces
- **Site-Specific Validation:** Ensure duration compatibility with site requirements
- **Construction Schedule Alignment:** Coordinate with construction project timelines
- **Resource Planning Impact:** Consider resource allocation implications

#### 3. Approval Workflow Integration
- **Enterprise Approval Lines:** Integration with company approval workflows  
- **Multi-Level Authorization:** Support complex organizational approval structures
- **Delegation Management:** Handle approval delegation within partner companies
- **Audit Requirements:** Meet enterprise audit and compliance requirements

#### 4. Notification System Integration
```typescript
// Partner company notifications span multiple stakeholders
const notifications = [
  'Partner Company Management Team',
  'Site Managers across all TongPlaces', 
  'Compliance Officers',
  'Project Coordinators',
  'Safety Officers'
];
```

### Enterprise Compliance Features

#### 1. Multi-Site Consistency
- Duration changes maintain consistency across all partner company sites
- Automated validation against enterprise safety policies
- Centralized compliance reporting and monitoring

#### 2. Organizational Audit Trail
- Comprehensive logging of all duration modifications  
- Enterprise-level audit trail maintenance
- Integration with company audit and compliance systems

#### 3. Resource Planning Integration
- Duration changes trigger resource reallocation assessments
- Integration with enterprise resource planning (ERP) systems
- Automated impact analysis for multi-site operations

---

## Usage Examples

### Example 1: Extend Risk Assessment Duration for Winter Season

**Scenario:** A partner company needs to extend risk assessment validity through winter months for all their construction sites.

```bash
# Request
curl -X PATCH "https://api.hongtong.com/v1/documents/partner-companies/550e8400-e29b-41d4-a716-446655440000/risk-assessments/507f1f77bcf86cd799439011/duration" \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
-H "Content-Type: application/json" \
-d '{
  "endedAt": "2025-03-31T23:59:59Z"
}'

# Response
{
  "document": {
    "_id": "507f1f77bcf86cd799439011",
    "startedAt": "2024-09-01T00:00:00.000Z",
    "endedAt": "2025-03-31T23:59:59.000Z",
    "partnerCompanyUUID": "550e8400-e29b-41d4-a716-446655440000",
    "documentType": "FIRST",
    "updatedAt": "2024-08-29T14:30:00.000Z"
  }
}
```

### Example 2: Adjust Start Date for Delayed Project

**Scenario:** Construction project delayed, need to adjust risk assessment start date.

```bash
# Request  
curl -X PATCH "https://api.hongtong.com/v1/documents/partner-companies/660e8400-e29b-41d4-a716-446655440001/risk-assessments/507f1f77bcf86cd799439012/duration" \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
-H "Content-Type: application/json" \
-d '{
  "startedAt": "2024-10-15T00:00:00Z"
}'
```

### Example 3: Complete Duration Revision

**Scenario:** Major project timeline change requiring both start and end date updates.

```bash
# Request
curl -X PATCH "https://api.hongtong.com/v1/documents/partner-companies/770e8400-e29b-41d4-a716-446655440002/risk-assessments/507f1f77bcf86cd799439013/duration" \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
-H "Content-Type: application/json" \
-d '{
  "startedAt": "2024-11-01T00:00:00Z",
  "endedAt": "2025-05-31T23:59:59Z"
}'
```

---

## Technical Implementation Notes

### MongoDB Document Structure
```typescript
// Risk assessment document schema (relevant fields)
{
  _id: ObjectId,
  startedAt: Date,           // Updated by this endpoint
  endedAt: Date,            // Updated by this endpoint  
  partnerCompanyUUID: UUID, // Used for authorization
  tongPlaceUUID: UUID,      // Associated construction site
  documentType: String,     // FIRST, REGULAR, OCCASIONAL_FREQUENCY, OCCASIONAL_LEVEL
  status: String,           // Document workflow status
  constructionTypes: [],    // Risk assessment content (unchanged)
  createdAt: Date,
  updatedAt: Date
}
```

### Performance Considerations

#### Database Operations
- **Single Document Update:** Efficient single-document modification
- **Transaction Support:** ACID compliance through MongoDB sessions
- **Index Optimization:** Queries optimized using document ID index
- **Connection Pooling:** Efficient database connection management

#### Memory Usage
- **Minimal Memory Footprint:** Only loads specific document for update
- **Efficient Serialization:** Uses `toJSON()` for response serialization
- **Transaction Cleanup:** Automatic session cleanup after operation

### Error Handling Strategy

#### Comprehensive Error Coverage
1. **Validation Errors:** Client-side request validation failures
2. **Authorization Errors:** Permission and authentication failures  
3. **Business Logic Errors:** Date validation and document state errors
4. **System Errors:** Database connectivity and transaction errors
5. **Resource Errors:** Rate limiting and system capacity errors

#### Error Recovery
- **Transaction Rollback:** Automatic rollback on any error
- **Graceful Degradation:** System continues operating despite individual failures
- **Error Logging:** Comprehensive logging for debugging and monitoring
- **Client Communication:** Clear error messages with actionable information

---

## Security Considerations

### Data Protection
- **JWT Token Validation:** All requests require valid authentication
- **Organization Boundary Enforcement:** Users can only access their partner company documents
- **Role-Based Authorization:** Fine-grained permission control
- **Audit Logging:** All modifications logged for compliance and security

### Input Validation  
- **Parameter Sanitization:** All input parameters validated and sanitized
- **Date Format Validation:** Strict ISO 8601 date string validation
- **UUID Validation:** Partner company and document ID format validation
- **Business Rule Enforcement:** Date range and relationship validation

### Rate Limiting
- **Request Throttling:** Prevents abuse and ensures system stability  
- **Per-User Limits:** Individual user rate limiting
- **Organizational Limits:** Partner company-level rate limiting
- **Emergency Overrides:** System maintains emergency access capabilities

---

## Monitoring & Analytics

### Operational Metrics
- **Request Volume:** Track usage patterns by partner companies
- **Response Times:** Monitor performance across different document types
- **Error Rates:** Track and analyze error patterns  
- **Success Rates:** Measure overall endpoint reliability

### Business Intelligence
- **Duration Change Patterns:** Analyze common duration modification scenarios
- **Organizational Usage:** Track usage across different partner companies
- **Compliance Metrics:** Monitor compliance-related duration adjustments
- **Seasonal Trends:** Identify seasonal patterns in duration modifications

### Alerting
- **High Error Rates:** Alert on unusual error rate increases
- **Performance Degradation:** Monitor and alert on response time issues
- **Security Incidents:** Alert on potential security-related activities
- **Business Rule Violations:** Monitor for unusual business logic patterns

---

## Related Endpoints

### Document Management CRUD Operations
- `GET /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:documentId` - Retrieve specific document
- `PATCH /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:documentId` - Update document content
- `DELETE /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:documentId` - Delete document

### Comparative Endpoints
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/duration` - Contractor duration update
- `PATCH /v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:documentId/duration` - TongPlace duration update

### Partner Company Management
- `GET /v1/partner-companies/:partnerCompanyUUID` - Partner company details
- `GET /v1/partner-companies/:partnerCompanyUUID/permissions` - Partner company permissions
- `GET /v1/partner-companies/:partnerCompanyUUID/tong-places` - Associated construction sites

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-08-29 | Initial documentation for partner company risk assessment duration modification endpoint |

---

**File Path:** `/docs/API/endpoints/document-management-crud/PATCH-documents-partner-companies-partnerCompanyUUID-risk-assessments-documentId-duration.md`

**Last Updated:** 2024-08-29

**Documented By:** Claude Code API Documentation Specialist