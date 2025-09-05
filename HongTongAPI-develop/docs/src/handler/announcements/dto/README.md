# Announcements DTOs

## Overview

The `announcements/dto` folder contains Data Transfer Objects for the HongTong announcement system. This is a **P2 supporting module** that manages communication and notifications within construction sites (TongPlaces). The DTOs handle complex announcement workflows including multi-target delivery, permission-based access, and file attachments.

## Technical Architecture

### File Structure
```
src/handler/announcements/dto/
├── add-announcement-to-user-announcement-list.dto.ts    # User announcement list management
├── add-file-to-announcement.dto.ts                     # File attachment operations
├── create-announcement-root-comment.dto.ts             # Root comment creation
├── create-announcement.dto.ts                          # Primary announcement creation
├── delete-announcement-comment.dto.ts                  # Comment deletion
├── delete-announcement.dto.ts                          # Announcement deletion
├── find-announcement-reply-comment.dto.ts              # Reply comment queries
├── find-announcements.dto.ts                           # Announcement search/listing
├── find-my-announcements.dto.ts                        # Personal announcements
├── find-one-announcement.dto.ts                        # Single announcement details
├── get-all-announcement-target-user-uuid-list.dto.ts   # Target user resolution
├── remove-file-from-announcement.dto.ts                # File removal operations
├── send-announcement.dto.ts                            # FCM notification delivery
├── update-announcement-comment.dto.ts                  # Comment updates
└── update-announcement.dto.ts                          # Announcement updates
```

### Domain Placement
- **Parent Module**: Communication & Notifications
- **Domain**: Multi-organizational messaging system
- **Priority**: P2 (Supporting functionality)
- **Type**: API Interface Layer

## Core Implementation Details

### Primary DTOs

#### CreateAnnouncementDto
**Purpose**: Comprehensive announcement creation with multi-target support

**Key Features**:
- **Multi-target delivery**: Supports TongPlace-wide, role-based, and agency-specific targeting
- **File attachments**: Images and documents with size/count limits
- **Permission integration**: Role-based access control with USER_TYPE validation
- **MongoDB integration**: Uses ContractorDocument and TongPlaceDocument references

**Target Audience Types**:
- `TONG_PLACE_ALL_MEMBER`: All site members
- `TONG_PLACE_ALL_MANAGER`: Management only
- `EACH_AGENCY`: Specific contractors/partner companies
- `ALL_TONG_PLACE`: Cross-site announcements

**Announcement Types**:
- `CONTRACTOR_ANNOUNCEMENT`: Basic announcements
- `TONG_PLACE_ANNOUNCEMENT`: Site-pinned announcements
- `HEAD_QUARTERS_ANNOUNCEMENT`: Company-wide announcements

#### FindAnnouncementsDto  
**Purpose**: Advanced search and pagination for announcements

**Search Capabilities**:
- **Keyword search**: Title-based filtering
- **Type filtering**: By announcement type
- **Site scoping**: TongPlace-specific queries
- **Dual pagination**: Page-based and cursor-based pagination

**Pagination Strategies**:
- `SearchAnnouncementsByPageNationDto`: Traditional page/count pagination
- `SearchAnnouncementsByCursorDto`: MongoDB cursor-based pagination for large datasets

#### UpdateAnnouncementDto
**Purpose**: Selective announcement modification

**Update Scope**:
- Content modification (title, description)
- Targeting changes (audience, agency parameters)
- Visibility controls (public/private)
- Permission updates (role-based access)

### Specialized DTOs

#### File Management
- `AddFileToAnnouncementDto`: Handles file attachment operations
- `RemoveFileFromAnnouncementDto`: Manages file removal
- **Integration**: Uses DefaultFileDocument schema from files module

#### Comment System
- `CreateAnnouncementRootCommentDto`: Thread initiation
- `UpdateAnnouncementCommentDto`: Comment modification
- `DeleteAnnouncementCommentDto`: Comment removal
- `FindAnnouncementReplyCommentDto`: Nested comment retrieval

#### Notification Integration
- `SendAnnouncementDto`: FCM push notification delivery
- **Extends**: RemoFcmDataBaseDto for notification infrastructure
- **Data payload**: Announcement metadata for mobile apps

## Business Logic & Rules

### Permission System
**Role-based targeting**:
```typescript
AnnouncementTargetPermission = {
  allManager: [OWNER, CO_OWNER, MANAGER],
  commonMember: [COMMON_MEMBER],
  allMember: [OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER]
}
```

**Authorization patterns**:
- Authors can modify/delete their announcements
- Managers can access all announcement types
- Common members have read-only access to public announcements

### Content Constraints
**MongoDB limits** (from MongoConstraintConstants):
- `ANNOUNCEMENT_TITLE_LENGTH`: Title character limit
- `ANNOUNCEMENT_DESCRIPTION_LENGTH`: Content character limit
- `ANNOUNCEMENT_IMAGES_LIST_LENGTH`: Max image attachments
- `ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH`: Max file attachments

### Multi-Target Delivery
**Agency-specific targeting**:
- Supports contractor and partner company specific delivery
- Uses `CreateAnnouncementForEachAgencyDto` for organization targeting
- Validates organization resource types via `OrganizationQuotaEnum`

## Dependencies

### Internal Dependencies
- **Enums**: AnnouncementType enums, USER_TYPE from users module
- **Schemas**: ContractorDocument, TongPlaceDocument, PartnerCompanyDocument
- **Constants**: MongoConstraintConstants for validation limits
- **Utilities**: MarkDownUtils for Swagger documentation, EnumUtil for validation

### External Dependencies
- **class-validator**: Extensive validation decorators
- **class-transformer**: Data transformation (Boolean conversion)
- **@nestjs/swagger**: Comprehensive API documentation
- **MongoDB**: Object ID validation and document references

## Integration Points

### Database Integration
**MySQL entities**:
- User authentication and role verification
- TongPlace and organization relationship validation

**MongoDB collections**:
- announcements: Primary document storage
- Embedded file documents and comment threads
- Cross-references to contractor/partner company docs

### API Integration
**Controller patterns**:
- Multi-route support for different user types (contractors, partner companies, admins)
- Bulk operations for announcement management
- Real-time notification triggers

### Service Integration
- **NotificationService**: FCM push notification delivery
- **FileService**: Attachment management
- **PermissionService**: Role-based access validation
- **MessageGatewayService**: WebSocket real-time updates

## Technical Specifications

### Validation Patterns
**UUID validation**: Consistent use of `@IsUUID(4)` for entity references
**MongoDB validation**: `@IsMongoId()` for announcement and comment IDs
**Content validation**: `@MaxLength()` with business-defined limits
**Enum validation**: `@IsIn()` with utility-generated enum keys

### Transformation Patterns
**Boolean conversion**: `@Transform(transformWrapper(Boolean))` for form data
**Optional fields**: Extensive use of `@IsOptional()` for partial updates
**Nested validation**: `@ValidateNested()` for complex embedded objects

### Documentation Patterns
**Swagger integration**: Rich `@ApiProperty()` descriptions with markdown tables
**GFM tables**: Generated documentation for enum values
**Business context**: Detailed descriptions linking technical and business requirements

## Error Handling

### Validation Errors
- UUID format validation for all entity references
- MongoDB ObjectId validation for announcement operations
- Content length validation with meaningful error messages
- Permission-based access control validation

### Business Logic Validation
- Target audience consistency validation
- Organization resource type validation
- File attachment limit enforcement
- Author authorization validation

## Performance Considerations

### Query Optimization
**Pagination strategies**:
- Page-based for small result sets
- Cursor-based for large announcement lists
- MongoDB indexing on frequently queried fields

**Field selection**:
- Optional field loading for performance
- Selective updates to minimize document rewrites
- Efficient targeting query patterns

### Caching Strategy
- Announcement list caching by TongPlace
- User permission caching
- File metadata caching

## Reconstruction Guidelines

### Adding New DTOs
1. **Analysis**: Identify new announcement workflow requirements
2. **Validation**: Apply consistent validation patterns
3. **Documentation**: Use established Swagger documentation patterns  
4. **Integration**: Ensure proper enum and schema integration
5. **Testing**: Validate all permission and targeting scenarios

### Modification Guidelines
**Permission changes**:
- Update AnnouncementTargetPermission constants
- Modify role-based validation logic
- Update authorization service integration

**Content constraints**:
- Modify MongoConstraintConstants
- Update validation decorators
- Consider database migration needs

**Targeting enhancements**:
- Extend target audience enums
- Add new organization resource types
- Update query optimization strategies

### Dependencies Management
When modifying DTOs:
1. Update corresponding controller methods
2. Modify service layer implementations
3. Update database schema if needed
4. Review notification integration
5. Test permission validation logic

## Related Components

### Core Modules
- `announcements/enum/` - Type definitions and constants
- `announcements/schemas/` - MongoDB document definitions
- `announcements/responses/` - API response structures

### Integration Modules
- `users/` - Role and permission management
- `files/` - Attachment handling
- `message-gate-way/` - Real-time communication
- `emergency-sirens/` - Notification infrastructure

### Supporting Modules
- `contractors/` - Contractor organization management
- `partner-companies/` - Partner organization management
- `tong-places/` - Construction site management

---

*This DTO collection provides comprehensive API interfaces for the HongTong announcement system, supporting complex multi-organizational communication workflows with robust permission controls and efficient content delivery.*