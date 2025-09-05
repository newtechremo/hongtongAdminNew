# Documents-Contractors API Module

## Overview

The Documents-Contractors API module provides comprehensive document management functionality for construction site safety documentation, specifically designed for contractor-related risk assessment documents, work plans, meeting records, and TBM (Toolbox Meeting) assessments.

## Module Architecture

### Controller Base Path
- **Base Route**: `/v1/documents/contractors`
- **Controller Class**: `DocumentsContractorsController`
- **API Tags**: `v1`, `documents/contractors`

### Authentication & Authorization

All endpoints require:
- **JWT Authentication**: `JWTUserGuard`
- **Role-Based Access**: `RoleGuard` with specific contractor role requirements
- **Health Check**: `HealthStatusCheckGuard` 
- **Emergency Status**: `EmergencySirenGuard`

### Role Requirements
Most endpoints require one of these roles for the specified contractor:
- `OWNER` - Full access to all contractor documents
- `CO_OWNER` - Co-ownership permissions
- `MANAGER` - Management-level access

## Database Architecture

### Dual Database System
The module operates with a sophisticated dual-database approach:

1. **MySQL (Primary)**
   - Contractor entities and relationships
   - User profiles and authentication data
   - Approval workflow entities
   - Transactional integrity for critical operations

2. **MongoDB (Document Store)**
   - Risk assessment documents
   - TBM meeting records
   - Work plan documents
   - File attachment metadata
   - Complex nested document structures

### Transaction Management
- Cross-database transactions using `executeQueryWithTransaction`
- Rollback capabilities across both MySQL and MongoDB
- Long-running transaction support for complex document operations

## Document Types & Workflows

### 1. Risk Assessment Documents

#### First Risk Assessment (`POST /:contractorUUID`)
- **Purpose**: Initial safety risk evaluation for construction projects
- **Features**: 
  - Construction type categorization (major/sub/risk factor)
  - Risk level determination (high/medium/low or frequency-based)
  - Multi-level approval workflow
  - File attachment support

#### Regular Risk Assessment (`POST /:contractorUUID/regular-risk-assessments`)
- **Purpose**: Periodic safety reassessment
- **Schedule**: Regular intervals as defined by regulations
- **Extends**: First risk assessment structure

#### Occasional Risk Assessment
- **Risk Level**: `POST /:contractorUUID/occasional-risk-assessments/risk-level`
- **Risk Frequency**: `POST /:contractorUUID/occasional-risk-assessments/risk-frequency`
- **Purpose**: Event-driven safety evaluations
- **Triggers**: Changes in work conditions, incidents, new equipment

### 2. TBM (Toolbox Meeting) Documents

#### TBM Creation (`POST /:contractorUUID/tbm-assessments`)
- **Purpose**: Daily safety briefing documentation
- **Features**:
  - Work task descriptions
  - Risk factors identification
  - Safety measures documentation
  - Photo evidence support
  - Near-miss accident reporting

#### TBM Management
- **Update**: `PATCH /:contractorUUID/tbm-assessments/:documentId`
- **Add Images**: `POST /:contractorUUID/tbm-assessments/:documentId/images`
- **Remove Images**: `DELETE /:contractorUUID/tbm-assessments/:documentId/images/:imageId`

### 3. Work Plan Documents

#### Vehicle Operation Plans (`POST /:contractorUUID/work-plan-documents/vehicle-operation`)
- **Purpose**: Heavy equipment operation safety planning
- **Components**:
  - Operator certifications
  - Equipment specifications
  - Safety checklists
  - Operating procedures
  - Route planning

### 4. Meeting Records

#### Risk Assessment Meetings (`POST /:contractorUUID/risk-assessment-meeting-record-documents`)
- **Purpose**: Formal safety meeting documentation
- **Content**:
  - Meeting location and participants
  - Discussion topics and decisions
  - Action items and responsibilities
  - Supporting documentation

### 5. Risk Category Management

#### Major Categories (`POST /:contractorUUID/risk-categories/major`)
- **Purpose**: Define primary risk classifications
- **Hierarchy**: Top-level safety categories
- **Search**: `GET /:contractorUUID/risk-categories/major`

#### Risk Factor Categories (`GET /:contractorUUID/risk-categories/risk-factor`)
- **Purpose**: Detailed risk factor identification
- **Relationship**: Links to major categories

## File Management Integration

### AWS S3 Integration
- **Storage**: Structured file organization with contractor-specific prefixes
- **Security**: Pre-signed URLs for secure file access
- **Validation**: File type, size, and count restrictions
- **Processing**: Image optimization and document parsing

### File Type Support
- **Images**: JPG, PNG for safety photos and documentation
- **Documents**: PDF, XLSX for reports and templates
- **Certificates**: Digital certificates for operator qualifications

### File Size Limits
- **Individual Files**: 20MB maximum
- **Total Attachments**: Varies by document type
- **Image Collections**: Optimized for mobile upload

## Approval Workflow System

### Multi-Level Approvals
1. **Document Creation**: Initial safety assessment
2. **Review Process**: Designated approvers review content
3. **Final Approval**: Document becomes active
4. **Distribution**: Automatic notifications to relevant parties

### Approval Line Management
- **Configurable Workflows**: Custom approval chains
- **Role-Based Routing**: Automatic assignment based on roles
- **Digital Signatures**: Secure approval tracking
- **Escalation Rules**: Automatic escalation for overdue approvals

## Real-time Notifications

### FCM Integration
- **Document Status Changes**: Creation, approval, rejection notifications
- **Urgent Alerts**: High-risk assessments trigger immediate notifications
- **Assignment Notifications**: When documents require user action
- **Deadline Reminders**: Approaching compliance deadlines

### Notification Targeting
- **Role-Based**: Notifications sent to appropriate roles
- **Priority Levels**: Critical, high, normal priority handling
- **Multi-Channel**: Push notifications and in-app alerts

## Compliance & Regulatory Features

### Korean Construction Safety Regulations
- **Legal Compliance**: Adherence to Korean industrial safety laws
- **Required Documentation**: Mandatory forms and assessments
- **Retention Policies**: Document storage and archival requirements
- **Audit Trails**: Complete activity logging for regulatory review

### Standardized Templates
- **Government Forms**: Official Korean safety assessment forms
- **Industry Standards**: Construction industry best practices
- **Customizable Fields**: Site-specific adaptations while maintaining compliance

## API Design Patterns

### Consistent Response Format
- **Success Responses**: Standardized document response schemas
- **Error Handling**: Comprehensive error codes and messages
- **Pagination**: Cursor and page-based pagination support
- **Filtering**: Advanced search and filter capabilities

### File Upload Handling
- **Multipart Forms**: `multipart/form-data` support for file uploads
- **Field Validation**: Server-side validation of file parameters
- **Progress Tracking**: Upload progress monitoring
- **Error Recovery**: Robust error handling for failed uploads

### Security Measures
- **Input Validation**: Comprehensive DTO validation
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Output sanitization
- **Rate Limiting**: Request throttling per user/endpoint

## Performance Optimizations

### Caching Strategy
- **Redis Caching**: Frequently accessed documents and metadata
- **CDN Integration**: Static file delivery optimization
- **Query Optimization**: Database query performance tuning

### Scalability Features
- **Connection Pooling**: Efficient database connection management
- **Async Processing**: Background job processing for heavy operations
- **Load Balancing**: Horizontal scaling support

## Monitoring & Analytics

### Operational Metrics
- **Document Creation Rates**: Track safety documentation compliance
- **Approval Workflow Performance**: Monitor review and approval times
- **User Adoption**: Track feature usage and user engagement

### Safety Analytics
- **Risk Trend Analysis**: Identify emerging safety patterns
- **Compliance Reporting**: Automated compliance status reports
- **Incident Correlation**: Link documents to safety incidents

This module represents a comprehensive solution for construction safety documentation, combining regulatory compliance with modern API design principles and robust security measures.