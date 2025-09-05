# Announcements Responses Component Documentation

## Component Overview

The `src/handler/announcements/responses` folder contains TypeScript response class definitions for the announcements system API endpoints. This component is part of the **communication & notifications** domain within the HongTong construction site management system and provides standardized API response structures for announcement-related operations.

**Component Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Domain**: Communication & Notifications

## Technical Architecture

### Core Structure
```
src/handler/announcements/responses/
├── create-announcement-comment.success.response.ts    # Comment response classes
├── create-announcement.success.response.ts           # Announcement creation responses  
├── find-announcement-reply-comments.success.response.ts # Reply pagination responses
├── find-one-announcement.success.response.ts         # Single announcement responses
└── search-announcements.success.response.ts          # Search result responses
```

### Response Class Hierarchy

The component follows a hierarchical inheritance pattern based on MongoDB document structures:

1. **Base Response Classes**
   - `MongoDBModelBaseResponse` - Foundation for all MongoDB-based responses
   - `CreateAnnouncementBaseResponse` - Core announcement data structure
   - `EachAgencyBaseResponse` - Agency-specific announcement targeting

2. **Comment Response Classes**
   - `CreateAnnouncementCommentBaseResponse` - Basic comment structure
   - `PopulatedAnnouncementCommentBaseResponse` - Comment with populated references
   - `CreateAnnouncementRootCommentBaseResponse` - Root-level comments with replies
   - `CreateAnnouncementReplyCommentBaseResponse` - Reply comments

3. **Search and Pagination Responses**
   - Pagination-based responses (`*ByPageNation*`)
   - Cursor-based responses (`*ByCursor*`)

## Dependencies

### Internal Dependencies
- `../../../base/responseBaseClass` - Base response classes
- `../schemas/announcement-comment.schema` - MongoDB schema types
- `../../documents/responses/create-first-assessment-document.success.response` - Shared document response types
- `../../../constants/MongoConstraintConstants` - Field length constraints
- `../../../utils/MarkDownUtils` - Markdown table generation
- `../../../utils/EnumUtil` - Enum utility functions
- `../enum/announcement-type.enum` - Announcement type definitions

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- Various enum and type definitions from user, organization-quota, and files modules

## Core Implementation Details

### 1. Announcement Base Response (`CreateAnnouncementBaseResponse`)

**Purpose**: Defines the complete structure of an announcement document with all associated metadata.

**Key Fields**:
- `contractor?: ContractorDocumentBaseResponse` - Optional contractor (for individual contractor announcements)
- `tongPlace: TongPlaceDocumentBaseResponse` - Required workplace reference
- `authorName: string` - Author's display name
- `authorUUID: string` - Author's unique identifier
- `jobTitle: string` - Author's job title
- `eachAgency?: EachAgencyBaseResponse` - Agency-specific targeting configuration
- `targetPermissions: USER_TYPE[]` - Permission-based targeting (empty array = all users)
- `isPublic: boolean` - Public visibility flag
- `announcementType: AnnouncementType` - Type of announcement
- `targetAudienceType?: AnnouncementTargetAudienceType` - Audience targeting type
- `title: string` - Announcement title (length limited by `ANNOUNCEMENT_TITLE_LENGTH`)
- `description: string` - Announcement content (length limited by `ANNOUNCEMENT_DESCRIPTION_LENGTH`)
- `comments: CreateAnnouncementRootCommentBaseResponse[]` - Associated comments
- `images: DefaultFileDefaultSuccessResponse[]` - Attached images (limited by `ANNOUNCEMENT_IMAGES_LIST_LENGTH`)
- `files: DefaultFileDefaultSuccessResponse[]` - Attached files (limited by `ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH`)

### 2. Comment System Responses

**Two-Level Comment Structure**:
- **Root Comments**: Top-level comments on announcements
- **Reply Comments**: Replies to root comments (maximum depth of 1)

**Comment Base Fields**:
- `contractor: ContractorDocumentBaseResponse` - Comment author's contractor info
- `tongPlace: TongPlaceDocumentBaseResponse` - Workplace context
- `announcement: string | CreateAnnouncementBaseResponse` - Parent announcement (ID or populated)
- `kind: AnnouncementCommentDocumentKindType` - Comment type (comment/reply)
- `authorName: string` - Comment author name
- `authorUUID: string` - Comment author UUID
- `jobTitle: string` - Comment author job title
- `text: string` - Comment content (limited by `ANNOUNCEMENT_COMMENT_TEXT_LENGTH`)

**Root Comment Extensions**:
- `replies: string[] | CreateAnnouncementReplyCommentBaseResponse[]` - Associated replies (limited by `ANNOUNCEMENT_REPLIES_MAX_LENGTH`)

**Reply Comment Extensions**:
- `rootComment: string | CreateAnnouncementRootCommentBaseResponse` - Parent comment reference

### 3. Agency-Specific Targeting (`EachAgencyBaseResponse`)

**Purpose**: Enables announcements to target specific agencies (contractors or partner companies) within a workplace.

**Key Fields**:
- `uuid: string` - Target agency UUID
- `organizationResourceType: TOrganizationResourceKey` - Agency type (Contractor/PartnerCompany)
- `targetAudienceType: AnnouncementEachAgencyTargetAudienceType` - Specific audience within agency

### 4. Search and Pagination Responses

**Pagination-Based Search** (`SearchAnnouncementsByPageNationSuccessResponse`):
- `announcements: CreateAnnouncementSuccessResponse[]` - Result list
- `totalCount: number` - Total matching records for pagination

**Cursor-Based Search** (`SearchAnnouncementsByCursorSuccessResponse`):
- `announcements: CreateAnnouncementSuccessResponse[]` - Result list
- `totalCount: number` - Approximate remaining count (for infinite scroll, not exact pagination)

**Important Note**: Cursor-based search totalCount is intentionally imprecise for performance reasons and should not be used for traditional pagination UI.

## Business Logic and Rules

### 1. Announcement Targeting Rules
- **All Users**: Empty `targetPermissions` array targets all users in the workplace
- **Permission-Based**: Non-empty `targetPermissions` array targets users with specific permissions
- **Agency-Specific**: When `targetAudienceType` is `EACH_AGENCY`, `eachAgency` field must be populated

### 2. Comment System Rules
- **Maximum Reply Depth**: 1 level (comments → replies, no nested replies)
- **Reply Limits**: Maximum `ANNOUNCEMENT_REPLIES_MAX_LENGTH` replies per comment
- **Content Limits**: Text content limited by `ANNOUNCEMENT_COMMENT_TEXT_LENGTH`

### 3. File Attachment Rules
- **Image Attachments**: Limited to `ANNOUNCEMENT_IMAGES_LIST_LENGTH` images
- **File Attachments**: Limited to `ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH` files
- **File References**: Uses `DefaultFileDefaultSuccessResponse` for consistent file metadata

### 4. Content Constraints
- **Title Length**: Limited by `ANNOUNCEMENT_TITLE_LENGTH` constant
- **Description Length**: Limited by `ANNOUNCEMENT_DESCRIPTION_LENGTH` constant
- **Author Information**: Always includes name, UUID, and job title for accountability

## Integration Points

### 1. With Announcements Module
- Used by `announcements.controller.ts` for API response formatting
- Integrated with `announcements.service.ts` for data transformation

### 2. With Documents System
- Reuses document response types (`ContractorDocumentBaseResponse`, `TongPlaceDocumentBaseResponse`)
- Shares file handling patterns with documents module

### 3. With Files System
- Uses `DefaultFileDefaultSuccessResponse` for file attachments
- Integrates with file permission and access control systems

### 4. With User Management
- References `USER_TYPE` enum for permission-based targeting
- Uses user UUID and profile information for author attribution

### 5. With MongoDB Schemas
- Corresponds directly to MongoDB schema definitions in `../schemas`
- Supports both populated and non-populated reference patterns

## Technical Specifications

### API Documentation Integration
- All response classes use `@nestjs/swagger` decorators
- Rich API documentation with field descriptions, constraints, and examples
- Enum values documented with GFM tables for better readability
- Markdown line breaks used for complex field descriptions

### Type Safety
- Strict TypeScript typing with interfaces and enums
- Optional fields properly marked with `?` operator
- Array types explicitly defined with `type: () => [ClassName]`

### Inheritance Patterns
- Uses `OmitType` from `@nestjs/swagger` for selective field inheritance
- Extends base classes for consistent field definitions
- Separates populated vs non-populated response variants

### Constraint Integration
- Field length limits defined in `MongoConstraintConstants`
- Constraints referenced in API documentation for client validation
- Consistent limit enforcement across all announcement content

## Reconstruction Guidelines

### 1. Adding New Response Types
```typescript
// Follow the established inheritance pattern
export class NewAnnouncementResponseType extends CreateAnnouncementBaseResponse {
  @ApiProperty({
    description: 'Field description with constraints',
    required: true,
    nullable: false,
  })
  newField: string;
}
```

### 2. Modifying Existing Responses
- Update corresponding MongoDB schemas simultaneously
- Maintain backward compatibility for API consumers
- Update constraint constants if field limits change
- Regenerate API documentation after changes

### 3. Adding Comment Features
- Extend comment base classes rather than creating new hierarchies
- Maintain the two-level comment structure (root → replies)
- Update both populated and non-populated variants

### 4. Search Response Extensions
- Provide both pagination and cursor-based variants
- Include appropriate count fields for UI needs
- Document performance implications of totalCount calculations

### 5. File Integration
- Use consistent file response types across all attachments
- Maintain separate arrays for images vs general files
- Respect file count limitations defined in constants

---

This response component provides a comprehensive and type-safe API interface for the announcements system, supporting complex targeting rules, hierarchical comments, and efficient search patterns while maintaining consistency with the overall HongTong architecture.