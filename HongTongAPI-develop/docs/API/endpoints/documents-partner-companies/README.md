# Partner Companies Document Management API

## Module Overview

The Partner Companies Document Management module handles comprehensive document management for partner construction companies within the HongTong platform. This module provides capabilities for creating, managing, and tracking various types of documents including risk assessments, TBM (Toolbox Meeting) documents, work plans, and meeting records specifically for partner companies.

## Architecture

### Controller
- **File**: `/src/handler/documents/documents-partner-companies.controller.ts`
- **Route Base**: `/v1/documents/partner-companies`
- **Total Endpoints**: 46

### Key Dependencies
- **DocumentsService**: Core document management operations
- **RiskCategoriesService**: Risk category and assessment management
- **PartnerCompaniesService**: Partner company validation and operations
- **ApprovalLinesService**: Document approval workflow management
- **MulterService**: File upload and management

### Authentication & Authorization
- **Primary Guard**: `JWTUserGuard` - Requires valid JWT token
- **Role-Based Access**: `RoleGuard` with hierarchical permissions
- **Role Types**: `OWNER`, `CO_OWNER`, `MANAGER`
- **Hierarchy**: Partner Company (strength: 1) vs Contractor (strength: 0)

### Database Architecture
- **Primary Database**: MySQL (TypeORM)
- **Document Storage**: MongoDB (Mongoose)
- **File Storage**: AWS S3
- **Transactional Operations**: All document operations use database transactions

## Document Types

### Risk Assessment Documents
1. **First Risk Assessment** - Initial risk evaluation for partner companies
2. **Regular Risk Assessment** - Periodic risk evaluations
3. **Occasional Risk Assessments** - Event-driven assessments (risk-level and frequency modes)

### TBM Documents
- **TBM Assessments** - Toolbox meeting documents with image support
- **TBM Management** - Update, add/remove images, accidents, and notes

### Work Plan Documents
- **Vehicle Operation Work Plans** - Construction vehicle operation planning with certification management

### Meeting Records
- **Risk Assessment Meeting Records** - Documentation of risk assessment meetings

### Risk Categories
- **Major Risk Categories** - Primary risk classification
- **Sub Risk Categories** - Detailed risk subcategorization

## Permission Model

### Hierarchical Access Control
```
Contractor Level (strength: 0)
├── OWNER: Full access to all partner company documents
├── CO_OWNER: Management access to partner company documents
└── MANAGER: Limited management access

Partner Company Level (strength: 1)
├── OWNER: Full access to own company documents
├── CO_OWNER: Management access to own company documents
└── MANAGER: Limited access to own company documents
```

### Cross-Company Operations
- Partner companies can create documents associated with contractor's TongPlaces
- Approval workflows span across company boundaries
- Document sharing follows hierarchical permission model

## File Management

### Supported File Types
- **Images**: TBM images, certification images, take action result images
- **Documents**: PDF, DOC, Excel files for various document types
- **Attachments**: General purpose file attachments

### File Size Limits
- **Individual Files**: Based on file type and context
- **Total Attachments**: 20MB combined limit
- **Image Arrays**: Specific limits per document type

### Storage Structure
```
S3 Bucket Structure:
├── partner-companies/
│   ├── {partnerCompanyUUID}/
│   │   ├── risk-assessments/
│   │   ├── tbm-documents/
│   │   ├── work-plans/
│   │   └── meeting-records/
```

## Business Logic

### Document Lifecycle
1. **Creation** - Document created with initial data
2. **File Upload** - Associated files uploaded to S3
3. **Approval** - Document routed through approval workflow
4. **Completion** - Document marked as completed
5. **Archive** - Historical document preservation

### Integration Points
- **Attendance System** - Links with worker attendance records
- **FCM Notifications** - Real-time document status updates
- **Approval Workflows** - Multi-step approval processes
- **Template Management** - Document templates and standardization

## Error Handling

### Standard HTTP Status Codes
- `200` - Success
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid token)
- `403` - Forbidden (insufficient permissions)
- `408` - Request Timeout (operation timeout)
- `409` - Conflict (duplicate resources)
- `429` - Too Many Requests (rate limiting)
- `500` - Internal Server Error
- `503` - Service Unavailable (temporary issues)

### Transaction Management
All document operations are wrapped in database transactions to ensure data consistency across MySQL and MongoDB operations.

## Performance Considerations

### Caching Strategy
- Risk categories cached for frequent access
- Partner company permissions cached
- Template data cached to reduce database queries

### File Processing
- Asynchronous file upload processing
- Image optimization for TBM and certification images
- Background processing for large file operations

### Database Optimization
- Indexed queries for document searches
- Optimized aggregation pipelines for MongoDB operations
- Connection pooling for high-concurrency scenarios

## Compliance & Audit

### Audit Trail
- All document operations logged
- User actions tracked with timestamps
- Document version history maintained

### Data Privacy
- File access permissions enforced
- Personal data handling compliance
- Secure file deletion processes

## Development Notes

### Testing Considerations
- Mock file uploads for unit tests
- Transaction rollback for test cleanup
- Integration tests for approval workflows

### Migration Support
- Document schema versioning
- Backward compatibility maintenance
- Data migration utilities for schema changes