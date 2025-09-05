# Announcements Module

## Overview

The Announcements module provides comprehensive announcement and notification management for construction sites in the HongTong system. It enables creation, distribution, and management of announcements with role-based targeting, file attachments, and comment functionality. The module supports multiple announcement types and sophisticated targeting mechanisms for different organizational levels.

## Technical Architecture

### Module Structure
```
announcements/
├── announcements.module.ts                    # NestJS module definition
├── announcements.controller.ts                # REST API endpoints
├── announcements.service.ts                   # Business logic layer
├── announcements-model.provider.ts            # MongoDB model provider
├── dto/                                       # Request/Response DTOs (15 files)
│   ├── create-announcement.dto.ts             # Announcement creation
│   ├── find-announcements.dto.ts              # Query/search requests
│   ├── find-one-announcement.dto.ts           # Single announcement retrieval
│   ├── find-my-announcements.dto.ts           # User's announcement list
│   ├── update-announcement.dto.ts             # Announcement updates
│   ├── delete-announcement.dto.ts             # Announcement deletion
│   ├── create-announcement-root-comment.dto.ts # Comment creation
│   ├── update-announcement-comment.dto.ts     # Comment updates
│   ├── delete-announcement-comment.dto.ts     # Comment deletion
│   ├── find-announcement-reply-comment.dto.ts # Reply comments
│   ├── add-file-to-announcement.dto.ts        # File attachment
│   ├── remove-file-from-announcement.dto.ts   # File removal
│   ├── send-announcement.dto.ts               # Announcement distribution
│   └── add-announcement-to-user-announcement-list.dto.ts  # User targeting
├── responses/                                 # API response types (5 files)
│   ├── create-announcement.success.response.ts
│   ├── find-one-announcement.success.response.ts
│   ├── search-announcements.success.response.ts
│   ├── create-announcement-comment.success.response.ts
│   └── find-announcement-reply-comments.success.response.ts
├── schemas/                                   # MongoDB schemas (6 files)
│   ├── announcement.schema.ts                 # Main announcement schema
│   ├── announcement-comment.schema.ts         # Comment schema
│   ├── announcement-root-comment.schema.ts    # Root comment schema
│   ├── announcement-reply-comment.schema.ts   # Reply comment schema
│   ├── announcement-each-agency.schema.ts     # Agency targeting schema
│   └── announcement-my-list.schema.ts         # User announcement list schema
└── enum/
    └── announcement-type.enum.ts              # Announcement type definitions
```

## Core Implementation

### MongoDB Schema

**AnnouncementSchema** (`src/handler/announcements/schemas/announcement.schema.ts:55`)

Key Properties:
- `contractor?: ContractorDocument` - Contractor who created the announcement
- `partnerCompany?: PartnerCompanyDocument` - Partner company association
- `tongPlace: TongPlaceDocument` - Construction site (required)
- `authorName: string` - Author name
- `authorUUID: string` - Author UUID
- `jobTitle: string` - Author job title
- `eachAgency?: EachAgencyDocument` - Agency-specific targeting
- `targetPermissions: USER_TYPE[]` - Target user roles
- `isPublic: boolean` - Public visibility flag
- `announcementType: AnnouncementType` - Announcement category
- `targetAudienceType?: AnnouncementTargetAudienceType` - Audience targeting
- `title: string` - Announcement title (max: ANNOUNCEMENT_TITLE_LENGTH)
- `description: string` - Content (max: ANNOUNCEMENT_DESCRIPTION_LENGTH)
- `comments: ObjectId[]` - Associated comments
- `images: DefaultFileDocument[]` - Image attachments (max: ANNOUNCEMENT_IMAGES_LIST_LENGTH)
- `files: DefaultFileDocument[]` - File attachments (max: ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH)

### Service Layer

**AnnouncementsService** (`src/handler/announcements/announcements.service.ts:11`)

Key Methods:
- Announcement Management:
  - `createAnnouncement()` - Create new announcements
  - `findAnnouncements()` - Query announcements with filtering
  - `findOneAnnouncement()` - Retrieve single announcement
  - `updateAnnouncement()` - Update existing announcements
  - `deleteAnnouncement()` - Soft delete announcements

- Comment Management:
  - `createAnnouncementComment()` - Add comments to announcements
  - `findAnnouncementComments()` - Retrieve comment threads
  - `updateAnnouncementComment()` - Edit comments
  - `deleteAnnouncementComment()` - Delete comments

- File Management:
  - `addFileToAnnouncement()` - Attach files to announcements
  - `removeFileFromAnnouncement()` - Remove file attachments

- User Targeting:
  - `addAnnouncementToUserList()` - Add to user announcement lists
  - `findMyAnnouncements()` - Get user's targeted announcements

### Controller Layer

**AnnouncementsController** (`src/handler/announcements/announcements.controller.ts:44`)

The controller provides comprehensive REST API endpoints with role-based access control, file upload capabilities, and detailed Swagger documentation.

## Business Logic

### Announcement Types

**AnnouncementTypeEnum**:
- `CONTRACTOR_ANNOUNCEMENT` - Regular announcements
- `TONG_PLACE_ANNOUNCEMENT` - Site-specific announcements (pinned to site)
- `HEAD_QUARTERS_ANNOUNCEMENT` - Corporate announcements (always visible)

### Target Audience Types

**AnnouncementTargetAudienceEnum**:
- `TONG_PLACE_ALL_MEMBER` - All site members
- `TONG_PLACE_ALL_MANAGER` - All site managers
- `EACH_AGENCY` - Specific agency targeting
- `ALL_TONG_PLACE` - All construction sites

### User Role Targeting

**AnnouncementTargetPermission**:
- `allManager` - OWNER, CO_OWNER, MANAGER
- `commonMember` - COMMON_MEMBER
- `allMember` - All user types including VIEWER

### Agency-Specific Targeting

**AnnouncementEachAgencyTargetAudienceEnum**:
- `ALL` - All members of specific agency
- `ALL_MANAGER` - Managers only
- `COMMON_MEMBER` - Workers only

## Dependencies

### Internal Dependencies
- `contractors` - Contractor management integration
- `partner-companies` - Partner company management
- `tong-places` - Construction site management
- `permissions` - Role-based access control
- `files` - File attachment management
- `users` - User management and targeting
- `organization-quota` - Quota management for announcements

### External Dependencies
- Mongoose for MongoDB operations
- NestJS framework components
- Multer for file uploads
- AWS S3 for file storage
- FCM for push notifications

## Integration Points

### Database Integration
- **MongoDB**: Primary storage for announcements and comments
- **Relationships**:
  - Embedded contractor/partner company documents
  - References to TongPlace documents
  - File attachment collections
  - Comment threading system

### Permission System Integration
- Role-based access control for creation/viewing
- Agency-specific permission validation
- User targeting based on permissions
- Hierarchical permission inheritance

### File System Integration
- S3 file upload and storage
- Image and file attachment management
- File permission validation
- Quota enforcement for attachments

### Notification System Integration
- FCM push notification support
- User list targeting
- Announcement distribution
- Real-time notification delivery

## Technical Specifications

### Data Validation
- Title length: Maximum ANNOUNCEMENT_TITLE_LENGTH characters
- Description length: Maximum ANNOUNCEMENT_DESCRIPTION_LENGTH characters
- Image attachments: Maximum ANNOUNCEMENT_IMAGES_LIST_LENGTH files
- File attachments: Maximum ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH files
- UUID validation for author and targeting
- Enum validation for types and roles

### Query Capabilities
- Cursor-based pagination
- Page-based pagination
- Keyword search across title and description
- Date range filtering
- Author filtering
- Type-based filtering
- Role-based filtering

### File Upload Support
- Multiple file upload via FileFieldsInterceptor
- Image and file categorization
- S3 storage integration
- File permission validation
- Quota enforcement

### Comment System
- Threaded comment structure
- Root and reply comments
- Comment updates and deletion
- Author identification
- Timestamps and soft deletes

## Reconstruction Guidelines

### Database Schema
1. Set up MongoDB collections:
   - `announcements` - Main announcement collection
   - `announcement-comments` - Comment collection
   - `announcement-my-lists` - User announcement lists
   - `announcement-each-agencies` - Agency targeting

2. Configure indexes:
   - Text search indexes on title and description
   - Compound indexes on targetAudienceType and announcementType
   - Date-based indexes for sorting
   - Author-based indexes for queries

### Service Implementation
1. Implement CRUD operations with MongoDB
2. Add sophisticated targeting logic
3. Implement file attachment management
4. Add comment threading system
5. Implement search and filtering
6. Add quota enforcement
7. Implement notification distribution

### API Design
1. Design RESTful endpoints following established patterns
2. Implement comprehensive input validation
3. Add role-based access control
4. Support file uploads with proper validation
5. Implement pagination for large datasets
6. Add comprehensive error handling
7. Include detailed Swagger documentation

### Business Rules
1. Enforce announcement type restrictions
2. Validate targeting permissions
3. Implement file attachment limits
4. Maintain comment threading integrity
5. Support soft deletes for audit trails
6. Implement proper notification distribution
7. Enforce quota limits per organization

## Priority Classification

**P2 - Supporting Functionality**
- Core communication feature for construction sites
- Important for team coordination and information sharing
- Standard interfaces with main workflow features
- Essential for user engagement but not critical business path

## Notes

- Comprehensive file upload and attachment system
- Sophisticated role-based targeting mechanisms
- Full-featured comment system with threading
- Multiple pagination strategies (cursor and page-based)
- Integration with notification system for real-time updates
- Quota enforcement for resource management
- Soft delete support for audit requirements
- Rich metadata and search capabilities
- Support for multiple announcement types and targeting strategies
- Embedded document design for performance optimization