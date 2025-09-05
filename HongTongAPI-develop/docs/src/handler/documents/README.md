# Documents Module Documentation

## Overview

The Documents module is a critical P1 component that manages construction safety-related documents in the HongTong system. It provides comprehensive document lifecycle management for risk assessments, Tool Box Meeting (TBM) records, work plans, and meeting minutes with integrated approval workflows and confirmation tracking.

## Business Purpose

This module serves as the core document management system for construction safety compliance, enabling:

- **Risk Assessment Management**: Systematic evaluation and documentation of workplace hazards
- **Safety Compliance**: Meeting legal requirements for construction site safety documentation
- **Workflow Automation**: Streamlined approval processes for safety documents
- **Worker Awareness**: Mandatory document confirmation tracking to ensure safety awareness
- **Audit Trail**: Complete documentation history for regulatory compliance

## Technical Architecture

### Module Structure

```
documents/
├── documents.module.ts                    # Main NestJS module
├── documents.controller.ts                # Base document operations
├── documents-contractors.controller.ts    # Contractor-specific operations
├── documents-partner-companies.controller.ts # Partner company operations
├── documents-tong-places.controller.ts    # Construction site operations
├── documents.service.ts                   # Core business logic
├── documents.provider.ts                  # Database providers
├── check-documents.service.ts             # Confirmation tracking
├── documents-fcm.service.ts               # Push notifications
├── entities/                              # MySQL entities
│   ├── document.entity.ts                # Basic document entity
│   └── document-approval.entity.ts       # Document approval tracking
├── schemas/                               # MongoDB schemas (26 files)
│   ├── risk-assessment-document.schema.ts # Risk assessment documents
│   ├── tbm-document.schema.ts            # TBM documents
│   ├── work-plan-for-vehicle-operation-document.schema.ts # Work plans
│   └── meeting-record-document.schema.ts # Meeting records
├── dto/                                   # Data transfer objects (45 files)
├── responses/                             # API response types (14 files)
├── templates/                             # Document templates
├── utils/                                 # Utility functions
├── constants/                             # Module constants
└── enum/                                  # Enumerations
```

### Dual Database Architecture

**MySQL (TypeORM)**
- **DocumentEntity**: Basic document metadata and relationships
- **DocumentApprovalEntity**: Approval workflow tracking
- Used for: Relational data, user associations, basic document properties

**MongoDB (Mongoose)**
- **Complex Document Schemas**: Full document content and structure
- **Embedded Data**: Risk assessments, approval details, file references
- Used for: Document content, complex nested data, file metadata

## Core Business Domains

### 1. Document Types

#### Risk Assessment Documents
**Purpose**: Systematic workplace hazard evaluation and mitigation planning

**Types**:
- **첫회 (First-time)**: Initial risk assessment for new work activities
- **정기 (Regular)**: Periodic scheduled assessments
- **수시 (Occasional)**: Ad-hoc assessments for changing conditions
- **상시 (All-time)**: Continuous monitoring assessments

**Key Components**:
- Construction type categorization (Major → Sub → Risk Factors → Countermeasures)
- Risk level assessment (HIGH/MIDDLE/LOW priority scoring)
- Risk assessment modes (frequency-based vs. level-based)
- Associated work periods and locations

#### TBM (Tool Box Meeting) Documents
**Purpose**: Daily safety briefings and hazard awareness sessions

**Features**:
- Daily work task descriptions
- Identified risk factors and safety measures
- Safety images and visual documentation
- Near-miss incident reporting (아차사고)
- Integration with source risk assessments

#### Work Plan Documents
**Purpose**: Equipment operation planning and safety coordination

**Components**:
- Equipment/vehicle operation plans
- Operator and flagger assignments
- Preliminary site research
- Safety checklists and procedures
- Work location specifications

#### Meeting Record Documents
**Purpose**: Documentation of safety meetings and decisions

**Content**:
- Meeting attendance tracking
- Discussion topics and decisions
- Action items and responsibilities
- File attachments and supporting materials

### 2. Approval Workflow System

#### Approval Lines
- **Multi-level Approval**: Sequential approver confirmation
- **Role-based Routing**: Approval routing based on user roles
- **Status Tracking**: Real-time approval progress monitoring
- **Notification Integration**: Automatic notifications for pending approvals

#### Approval Rules
- All risk assessment documents require approval
- Approval sequence configurable per document type
- Approval can be delegated or reassigned
- Historical approval tracking for audit purposes

### 3. Confirmation System

#### User Confirmation Tracking
- **Mandatory Reading**: Workers must confirm document review
- **Attendance Integration**: Confirmation lists generated from attendance data
- **Daily Requirements**: Daily confirmation for active documents
- **Status Monitoring**: Real-time confirmation status tracking

#### Confirmation Rules
- Workers present on-site must confirm relevant documents
- Confirmation deadlines based on document publication
- Multiple confirmation cycles for updated documents
- Automatic reminder notifications

## Key Services

### DocumentsService (`documents.service.ts`)

**Primary Responsibilities**:
- Document CRUD operations across all document types
- Approval workflow management and processing
- File upload and attachment handling
- Document status transitions and validation
- Integration with TongPlace, Contractor, and Partner Company data

**Key Methods**:
- `createRiskAssessmentDocument()`: Risk assessment creation with validation
- `createTBMDocument()`: Daily TBM document generation
- `approveDocument()`: Document approval processing
- `uploadDocumentFiles()`: File attachment management
- `findDocumentsWithFilter()`: Advanced document querying

### CheckDocumentsService (`check-documents.service.ts`)

**Primary Responsibilities**:
- User confirmation tracking and management
- Attendance-based confirmation list generation
- Confirmation status reporting and analytics
- Automated reminder processing

**Key Methods**:
- `generateConfirmationLists()`: Create confirmation requirements
- `trackUserConfirmation()`: Record user document confirmations
- `getConfirmationStatus()`: Status reporting for documents
- `sendConfirmationReminders()`: Automated reminder system

### Documents FCM Service (`documents-fcm.service.ts`)

**Primary Responsibilities**:
- Push notification management for document events
- Approval workflow notifications
- Confirmation reminder notifications
- Real-time status update notifications

## Integration Points

### TongPlaces Integration
- **Site-specific Documents**: Documents associated with construction sites
- **Multi-site Support**: Documents can span multiple construction sites
- **Attendance Integration**: Worker presence drives confirmation requirements
- **Time Zone Handling**: Multi-timezone support for distributed sites

### Contractors & Partner Companies Integration
- **Hierarchical Document Access**: Role-based document visibility
- **Company-specific Workflows**: Different approval processes per company type
- **Permission Profiles**: Fine-grained access control
- **Cross-company Collaboration**: Shared documents between companies

### File Management Integration
- **AWS S3 Storage**: Distributed file storage and retrieval
- **File Type Validation**: Supported formats and size restrictions
- **Image Processing**: Automatic image optimization and resizing
- **File Versioning**: Version control for document attachments

### Attendances System Integration
- **Automatic Lists**: Confirmation lists from attendance data
- **Worker Tracking**: Document confirmation tied to site presence
- **Multi-company Support**: Complex company relationship handling
- **Time-based Rules**: Confirmation requirements based on work schedules

## Risk Assessment Framework

### Risk Categorization Hierarchy
```
Major Risk Categories
├── Sub Risk Categories
│   ├── Risk Factor Categories
│   │   └── Counter Measure Categories
│   └── Risk Assessment Levels (HIGH/MIDDLE/LOW)
└── Risk Level Modes
    ├── Frequency-Intensity Based (빈도강도)
    └── Risk Level Based (상중하)
```

### Risk Assessment Process
1. **Construction Type Selection**: Choose appropriate risk categories
2. **Risk Factor Identification**: Identify specific workplace hazards
3. **Risk Level Assessment**: Evaluate probability and severity
4. **Countermeasure Planning**: Define mitigation strategies
5. **Approval Workflow**: Submit for management approval
6. **Implementation Tracking**: Monitor countermeasure effectiveness

## Technical Implementation Details

### Data Access Patterns

#### Repository Pattern (MySQL)
```typescript
@Inject(DOCUMENTS_REPOSITORY)
private documentsRepository: Repository<Document>
```
- Basic document metadata operations
- User relationship management
- Approval status tracking

#### MongoDB Model Pattern
```typescript
@Inject(RiskAssessmentDocumentSchema.getModelInjectName())
private riskAssessmentDocumentModel: Model<RiskAssessmentDocumentDocument>
```
- Complex document content operations
- Embedded data management
- Advanced querying capabilities

### File Management

#### Upload Processing
```typescript
@UseInterceptors(FilesInterceptor('files', 10))
async uploadFiles(@UploadedFiles() files: Express.Multer.File[])
```
- Multi-file upload support
- File type and size validation
- S3 integration for storage

#### File Organization
- Document-specific file categorization
- Automatic file naming and organization
- File access permission management
- File deletion and cleanup processes

### Notification System

#### FCM Integration
```typescript
async sendDocumentNotification(
  tokens: string[],
  title: string,
  body: string,
  data: NotificationData
)
```
- Real-time push notifications
- Targeted user messaging
- Notification history tracking
- Cross-platform support

## Business Rules & Constraints

### Document Creation Rules
1. **Author Validation**: Only authorized users can create documents
2. **Site Association**: Documents must be associated with valid construction sites
3. **Time Validation**: Work periods must be future-dated and valid
4. **File Restrictions**: Configurable limits on file types and sizes
5. **Content Validation**: Required fields based on document type

### Approval Rules
1. **Sequential Approval**: Approvals must follow defined sequence
2. **Role-based Access**: Approvers must have appropriate permissions
3. **Approval Deadlines**: Time limits for approval decisions
4. **Approval Delegation**: Ability to delegate approval authority
5. **Audit Requirements**: Complete approval history tracking

### Confirmation Rules
1. **Mandatory Confirmation**: All relevant workers must confirm
2. **Attendance-based**: Only present workers need to confirm
3. **Time Limits**: Confirmation deadlines for document awareness
4. **Update Requirements**: Re-confirmation for document updates
5. **Exception Handling**: Special cases for absent workers

## API Endpoints

### Base Document Operations
- `GET /api/v1/documents` - List documents with filtering
- `POST /api/v1/documents/risk-assessment` - Create risk assessment
- `POST /api/v1/documents/tbm` - Create TBM document
- `PUT /api/v1/documents/{documentId}/approve` - Approve document
- `POST /api/v1/documents/{documentId}/files` - Upload files

### Entity-specific Operations
- `/api/v1/documents/contractors/*` - Contractor-specific operations
- `/api/v1/documents/partner-companies/*` - Partner company operations
- `/api/v1/documents/tong-places/*` - Construction site operations

### Confirmation Operations
- `POST /api/v1/documents/{documentId}/confirm` - Confirm document reading
- `GET /api/v1/documents/{documentId}/confirmation-status` - Get status
- `POST /api/v1/documents/confirmation-reminders` - Send reminders

## Error Handling

### Common Error Scenarios
1. **Invalid Document Type**: Unsupported document type creation
2. **Approval Conflicts**: Concurrent approval attempts
3. **File Upload Failures**: S3 upload or validation errors
4. **Permission Denied**: Insufficient user permissions
5. **Data Validation**: Invalid document content or structure

### Error Response Format
```typescript
{
  "message": "Detailed error description",
  "type": "ERROR_TYPE_ENUM",
  "code": "HTTP_STATUS_CODE",
  "details": "Additional error context"
}
```

## Performance Considerations

### Optimization Strategies
1. **Lazy Loading**: Deferred loading of large document content
2. **Pagination**: Efficient large dataset handling
3. **Caching**: Redis caching for frequently accessed documents
4. **File Streaming**: Efficient large file handling
5. **Background Processing**: Async operations for heavy tasks

### Monitoring & Metrics
- Document creation/approval throughput
- File upload success rates
- Confirmation completion rates
- Notification delivery metrics
- Database query performance

## Security Considerations

### Access Control
1. **Role-based Permissions**: Fine-grained access control
2. **Document Visibility**: Company-specific document access
3. **File Security**: Secure file upload and access
4. **API Authentication**: JWT-based API security
5. **Audit Logging**: Complete activity tracking

### Data Protection
1. **Input Validation**: Comprehensive input sanitization
2. **File Validation**: Secure file type and content validation
3. **Encryption**: Data encryption in transit and at rest
4. **Backup Security**: Secure backup and recovery procedures

## Reconstruction Guidelines

### Module Dependencies
```typescript
@Module({
  imports: [
    RemoLoggerModule,
    DatabaseModule,
    MongodbModule,
    AwsModule,
    TypeOrmModule.forFeature([Document, DocumentApproval]),
    MongooseModule.forFeature([
      RiskAssessmentDocumentSchema.getSchema(),
      TBMDocumentSchema.getSchema(),
      // ... other schemas
    ])
  ],
  controllers: [
    DocumentsController,
    DocumentsContractorsController,
    DocumentsPartnerCompaniesController,
    DocumentsTongPlacesController
  ],
  providers: [
    DocumentsService,
    CheckDocumentsService,
    DocumentsFCMService,
    ...documentsProvider
  ],
  exports: [DocumentsService]
})
```

### Essential Configuration
1. **Database Connections**: MySQL and MongoDB setup
2. **File Storage**: AWS S3 configuration
3. **Notification Service**: FCM setup for push notifications
4. **Authentication**: JWT guard configuration
5. **Validation**: Class-validator setup for DTOs

### Critical Services Setup
1. **DocumentsService**: Core business logic implementation
2. **File Upload Service**: S3 integration and file handling
3. **Notification Service**: FCM integration for real-time notifications
4. **Approval Service**: Workflow management and state transitions
5. **Confirmation Service**: User tracking and reminder system

## Future Enhancement Opportunities

### Planned Improvements
1. **Advanced Analytics**: Document usage and effectiveness metrics
2. **Mobile Optimization**: Enhanced mobile document workflows
3. **AI Integration**: Automated risk assessment suggestions
4. **Workflow Designer**: Visual approval workflow configuration
5. **Integration APIs**: Third-party safety system integration

### Scalability Considerations
1. **Microservice Architecture**: Service decomposition for scale
2. **Event-driven Architecture**: Async communication patterns
3. **Caching Strategy**: Advanced caching for performance
4. **Load Balancing**: Distributed processing capabilities
5. **Data Archiving**: Historical data management strategies

---

*This documentation represents the complete analysis of the Documents module as a P1 core business component. The module provides comprehensive document lifecycle management essential for construction safety compliance and operational efficiency.*