# Announcements Schemas Component Documentation

## Component Overview

The `src/handler/announcements/schemas` folder contains MongoDB schema definitions for the announcements system using Mongoose ODM. This component is part of the **communication & notifications** domain within the HongTong construction site management system and provides the data model for announcement-related documents stored in MongoDB.

**Component Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Domain**: Communication & Notifications  
**Database**: MongoDB (Mongoose ODM)

## Technical Architecture

### Core Structure
```
src/handler/announcements/schemas/
├── announcement.schema.ts                  # Main announcement document schema
├── announcement-comment.schema.ts          # Base comment schema with discriminators
├── announcement-each-agency.schema.ts      # Agency-specific targeting schema
├── announcement-my-list.schema.ts          # User's announcement list schema
├── announcement-reply-comment.schema.ts    # Reply comment discriminator schema
└── announcement-root-comment.schema.ts     # Root comment discriminator schema
```

### Schema Inheritance Architecture

The schemas implement a sophisticated inheritance pattern using Mongoose discriminators:

1. **Base Schema**: `RemoBaseSchema` - Provides common MongoDB document fields
2. **Comment Discriminators**: Uses discriminator pattern for comment hierarchy
3. **Embedded Documents**: File attachments and agency targeting as embedded schemas

### Document Relationships
```
Announcement (Main Document)
├── contractor? (Embedded Document from contractors schema)
├── partnerCompany? (Embedded Document from partner-companies schema)
├── tongPlace (Embedded Document from tong-places schema)
├── eachAgency? (Embedded EachAgencySchema)
├── comments[] (ObjectId References to AnnouncementComment)
├── images[] (Embedded DefaultFileSchema)
└── files[] (Embedded DefaultFileSchema)

AnnouncementComment (Base with Discriminators)
├── AnnouncementRootComment (Discriminator)
│   └── replies[] (ObjectId References to AnnouncementReplyComment)
└── AnnouncementReplyComment (Discriminator)
    └── rootComment (ObjectId Reference to AnnouncementRootComment)

AnnouncementMyList (User's Announcement List)
└── announcements[] (ObjectId References to Announcement)
```

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseSchema` - Base MongoDB schema class
- `../../../mongo-database/mongodb.module` - MongoDB module types
- `../../contractors/schemas/contractor.schema` - Contractor embedded document
- `../../tong-places/schemas/tongPlace.schema` - TongPlace embedded document
- `../../partner-companies/schemas/partner-company.schema` - PartnerCompany embedded document
- `../../files/schemas/default-file.schema` - File attachment schema
- `../../../constants/MongoConstraintConstants` - Field length constraints
- `../../../constants/VarcharConstants` - Common field constraints
- `../../../mongo-database/utils/validators/schema-property-validators` - Validation functions
- `../enum/announcement-type.enum` - Announcement type definitions

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `mongoose` - MongoDB ODM (`Schema`, `HydratedDocument`, `Types`)

## Core Implementation Details

### 1. Announcement Schema (`AnnouncementSchema`)

**Purpose**: Main document schema for announcements in the construction site management system.

**Collection**: `announcements`

**Key Fields**:
- `contractor?: ContractorDocument` - Optional contractor (for contractor-specific announcements)
- `partnerCompany?: PartnerCompanyDocument` - Optional partner company (for partner company announcements)
- `tongPlace: TongPlaceDocument` - Required workplace context (embedded document)
- `authorName: string` - Author display name (max: `NAME_LENGTH_CONSTANT`)
- `authorUUID: string` - Author's unique identifier (UUID validation)
- `jobTitle: string` - Author's job title (max: `NAME_LENGTH_CONSTANT`)
- `eachAgency?: EachAgencyDocument` - Agency-specific targeting configuration
- `targetPermissions: USER_TYPE[]` - Permission-based targeting (empty = all users)
- `isPublic: boolean` - Public visibility flag (default: false)
- `announcementType: AnnouncementType` - Type classification (default: `CONTRACTOR_ANNOUNCEMENT`)
- `targetAudienceType?: AnnouncementTargetAudienceType` - Audience targeting strategy
- `title: string` - Announcement title (max: `ANNOUNCEMENT_TITLE_LENGTH`)
- `description: string` - Announcement content (max: `ANNOUNCEMENT_DESCRIPTION_LENGTH`)
- `comments: ObjectId[]` - References to comment documents
- `images: DefaultFileDocument[]` - Embedded image attachments (max: `ANNOUNCEMENT_IMAGES_LIST_LENGTH`)
- `files: DefaultFileDocument[]` - Embedded file attachments (max: `ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH`)

**Announcement Types**:
- `CONTRACTOR_ANNOUNCEMENT` - Standard announcements
- `TONG_PLACE_ANNOUNCEMENT` - Workplace-specific announcements (pinned at top)
- `HEAD_QUARTERS_ANNOUNCEMENT` - Corporate/headquarters announcements

**Schema Configuration**:
- Timestamps: `createdAt`, `updatedAt`
- Auto-create and auto-index enabled
- Array length validation for file attachments

### 2. Comment System Schemas

#### Base Comment Schema (`AnnouncementCommentSchema`)

**Purpose**: Base schema for all comment types using Mongoose discriminator pattern.

**Collection**: `announcementcomments`

**Discriminator Key**: `kind` - Determines comment type (root or reply)

**Common Fields**:
- `contractor: ContractorDocument` - Comment author's contractor info (embedded)
- `partnerCompany?: PartnerCompanyDocument` - Optional partner company info (embedded)
- `tongPlace: TongPlaceDocument` - Workplace context (embedded)
- `announcement: ObjectId` - Reference to parent announcement
- `authorUUID: string` - Comment author UUID (validated)
- `kind: AnnouncementCommentDocumentKindType` - Discriminator field
- `authorName: string` - Comment author name (max: `NAME_LENGTH_CONSTANT`)
- `jobTitle: string` - Comment author job title (max: `NAME_LENGTH_CONSTANT`)
- `text: string` - Comment content (max: `ANNOUNCEMENT_COMMENT_TEXT_LENGTH`)

**Discriminator Configuration**:
- Uses `kind` field to differentiate between root and reply comments
- Supports discriminators: `AnnouncementRootComment`, `AnnouncementReplyComment`

#### Root Comment Schema (`AnnouncementRootCommentSchema`)

**Purpose**: Top-level comments on announcements with reply management.

**Additional Fields**:
- `replies: ObjectId[]` - References to reply comments
  - Minimum: `ANNOUNCEMENT_REPLIES_MIN_LENGTH`
  - Maximum: `ANNOUNCEMENT_REPLIES_MAX_LENGTH`
  - Validated with `arrayMinMaxLengthValidator`

**Business Rules**:
- Root comments can have multiple replies
- Reply count is limited to prevent excessive nesting
- References managed via ObjectId array

#### Reply Comment Schema (`AnnouncementReplyCommentSchema`)

**Purpose**: Second-level comments that reply to root comments.

**Additional Fields**:
- `rootComment: ObjectId` - Reference to parent root comment

**Business Rules**:
- Reply comments cannot have their own replies (maximum depth: 1)
- Must reference a valid root comment
- Maintains bi-directional relationship with root comment

### 3. Agency Targeting Schema (`EachAgencySchema`)

**Purpose**: Enables announcements to target specific agencies within a workplace.

**Collection**: `eachagencys`

**Key Fields**:
- `uuid: string` - Target agency UUID (validated)
- `name: string` - Agency display name
- `organizationResourceType: TOrganizationResourceKey` - Agency type (Contractor/PartnerCompany)
- `targetAudienceType: AnnouncementEachAgencyTargetAudienceType` - Specific audience within agency

**Supported Organization Types**:
- All types from `OrganizationQuotaEnum` except `TongPlace`
- Typically: `Contractor`, `PartnerCompany`

**Target Audience Types**:
- Defined in `AnnouncementEachAgencyTargetAudienceEnum`
- Default: `ALL` (all members of the agency)

### 4. User's Announcement List Schema (`AnnouncementMyListSchema`)

**Purpose**: Manages personalized announcement lists for individual users.

**Collection**: `announcementmylists`

**Key Fields**:
- `ownerUUID: string` - List owner's user UUID (unique, validated)
- `announcements: ObjectId[]` - References to announcements the user should receive

**Business Rules**:
- One list per user (enforced by unique constraint on `ownerUUID`)
- Contains announcements targeted to the user based on permissions and agency membership
- Used for personalized announcement delivery and read status tracking

## Business Logic and Rules

### 1. Announcement Visibility Rules
- **Public Announcements**: `isPublic: true` - Visible to all users in the workplace
- **Private Announcements**: `isPublic: false` - Visible only to targeted users
- **Permission-Based Targeting**: Non-empty `targetPermissions` limits visibility to users with specific permissions
- **Agency-Specific Targeting**: When `targetAudienceType` is `EACH_AGENCY`, `eachAgency` field must be populated

### 2. Comment Hierarchy Rules
- **Maximum Depth**: 1 level (comments → replies, no nested replies)
- **Reply Limits**: Root comments limited to `ANNOUNCEMENT_REPLIES_MAX_LENGTH` replies
- **Content Limits**: All comment text limited by `ANNOUNCEMENT_COMMENT_TEXT_LENGTH`
- **Author Context**: All comments maintain contractor, partner company, and workplace context

### 3. File Attachment Rules
- **Image Attachments**: Limited to `ANNOUNCEMENT_IMAGES_LIST_LENGTH` images
- **File Attachments**: Limited to `ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH` files
- **Embedded Storage**: Files stored as embedded documents for atomic operations
- **Validation**: Array length validation enforced at schema level

### 4. Content Constraints
- **Title Length**: `ANNOUNCEMENT_TITLE_LENGTH` character limit
- **Description Length**: `ANNOUNCEMENT_DESCRIPTION_LENGTH` character limit
- **Author Fields**: Names limited by `NAME_LENGTH_CONSTANT`
- **UUID Validation**: All UUID fields validated with `uuidValidator`

### 5. Targeting Logic
- **Empty Permissions**: `targetPermissions: []` targets all users
- **Specific Permissions**: Non-empty array targets users with matching permissions
- **Agency Targeting**: Combines agency selection with audience type for fine-grained control
- **Multiple Authors**: Supports both contractor and partner company authors

## Integration Points

### 1. With Response Classes
- Schema definitions correspond to response classes in `../responses`
- Supports both populated and non-populated document patterns
- Maintains consistency between database structure and API responses

### 2. With Other MongoDB Collections
- **Comments**: References announcement documents via ObjectId
- **Files**: Embeds file documents for atomic file operations
- **User Lists**: References announcements for personalized delivery

### 3. With MySQL Entities
- **Contractors**: References MySQL contractor entities via UUID
- **Partner Companies**: References MySQL partner company entities via UUID
- **TongPlaces**: References MySQL workplace entities via UUID
- **Users**: Author information linked to MySQL user entities

### 4. With Permission System
- **USER_TYPE**: Integrates with permission enumeration from user module
- **Organization Quotas**: Uses organization resource types for agency targeting
- **Role-Based Access**: Supports fine-grained permission-based targeting

## Technical Specifications

### MongoDB Configuration
- **Auto-create**: Collections automatically created
- **Auto-index**: Indexes automatically managed
- **Timestamps**: Automatic `createdAt` and `updatedAt` fields
- **Soft Deletes**: `deletedAt` field for soft delete functionality

### Schema Patterns
- **Embedded Documents**: Contractor, partner company, workplace, and file data embedded for performance
- **Object References**: Comments and user lists use ObjectId references for flexibility
- **Discriminators**: Comment system uses discriminator pattern for type-safe inheritance
- **Validation**: Schema-level validation for UUIDs, array lengths, and string lengths

### Index Strategy
- **Compound Indexes**: Likely on `tongPlace` + `announcementType` for efficient workplace queries
- **Unique Constraints**: `ownerUUID` in announcement lists prevents duplicate user lists
- **Reference Optimization**: ObjectId fields automatically indexed for join performance

### API Documentation Integration
- All schemas include Swagger decorators for API documentation
- Field descriptions include constraint information
- Enum values documented with GFM tables
- Complex field relationships explained in descriptions

## Reconstruction Guidelines

### 1. Adding New Schema Types
```typescript
// Follow the established pattern
export class NewAnnouncementSchemaType extends RemoBaseSchema {
  // Field definitions with ApiProperty decorators
  
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () => NewAnnouncementSchemaType.name.toLowerCase() + 's';
  
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    // Schema definition with validation
  };
}
```

### 2. Modifying Existing Schemas
- Update both schema definition and corresponding response classes
- Maintain backward compatibility for existing documents
- Update constraint constants if field limits change
- Consider index implications for new fields

### 3. Adding Comment Features
- Extend discriminator schemas rather than base comment schema
- Maintain the two-level hierarchy (root → replies)
- Update reply count validators if limits change
- Ensure bi-directional reference integrity

### 4. Adding Targeting Features
- Extend `EachAgencySchema` for new targeting options
- Update enum definitions for new audience types
- Maintain consistency with organization quota system
- Consider performance implications of complex targeting queries

### 5. File Integration Updates
- Use consistent embedded document patterns
- Maintain array length validations
- Update file schema references if file structure changes
- Consider atomic operation requirements for file updates

---

This schema component provides a robust and flexible data model for the announcements system, supporting complex targeting rules, hierarchical comments, file attachments, and personalized delivery while maintaining referential integrity with the broader HongTong system architecture.