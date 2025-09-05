# Announcement Creation API

**API Endpoint**: `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`  
**API Name**: Announcement creation  
**Category**: Communication Systems  
**Priority**: High  
**Last Updated**: 2025-08-22

## Overview

Creates announcements for construction site communication and information sharing. This API handles the creation of multi-media announcements with file attachments, targeting specific audiences within contractor and partner company hierarchies, enabling effective communication across construction project stakeholders.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication validation
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based access control for contractor permissions

## Request Specification

### HTTP Method
```
POST
```

### Route Pattern
```
/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | UUID of the contractor creating the announcement |
| `tongPlaceUUID` | string (UUID v4) | Yes | UUID of the construction site for the announcement |

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for user authentication |
| `Content-Type` | string | Yes | Must be `multipart/form-data` for file uploads |

### Request Body (Multipart Form Data)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Announcement title |
| `content` | string | Yes | Announcement content/body |
| `partnerCompanyUUID` | string (UUID v4) | No | Target partner company UUID |
| `targetAudience` | string | No | Target audience specification |
| `priority` | string | No | Announcement priority level |
| `scheduledAt` | string | No | Scheduled publication timestamp |
| `expiresAt` | string | No | Announcement expiration timestamp |
| `images` | File[] | No | Image attachments (up to configured limit) |
| `files` | File[] | No | Document attachments (up to configured limit) |

#### Field Descriptions

**Required Fields:**
- **title**: Clear, concise announcement title (e.g., "Safety Meeting - August 23")
- **content**: Detailed announcement content with full information

**Optional Fields:**
- **partnerCompanyUUID**: When specified, announcement targets specific partner company
- **targetAudience**: Specify target audience ("all", "management", "workers", "safety_team")
- **priority**: Announcement priority ("low", "normal", "high", "urgent")
- **scheduledAt**: Future publication time (ISO 8601 format)
- **expiresAt**: When announcement expires and becomes inactive

**File Attachments:**
- **images**: Image files (JPEG, PNG, etc.) up to configured limits
- **files**: Document files (PDF, DOC, Excel, etc.) up to configured limits

### Validation Rules

1. **UUID Parameters**: Both contractorUUID and tongPlaceUUID must be valid UUID v4 format
2. **Title Length**: Title must be within reasonable length limits (typically 200 characters)
3. **Content Length**: Content must be within configured limits
4. **File Limits**: Image and file attachments subject to count and size limits
5. **Date Format**: scheduledAt and expiresAt must be valid ISO 8601 timestamps
6. **Priority Values**: Priority must match predefined values if specified

## Response Specification

### Success Response (201 Created)

```typescript
{
  announcement: {
    id: string;                            // MongoDB ObjectId
    uuid: string;                          // Announcement UUID
    title: string;                         // Announcement title
    content: string;                       // Announcement content
    status: string;                        // Publication status
    priority: string;                      // Announcement priority
    createdAt: string;                     // Creation timestamp
    updatedAt: string;                     // Last update timestamp
    publishedAt?: string;                  // Publication timestamp
    scheduledAt?: string;                  // Scheduled publication time
    expiresAt?: string;                    // Expiration timestamp
    authorInfo: {
      userUUID: string;                    // Author user UUID
      userName: string;                    // Author name
      role: string;                        // Author role
      organizationType: string;            // Author organization type
      organizationName: string;            // Author organization name
    };
    targetInfo: {
      contractorUUID: string;              // Target contractor UUID
      contractorName: string;              // Target contractor name
      tongPlaceUUID: string;               // Target TongPlace UUID
      tongPlaceName: string;               // Target TongPlace name
      partnerCompanyUUID?: string;         // Target partner company UUID
      partnerCompanyName?: string;         // Target partner company name
      targetAudience: string;              // Target audience specification
    };
    attachments: {
      images: Array<{
        fileUUID: string;                  // File UUID
        originalName: string;              // Original filename
        displayName: string;               // Display name
        fileSize: number;                  // File size in bytes
        mimeType: string;                  // MIME type
        url: string;                       // File access URL
        thumbnailUrl?: string;             // Thumbnail URL if available
      }>;
      files: Array<{
        fileUUID: string;                  // File UUID
        originalName: string;              // Original filename
        displayName: string;               // Display name
        fileSize: number;                  // File size in bytes
        mimeType: string;                  // MIME type
        url: string;                       // File access URL
        documentType?: string;             // Document type classification
      }>;
    };
    visibility: {
      isPublic: boolean;                   // Whether publicly visible
      restrictedToOrganization: boolean;   // Organization restriction
      visibleToPartnerCompanies: boolean;  // Partner company visibility
      customAudienceRules?: Array<string>; // Custom visibility rules
    };
    engagement: {
      viewCount: number;                   // View count (initially 0)
      readByUsers: Array<string>;          // User UUIDs who read announcement
      acknowledgedByUsers: Array<string>;  // User UUIDs who acknowledged
      commentsEnabled: boolean;            // Whether comments allowed
      requiresAcknowledgment: boolean;     // Whether acknowledgment required
    };
  };
  fileProcessingResults: {
    imagesProcessed: {
      total: number;                       // Total images uploaded
      successful: number;                  // Successfully processed images
      failed: number;                      // Failed image processing
      errors?: Array<{
        filename: string;                  // Failed file name
        error: string;                     // Error description
      }>;
    };
    filesProcessed: {
      total: number;                       // Total files uploaded
      successful: number;                  // Successfully processed files
      failed: number;                      // Failed file processing
      errors?: Array<{
        filename: string;                  // Failed file name
        error: string;                     // Error description
      }>;
    };
  };
  notificationResults: {
    targetUserCount: number;               // Total target users for notification
    notificationsSent: number;             // Notifications successfully sent
    notificationsFailed: number;           // Failed notifications
    notificationChannels: {
      fcm: {
        android: number;                   // Android FCM notifications sent
        ios: number;                       // iOS FCM notifications sent
        web: number;                       // Web FCM notifications sent
        failed: number;                    // FCM failures
      };
      webSocket: {
        channelsNotified: Array<string>;   // WebSocket channels notified
        connectionsNotified: number;       // WebSocket connections notified
      };
      email?: {
        emailsSent: number;                // Email notifications sent
        emailsFailed: number;              // Email notification failures
      };
    };
  };
  processingMetadata: {
    createdAt: string;                     // Processing timestamp
    processingDuration: number;            // Total processing time in milliseconds
    fileUploadDuration: number;            // File upload processing time
    notificationDuration: number;          // Notification processing time
    databaseWriteDuration: number;         // Database write time
  };
}
```

#### Response Field Details

- **announcement**: Complete announcement object with metadata and targeting information
- **fileProcessingResults**: Results of image and file attachment processing
- **notificationResults**: Comprehensive notification delivery statistics
- **processingMetadata**: Performance metrics and timing information

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
  details?: {
    validationErrors: Array<{
      field: string;                       // Field with validation error
      value: any;                         // Invalid value
      constraint: string;                  // Validation constraint violated
    }>;
    fileErrors?: Array<{
      filename: string;                    // File with error
      error: string;                      // File-specific error
    }>;
  };
}
```

**Common Causes:**
- Missing required fields (title, content)
- Invalid UUID format for path parameters
- File upload errors (size, type, count limits)
- Invalid date formats for scheduledAt/expiresAt

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

**Common Causes:**
- User lacks announcement creation permissions for contractor
- Insufficient role permissions (not OWNER, CO_OWNER, MANAGER, VIEWER, or COMMON_MEMBER)
- Emergency siren active (announcements restricted during emergencies)

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

**Common Causes:**
- Contractor UUID not found
- TongPlace UUID not found
- Partner company UUID not found (if specified)
- Invalid contractor-TongPlace relationship

#### 413 Payload Too Large
```typescript
{
  statusCode: 413;
  message: string;
  error: "Payload Too Large";
  details: {
    fileSize: number;                      // Total file size
    maxAllowedSize: number;                // Maximum allowed size
    exceedingFiles: Array<string>;         // Files exceeding limits
  };
}
```

#### 415 Unsupported Media Type
```typescript
{
  statusCode: 415;
  message: string;
  error: "Unsupported Media Type";
  details: {
    unsupportedFiles: Array<{
      filename: string;                    // File with unsupported type
      mimeType: string;                    // Detected MIME type
      allowedTypes: Array<string>;         // Allowed MIME types
    }>;
  };
}
```

#### 422 Unprocessable Entity
```typescript
{
  statusCode: 422;
  message: string;
  error: "Unprocessable Entity";
}
```

#### 429 Too Many Requests
```typescript
{
  statusCode: 429;
  message: string;
  error: "Too Many Requests";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **Authorization Validation**: Verifies user permissions for contractor and TongPlace
2. **Request Processing**: Processes multipart form data including files and text fields
3. **File Upload Handling**: Processes image and document attachments with validation
4. **Announcement Creation**: Creates announcement document in MongoDB
5. **Audience Targeting**: Determines target audience based on organization and rules
6. **Notification Dispatch**: Sends notifications via FCM, WebSocket, and email channels
7. **Audit Logging**: Records announcement creation for compliance and tracking

### File Management

- **Upload Processing**: Secure file upload with validation and virus scanning
- **File Storage**: Integration with AWS S3 for file storage
- **Image Processing**: Automatic thumbnail generation for image attachments
- **File Limits**: Configurable limits on file count, size, and types
- **Access Control**: File access permissions aligned with announcement visibility

### Notification System

- **Multi-Channel Delivery**: FCM push notifications, WebSocket real-time updates, email
- **Audience Targeting**: Intelligent audience targeting based on organization hierarchy
- **Delivery Tracking**: Comprehensive tracking of notification delivery status
- **Fallback Mechanisms**: Fallback notification methods for improved delivery

## Usage Examples

### Basic Announcement Creation

```bash
curl -X POST "https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e89b-12d3-a456-426614174001" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "title=Safety Meeting - August 23, 2025" \
  -F "content=Mandatory safety meeting for all construction workers. Topics include fall protection, electrical safety, and emergency procedures. Attendance required." \
  -F "priority=high" \
  -F "targetAudience=all"
```

### Announcement with File Attachments

```bash
curl -X POST "https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e89b-12d3-a456-426614174001" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "title=Construction Schedule Update" \
  -F "content=Updated construction schedule due to weather conditions. Please review the attached documents for revised timelines." \
  -F "priority=normal" \
  -F "scheduledAt=2025-08-23T09:00:00.000Z" \
  -F "images=@site-photos.jpg" \
  -F "files=@revised-schedule.pdf" \
  -F "files=@weather-report.pdf"
```

### Partner Company Specific Announcement

```bash
curl -X POST "https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e89b-12d3-a456-426614174001" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "title=Equipment Delivery Coordination" \
  -F "content=Special coordination required for equipment delivery on August 25. Please coordinate with site supervisor." \
  -F "partnerCompanyUUID=789e0123-e89b-12d3-a456-426614174002" \
  -F "priority=high" \
  -F "targetAudience=management"
```

## Business Rules & Constraints

### Announcement Content Rules

1. **Content Validation**: Title and content must meet length and content guidelines
2. **File Restrictions**: Image and document attachments subject to type and size limits
3. **Scheduling Rules**: Scheduled announcements must be set for future dates
4. **Expiration Logic**: Expiration dates must be after publication dates

### Access Control Rules

1. **Role-Based Creation**: Only users with appropriate roles can create announcements
2. **Organization Boundaries**: Announcements respect organizational boundaries and hierarchies
3. **Emergency Restrictions**: Announcement creation restricted during active emergencies
4. **Visibility Rules**: Announcement visibility follows organization permission structures

### Construction Industry Rules

1. **Safety Priority**: Safety-related announcements receive priority treatment
2. **Compliance Documentation**: Announcements support regulatory compliance documentation
3. **Multi-Organization Coordination**: Support for complex contractor-partner relationships
4. **Audit Requirements**: Complete audit trail for construction project communication

## Security Considerations

### Content Security

1. **Input Validation**: Comprehensive validation of announcement content and attachments
2. **File Security**: Virus scanning and security validation of uploaded files
3. **Content Filtering**: Inappropriate content detection and filtering
4. **Access Control**: Strict access controls for announcement creation and viewing

### Data Protection

1. **Privacy Compliance**: GDPR and privacy regulation compliance for user data
2. **File Encryption**: Uploaded files encrypted in storage
3. **Audit Logging**: Comprehensive logging of announcement activities
4. **Data Retention**: Appropriate data retention policies for announcements

## Performance Characteristics

### Expected Performance

- **Creation Time**: < 3 seconds for announcements with attachments
- **File Upload**: Optimized file upload processing with progress tracking
- **Notification Delivery**: < 30 seconds for all target notifications
- **Database Performance**: Optimized MongoDB operations for announcement storage

### Scalability Considerations

1. **Large Audiences**: Efficient handling of announcements to large audiences
2. **File Storage**: Scalable file storage with CDN integration
3. **Notification Volume**: Support for high-volume notification processing
4. **Database Scaling**: MongoDB scaling for announcement storage and retrieval

## Monitoring & Observability

### Communication Metrics

1. **Creation Rate**: Announcement creation frequency and patterns
2. **Delivery Success**: Notification delivery success rates across channels
3. **Engagement Tracking**: Announcement view and acknowledgment rates
4. **File Usage**: File attachment usage and access patterns

### Business Metrics

1. **Communication Effectiveness**: Announcement engagement and response rates
2. **Organization Activity**: Communication activity by organization type
3. **Content Analysis**: Analysis of announcement content and themes
4. **Compliance Tracking**: Compliance-related announcement tracking

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

Construction site communication requires reliable, multi-channel delivery with support for complex organizational structures. This API addresses the unique communication needs of construction projects involving multiple contractors, partner companies, and diverse workforce roles.

### Multi-Modal Communication

The API supports rich media announcements with image and document attachments, enabling effective communication of visual information, technical drawings, safety procedures, and regulatory documents common in construction environments.

### Future Enhancements

1. **Advanced Targeting**: Machine learning-based audience targeting and personalization
2. **Translation Services**: Multi-language support for diverse construction workforces
3. **Analytics Dashboard**: Enhanced analytics for communication effectiveness
4. **Integration APIs**: Enhanced integration with external construction management systems