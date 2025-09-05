# DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId

## API Overview

**DELETE** `/v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId`

**Summary**: 시공사 위험성평가, TBM, 작업계획서 삭제(soft remove) API

**Description**: 시공사 위험성평가, TBM, 작업계획서 삭제(soft remove) API. OWNER, CO_OWNER, MANAGER 호출가능.

This endpoint performs soft deletion of contractor risk assessment documents while maintaining audit trails for Korean regulatory compliance requirements. The system preserves document history and enables recovery capabilities through MongoDB's soft delete mechanism.

---

## Authentication & Authorization

### Authentication Required
- **Bearer Token**: Required
- **Guard Chain**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - JWT token validation
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based access control

### Authorization Requirements
**Roles Permitted:**
- `OWNER` (권한 레벨: 4) - Full document management access
- `CO_OWNER` (권한 레벨: 3) - Shared ownership rights
- `MANAGER` (권한 레벨: 2) - Management-level access

**Role Hierarchy**: OWNER > CO_OWNER > MANAGER > COMMON_MEMBER > VIEWER

**Access Control**: Role validation performed against contractor entity with hierarchy strength verification.

---

## Request Specification

### Path Parameters

| Parameter | Type | Required | Validation | Description |
|-----------|------|----------|------------|-------------|
| `contractorUUID` | string | ✅ | UUID v4 | 삭제될 문서 소유한 시공사 UUID |
| `riskAssessmentId` | string | ✅ | MongoDB ObjectId | 삭제될 문서의 _id(ObjectId) |

### Request Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Body
None required for DELETE operation.

---

## Business Logic & Document Lifecycle

### Soft Deletion Implementation

**Why Soft Delete?**
- **Korean Regulatory Compliance**: Construction safety regulations require document retention
- **Audit Trail Preservation**: Legal requirement to maintain deletion history
- **Recovery Capability**: Enables restoration of accidentally deleted documents
- **Compliance Evidence**: Maintains proof of safety document management

**Soft Delete Mechanism:**
```typescript
// Service implementation
const document = await this.riskAssessmentModel
  .findOneAndUpdate(
    {
      _id: params.riskAssessmentId,
      deletedAt: { $exists: false }, // Only non-deleted documents
    },
    {
      $set: { deletedAt: new Date() }, // Mark as deleted with timestamp
    },
    { session, new: true }
  )
  .exec();
```

### Document Types Supported
- **최초 위험성평가문서** (`FirstRiskAssessmentDocument`)
- **수시 위험성평가문서** (`OccasionalRiskAssessmentDocument`)
- **정기 위험성평가문서** (`RegularRiskAssessmentDocument`)
- **TBM 위험성평가문서** (`TBMDocumentSchema`)
- **작업계획서** (`WorkPlanDocument`)

### Transaction Management
- **MongoDB Transaction**: Ensures atomicity of soft delete operation
- **Error Handling**: Comprehensive error handling with rollback capability
- **Session Management**: Maintains data consistency across operation

---

## Response Specification

### Success Response (200 OK)

**Response Structure**: Returns the soft-deleted document with `deletedAt` timestamp

**Response Types** (oneOf schema):
- `CreateFirstAssessmentDocumentSuccessResponse`
- `CreateOccasionalLevelAssessmentDocumentSuccessResponse` 
- `CreateOccasionalFrequencyAssessmentDocumentSuccessResponse`
- `CreateTBMDefaultDocumentSuccessResponse`
- `WorkPlanDocumentBaseResponse`

**Common Response Fields:**
```typescript
{
  _id: string,                    // MongoDB ObjectId
  kind: string,                   // Document type identifier
  contractor: {                   // Contractor information
    uuid: string,
    name: string,
    contractorCoordinated: [number, number] // [longitude, latitude]
  },
  tongPlace: {                    // Construction site information
    uuid: string,
    name: string,
    tongPlaceCoordinated: [number, number]
  },
  startedAt: Date,               // Work period start
  endedAt: Date,                 // Work period end
  isApproved: boolean,           // Approval status
  deletedAt: Date,               // Soft deletion timestamp ⭐
  createdAt: Date,
  updatedAt: Date
}
```

### Error Responses

| Status Code | Error Type | Description | Response Type |
|-------------|------------|-------------|---------------|
| 400 | Bad Request | Document not found or invalid ObjectId | `BadRequestResponse` |
| 401 | Unauthorized | Invalid or missing JWT token | `UnAuthorizationResponse` |
| 403 | Forbidden | Insufficient role permissions | `ForbiddenRequestResponse` |
| 408 | Request Timeout | Operation timeout exceeded | - |
| 409 | Conflict | Document state conflict | `ConflictResponse` |
| 429 | Too Many Requests | Rate limit exceeded | `TooManyRequestResponse` |
| 500 | Internal Server Error | System error during processing | `InternalServerRequestResponse` |
| 503 | Service Unavailable | Temporary system unavailability | `ServiceUnavailableResponse` |

### Detailed Error Scenarios

**400 Bad Request Examples:**
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. not found document by document _id",
  "error": "Bad Request"
}
```

**403 Forbidden Example:**
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다.",
  "error": "Forbidden"
}
```

---

## Audit Trail & Compliance

### Audit Information Preserved
- **Original Document Data**: Complete document structure maintained
- **Deletion Timestamp**: `deletedAt` field records exact deletion time
- **User Context**: JWT token contains deletion actor information
- **Transaction Log**: MongoDB transaction logs provide operation audit trail

### Compliance Features
- **Document Retention**: Soft-deleted documents remain queryable for compliance reporting
- **Recovery Capability**: Documents can be restored by removing `deletedAt` field
- **Legal Evidence**: Audit trail serves as legal evidence of document management
- **Regulatory Alignment**: Meets Korean construction safety document retention requirements

### Recovery Procedures
**Manual Recovery Process:**
```javascript
// Remove deletedAt field to restore document
db.riskassessmentdocuments.updateOne(
  { _id: ObjectId("documentId") },
  { $unset: { deletedAt: 1 } }
)
```

**Administrative Recovery**: Contact system administrators for document restoration

---

## Implementation Examples

### cURL Example
```bash
curl -X DELETE \
  "https://api.hongtong.co.kr/v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/risk-assessments/607f1f77bcf86cd799439011" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### TypeScript Implementation
```typescript
import axios from 'axios';

const deleteRiskAssessment = async (
  contractorUUID: string,
  riskAssessmentId: string,
  token: string
) => {
  try {
    const response = await axios.delete(
      `/v1/documents/contractors/${contractorUUID}/risk-assessments/${riskAssessmentId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('Document soft deleted:', response.data);
    console.log('Deletion timestamp:', response.data.deletedAt);
    return response.data;
  } catch (error) {
    console.error('Deletion failed:', error.response?.data);
    throw error;
  }
};
```

### React Hook Implementation
```typescript
import { useMutation } from 'react-query';

const useDeleteRiskAssessment = () => {
  return useMutation(
    ({ contractorUUID, riskAssessmentId }: DeleteParams) =>
      deleteRiskAssessment(contractorUUID, riskAssessmentId, userToken),
    {
      onSuccess: (data) => {
        toast.success('위험성평가 문서가 삭제되었습니다.');
        // Refresh document list
        queryClient.invalidateQueries(['riskAssessments']);
      },
      onError: (error) => {
        toast.error('문서 삭제 중 오류가 발생했습니다.');
      }
    }
  );
};
```

---

## Integration Considerations

### Frontend Integration Points
- **Document List Refresh**: Update document lists after successful deletion
- **User Feedback**: Display deletion confirmation with recovery options
- **Error Handling**: Provide clear error messages for different failure scenarios
- **Permission Checks**: Validate user permissions before showing delete options

### Backend Integration
- **Query Filtering**: Ensure deleted documents are filtered out of normal queries
- **Reporting Inclusion**: Include soft-deleted documents in compliance reports
- **Backup Procedures**: Include soft-deleted documents in backup strategies
- **Monitoring**: Track deletion patterns for abuse detection

### Database Considerations
- **Index Strategy**: Maintain indexes on `deletedAt` field for query performance
- **Query Performance**: Use `{ deletedAt: { $exists: false } }` for active documents
- **Storage Planning**: Account for soft-deleted documents in storage planning

---

## Security & Best Practices

### Security Measures
- **Role-Based Access**: Strict role validation prevents unauthorized deletions
- **JWT Validation**: Comprehensive token verification and user context validation
- **Transaction Safety**: Atomic operations prevent partial state corruption
- **Audit Logging**: Complete operation logging for security monitoring

### Best Practices
- **Confirmation Dialogs**: Implement user confirmation before deletion
- **Recovery Documentation**: Maintain clear recovery procedures
- **Regular Audits**: Periodic review of deletion patterns and compliance
- **Training**: Ensure users understand soft deletion vs permanent removal

### Monitoring & Alerts
- **Deletion Frequency**: Monitor unusual deletion activity
- **Role Usage**: Track which roles perform deletions most frequently
- **Error Patterns**: Monitor for systematic deletion failures
- **Compliance Reports**: Regular reporting on document retention compliance

---

## Related Endpoints

### Document Recovery
- **Manual Recovery**: Direct database operation (admin only)
- **Bulk Recovery**: Batch restoration procedures for data recovery scenarios

### Document Querying
- **Active Documents**: `GET /v1/documents/contractors/:contractorUUID/risk-assessments`
- **All Documents**: Admin endpoints including soft-deleted documents
- **Audit Reports**: Compliance reporting including deletion history

### Permission Management
- **Role Management**: `PATCH /v1/contractor-permissions/manage/:contractorUUID`
- **Permission Profiles**: `GET /v1/contractors/:contractorUUID/permission-profiles/me`

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-Q4 | Initial implementation with soft delete |
| 1.1.0 | 2025-Q1 | Enhanced audit trail and compliance features |

---

## Support & Documentation

### Technical Support
- **API Documentation**: This comprehensive guide
- **Integration Support**: Development team assistance for implementation
- **Compliance Guidance**: Legal team consultation for regulatory requirements

### Additional Resources
- **MongoDB Soft Delete Patterns**: Database design documentation
- **Korean Compliance Requirements**: Legal requirements documentation  
- **Recovery Procedures**: Step-by-step restoration guides

---

*This API endpoint is part of the HongTong Construction Safety Management System, designed to meet Korean construction industry regulatory requirements while providing robust document lifecycle management capabilities.*