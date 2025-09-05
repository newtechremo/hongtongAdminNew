# Document Management APIs

## Overview

The Document Management system provides comprehensive APIs for managing construction site documents including risk assessments, TBM (Tool Box Meeting) records, and work plan documents. This system is designed specifically for Korean construction sites and supports complex approval workflows, safety compliance, and multi-tenant access control.

## Important Note About API Structure

**This system does not follow traditional REST CRUD patterns**. Instead of generic endpoints like:
- ~~GET /v1/documents~~ 
- ~~POST /v1/documents~~
- ~~PUT /v1/documents/{id}~~
- ~~DELETE /v1/documents/{id}~~

The system uses **specialized, context-aware endpoints** that are organized by:
1. **Document Type** (Risk Assessment, TBM, Work Plan)
2. **User Context** (Contractors, Partner Companies, TongPlaces)
3. **Business Function** (List, Detail, Create, Update, Approve)

## Document Types

### 1. Risk Assessment Documents
Safety risk evaluation documents required for construction activities.

**Subtypes:**
- `first-risk-assessment-document` - Initial safety assessments
- `regular-risk-assessment-document` - Periodic safety evaluations  
- `occasional-risk-assessment-document` - Ad-hoc risk assessments

### 2. TBM Documents
Tool Box Meeting records for daily safety briefings.

**Features:**
- Digital attendance tracking
- Safety topic discussions
- Accident reporting
- Work plan reviews

### 3. Work Plan Documents
Detailed operation planning documents for construction activities.

**Subtypes:**
- `work-plan-for-vehicle-operations-document` - Vehicle and heavy machinery operations

## API Endpoints

### Document Listing Endpoints

| Endpoint | Description | Document Type |
|----------|-------------|---------------|
| `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}` | List risk assessment documents | Risk Assessment |
| `GET /v1/documents/tbm-documents/{tongPlaceUUID}` | List TBM documents | TBM |
| `GET /v1/documents/work-plan-documents/vehicle-operation/{tongPlaceUUID}` | List vehicle operation work plans | Work Plan |

### Document Detail Endpoints

| Endpoint | Description | Document Type |
|----------|-------------|---------------|
| `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}` | Get risk assessment details | Risk Assessment |
| `GET /v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}` | Get TBM document details | TBM |

### Context-Specific Creation Endpoints

| Context | Base Path | Description |
|---------|-----------|-------------|
| Contractors | `/v1/documents/contractors/{contractorUUID}/...` | Contractor-created documents |
| Partner Companies | `/v1/documents/partner-companies/{partnerCompanyUUID}/...` | Partner company documents |
| TongPlaces | `/v1/documents/tong-places/{tongPlaceUUID}/...` | Site-level documents |

## Authentication & Authorization

### Required Authentication
- **JWT Token**: Bearer token required in Authorization header
- **Guards**: `JWTUserGuard`, `RoleGuard`, `HealthStatusCheckGuard`, `EmergencySirenGuard`

### User Roles
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access
- `MANAGER` - Site manager (create, read, update)
- `VIEWER` - Read-only access
- `COMMON_MEMBER` - Basic member access

### Multi-Tenant Access Control
- Users can only access documents from construction sites they have permissions for
- Contractor and partner company filtering applies based on user affiliations
- Role-based field visibility for sensitive information

## Common Query Parameters

### Pagination
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `take` | number | 10 | Items per page (max 100) |

### Filtering
| Parameter | Type | Description |
|-----------|------|-------------|
| `kind` | string | Document type filter |
| `contractorUUID` | UUID | Filter by contractor |
| `partnerCompanyUUID` | UUID | Filter by partner company |
| `workingDay` | ISO Date | Filter by working date |
| `withDeleted` | boolean | Include deleted documents |

### Sorting
| Parameter | Values | Description |
|-----------|--------|-------------|
| `sortKey` | `createdAt`, `workingDay`, `meetingDay` | Sort field |

## Data Structures

### Document Base Structure
```typescript
interface BaseDocument {
  _id: string;              // MongoDB ObjectId
  kind: string;             // Document discriminator
  approveState: string;     // PENDING, APPROVED, REJECTED
  isEnded: boolean;         // Document completion status
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
```

### Approval Workflow
```typescript
interface ApprovalWorkflow {
  approvalLine: {
    _id: string;
    category: string;
    approvers: Array<{
      order: number;
      approver: UserInfo;
      status: string;
      approvedAt?: Date;
      comments?: string;
    }>;
  };
  currentApprovalStep: number;
  finalApprovalStatus: string;
}
```

## Database Architecture

### Primary Storage
- **MongoDB**: Document content, schemas, and business logic
- **MySQL**: User management, construction sites, companies
- **Redis**: Caching and session management

### Collections
- `risk-assessment-documents` - Risk assessment document storage
- `tbm-documents` - TBM meeting records
- `work-plan-for-vehicle-operations-documents` - Work plan documents
- `approval-lines` - Approval workflow configurations

## Error Handling

### Common Error Codes
| Code | Scenario | Response |
|------|----------|----------|
| 400 | Invalid request parameters | Bad Request with validation details |
| 401 | Authentication failure | Unauthorized access message |
| 403 | Insufficient permissions | Forbidden access to resource |
| 404 | Resource not found | Not found message |
| 422 | Validation errors | Unprocessable entity |
| 429 | Rate limit exceeded | Too many requests |
| 500 | Server error | Internal server error |

### Validation Rules
- UUIDs must be valid v4 format
- MongoDB ObjectIds must be valid
- Date parameters must be ISO date strings
- Pagination parameters must be positive integers
- User must have access to specified construction sites

## Performance & Caching

### Caching Strategy
- **Document Lists**: 180-300 second TTL
- **Document Details**: 600-900 second TTL
- **Cache Keys**: Include resource identifiers and query parameters
- **Invalidation**: Triggered on document modifications

### Query Optimization
- MongoDB compound indexes on frequently queried fields
- Aggregation pipeline optimization for complex queries
- Lazy loading for large attachments and related data
- Connection pooling for high-concurrency access

## Security & Compliance

### Data Protection
- **PII Masking**: Personal information masked based on user roles
- **Document Encryption**: S3 server-side encryption for sensitive files
- **Access Logging**: Comprehensive audit trails for all document access

### Compliance Requirements
- **Korean Construction Safety Regulations**: Full compliance support
- **Document Retention**: 5-7 year retention periods
- **Audit Requirements**: Complete change history with user attribution

### Security Measures
- **Input Sanitization**: All parameters validated and sanitized
- **Rate Limiting**: Role-based request limits
- **File Security**: Virus scanning for uploaded attachments
- **CORS**: Restricted to approved domains

## Integration Points

### External Services
- **AWS S3**: Document and image storage
- **Weather API**: Weather data for work planning
- **FCM**: Push notifications for approvals and updates
- **Redis**: Caching and real-time features

### Related Systems
- **Attendance Management**: Integration with worker attendance
- **Equipment Management**: Vehicle and machinery tracking
- **Safety Management**: Incident reporting and follow-up
- **Approval Workflows**: Multi-level document approval

## API Documentation Files

### Core Document Management APIs

1. **[GET /v1/documents/work-plan-documents/guide-data](./GET-work-plan-documents-guide-data.md)**
   - Retrieve work plan guide data for document creation templates

2. **[GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}](./GET-documents-all-risk-assessment-documents-tongPlaceUUID.md)**
   - List risk assessment documents with filtering and pagination

3. **[GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/admin](./GET-documents-all-risk-assessment-documents-tongPlaceUUID-admin.md)**
   - List risk assessment documents with administrative privileges and confirmation data

4. **[GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}](./GET-documents-all-risk-assessment-documents-tongPlaceUUID-detail-documentId.md)**
   - Get detailed risk assessment document information

5. **[GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}/confirm-list](./GET-documents-all-risk-assessment-documents-tongPlaceUUID-detail-documentId-confirm-list.md)**
   - Retrieve confirmation lists for risk assessment documents with date range filtering

6. **[GET /v1/documents/tbm-documents/{tongPlaceUUID}](./GET-documents-tbm-documents-tongPlaceUUID.md)**
   - List TBM documents with filtering and pagination

7. **[GET /v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}](./GET-documents-tbm-documents-tongPlaceUUID-detail-documentId.md)**
   - Get detailed TBM document information

8. **[GET /v1/documents/risk-assessment-meeting-record-documents/{tongPlaceUUID}](./GET-documents-risk-assessment-meeting-record-documents-tongPlaceUUID.md)**
   - List risk assessment meeting record documents with filtering and pagination

9. **[GET /v1/documents/work-plan-documents/vehicle-operation/{tongPlaceUUID}](./GET-documents-work-plan-documents-vehicle-operation-tongPlaceUUID.md)**
   - List vehicle operation work plan documents

10. **[GET /v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data](./GET-organizations-tongPlaceUUID-aggregations-approve-data.md)**
    - Get organizational aggregation data for risk assessment documents

### Organizational Aggregation APIs

11. **[GET /v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data](./GET-documents-tbm-organizations-tongPlaceUUID-aggregations-approve-data.md)**
    - Get organizational aggregation data for TBM documents by contractor and partner company

12. **[GET /v1/documents/risk-assessment-meeting-record-documents/organizations/{tongPlaceUUID}/aggregations/approve-data](./GET-documents-risk-assessment-meeting-record-organizations-tongPlaceUUID-aggregations-approve-data.md)**
    - Get organizational aggregation data for risk assessment meeting records

13. **[GET /v1/documents/work-plan-documents/organizations/{tongPlaceUUID}/aggregations/approve-data](./GET-documents-work-plan-organizations-tongPlaceUUID-aggregations-approve-data.md)**
    - Get organizational aggregation data for work plan documents

### Document Interaction APIs

14. **[PATCH /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}](./PATCH-documents-all-risk-assessment-documents-tongPlaceUUID-confirm-list-documentId.md)**
    - Confirm worker acknowledgment and understanding of risk assessment documents

### File Access APIs

15. **[GET /v1/documents/all-private-files/access-tokens/cognito](./GET-documents-all-private-files-access-tokens-cognito.md)**
    - Generate AWS Cognito identity tokens for secure access to private file resources

## Development Notes

### Creating New Document Types
1. Define MongoDB schema with discriminator
2. Add to `DocumentDiscriminators` array
3. Create specific controller endpoints
4. Implement validation DTOs
5. Add approval workflow configuration

### Adding New Features
1. Follow existing patterns for consistency
2. Implement proper role-based access control
3. Add comprehensive error handling
4. Include audit logging
5. Update API documentation

### Testing Recommendations
1. Test all user role combinations
2. Verify multi-tenant access control
3. Test pagination and filtering edge cases
4. Validate approval workflow state transitions
5. Performance test with large datasets

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-24  
**API Version**: v1  
**Documentation Version**: 1.0