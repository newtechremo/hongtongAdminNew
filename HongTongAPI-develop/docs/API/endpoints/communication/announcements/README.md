# Announcements System API Documentation

## Overview
The Announcements System is a critical communication infrastructure for construction site management, enabling contractors and partner companies to broadcast important information, safety notices, and operational updates to their teams working at construction sites.

## System Architecture

### Core Features
- **Multi-Type Announcements**: Support for contractor, site-specific, and headquarters announcements
- **Role-Based Targeting**: Announcements can target specific user roles and audiences
- **File Attachments**: Support for images and document attachments via S3 storage
- **Real-time Notifications**: FCM push notifications and WebSocket updates
- **Comment System**: Hierarchical commenting with root comments and replies
- **Permission-Based Access**: Comprehensive role and permission validation

### Data Storage
- **MongoDB**: Primary storage for announcement documents and metadata
- **AWS S3**: File storage for images and document attachments
- **Redis**: Caching and real-time notification management

## API Endpoints

### Creation Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | [/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}](./POST-contractors-contractorUUID-tong-places-tongPlaceUUID.md) | Create contractor announcement |
| POST | [/contractors/{contractorUUID}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}](./POST-contractors-contractorUUID-partner-companies-partnerCompanyUUID-tong-places-tongPlaceUUID.md) | Create partner company announcement |

### Search & Discovery Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | [/contractors/{contractorUUID}/search/page](./GET-contractors-contractorUUID-search-page.md) | Search announcements with page pagination |
| GET | [/contractors/{contractorUUID}/search/cursor](./GET-contractors-contractorUUID-search-cursor.md) | Search announcements with cursor pagination |

### Detail & Comment Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | [/contractors/{contractorUUID}/announcements/{announcementId}/page](./GET-contractors-contractorUUID-announcements-announcementId-page.md) | Get announcement details with comments (page) |
| GET | [/contractors/{contractorUUID}/announcements/{announcementId}/cursor](./GET-contractors-contractorUUID-announcements-announcementId-cursor.md) | Get announcement details with comments (cursor) |

### Management Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| PATCH | [/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}](./PATCH-contractors-contractorUUID-tong-places-tongPlaceUUID-announcements-announcementId.md) | Update announcement |
| DELETE | [/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}](./DELETE-contractors-contractorUUID-tong-places-tongPlaceUUID-announcements-announcementId.md) | Delete announcement (soft delete) |

### User-Specific Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | [/me/cursor & /me/page](./GET-me-announcements.md) | Get user's own announcements |

## Announcement Types

### CONTRACTOR_ANNOUNCEMENT
- **Purpose**: Basic announcements for general communication
- **Created by**: Contractors and partner companies
- **Scope**: Site-specific or cross-site
- **Visibility**: Based on target audience settings

### TONG_PLACE_ANNOUNCEMENT
- **Purpose**: Site-specific announcements (pinned to top)
- **Created by**: Contractors only (requires elevated permissions)
- **Scope**: Single construction site
- **Visibility**: Prominent display in site announcement lists

### HEAD_QUARTERS_ANNOUNCEMENT
- **Purpose**: Organization-wide headquarters announcements
- **Created by**: Contractors with headquarters permissions
- **Scope**: All sites under contractor
- **Visibility**: Visible regardless of attendance status

## Target Audience Types

### TONG_PLACE_ALL_MEMBER
- **Recipients**: All user roles at the construction site
- **Roles**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Use Case**: Site-wide communications affecting everyone

### TONG_PLACE_ALL_MANAGER
- **Recipients**: Management roles only
- **Roles**: OWNER, CO_OWNER, MANAGER
- **Use Case**: Management-level decisions and communications

### EACH_AGENCY
- **Recipients**: Specific contractor or partner company
- **Targeting**: Granular control over organization and role targeting
- **Use Case**: Agency-specific instructions or updates

### ALL_TONG_PLACE
- **Recipients**: All users across all contractor's sites
- **Scope**: Organization-wide announcements
- **Use Case**: Company-wide policies or updates

## Authentication & Authorization

### Security Requirements
- **JWT Authentication**: All endpoints require valid JWT tokens
- **Role-Based Access**: User roles determine available operations
- **Permission Profiles**: Contractor and partner company permission validation
- **Guard Protection**: Multi-layered security guards for system integrity

### Permission Hierarchy
1. **Contractor Owners**: Full access to all announcement types and operations
2. **Contractor Managers**: Create/edit contractor and site announcements
3. **Partner Company Managers**: Create partner company announcements
4. **Common Members**: View announcements, add comments
5. **Viewers**: Read-only access to public announcements

## File Management

### Supported File Types
- **Images**: JPG, PNG, GIF (up to 10 per announcement)
- **Documents**: PDF, DOC, XLS, TXT (up to 10 per announcement)
- **Storage**: AWS S3 private buckets with pre-signed URLs
- **Access Control**: Files inherit announcement permissions

### File Upload Process
1. **Multipart Upload**: Files uploaded as part of announcement creation
2. **S3 Integration**: Automatic upload to private S3 buckets
3. **Metadata Storage**: File information stored in announcement document
4. **URL Generation**: Pre-signed URLs for secure access

## Real-time Features

### Notification System
- **FCM Push Notifications**: Mobile device notifications
- **WebSocket Updates**: Real-time announcement updates
- **Target-Based Delivery**: Notifications sent only to relevant users
- **Attendance Integration**: Delivery based on user presence and permissions

### Comment System
- **Hierarchical Structure**: Root comments with nested replies (2-level depth)
- **Real-time Updates**: Live comment additions and updates
- **Author Information**: Full author context including job titles
- **Permission Filtering**: Comments filtered by user access rights

## Data Models

### Announcement Schema
```javascript
{
  contractor: ContractorDocument,
  partnerCompany?: PartnerCompanyDocument,
  tongPlace: TongPlaceDocument,
  authorName: string,
  authorUUID: string,
  jobTitle: string,
  targetPermissions: USER_TYPE[],
  isPublic: boolean,
  announcementType: AnnouncementType,
  targetAudienceType?: AnnouncementTargetAudienceType,
  title: string,
  description: string,
  comments: ObjectId[],
  images: DefaultFileDocument[],
  files: DefaultFileDocument[],
  createdAt: Date,
  updatedAt: Date,
  deletedAt?: Date
}
```

### File Schema
```javascript
{
  fileName: string,
  url: string,
  size: number,
  mimeType: string
}
```

## Business Rules

### Creation Rules
1. **Author Attribution**: All announcements track original author
2. **Permission Validation**: Users must have appropriate role permissions
3. **File Limits**: Maximum 10 images and 10 files per announcement
4. **Content Limits**: Title (100 chars), Description (1000 chars)

### Update Rules
1. **Author-Only Updates**: Generally only authors can modify their announcements
2. **Automatic Recalculation**: Target permissions recalculated on audience changes
3. **Transaction Safety**: All updates wrapped in database transactions
4. **Notification Triggers**: Updates may trigger new notifications

### Deletion Rules
1. **Soft Delete**: Announcements marked as deleted, not permanently removed
2. **Author Permissions**: Only authors can delete their announcements
3. **Cascade Behavior**: Comments preserved but become inaccessible
4. **Audit Trail**: Complete deletion history maintained

## Error Handling

### Common Error Codes
- **400 Bad Request**: Validation failures, invalid parameters
- **401 Unauthorized**: Missing or invalid authentication
- **403 Forbidden**: Insufficient permissions for operation
- **404 Not Found**: Announcement, contractor, or site not found

### Validation Rules
- **Required Fields**: Title, description, announcement type
- **Format Validation**: UUIDs, ObjectIds, file types
- **Business Validation**: Permission checks, file limits
- **Data Integrity**: Referential integrity for related entities

## Performance Considerations

### Pagination Strategies
- **Cursor Pagination**: Optimal for real-time feeds and mobile applications
- **Page Pagination**: Better for traditional web interfaces with navigation
- **Index Optimization**: Efficient database indexes for search operations
- **Memory Management**: Streaming results for large datasets

### Caching Strategy
- **Search Results**: Temporary caching of frequent search queries
- **File URLs**: Pre-signed URL caching with appropriate expiration
- **Permission Data**: User permission profiles cached for performance
- **Real-time Invalidation**: Cache invalidation on data changes

## Integration Points

### External Services
- **AWS S3**: File storage and delivery
- **Firebase FCM**: Push notification delivery
- **Redis**: Caching and WebSocket scaling
- **MongoDB**: Primary data storage

### Internal Systems
- **User Management**: Authentication and role validation
- **TongPlace Management**: Construction site integration
- **Contractor Management**: Organization and permission integration
- **WebSocket Gateway**: Real-time communication infrastructure

## Usage Examples

### Typical Workflow
1. **Create Announcement**: Contractor creates safety announcement with attachments
2. **Target Distribution**: System calculates target audience based on role settings
3. **Real-time Delivery**: FCM notifications sent, WebSocket updates broadcasted
4. **User Interaction**: Recipients view announcement, add comments, download files
5. **Management**: Author updates announcement details or deletes when outdated

### Common Integration Patterns
- **Mobile Apps**: Use cursor pagination for infinite scroll feeds
- **Web Dashboards**: Use page pagination for management interfaces
- **Real-time Feeds**: WebSocket integration for live updates
- **File Sharing**: S3 integration for secure file access

## Future Enhancements

### Planned Features
- **Advanced Search**: Full-text search across announcement content
- **Notification Preferences**: User-configurable notification settings
- **Announcement Templates**: Reusable announcement templates
- **Analytics**: Engagement metrics and read receipts
- **Multi-language Support**: Internationalization for global operations

This documentation provides comprehensive coverage of the announcements system, enabling developers to integrate effectively with the communication infrastructure.