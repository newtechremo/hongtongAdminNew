# POST /safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes

## Business Context
This API endpoint manages critical audit trail notes for safety education documents across Korean construction sites. It serves as the foundation for regulatory compliance with KOSHA (Korea Occupational Safety and Health Agency) and MOEL (Ministry of Employment and Labor) by enabling comprehensive note tracking and safety education documentation workflows.

**Critical Use Cases:**
- Document safety education observations and compliance notes
- Create audit trails for regulatory inspections and reporting
- Record safety education reviewer comments and feedback
- Maintain chronological documentation for safety education processes
- Support multi-stakeholder safety education review workflows across 625,000+ construction workers

## Technical Implementation

**HTTP Method:** POST  
**Endpoint:** `/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes`  
**Content-Type:** `application/json`

### Security Framework
- **Authentication Guards:** 
  - `HealthStatusCheckGuard` - System health verification before note creation
  - `JWTUserGuard` - User authentication and token validation
  - `EmergencySirenGuard` - Emergency state verification and blocking
  - `RoleGuard` - Role-based access control with organizational hierarchy
- **Access Control:** OWNER, CO_OWNER, MANAGER roles with hierarchical validation
- **Emergency Integration:** Blocked during active emergency situations for safety-critical operations
- **Author Tracking:** Automatic author identification from JWT token with audit trail

### Request Parameters

#### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `safetyEducationId` | string (MongoDB ObjectId) | ✅ | Unique identifier of the safety education document |
| `tongPlaceUUID` | string (UUID v4) | ✅ | Construction site unique identifier |

#### Request Body (JSON)
| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `text` | string | ✅ | 1-1000 characters (DESCRIPTION_LENGTH_CONSTANT) | Note content for safety education documentation |

**Validation Rules:**
- **Text Length:** Minimum 1 character, maximum 1000 characters
- **Content Validation:** Required text field with safety education context validation
- **Author Identification:** Automatic author UUID assignment from authenticated user token

### Business Logic Implementation

#### Pre-Processing Validation
1. **Safety Education Verification:** Validates safetyEducationId exists and is accessible to requesting user
2. **Construction Site Authorization:** Verifies tongPlaceUUID permissions within user's organizational scope
3. **User Authentication:** Confirms authenticated user has appropriate role permissions
4. **Text Content Validation:** Ensures note content meets length and format requirements

#### Note Creation Workflow
```javascript
// Automatic author assignment from JWT token
const requester = req.decodedToken.user.user;
const paramsDto = new AddNoteItemDto();
paramsDto.safetyEducationId = params.safetyEducationId;
paramsDto.authorUUID = requester.uuid; // Automatic author identification
paramsDto.text = body.text;
```

#### Database Transaction Management
- **Transaction Scope:** MongoDB document operations with MySQL coordination
- **Atomicity:** Note addition with safety education document updates
- **Audit Trail:** Timestamped note creation with author tracking
- **Performance:** Optimized MongoDB operations for note collection management

### Response Schema

#### Success Response (200 OK)
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174001",
  "educationDate": "2024-01-15T09:00:00.000Z",
  "safetyEducationMetaData": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174002",
      "title": "작업안전교육",
      "category": "GENERAL_SAFETY"
    }
  ],
  "notes": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "authorUUID": "123e4567-e89b-12d3-a456-426614174003",
      "authorName": "김안전",
      "text": "안전교육 이수 확인 완료. 모든 참가자가 교육 내용을 충분히 이해하였음.",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "attachments": [],
  "safetyEducationImages": [],
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

#### Error Responses

**400 Bad Request - Invalid Request Data**
```json
{
  "statusCode": 400,
  "message": "요청이 올바르지 않습니다. text field is required",
  "error": "Bad Request"
}
```

**401 Unauthorized - Authentication Failed**
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 요청입니다.",
  "error": "Unauthorized"
}
```

**403 Forbidden - Role/Permission Denied**
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다.",
  "error": "Forbidden"
}
```

**404 Not Found - Safety Education Not Found**
```json
{
  "statusCode": 404,
  "message": "안전교육 문서를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

**422 Unprocessable Entity - Text Length Validation**
```json
{
  "statusCode": 422,
  "message": "비고 내용은 1자 이상 1000자 이하여야 합니다.",
  "error": "Unprocessable Entity"
}
```

## Data Flow Architecture

### Multi-Database Operations
1. **MySQL Operations:**
   - User authentication and role verification
   - Construction site and organizational hierarchy validation
   - Author profile information retrieval

2. **MongoDB Operations:**
   - Safety education document retrieval and validation
   - Note creation with embedded document structure
   - Document update with new note information
   - Audit trail maintenance with timestamped entries

### Performance Optimizations
- **Document Retrieval:** Optimized MongoDB queries with indexed safety education ID
- **Author Resolution:** Cached user profile information for note attribution
- **Transaction Coordination:** Efficient MongoDB session management for note creation
- **Validation Pipeline:** Pre-validation to minimize database operations on invalid requests

## Regulatory Compliance Features

### KOSHA Compliance Integration
- **Documentation Trail:** Complete audit trail for safety education note management
- **Inspector Access:** Structured note format for regulatory inspection support
- **Compliance Verification:** Note-based evidence for safety education completion
- **Regulatory Reporting:** Formatted note data for KOSHA compliance reporting

### MOEL Integration
- **Worker Safety Documentation:** Individual and organizational safety education notes
- **Inspection Support:** Ready access to safety education review documentation
- **Compliance Evidence:** Note-based proof of safety education oversight and review
- **Audit Trail Management:** Comprehensive documentation for MOEL compliance verification

## Integration Points

### Emergency Protocol Integration
- **Emergency State Blocking:** Prevents note creation during active emergency situations
- **Priority Operations:** Emergency responders bypass note creation workflows during crisis
- **System Health Dependencies:** Coordinated emergency state management across platform

### Construction Site Management
- **Multi-Organizational Notes:** Support for complex contractor and partner company hierarchies
- **Site-Specific Documentation:** Construction site-specific note management and access control
- **Workflow Integration:** Integration with approval, confirmation, and document management workflows

### User Management Integration
- **Author Attribution:** Automatic author identification with user profile integration
- **Role-Based Access:** Notes creation limited by organizational role and hierarchy
- **User Profile Enrichment:** Note display with author name and organizational context

## Example Usage

### cURL Example
```bash
curl -X POST \
  'https://api.hongtong.kr/safety-educations/document/507f1f77bcf86cd799439011/tong-places/123e4567-e89b-12d3-a456-426614174000/notes' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "text": "안전교육 이수 확인 완료. 모든 참가자가 교육 내용을 충분히 이해하였음."
  }'
```

### JavaScript Example
```javascript
const response = await fetch(`/safety-educations/document/${safetyEducationId}/tong-places/${tongPlaceUUID}/notes`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    text: '안전교육 이수 확인 완료. 모든 참가자가 교육 내용을 충분히 이해하였음.'
  })
});

const safetyEducationWithNotes = await response.json();
```

### TypeScript Example with Validation
```typescript
interface SafetyEducationNoteRequest {
  text: string; // 1-1000 characters
}

interface SafetyEducationNoteResponse {
  _id: string;
  tongPlaceUUID: string;
  contractorUUID: string;
  notes: Array<{
    _id: string;
    authorUUID: string;
    authorName: string;
    text: string;
    createdAt: string;
  }>;
  // ... other safety education properties
}

const createSafetyEducationNote = async (
  safetyEducationId: string,
  tongPlaceUUID: string,
  noteData: SafetyEducationNoteRequest
): Promise<SafetyEducationNoteResponse> => {
  const response = await fetch(
    `/safety-educations/document/${safetyEducationId}/tong-places/${tongPlaceUUID}/notes`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(noteData)
    }
  );
  
  if (!response.ok) {
    throw new Error(`Note creation failed: ${response.statusText}`);
  }
  
  return response.json();
};
```

## Business Impact
- **Regulatory Compliance:** Essential for KOSHA and MOEL safety education audit trail requirements
- **Documentation Management:** Maintains comprehensive safety education review and oversight notes
- **Multi-Stakeholder Coordination:** Enables complex organizational safety education review workflows
- **Emergency Integration:** Supports platform-wide emergency response protocols with safety documentation
- **Audit Trail Excellence:** Provides detailed, timestamped documentation for 625,000+ construction worker safety education processes
- **Quality Assurance:** Supports safety education quality review and continuous improvement processes