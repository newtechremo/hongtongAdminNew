# TongPlace Document Management API

This module provides comprehensive document management functionality for construction sites (TongPlaces), including risk assessments, TBM documents, meeting records, and risk category management.

## Overview

The TongPlace Document Management system handles all document-related operations at the construction site level, providing site-wide document creation, approval workflows, and safety compliance management. This system is specifically designed for managing documents in construction environments where safety and risk management are critical.

## Key Features

### 1. Risk Assessment Documents
- **First Risk Assessment**: Initial safety assessments for new construction sites
- **Regular Risk Assessment**: Scheduled periodic safety evaluations
- **Occasional Risk Assessment**: Ad-hoc risk evaluations (risk-level and frequency modes)
- Site-wide risk assessment workflows with approval chains

### 2. TBM (Tool Box Meeting) Documents
- Daily safety briefing document creation
- TBM assessment management with image support
- Integration with risk assessment data
- Accident and note management for TBM sessions

### 3. Work Plan Documents
- Vehicle operation work plans for construction sites
- Construction work planning and scheduling
- Equipment and personnel safety management

### 4. Meeting Record Documents
- Risk assessment meeting record creation
- Construction site safety meeting documentation
- File attachment support for meeting records

### 5. Risk Category Management
- Major risk category creation and management
- Sub-category organization under major categories
- Site-specific risk categorization
- Search and retrieval of risk categories

### 6. Document Approval Workflows
- Multi-level approval processes for site documents
- Role-based access control (OWNER, CO_OWNER, MANAGER)
- Real-time notification system for approvers
- Document state management and tracking

### 7. Safety Compliance Features
- Construction site safety regulation compliance
- Integration with emergency response systems
- Audit trail for all document operations
- Site-wide safety policy enforcement

## Architecture

### Controller Structure
The `documents-tong-places.controller.ts` contains 33+ endpoints organized into logical groups:
- Risk Assessment Creation (4 endpoints)
- TBM Document Management (4 endpoints)
- Risk Category Management (4 endpoints)
- Document Review and Approval (8+ endpoints)
- Advanced Document Operations (13+ endpoints)

### Authentication & Authorization
- **JWT Authentication**: Required for all endpoints
- **Role-Based Access**: OWNER, CO_OWNER, MANAGER permissions
- **TongPlace-Specific Access**: Users must have appropriate permissions for the specific construction site
- **Emergency Guards**: Emergency siren integration for safety compliance

### Data Flow
1. **Document Creation**: User creates document → Validation → Database storage → Approval notification
2. **Approval Process**: Document submission → Multi-stage approval → Status updates → Completion notification
3. **Risk Management**: Risk category creation → Assessment assignment → Review process → Action tracking

## API Endpoints Organization

### Core Document Creation (Priority Endpoints 1-4)
1. `POST /:tongPlaceUUID` - Create first risk assessment document
2. `POST /:tongPlaceUUID/regular-risk-assessments` - Create regular risk assessment
3. `POST /:tongPlaceUUID/occasional-risk-assessments/risk-level` - Create occasional risk assessment (risk-level mode)
4. `POST /:tongPlaceUUID/occasional-risk-assessments/risk-frequency` - Create occasional risk assessment (frequency mode)

### TBM Management (Priority Endpoints 5-8)
5. `POST /:tongPlaceUUID/tbm-assessments` - Create TBM assessment document
6. `PATCH /:tongPlaceUUID/tbm-assessments/:documentId/tbm-images` - Add TBM images
7. `DELETE /:tongPlaceUUID/tbm-assessments/:documentId/tbm-images` - Remove TBM images
8. `PATCH /:tongPlaceUUID/tbm-assessments/:documentId` - Update TBM document

### Risk Category Management (Priority Endpoints 9-12)
9. `POST /:tongPlaceUUID/risk-categories/major` - Create major risk category
10. `DELETE /:tongPlaceUUID/risk-categories/major/:majorCategoryUUID` - Delete major risk category
11. `POST /:tongPlaceUUID/risk-categories/major/:majorCategoryUUID/sub` - Create sub risk category
12. `DELETE /:tongPlaceUUID/risk-categories/major/:majorCategoryUUID/sub/:subCategoryUUID` - Delete sub risk category

### Search & Retrieval (Priority Endpoints 13-15)
13. `GET /:tongPlaceUUID/risk-categories/major` - Search major risk categories
14. `GET /:tongPlaceUUID/risk-categories/risk-factor` - Search risk factor categories
15. `PATCH /:tongPlaceUUID/risk-assessments/:documentId/approval-state` - Toggle document approval state

## Business Context

### Construction Site Safety
- **Regulatory Compliance**: Adheres to construction safety regulations
- **Daily Safety Briefings**: TBM documentation for daily safety meetings
- **Risk Management**: Systematic approach to identifying and mitigating construction risks
- **Audit Requirements**: Comprehensive documentation for safety audits

### Workflow Integration
- **Approval Hierarchies**: Multi-level approval processes reflecting construction site organizational structure
- **Real-time Updates**: Immediate notifications for safety-critical documents
- **Mobile Support**: Optimized for field workers using mobile devices
- **Emergency Integration**: Integration with emergency response systems

## Technical Features

### File Management
- **Multi-file Upload**: Support for multiple file attachments
- **Image Processing**: TBM image management with AWS S3 integration
- **File Validation**: Comprehensive file type and size validation
- **Secure Storage**: Encrypted file storage with access controls

### Data Validation
- **DTO Validation**: Comprehensive input validation using class-validator
- **Business Rule Validation**: Construction-specific validation rules
- **Permission Validation**: Role-based access validation
- **Data Integrity**: Transaction-based operations for data consistency

### Performance Optimization
- **Async Processing**: Background job processing for heavy operations
- **Database Optimization**: Optimized queries for large construction sites
- **Caching Strategy**: Redis-based caching for frequently accessed data
- **Connection Pooling**: Efficient database connection management

## Usage Patterns

### Daily Operations
1. **Morning Safety Briefing**: Create TBM document → Add safety notes → Submit for approval
2. **Risk Assessment**: Identify new risks → Create occasional assessment → Route for approval
3. **Work Planning**: Create vehicle work plan → Attach certifications → Submit for review

### Periodic Operations
1. **Regular Assessments**: Scheduled monthly/quarterly risk assessments
2. **Category Management**: Update risk categories based on project evolution
3. **Compliance Reporting**: Generate reports for regulatory compliance

### Emergency Procedures
1. **Incident Response**: Create emergency risk assessments
2. **Safety Alerts**: Emergency notification integration
3. **Action Tracking**: Track corrective actions and follow-up

## Integration Points

### External Systems
- **AWS S3**: File storage and management
- **Firebase FCM**: Push notifications for mobile apps
- **Emergency Systems**: Integration with emergency response protocols
- **Approval Systems**: Integration with organizational approval workflows

### Internal Systems
- **User Management**: Integration with user authentication and authorization
- **TongPlace Management**: Construction site management integration
- **Attendance System**: Integration with worker attendance tracking
- **Analytics**: Document analytics and reporting integration

## Error Handling

### Common Error Scenarios
- **Permission Denied**: User lacks required permissions for TongPlace
- **Document Conflicts**: Concurrent document modifications
- **File Upload Failures**: Large files or network issues
- **Validation Failures**: Invalid document data or missing required fields

### Error Recovery
- **Retry Mechanisms**: Automatic retry for transient failures
- **Transaction Rollback**: Database consistency on operation failures
- **User Notifications**: Clear error messages for user correctable issues
- **Logging**: Comprehensive error logging for debugging

## Security Considerations

### Access Control
- **Site-Level Permissions**: Users must have specific TongPlace access
- **Document-Level Security**: Additional security for sensitive documents
- **File Access Control**: Secure file access with temporary URLs
- **Audit Logging**: Complete audit trail for all document operations

### Data Protection
- **Encryption**: Data encryption in transit and at rest
- **Anonymization**: Personal data protection in documents
- **Retention Policies**: Document retention and deletion policies
- **Compliance**: GDPR and industry-specific compliance requirements