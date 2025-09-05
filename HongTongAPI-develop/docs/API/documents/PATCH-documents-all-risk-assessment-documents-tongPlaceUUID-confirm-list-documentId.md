# PATCH /v1/documents/all-risk-assessment-documents/:tongPlaceUUID/confirm-list/:documentId

## Overview
Updates document confirmation status by adding a user to the confirmed list for risk assessment documents. This endpoint handles the confirmation workflow for risk assessment documents, managing both confirmed and unconfirmed user lists with proper attendance validation.

## Endpoint Details
- **URL**: `/v1/documents/all-risk-assessment-documents/:tongPlaceUUID/confirm-list/:documentId`
- **Method**: `PATCH`
- **Controller**: `DocumentsController.ConfirmAssessmentDocument`
- **Service Method**: `CheckDocumentsService.addCheckUserInConfirmedListWithAttendance`

## Authentication & Authorization
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - JWT token validation
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based access control
- **Required Roles**: Owner, Co-Owner, Manager
- **Permission Requirements**: User must have access to the specified TongPlace

## Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID v4) | Yes | Construction site identifier |
| documentId | string (ObjectId) | Yes | Risk assessment document identifier |

## Request Body
```typescript
interface ConfirmDocumentBodyDto {
  checkWorkingDate: string;  // ISO date string for confirmation date
  userUUID?: string;         // Optional user UUID (for TBM/safety education only)
}
```

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| checkWorkingDate | string (ISO Date) | Yes | Date when document confirmation occurs | Valid ISO date string |
| userUUID | string (UUID v4) | No | Target user for confirmation (TBM/Safety Education only) | Valid UUID v4 |

**Important Note**: For risk assessment documents, the `userUUID` field should NOT be provided. The confirming user is determined from the JWT token. This field is only used for TBM and safety education confirmations.

## Business Logic

### Document Confirmation Workflow
1. **User Authentication**: Extracts user information from JWT token
2. **Document Validation**: Verifies the target document exists and determines its type
3. **Attendance Verification**: Validates user attended on the specified confirmation date
4. **Organization Type Detection**: Determines if user is contractor or partner company employee
5. **Confirmation Processing**: Adds user to confirmed list with proper attendance context
6. **Response Generation**: Returns updated confirmed and unconfirmed lists

### Risk Assessment Meeting Record Integration
When confirming risk assessment documents that have associated meeting records:
- The `checkWorkingDate` is automatically overridden with the meeting record's `meetingDay`
- Ensures confirmation alignment with official meeting dates
- Maintains consistency between documents and meeting records

### Attendance Validation Process
The system performs strict attendance validation before allowing confirmation:

**For Contractor Employees:**
```typescript
// Validates both TongPlace attendance and contractor-specific attendance
const tongPlaceAttendance = await findOneTongPlaceAttendanceForConfirmDocument({
  userUUID, tongPlaceUUID, attendanceApproved: true, targetDay: checkWorkingDate
});
const contractorAttendance = await findOneContractorAttendanceForConfirmDocument({
  userUUID, contractorUUID, tongPlaceUUID, attendanceApproved: true, targetDay
});
```

**For Partner Company Employees:**
```typescript
// Validates both TongPlace attendance and partner company-specific attendance  
const tongPlaceAttendance = await findOneTongPlaceAttendanceForConfirmDocument({
  userUUID, tongPlaceUUID, attendanceApproved: true, targetDay: checkWorkingDate
});
const partnerCompanyAttendance = await findOnePartnerCompanyAttendanceForConfirmDocument({
  userUUID, partnerCompanyUUID, tongPlaceUUID, attendanceApproved: true, targetDay
});
```

### Confirmation List Management
The endpoint manages two complementary document lists:

**Confirmed List (`RiskAssessmentConfirmedListDocument`)**:
- Contains users who have confirmed the document
- Includes attendance information and confirmation timestamps
- Limited by `RISK_ASSESSMENT_CONFIRM_LIST_LENGTH` constant
- Indexed by `checkWorkingDate` and `document` for efficient queries

**Unconfirmed List (`RiskAssessmentUnConfirmedListDocument`)**:
- Initially populated with all eligible users
- Users are moved from unconfirmed to confirmed upon successful confirmation
- Empty after confirmation as users are transferred to confirmed list

## Response Format

### Success Response (200)
```typescript
interface ConfirmAssessmentDocumentResponse {
  riskAssessmentConfirmedList: RiskAssessmentConfirmedListDocument;
  riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListDocument;
}

interface RiskAssessmentConfirmedListDocument {
  _id: string;
  checkWorkingDate: Date;
  confirmedUserList: RiskAssessmentCheckUserDocument[];
  count: number;
  document: string; // ObjectId reference
  onModel: string;  // Document type discriminator
  createdAt: Date;
  updatedAt: Date;
}

interface RiskAssessmentUnConfirmedListDocument {
  checkWorkingDate: Date;
  unConfirmedUserList: any[];
  count: number;
  document: string;
}
```

### Example Response
```json
{
  "riskAssessmentConfirmedList": {
    "_id": "confirmed-list-id-123",
    "checkWorkingDate": "2024-01-15T00:00:00.000Z",
    "confirmedUserList": [
      {
        "user": {
          "uuid": "user-uuid-456",
          "name": "김현장",
          "phoneNumber": "010-1234-5678"
        },
        "attendance": {
          "uuid": "attendance-uuid-789",
          "attendanceApproved": true,
          "attendanceDateLocal": "2024-01-15"
        },
        "attendanceInfo": {
          "uuid": "info-uuid-101",
          "workingStartedAt": "2024-01-15T08:00:00.000Z",
          "workingEndedAt": "2024-01-15T17:00:00.000Z"
        },
        "confirmedAt": "2024-01-15T09:30:00.000Z"
      }
    ],
    "count": 1,
    "document": "document-id-abc",
    "onModel": "riskassessmentdocuments",
    "createdAt": "2024-01-15T09:30:00.000Z",
    "updatedAt": "2024-01-15T09:30:00.000Z"
  },
  "riskAssessmentUnConfirmedList": {
    "checkWorkingDate": "2024-01-15T00:00:00.000Z",
    "unConfirmedUserList": [],
    "count": 0,
    "document": "document-id-abc"
  }
}
```

## Error Responses

### 400 Bad Request - Missing Attendance
```json
{
  "message": "잘못된 요청입니다 not found attendance for confirm"
}
```
**Cause**: User did not attend on the specified confirmation date

### 400 Bad Request - Missing Confirm List
```json
{
  "message": "잘못된 요청입니다 not exist risk assessment meeting record confirm init data"
}
```
**Cause**: No initialized confirmation list exists for the document and date

### 401 Unauthorized
```json
{
  "message": "인증되지 않은 요청입니다"
}
```
**Cause**: Invalid or missing JWT token

### 403 Forbidden
```json
{
  "message": "권한이 없습니다"
}
```
**Cause**: User lacks permissions to confirm documents in the specified TongPlace

### 404 Not Found
**Cause**: Document with specified `documentId` does not exist

### 408 Request Timeout
**Cause**: Database transaction timeout during confirmation processing

### 409 Conflict
**Cause**: Concurrent confirmation attempts or data integrity issues

## Database Operations

### Transaction Management
- Uses `executeQueryAndOperationWithTransaction` for atomic operations
- Ensures data consistency between MySQL attendance records and MongoDB document confirmations
- Implements proper rollback mechanisms for failed confirmations

### MongoDB Operations
- **Find Operations**: Locates existing confirmation lists and document records
- **Update Operations**: Adds users to confirmed lists with attendance context
- **Index Usage**: Utilizes compound indexes on `checkWorkingDate` and `document` fields

### MySQL Attendance Queries
- **TongPlace Attendance**: Validates basic site attendance
- **Organization Attendance**: Confirms contractor or partner company specific attendance
- **Attendance Info**: Retrieves detailed work schedule information

## Security Considerations

### Attendance-Based Authorization
- Prevents document confirmation by users not present on site
- Validates both organizational and site-level attendance requirements
- Ensures only authorized personnel can confirm safety documents

### Token-Based User Identification
- For risk assessment confirmations, user identity derived from JWT token
- Prevents impersonation and unauthorized confirmations
- Maintains audit trail of who performed confirmations

### Data Integrity Validation
- Validates document exists and is accessible to confirming user
- Ensures confirmation date aligns with document workflow requirements
- Prevents duplicate confirmations through unique constraints

## Construction Workflow Context

### Safety Compliance Integration
This endpoint is critical for construction safety compliance workflows:

**Risk Assessment Workflow**:
- Workers must confirm they have reviewed and understand risk assessments
- Confirmations are tied to actual work attendance to ensure relevance
- Creates legally compliant audit trail for safety document acknowledgment

**Meeting Record Synchronization**:
- Automatically aligns confirmations with official safety meeting dates
- Ensures consistency between meeting attendance and document acknowledgment
- Supports regulatory requirements for safety meeting documentation

### Multi-Organizational Coordination
- Handles confirmations from both contractor and partner company employees
- Maintains separate attendance validation paths for different organization types
- Supports complex construction project organizational structures

## Usage Examples

### Standard Risk Assessment Confirmation
```bash
curl -X PATCH \
  'https://api.hyeonjang-tong.com/v1/documents/all-risk-assessment-documents/tongplace-123/confirm-list/document-456' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json' \
  -d '{
    "checkWorkingDate": "2024-01-15T00:00:00.000Z"
  }'
```

### TBM Document Confirmation (with specific user)
```bash
curl -X PATCH \
  'https://api.hyeonjang-tong.com/v1/documents/all-risk-assessment-documents/tongplace-123/confirm-list/tbm-document-789' \
  -H 'Authorization: Bearer <manager-jwt-token>' \
  -H 'Content-Type: application/json' \
  -d '{
    "checkWorkingDate": "2024-01-15T00:00:00.000Z",
    "userUUID": "worker-uuid-101"
  }'
```

## Related Endpoints
- `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID/detail/:documentId/confirm-list` - Retrieve confirmation lists
- `GET /v1/documents/organizations/:tongPlaceUUID/aggregations/approve-data` - Document approval aggregations
- `POST /v1/documents/risk-assessment-documents` - Create risk assessment documents
- `GET /v1/attendances/tong-places/:tongPlaceUUID/users/:userUUID` - Attendance verification

## Performance Considerations

### Caching Strategy
- Frequently accessed attendance records are cached to reduce query overhead
- Document confirmation lists utilize MongoDB's native caching mechanisms
- User permission data cached to minimize authentication overhead

### Batch Processing
- Large confirmation operations can be batched to improve performance
- Transaction boundaries optimized to minimize lock contention
- Asynchronous processing for non-critical confirmation notifications

### Index Optimization
- Compound indexes on confirmation lists support efficient queries
- Attendance table indexes optimized for confirmation date lookups
- Regular index maintenance ensures consistent query performance