# GET /v1/status/normal-announcements - List Normal Announcements

Retrieves a paginated list of general platform announcements with file attachments. This endpoint provides access to non-operational communications and informational content distributed to platform users.

## Endpoint Information

- **URL**: `/v1/status/normal-announcements`
- **Method**: `GET`
- **Authentication**: `JWTUserGuard` (Standard user authentication required)
- **Content-Type**: `application/json`
- **Rate Limiting**: Applied via Redis-based throttling

## Business Context

### Platform Communication System
This endpoint enables comprehensive platform communication by providing:
- **General Announcements**: Platform-wide notifications and information updates
- **Document Distribution**: File attachments for policies, guidelines, and resources
- **User Engagement**: Important communications accessible to 625,000+ construction workers
- **Information Management**: Centralized access to platform announcements and documentation

### Communication Workflow
```
Admin Creates Announcement → File Processing → Database Storage → User Access → Document Distribution
                                         ↓
                              Real-time notification to users
```

### Use Cases
- Policy updates and safety guidelines distribution
- Platform feature announcements and tutorials
- Company-wide communications and updates
- Resource sharing and document distribution
- Training materials and certification information

## Request

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | `number` | No | `1` | Page number for pagination |
| `count` | `number` | No | `5` | Items per page (minimum 5) |

### Example Requests

#### 1. Get Latest Announcements (Default)
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status/normal-announcements" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### 2. Get First Page with Specific Count
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status/normal-announcements?page=1&count=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### 3. Get Specific Page for Navigation
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status/normal-announcements?page=3&count=15" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### 4. Get High Volume for Bulk Processing
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status/normal-announcements?page=1&count=50" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Response

### Success Response (200 OK)

#### Normal Announcements List with Files
```json
{
  "statuses": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "authorName": "관리자",
      "title": "Updated Safety Guidelines - January 2024",
      "description": "New construction safety guidelines have been updated for 2024. All workers must review the attached documents and complete the safety certification by January 31st, 2024.",
      "isNormalAnnouncement": true,
      "isClosed": false,
      "healthStatus": null,
      "issuedAt": "2024-01-15T09:00:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "files": [
        {
          "name": "Safety-Guidelines-2024-KR.pdf",
          "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440000/Safety-Guidelines-2024-KR.pdf",
          "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440000/Safety-Guidelines-2024-KR.pdf"
        },
        {
          "name": "Safety-Checklist-2024.xlsx",
          "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440000/Safety-Checklist-2024.xlsx",
          "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440000/Safety-Checklist-2024.xlsx"
        },
        {
          "name": "Certification-Form-Template.docx",
          "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440000/Certification-Form-Template.docx",
          "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440000/Certification-Form-Template.docx"
        }
      ],
      "parentStatusUUID": null,
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T09:00:00.000Z"
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "authorName": "관리자",
      "title": "Mobile App Update - Version 2.1.0",
      "description": "The HongTong mobile application has been updated to version 2.1.0. New features include enhanced attendance tracking, improved document upload, and offline mode support.",
      "isNormalAnnouncement": true,
      "isClosed": false,
      "healthStatus": null,
      "issuedAt": "2024-01-14T16:30:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "files": [
        {
          "name": "App-Update-Guide-v2.1.0.pdf",
          "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440001/App-Update-Guide-v2.1.0.pdf",
          "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440001/App-Update-Guide-v2.1.0.pdf"
        },
        {
          "name": "Feature-Overview-Screenshots.zip",
          "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440001/Feature-Overview-Screenshots.zip",
          "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440001/Feature-Overview-Screenshots.zip"
        }
      ],
      "parentStatusUUID": null,
      "createdAt": "2024-01-14T16:30:00.000Z",
      "updatedAt": "2024-01-14T16:30:00.000Z"
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440002",
      "authorName": "관리자",
      "title": "Holiday Schedule Update",
      "description": "Updated holiday schedule for February 2024 including Lunar New Year celebrations. Please review the attached calendar for project planning purposes.",
      "isNormalAnnouncement": true,
      "isClosed": false,
      "healthStatus": null,
      "issuedAt": "2024-01-13T10:15:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "files": [
        {
          "name": "Holiday-Calendar-February-2024.pdf",
          "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440002/Holiday-Calendar-February-2024.pdf",
          "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440002/Holiday-Calendar-February-2024.pdf"
        }
      ],
      "parentStatusUUID": null,
      "createdAt": "2024-01-13T10:15:00.000Z",
      "updatedAt": "2024-01-13T10:15:00.000Z"
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440003",
      "authorName": "관리자",
      "title": "New Partnership Announcement",
      "description": "We are pleased to announce our new partnership with leading safety equipment providers. Enhanced safety resources and training materials are now available.",
      "isNormalAnnouncement": true,
      "isClosed": false,
      "healthStatus": null,
      "issuedAt": "2024-01-12T14:00:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "files": null,
      "parentStatusUUID": null,
      "createdAt": "2024-01-12T14:00:00.000Z",
      "updatedAt": "2024-01-12T14:00:00.000Z"
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440004",
      "authorName": "관리자",
      "title": "Training Program Launch",
      "description": "New digital safety training program launches February 1st. All registered contractors are required to complete Level 1 certification within 30 days.",
      "isNormalAnnouncement": true,
      "isClosed": false,
      "healthStatus": null,
      "issuedAt": "2024-01-11T08:30:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "files": [
        {
          "name": "Training-Program-Overview.pdf",
          "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440004/Training-Program-Overview.pdf",
          "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440004/Training-Program-Overview.pdf"
        },
        {
          "name": "Registration-Instructions.docx",
          "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440004/Registration-Instructions.docx",
          "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440004/Registration-Instructions.docx"
        }
      ],
      "parentStatusUUID": null,
      "createdAt": "2024-01-11T08:30:00.000Z",
      "updatedAt": "2024-01-11T08:30:00.000Z"
    }
  ],
  "totalCount": 23
}
```

#### Empty Result Set
```json
{
  "statuses": [],
  "totalCount": 0
}
```

#### Single Announcement Without Files
```json
{
  "statuses": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440005",
      "authorName": "관리자",
      "title": "System Performance Improvement",
      "description": "We have completed performance optimizations that will improve system response times by 30%. These improvements are now active across all platform services.",
      "isNormalAnnouncement": true,
      "isClosed": false,
      "healthStatus": null,
      "issuedAt": "2024-01-10T12:00:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "files": null,
      "parentStatusUUID": null,
      "createdAt": "2024-01-10T12:00:00.000Z",
      "updatedAt": "2024-01-10T12:00:00.000Z"
    }
  ],
  "totalCount": 1
}
```

### Error Responses

#### 400 Bad Request - Invalid Parameters
```json
{
  "statusCode": 400,
  "message": [
    "page must be a positive number",
    "count must be a positive number"
  ],
  "error": "Bad Request",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status/normal-announcements"
}
```

#### 401 Unauthorized - Invalid Token
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status/normal-announcements"
}
```

#### 500 Internal Server Error - System Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status/normal-announcements"
}
```

## Response Schema

### StatusBaseResponse (Normal Announcements)
```typescript
interface StatusBaseResponse {
  uuid: string;                           // Unique announcement identifier
  authorName: string;                     // Administrator who created the announcement
  title?: string;                         // Announcement title
  description: string;                    // Announcement content
  isNormalAnnouncement: boolean;          // Always true for this endpoint
  isClosed: boolean;                      // Announcement active status
  healthStatus: null;                     // Always null for announcements
  issuedAt: Date | null;                 // Announcement publication time
  closedAt: Date | null;                 // Announcement closure time
  estimatedCompletionTime: Date | null;   // Always null for announcements
  files: StatusFileType[] | null;         // Attached files array
  parentStatusUUID: string | null;        // Always null for announcements
  createdAt: Date;                        // Record creation timestamp
  updatedAt: Date;                        // Record last modified timestamp
}
```

### StatusFileType
```typescript
interface StatusFileType {
  name: string;                          // Original filename (UTF-8 encoded)
  srcURL: string;                        // S3 source URL for file access
  distURL: string;                       // S3 distribution URL (CDN optimized)
}
```

### StatusesWithCountResponse
```typescript
interface StatusesWithCountResponse {
  statuses: StatusBaseResponse[];        // Array of announcement records
  totalCount: number;                    // Total announcements available
}
```

## Business Logic & Features

### Filtering Logic
The endpoint automatically filters for normal announcements:
- **Type Filter**: Only returns records where `isNormalAnnouncement: true`
- **System Status Exclusion**: Health status records are automatically excluded
- **Chronological Order**: Results sorted by creation date, newest first

### Pagination Behavior
```typescript
// Announcement-specific pagination settings
const defaultPage = 1;
const announcementMinCount = 5;  // Lower minimum than system status

// Query parameters processing
query.page = query.page ? query.page : defaultPage;
query.count = query.count >= announcementMinCount ? query.count : announcementMinCount;
```

### File Attachment Handling
Announcements support comprehensive file management:
- **Multiple Files**: Up to 5 files per announcement
- **File Types**: Support for documents, images, archives, and spreadsheets
- **UTF-8 Encoding**: Full international character support in filenames
- **S3 Integration**: Optimized CDN distribution for file access

## Technical Implementation

### Database Query Structure
```typescript
// Service implementation for normal announcement retrieval
const statuses = await statusService.findAllNormalStatus({
  page: query.page,
  count: query.count
});

// Database query specifics
const findOptions: FindManyOptions<Status> = {
  where: {
    isNormalAnnouncement: true
  },
  order: { createdAt: 'DESC' },
  take: query.count,
  skip: (query.page - 1) * query.count
};
```

### File URL Processing
```typescript
// File metadata structure in database
interface StatusFileType {
  name: string;        // UTF-8 decoded filename
  srcURL: string;      // S3 source URL
  distURL: string;     // S3 distribution URL (same as srcURL)
}

// File encoding conversion for international filenames
const fileName = Buffer.from(file.originalname, 'latin1').toString('utf-8');
```

### Performance Optimizations
1. **Indexed Queries**: Database indexes on `isNormalAnnouncement` and `createdAt`
2. **Streamlined Loading**: No relationship loading for announcements (simpler data structure)
3. **Count Optimization**: Efficient total count queries for pagination
4. **CDN Integration**: File URLs optimized for content delivery network access

## Integration Patterns

### Mobile Application Integration
```typescript
// Mobile app announcement feed
async function loadAnnouncementFeed(page = 1) {
  try {
    const response = await api.get('/v1/status/normal-announcements', {
      params: { page, count: 10 }
    });
    
    return {
      announcements: response.data.statuses.map(announcement => ({
        id: announcement.uuid,
        title: announcement.title,
        content: announcement.description,
        publishDate: announcement.issuedAt,
        hasAttachments: announcement.files && announcement.files.length > 0,
        attachments: announcement.files || []
      })),
      hasMore: (page * 10) < response.data.totalCount,
      totalCount: response.data.totalCount
    };
  } catch (error) {
    return { announcements: [], hasMore: false, error: error.message };
  }
}
```

### Web Dashboard Integration
```typescript
// Admin dashboard announcement overview
async function getAnnouncementSummary() {
  const recentAnnouncements = await api.get('/v1/status/normal-announcements', {
    params: { page: 1, count: 5 }
  });
  
  return {
    recentCount: recentAnnouncements.data.statuses.length,
    totalCount: recentAnnouncements.data.totalCount,
    latestAnnouncement: recentAnnouncements.data.statuses[0],
    hasNewContent: recentAnnouncements.data.statuses.some(a => 
      new Date(a.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)
    )
  };
}
```

### Document Management Integration
```typescript
// File download and caching system
async function downloadAnnouncementFiles(announcementUuid: string) {
  const announcement = await api.get('/v1/status/normal-announcements', {
    params: { page: 1, count: 100 }
  });
  
  const targetAnnouncement = announcement.data.statuses.find(a => 
    a.uuid === announcementUuid
  );
  
  if (!targetAnnouncement?.files) {
    return [];
  }
  
  return Promise.all(
    targetAnnouncement.files.map(async file => ({
      filename: file.name,
      url: file.distURL,
      downloadPromise: fetch(file.distURL).then(r => r.blob())
    }))
  );
}
```

## Security Considerations

### Access Control
- **User Authentication**: Requires valid JWT token for access
- **Public Content**: Announcements are visible to all authenticated users
- **File Security**: S3 bucket configured for public read access with controlled write access
- **Rate Limiting**: Prevents abuse through Redis-based throttling

### Content Security
- **File Validation**: Uploaded files validated for type and size during creation
- **URL Integrity**: S3 URLs include security tokens and expiration policies
- **Content Filtering**: Announcement content filtered for malicious scripts and content

### Data Privacy
- **Public Information**: Announcements are intentionally public within the platform
- **File Access**: Attached files accessible to all authenticated platform users
- **Audit Trail**: Request logging for usage tracking and security monitoring

## Use Cases & Applications

### Platform Communication
1. **Policy Updates**: Distribute new policies, safety guidelines, and regulatory changes
2. **Feature Announcements**: Communicate new platform features and improvements
3. **Training Materials**: Share educational content and certification requirements
4. **Company Updates**: Broadcast organizational changes and partnership announcements

### Document Distribution
1. **Safety Resources**: Distribute safety checklists, guidelines, and certification forms
2. **Technical Documentation**: Share user manuals, API documentation, and technical guides
3. **Templates**: Provide standardized forms, contracts, and reporting templates
4. **Reference Materials**: Share industry standards, regulations, and best practices

### User Engagement
1. **News Feed**: Create engaging news feed experience in mobile and web applications
2. **Notification System**: Trigger push notifications for important announcements
3. **Search Integration**: Enable search functionality across announcement content and files
4. **Archive Access**: Provide historical access to past announcements and documentation

### Content Management
1. **Version Control**: Track document versions through announcement updates
2. **Multilingual Support**: Support multiple languages through file attachments
3. **Accessibility**: Ensure content accessibility through proper file formatting
4. **Analytics**: Track engagement metrics for announcement effectiveness

This endpoint serves as the primary channel for non-operational platform communications, enabling effective information distribution and document sharing across the HongTong construction workforce management platform.