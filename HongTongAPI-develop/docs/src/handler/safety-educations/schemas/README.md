# Safety Education Schemas Documentation

## Component Overview
**Path**: `./src/handler/safety-educations/schemas`
**Type**: MongoDB Schema Collection  
**Priority**: P1 (Core Business Functionality)  
**Component Count**: 5 schema files

## Purpose and Business Context
This collection contains MongoDB schemas for the safety education management system within the construction workplace management platform. These schemas support comprehensive safety education tracking, compliance monitoring, and regulatory documentation for construction sites.

## Schema Architecture

### Core Schemas

#### 1. SafetyEducationSchema (Main Entity)
**File**: `safety-education.schema.ts`
**Collection**: `safetyeducations`

**Business Purpose**: Central document for tracking all safety education sessions conducted at construction sites.

**Key Features**:
- **Multi-organization Support**: Links to contractor, partner company, or tongPlace
- **Approval Workflow**: Integrated approval line system for education validation
- **Flexible Education Categories**: Supports both standard and user-defined education types
- **Time Tracking**: Multiple time periods per education session
- **Rich Content**: Images, attachments, and structured metadata
- **Audit Trail**: Complete creation, modification, and deletion tracking

**Technical Architecture**:
```typescript
// Core document structure
{
  contractor?: ContractorDocument,
  partnerCompany?: PartnerCompanyDocument,
  tongPlace: TongPlaceDocument,
  approvalLine: ApprovalLineDocument,
  authorName: string,
  jobTitle: string,
  educationTimes: SafetyEducationTimeDocument[],
  isApproved: boolean,
  educationCategory: SafetyEducationCategoryType,
  safetyEducationMetaData: SafetyEducationMetaDataDocument[],
  // ... additional fields
}
```

**Validation Rules**:
- Education times: 1-10 time periods per session
- Metadata: 0-20 metadata items for special education
- Images: Maximum 10 safety education images
- Attachments: Maximum 10 document attachments
- Notes: Maximum 50 note items

#### 2. SafetyEducationMetaDataSchema
**File**: `safety-education-meta-data.schema.ts`
**Collection**: `safetyeducationmetadatas`

**Business Purpose**: Template-based education content management for standardized safety curricula.

**Key Features**:
- **UUID-based Identification**: Globally unique template references
- **Version Control**: Built-in versioning for template evolution
- **Special Education Support**: Flags for specialized safety training
- **Sorting Control**: Index-based ordering for curriculum sequencing

**Schema Structure**:
```typescript
{
  uuid: string,                // Template identifier
  sortingIndex?: number,       // Curriculum order
  isSpecial: boolean,          // Special education flag
  title: string,               // Template title (max 255 chars)
  content: string,             // Template content (max 65535 chars)
  version: number,             // Migration version tracking
}
```

#### 3. SafetyEducationTimeSchema
**File**: `safety-education-time.schema.ts`
**Collection**: `safetyeducationtimes`

**Business Purpose**: Precise time tracking for education sessions to ensure regulatory compliance.

**Key Features**:
- **Session Duration Tracking**: Start and end times for each education period
- **Multiple Time Blocks**: Support for education sessions spanning multiple periods
- **Timezone Awareness**: Proper handling of different site timezones

**Schema Structure**:
```typescript
{
  startedAt: Date,    // Education start time
  endedAt: Date,      // Education end time
}
```

#### 4. SafetyEducationLatestUserSchema
**File**: `safety-education-latest-user.schema.ts`
**Collection**: `safetyeducationlatestusers`

**Business Purpose**: User profile snapshots for education participation tracking.

**Key Features**:
- **Permission Profile Integration**: Links to user's current permissions
- **Organizational Context**: Tracks user's affiliation (contractor/partner/tongPlace)
- **Contact Information**: Phone and organizational details
- **Role Tracking**: Current job title and responsibilities

**Schema Structure**:
```typescript
{
  uuid: string,                        // User UUID
  permissionProfileUUID: string,       // Current permission profile
  profileType: PermissionProfileType,  // Organization type
  name: string,                        // User name (max 255 chars)
  phone: string,                       // Contact phone
  affiliatedCompany: string,           // Organization name
  jobTitle: string,                    // Current position
}
```

#### 5. SafetyEducationLatestConfirmSchema
**File**: `safety-education-latest-confirm.schema.ts`
**Collection**: `safetyeducationlatestconfirms`

**Business Purpose**: Tracks the most recent safety education participation for each user to ensure compliance.

**Key Features**:
- **Unique User Tracking**: One record per user for latest education
- **Multi-organization Support**: Links to contractor, partner company, or tongPlace
- **Education Date Tracking**: UTC-normalized education dates for compliance
- **User Profile Snapshot**: Embedded user information at time of education

**Schema Structure**:
```typescript
{
  contractor?: ContractorDocument,
  partnerCompany?: PartnerCompanyDocument,
  tongPlace: TongPlaceDocument,
  userUUID: string,                    // Unique user identifier
  user: SafetyEducationLatestUserDocument,
  educationDate: Date,                 // UTC-normalized date
}
```

**Database Constraints**:
- Unique index on `userUUID` to ensure one record per user
- Required tongPlace for all education confirmations

## Integration Points

### Internal Dependencies
- **Approval System**: `approval-lines/schemas/approval-line.schema`
- **Organization Schemas**: `contractors`, `partner-companies`, `tong-places`
- **Document System**: `documents/schemas/simple-text-item-schema`, `files/schemas/default-file.schema`
- **Base Infrastructure**: `base/remoBaseSchema`

### External Dependencies
- **MongoDB Mongoose**: v8.2.1 for document modeling
- **Validation**: Custom array validators for length constraints
- **Constants**: MongoDB and varchar length constants
- **Utilities**: Enum utilities and markdown generation

## Business Logic Implementation

### Education Category Management
- **Standard Categories**: Predefined safety education types
- **Special Education**: Advanced safety training with metadata templates
- **User-defined Categories**: Custom education classifications

### Approval Workflow Integration
- **Multi-step Approval**: Integration with approval line system
- **Approval State Tracking**: Boolean flag for overall approval status
- **Role-based Authorization**: Approval based on organizational hierarchy

### Compliance Tracking
- **Latest Education Tracking**: Automatic maintenance of user's most recent education
- **Timezone Handling**: Proper UTC conversion for cross-timezone compliance
- **Audit Requirements**: Complete tracking of education participation

## Technical Specifications

### Schema Validation
```typescript
// Array length validators
safetyEducationMetaData: arrayMinMaxLengthValidator(0, 20)
educationTimes: arrayMinMaxLengthValidator(1, 10)
safetyEducationImages: arrayMinMaxLengthValidator(0, 10)
attachments: arrayMinMaxLengthValidator(0, 10)

// String length constraints
authorName: maxLength(255)
educationContent: unlimited text
userInputEducationCategory: maxLength(100)
```

### Database Indexes
- **SafetyEducationLatestConfirm**: Unique index on `userUUID`
- **Auto-indexing**: Enabled for all collections
- **Timestamps**: Automatic `createdAt`/`updatedAt` management

### Collection Naming Convention
All collections follow the pattern: `{schemaName.toLowerCase()}s`
- `safetyeducations`
- `safetyeducationmetadatas`
- `safetyeducationtimes`
- `safetyeducationlatestusers`
- `safetyeducationlatestconfirms`

## Security and Privacy

### Data Protection
- **Soft Deletion**: `deletedAt` field for data retention compliance
- **Access Control**: Integration with permission profile system
- **Audit Trail**: Complete tracking of document lifecycle

### Personal Information Handling
- **User Data**: Name, phone, and organizational information
- **Data Retention**: Soft deletion preserves records for compliance
- **Privacy Compliance**: Structured handling of personal identifiers

## Performance Considerations

### Optimization Strategies
- **Embedded Documents**: Nested schemas for related data to reduce queries
- **Selective Loading**: Document arrays with validation for memory efficiency
- **Index Strategy**: Unique constraints where appropriate

### Scalability Features
- **UUID-based References**: Globally unique identifiers for distributed systems
- **Version Control**: Built-in versioning for template evolution
- **Collection Separation**: Logical separation of concerns across schemas

## Reconstruction Guidelines

### Database Setup
1. **MongoDB Configuration**: Ensure MongoDB 8.0+ with Mongoose 8.2.1
2. **Collection Creation**: Auto-creation enabled for all schemas
3. **Index Creation**: Auto-indexing enabled with custom unique constraints
4. **Validation Setup**: Array length and string length validators

### Schema Dependencies
1. **Base Schema**: Implement `RemoBaseSchema` for common fields
2. **Related Schemas**: Ensure contractor, partner company, and tongPlace schemas exist
3. **Approval Integration**: Set up approval line schema integration
4. **Document Schemas**: Configure file and text item schemas

### Migration Considerations
- **Version Tracking**: SafetyEducationMetaData includes version field for Excel migrations
- **Data Integrity**: Maintain referential integrity with organization schemas
- **Compliance Data**: Preserve education history for regulatory requirements

### Testing Strategy
- **Schema Validation**: Test all array length and string length constraints
- **Integration Testing**: Verify approval workflow integration
- **Performance Testing**: Test with large education datasets
- **Compliance Testing**: Verify regulatory reporting capabilities

## Domain-Specific Notes

### Construction Industry Compliance
- **Regulatory Requirements**: Supports OSHA and local safety education mandates
- **Documentation Standards**: Structured for safety audit compliance
- **Multi-organization Support**: Handles complex contractor/subcontractor relationships

### Safety Education Best Practices
- **Comprehensive Tracking**: Complete education session documentation
- **Flexible Content**: Support for various education delivery methods
- **Audit Trail**: Full documentation for regulatory inspections
- **User Compliance**: Latest education tracking for workforce compliance

This schemas collection represents a comprehensive safety education management system designed for the complex requirements of construction site safety compliance and workforce education tracking.