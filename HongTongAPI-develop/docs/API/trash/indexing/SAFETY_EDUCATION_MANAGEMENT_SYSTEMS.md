# Safety Education Management Systems Documentation

## Overview

The Safety Education Management System is a comprehensive module for managing construction site safety training and education within the HongTong platform. It provides structured safety training workflows, attendance tracking, compliance monitoring, and regulatory reporting for Korean construction site safety requirements.

## System Architecture

### Core Components

**Controller**: `/src/handler/safety-educations/safety-educations.controller.ts`
**Service**: `/src/handler/safety-educations/safety-educations.service.ts`
**Schema**: `/src/handler/safety-educations/schemas/safety-education.schema.ts`

### Data Models

#### SafetyEducationSchema
```typescript
export class SafetyEducationSchema extends RemoBaseSchema {
  contractor?: ContractorDocument;           // Optional contractor (for contractor-led training)
  partnerCompany?: PartnerCompanyDocument;   // Optional partner company (for partner-led training) 
  tongPlace: TongPlaceDocument;              // Construction site (required)
  approvalLine: ApprovalLineDocument;        // Approval workflow
  authorName: string;                        // Education creator name
  jobTitle: string;                          // Creator's job title
  educationTimes: SafetyEducationTimeDocument[]; // Training time periods
  isApproved: boolean;                       // Approval status
  educationCategory: SafetyEducationCategoryType; // Training category
  educationCategorySub: string;              // Sub-category details
  userInputEducationCategory?: string;       // Custom category input
  educationDate: Date;                       // Training date
  safetyEducationMetaData: SafetyEducationMetaDataDocument[]; // Metadata templates
  educationTarget: string;                   // Target audience
  educationInstructor: string;               // Instructor/facilitator
  targetTypeOfWork: string;                  // Applicable work types
  educationContent: string;                  // Training content
  educationalMethod: SafetyEducationMethodType; // Training method
  placeOfEducation: string;                  // Training location
  notes?: SimpleTextItemDocument[];         // Additional notes
  safetyEducationImages?: string[];          // Training photos
  attachments?: DefaultFileDocument[];      // Training materials
}
```

#### Safety Education Categories
```typescript
enum SAFETY_EDUCATION_CATEGORY {
  'DEFAULT' = 'DEFAULT',                    // 신규채용/작업변경/보충교육
  'SPECIAL_EDUCATION' = 'SPECIAL_EDUCATION', // 특별 교육
  'REGULAR_EDUCATION' = 'REGULAR_EDUCATION', // 정기 교육  
  'ADMINISTRATOR_EDUCATION' = 'ADMINISTRATOR_EDUCATION', // 관리감독자 교육
  'ETC' = 'ETC'                            // 기타 (직접입력)
}
```

#### Training Methods
```typescript
enum SAFETY_EDUCATION_METHOD {
  'LECTURE' = 'LECTURE',     // 강의방식
  'HANDS-ON' = 'HANDS-ON'    // 실습방식
}
```

## API Endpoints Overview

### Meta Data Endpoints

#### GET `/v1/safety-educations`
**Purpose**: Retrieve safety education categories and content templates
- **Authentication**: JWT User Guard + Emergency Siren Guard
- **Response**: Category templates and normal/special education metadata
- **Use Case**: Populate forms with standardized training categories

### Training Creation Endpoints

#### POST `/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
**Purpose**: Create contractor-led safety education session
- **Authentication**: JWT + Role Guard (OWNER, CO_OWNER, MANAGER for Contractor)
- **Content Type**: `multipart/form-data`
- **File Support**: Safety education images (max 10), attachments (max 5, 20MB limit)
- **Features**:
  - Multi-file upload support
  - Automatic approval workflow creation
  - Attendance list initialization
  - FCM notifications to approval line members

#### POST `/v1/safety-educations/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}`
**Purpose**: Create partner company-led safety education session
- **Similar functionality**: Same as contractor endpoint but for partner companies
- **Authentication**: JWT + Role Guard (OWNER, CO_OWNER, MANAGER for PartnerCompany)

### Content Management Endpoints

#### POST `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images`
**Purpose**: Add training photos to existing session
- **File Limit**: Maximum 10 images
- **S3 Storage**: Private bucket with organization prefixes

#### POST `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/attachments`
**Purpose**: Add training materials/documents
- **File Limit**: Maximum 5 files, 20MB total
- **Supported**: All file types with original name preservation

#### DELETE `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images`
**Purpose**: Remove training photos
- **S3 Integration**: Automatically removes files from S3 storage

#### DELETE `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/attachments`
**Purpose**: Remove training attachments
- **Database/S3 Sync**: Removes from both MongoDB and S3 storage

### Approval Workflow Endpoints

#### PATCH `/v1/safety-educations/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}`
**Purpose**: Toggle approval signature for training session
- **Business Logic**: 
  - Only the assigned approver can sign their own approval item
  - Document approval status updates when all approvers sign
- **Role Access**: All user types (OWNER to COMMON_MEMBER)

### Training Retrieval Endpoints

#### GET `/v1/safety-educations/list/{tongPlaceUUID}`
**Purpose**: List safety education sessions for a construction site
- **Filtering**: 
  - By organization (contractor/partner company)
  - By education category
  - By date (monthly filtering)
- **Pagination**: Supports page/count parameters
- **Additional Data**: Includes confirmation/unconfirmed count for each session

#### GET `/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}`
**Purpose**: Retrieve detailed training session information
- **Includes**:
  - Complete training details
  - Confirmed participant list
  - Unconfirmed participant list
  - Attendance tracking data

#### GET `/v1/safety-educations/tong-places/{tongPlaceUUID}/latest/one`
**Purpose**: Get most recent training session by category
- **Use Case**: Quick access to latest training for compliance checking
- **Category-based**: Filters by education category

#### GET `/v1/safety-educations/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/latest/one`
**Purpose**: Partner company specific latest training retrieval

### Attendance Management Endpoints

#### PATCH `/v1/safety-educations/document/{safetyEducationId}/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/confirm-list`
**Purpose**: Mark worker attendance at training session
- **Features**:
  - Self-confirmation or manager-assisted confirmation
  - Automatic latest participation tracking
  - Integration with attendance tracking system
- **Business Logic**: Updates both confirmed/unconfirmed lists and latest participation records

#### PATCH `/v1/safety-educations/document/{safetyEducationId}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/confirm-list`
**Purpose**: Partner company worker attendance confirmation

### Compliance Monitoring Endpoints

#### GET `/v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}`
**Purpose**: Identify workers overdue for regular safety training
- **Regulatory Compliance**: Korean construction safety law requirements
- **Parameters**: 
  - `monthCount`: 1-12 months overdue threshold
  - Supports pagination and filtering
- **Use Case**: Generate compliance reports and identify workers needing refresher training

### Training Modification Endpoints

#### POST `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes`
**Purpose**: Add notes/comments to training sessions
- **Multi-author Support**: Tracks note authorship
- **Use Case**: Post-training feedback, additional observations

#### DELETE `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes/{noteId}`
**Purpose**: Remove training notes

#### PATCH `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-times`
**Purpose**: Modify training schedule/times
- **Restrictions**: 
  - Cannot modify past training sessions
  - Cannot modify initialized sessions (with attendance)
- **Timezone Handling**: Automatic timezone conversion for construction site locale

#### PATCH `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-date`
**Purpose**: Modify training date
- **Business Rules**:
  - Cannot move to past dates
  - Cannot modify initialized sessions
  - Must maintain approval workflow integrity

#### PATCH `/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/all-properties`
**Purpose**: Comprehensive training session update
- **Content Type**: `multipart/form-data`
- **Features**:
  - Update all training properties
  - Add additional images/attachments
  - Maintain metadata consistency
- **Restrictions**: Same modification rules apply

### Training Deletion Endpoints

#### DELETE `/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}`
**Purpose**: Remove contractor training session
- **Cleanup**: 
  - Removes associated confirmed/unconfirmed lists
  - Maintains data integrity across related collections
- **Access Control**: Only organization owners/managers

#### DELETE `/v1/safety-educations/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}`
**Purpose**: Remove partner company training session

## Business Logic Components

### Training Session Creation Workflow

1. **Validation Phase**:
   - Verify training date is not in the past (except current day)
   - Validate file uploads (count and size limits)
   - Check user permissions for the organization/construction site

2. **Data Processing**:
   - Create approval workflow from provided approval line
   - Generate training time documents with timezone conversion
   - Process and store uploaded files (images and attachments)
   - Create metadata documents from templates

3. **Initialization**:
   - Generate attendance tracking lists (confirmed/unconfirmed)
   - Initialize based on current site attendance
   - Link with existing attendance management system

4. **Notification**:
   - Send FCM notifications to approval line members
   - Support multi-platform delivery (Android, iOS, Web)
   - Include training details in notification payload

### Attendance Tracking Integration

The system integrates deeply with the attendance management system:

- **Automatic List Generation**: When workers are marked as attending work, they're automatically added to unconfirmed training lists
- **Real-time Updates**: Changes in work attendance immediately reflect in training attendance lists
- **Historical Tracking**: Maintains latest participation records for compliance monitoring

### Compliance Monitoring Features

- **Overdue Training Detection**: Automatically identifies workers who haven't attended required training within specified timeframes
- **Regulatory Alignment**: Supports Korean construction safety law requirements for regular training
- **Reporting Capabilities**: Provides data for compliance reports and audits

### File Management Integration

- **S3 Storage**: All files stored in AWS S3 with organization-specific prefixes
- **Security**: Private bucket access with proper authentication
- **Cleanup**: Automatic file removal when training sessions are deleted
- **Size Management**: Enforces file size limits to prevent storage abuse

### Multi-Organization Support

The system supports training creation by both:
- **Contractors**: Primary construction companies
- **Partner Companies**: Subcontractors and partner organizations

Each organization maintains separate training records while sharing the same construction site context.

## Korean Construction Safety Compliance

### Education Categories Alignment
- **신규채용/작업변경/보충교육** (DEFAULT): New hire and job change training
- **특별 교육** (SPECIAL_EDUCATION): Specialized safety training for high-risk activities
- **정기 교육** (REGULAR_EDUCATION): Regular mandatory safety training
- **관리감독자 교육** (ADMINISTRATOR_EDUCATION): Supervisor and management training

### Regulatory Features
- **Monthly Training Requirements**: System tracks regular education requirements
- **Overdue Detection**: Automatically identifies compliance gaps
- **Documentation**: Maintains comprehensive records for regulatory inspections
- **Attendance Verification**: Digital signature and confirmation system

### Localization Features
- **Korean Language**: All notifications and content in Korean
- **Timezone Handling**: Proper Korean timezone (Asia/Seoul) handling
- **Cultural Adaptation**: Training methods and content structures align with Korean practices

## Technical Implementation Details

### Database Architecture
- **MongoDB**: Primary storage for training documents and metadata
- **MySQL**: User and organization relationship data
- **Document Relationships**: Links between training, attendance, and approval systems

### File Processing
- **Multer Integration**: Handles multipart form uploads
- **Image Processing**: Supports common image formats for training photos
- **Document Storage**: Maintains original filenames for training materials

### Security Features
- **Role-Based Access**: Different permissions for different user roles
- **Organization Isolation**: Users can only access their organization's training data
- **Emergency Protocols**: Integration with emergency siren system for safety overrides

### Performance Optimizations
- **Pagination**: Efficient pagination for large training datasets
- **Indexing**: MongoDB indexes for fast query performance
- **Caching**: Strategic caching for frequently accessed metadata

### Integration Points
- **FCM Notifications**: Push notifications for training announcements
- **Approval System**: Integration with document approval workflows  
- **Attendance System**: Real-time sync with worker attendance
- **File Storage**: AWS S3 integration for training materials
- **Emergency System**: Safety override capabilities during emergencies

This comprehensive safety education management system ensures Korean construction sites maintain compliance with safety training requirements while providing efficient digital tools for training administration and attendance tracking.