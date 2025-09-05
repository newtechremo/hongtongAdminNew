# Announcements API - Create Announcement

## API Overview
**Endpoint:** `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`  
**Purpose:** Creates announcements for construction site communication, supporting multiple audience types, file attachments, and targeted messaging  
**Scope:** Construction site communication and information dissemination system  

## Business Context
This API enables authorized personnel to create and distribute announcements across construction sites. It supports various announcement types from standard contractor notifications to site-specific pinned messages and headquarters communications. The system provides flexible targeting options allowing messages to reach specific roles, companies, or all site personnel with support for rich media attachments.

## Authentication & Authorization

### Authentication Method
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <token>`

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication validation
- `EmergencySirenGuard` - Emergency state verification
- `RoleGuard` - Role-based authorization enforcement

### Authorization Requirements
- **Entity:** TongPlace (Construction Site)
- **Roles:** OWNER, CO_OWNER, MANAGER, COMMON_MEMBER
- **Hierarchy Strength:** 0 (site-level access)
- **Permission Context:** Authenticated site personnel can create announcements

## Request Specification

### HTTP Method & URL
```http
POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | Construction company identifier |
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |

### Request Content Type
```http
Content-Type: multipart/form-data
```

### Form Data Fields

#### Required Fields
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `title` | string | Yes | Max 100 chars | Announcement title |
| `description` | string | Yes | Max 2000 chars | Announcement content |
| `isPublic` | boolean | Yes | - | Whether announcement is publicly visible |
| `announcementType` | enum | Yes | Valid enum value | Type of announcement |

#### Optional Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `partnerCompanyUUID` | string (UUID) | No | Partner company for specific types |
| `targetAudienceType` | enum | No | Target audience specification |
| `eachAgencyParam` | object | No | Agency-specific targeting parameters |
| `images` | file[] | No | Image attachments (max 10 files) |
| `files` | file[] | No | File attachments (max 5 files) |

### Announcement Types
| Type | Value | Description |
|------|-------|-------------|
| `CONTRACTOR_ANNOUNCEMENT` | "CONTRACTOR_ANNOUNCEMENT" | Standard contractor announcement |
| `TONG_PLACE_ANNOUNCEMENT` | "TONG_PLACE_ANNOUNCEMENT" | Site-specific pinned announcement |
| `HEAD_QUARTERS_ANNOUNCEMENT` | "HEAD_QUARTERS_ANNOUNCEMENT" | Headquarters communication |

### Target Audience Types
| Type | Value | Description |
|------|-------|-------------|
| `ALL_MEMBERS` | "ALL_MEMBERS" | All site personnel |
| `ONLY_MANAGERS` | "ONLY_MANAGERS" | Management roles only |
| `EACH_AGENCY` | "EACH_AGENCY" | Specific company/agency |

### Each Agency Parameters
When `targetAudienceType` is `EACH_AGENCY`, include:
```json
{
  "uuid": "string (UUID)",
  "name": "string",
  "organizationResourceType": "Contractor|PartnerCompany",
  "targetAudienceType": "ALL_MEMBERS|ONLY_MANAGERS"
}
```

### File Upload Specifications
#### Images
- **File Types**: JPEG, PNG, GIF
- **Maximum Count**: 10 images per announcement
- **Storage**: AWS S3 private bucket with contractor-specific prefixes

#### Files
- **File Types**: PDF, DOC, DOCX, XLS, XLSX, TXT
- **Maximum Count**: 5 files per announcement
- **Storage**: AWS S3 private bucket with secure access

### Request Example (multipart/form-data)
```bash
curl -X POST \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=Weekly Safety Briefing' \
  -F 'description=All personnel must attend the weekly safety briefing scheduled for Friday at 2 PM in the main conference room.' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=ALL_MEMBERS' \
  -F 'images=@safety_guidelines.jpg' \
  -F 'files=@safety_checklist.pdf'
```

## Response Specification

### Success Response (201 Created)
```json
{
  "_id": "ObjectId",
  "contractor": {
    "_id": "ObjectId",
    "uuid": "string",
    "name": "string",
    "businessRegisterNumber": "string",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "tongPlace": {
    "_id": "ObjectId",
    "uuid": "string",
    "name": "string",
    "address": "string",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "authorName": "string",
  "authorUUID": "string",
  "jobTitle": "string",
  "eachAgency": {
    "_id": "ObjectId",
    "uuid": "string",
    "organizationResourceType": "Contractor",
    "targetAudienceType": "ALL_MEMBERS",
    "createdAt": "2024-01-01T09:00:00.000Z",
    "updatedAt": "2024-01-01T09:00:00.000Z"
  },
  "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER", "COMMON_MEMBER", "VIEWER"],
  "isPublic": true,
  "announcementType": "CONTRACTOR_ANNOUNCEMENT",
  "targetAudienceType": "ALL_MEMBERS",
  "title": "Weekly Safety Briefing",
  "description": "All personnel must attend the weekly safety briefing scheduled for Friday at 2 PM in the main conference room.",
  "comments": [],
  "images": [
    {
      "uuid": "string",
      "originalFileName": "safety_guidelines.jpg",
      "mimeType": "image/jpeg",
      "size": 1024000,
      "url": "https://s3.amazonaws.com/bucket/contractor/uuid/image-uuid.jpg",
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ],
  "files": [
    {
      "uuid": "string",
      "originalFileName": "safety_checklist.pdf",
      "mimeType": "application/pdf",
      "size": 2048000,
      "url": "https://s3.amazonaws.com/bucket/contractor/uuid/file-uuid.pdf",
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ],
  "createdAt": "2024-01-01T09:00:00.000Z",
  "updatedAt": "2024-01-01T09:00:00.000Z"
}
```

### Response Field Descriptions

#### Core Information
| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Announcement document identifier |
| `title` | string | Announcement title (max 100 characters) |
| `description` | string | Announcement content (max 2000 characters) |
| `isPublic` | boolean | Public visibility status |
| `announcementType` | enum | Type of announcement |
| `targetAudienceType` | enum | Target audience specification |

#### Author Information
| Field | Type | Description |
|-------|------|-------------|
| `authorName` | string | Full name of announcement creator |
| `authorUUID` | string | User UUID of creator |
| `jobTitle` | string | Creator's job title/position |

#### Targeting and Permissions
| Field | Type | Description |
|-------|------|-------------|
| `targetPermissions` | array | User roles that can view announcement |
| `eachAgency` | object | Specific agency targeting (if applicable) |

#### Media Attachments
| Field | Type | Description |
|-------|------|-------------|
| `images` | array | Uploaded image files with metadata |
| `files` | array | Uploaded document files with metadata |

#### Context Information
| Field | Type | Description |
|-------|------|-------------|
| `contractor` | object | Construction company information |
| `tongPlace` | object | Construction site information |
| `comments` | array | Associated comments (initially empty) |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST title exceeds maximum length",
  "error": "Bad Request"
}
```

**Common 400 Scenarios:**
- Title exceeds 100 characters
- Description exceeds 2000 characters
- Invalid announcement type
- Missing required fields
- Invalid file format for attachments
- Too many attached files

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

#### 413 Payload Too Large
```json
{
  "statusCode": 413,
  "message": "File size exceeds maximum allowed",
  "error": "Payload Too Large"
}
```

## Business Logic & Validation

### Core Validation Rules
1. **Content Validation**
   - Title must not exceed 100 characters
   - Description must not exceed 2000 characters
   - Both title and description are required
   - Content sanitization for security

2. **File Upload Validation**
   - Image files: JPEG, PNG, GIF only
   - Document files: PDF, DOC, DOCX, XLS, XLSX, TXT
   - Maximum 10 images per announcement
   - Maximum 5 documents per announcement
   - File size limits enforced

3. **Targeting Logic**
   - Target permissions automatically calculated based on audience type
   - `ALL_MEMBERS`: Includes all user roles
   - `ONLY_MANAGERS`: Restricts to OWNER, CO_OWNER, MANAGER roles
   - `EACH_AGENCY`: Applies to specific company with role filtering

4. **Authorization Context**
   - Author information extracted from JWT token
   - Permission profile determines job title
   - Company affiliation validated against request parameters

### Announcement Type Behavior
#### CONTRACTOR_ANNOUNCEMENT
- Standard announcements visible in regular announcement feeds
- Subject to standard filtering and pagination
- Can target specific audiences

#### TONG_PLACE_ANNOUNCEMENT
- Pinned to top of site-specific announcement lists
- Higher visibility priority
- Typically used for critical site information

#### HEAD_QUARTERS_ANNOUNCEMENT
- Company-wide communications from headquarters
- Special handling in notification systems
- Often bypasses some targeting restrictions

### File Management System
- **S3 Integration**: Private bucket storage with contractor-specific organization
- **Access Control**: Files accessible only to authorized site personnel
- **Metadata Preservation**: Original filename, size, and MIME type stored
- **Security Scanning**: Uploaded files scanned for malware

## Technical Implementation Details

### Database Operations
- **Primary Storage**: MongoDB (Announcement Documents)
- **Transaction Management**: Cross-database operations with MySQL references
- **File References**: S3 URLs and metadata stored in document
- **Indexing**: Optimized queries for site-specific announcement retrieval

### File Upload Processing
- **Multipart Handling**: Efficient processing of form data with multiple files
- **Asynchronous Upload**: Parallel S3 upload operations for multiple files
- **Error Recovery**: Rollback capabilities for failed upload scenarios
- **Progress Tracking**: Real-time upload progress for large files

### Permission Calculation
- **Dynamic Targeting**: Automatic permission calculation based on audience type
- **Role Mapping**: Conversion from audience types to specific user roles
- **Company Filtering**: Integration with organization hierarchy for targeting

### Author Context Resolution
- **JWT Extraction**: User information derived from authentication token
- **Permission Profile Lookup**: Cross-reference with contractor permission profiles
- **Job Title Generation**: Automatic job title formatting from permission data

## Integration Points

### Construction Site Management
- **Site Context**: Announcements linked to specific construction sites
- **Company Hierarchy**: Integration with contractor and partner company structures
- **Permission Systems**: Leverages existing role-based access controls

### File Storage Services
- **AWS S3**: Secure private bucket storage with contractor prefixes
- **CDN Integration**: Optimized delivery for media attachments
- **Access Management**: Time-limited secure URLs for file access

### Notification Systems
- **Feed Integration**: Announcements appear in personalized news feeds
- **Search Indexing**: Content indexed for full-text search capabilities
- **Comment Threading**: Support for discussion threads on announcements

## Communication Patterns

### Audience Targeting Strategies
#### Broadcast Communication
- **ALL_MEMBERS**: Company-wide or site-wide announcements
- **Use Cases**: Safety briefings, policy updates, general information

#### Management Communication
- **ONLY_MANAGERS**: Leadership and administrative communications
- **Use Cases**: Budget updates, strategic planning, confidential information

#### Targeted Communication
- **EACH_AGENCY**: Company-specific or department-specific messages
- **Use Cases**: Contract-specific updates, team coordination, specialized instructions

### Content Organization
- **Chronological Ordering**: Most recent announcements appear first
- **Priority Handling**: Pinned announcements receive special treatment
- **Categorization**: Support for different announcement types and contexts

## Performance Considerations

### File Upload Optimization
- **Parallel Processing**: Multiple file uploads processed concurrently
- **Compression**: Automatic image optimization for storage efficiency
- **Streaming**: Large file uploads handled with streaming for memory efficiency
- **Validation**: Early validation to prevent unnecessary processing

### Database Performance
- **Index Strategy**: Optimized indexes for common query patterns
- **Aggregation**: Efficient counting and filtering operations
- **Caching**: Frequently accessed announcement data cached
- **Connection Pooling**: Efficient database resource management

## Security Measures

### File Upload Security
- **Virus Scanning**: Automatic malware detection for all uploaded files
- **File Type Validation**: Strict enforcement of allowed file formats
- **Size Limitations**: Protection against resource exhaustion attacks
- **Content Scanning**: Basic content analysis for inappropriate material

### Data Protection
- **Input Sanitization**: All user content sanitized against XSS and injection attacks
- **Access Controls**: Private file storage with role-based access
- **Audit Logging**: Complete tracking of announcement creation and access
- **Encryption**: At-rest and in-transit encryption for all data

## Related APIs
- **Search Announcements**: `GET /v1/announcements/contractors/{contractorUUID}/search/page`
- **Get Announcement Details**: `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page`
- **Update Announcement**: `PATCH /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}`
- **Create Comment**: `POST /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/comments`

## Usage Examples

### Standard Contractor Announcement
```bash
curl -X POST \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=Monthly Safety Meeting' \
  -F 'description=All site personnel are required to attend the monthly safety meeting on Friday, January 15th at 2:00 PM in the main conference room.' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=ALL_MEMBERS' \
  -F 'images=@meeting_agenda.jpg' \
  -F 'files=@safety_protocols.pdf'
```

### Management-Only Communication
```bash
curl -X POST \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=Q1 Budget Review' \
  -F 'description=Management team meeting to review Q1 budget performance and discuss resource allocation for Q2.' \
  -F 'isPublic=false' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=ONLY_MANAGERS' \
  -F 'files=@budget_report.xlsx'
```

### Site-Specific Pinned Announcement
```bash
curl -X POST \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=URGENT: Site Access Changes' \
  -F 'description=Due to construction activities, the main entrance will be closed from Monday to Wednesday. Please use the north entrance during this period.' \
  -F 'isPublic=true' \
  -F 'announcementType=TONG_PLACE_ANNOUNCEMENT' \
  -F 'targetAudienceType=ALL_MEMBERS' \
  -F 'images=@alternate_entrance_map.jpg'
```

### Agency-Specific Targeting
```bash
curl -X POST \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=Electrical Contractor Updates' \
  -F 'description=Updated schedules and requirements specific to electrical installation work.' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=EACH_AGENCY' \
  -F 'eachAgencyParam[uuid]=456e7890-e12b-34c5-a678-901234567def' \
  -F 'eachAgencyParam[name]=ABC Electrical Services' \
  -F 'eachAgencyParam[organizationResourceType]=PartnerCompany' \
  -F 'eachAgencyParam[targetAudienceType]=ALL_MEMBERS' \
  -F 'files=@electrical_specifications.pdf'
```

### JavaScript Implementation
```javascript
async function createAnnouncement(contractorUUID, tongPlaceUUID, announcementData, files) {
  const formData = new FormData();
  
  // Add required fields
  formData.append('title', announcementData.title);
  formData.append('description', announcementData.description);
  formData.append('isPublic', announcementData.isPublic);
  formData.append('announcementType', announcementData.announcementType);
  
  // Add optional fields
  if (announcementData.targetAudienceType) {
    formData.append('targetAudienceType', announcementData.targetAudienceType);
  }
  
  if (announcementData.partnerCompanyUUID) {
    formData.append('partnerCompanyUUID', announcementData.partnerCompanyUUID);
  }
  
  // Add each agency parameters if specified
  if (announcementData.eachAgencyParam) {
    Object.keys(announcementData.eachAgencyParam).forEach(key => {
      formData.append(`eachAgencyParam[${key}]`, announcementData.eachAgencyParam[key]);
    });
  }
  
  // Add file attachments
  files.images?.forEach(file => {
    formData.append('images', file);
  });
  
  files.documents?.forEach(file => {
    formData.append('files', file);
  });
  
  try {
    const response = await fetch(
      `/v1/announcements/contractors/${contractorUUID}/tong-places/${tongPlaceUUID}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`
        },
        body: formData
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      console.log('Announcement created successfully');
      return result;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to create announcement:', error);
    throw error;
  }
}

// Usage example
const announcementData = {
  title: 'Weekly Safety Briefing',
  description: 'All personnel must attend the weekly safety briefing.',
  isPublic: true,
  announcementType: 'CONTRACTOR_ANNOUNCEMENT',
  targetAudienceType: 'ALL_MEMBERS'
};

const files = {
  images: [document.getElementById('image-input').files[0]],
  documents: [document.getElementById('file-input').files[0]]
};

createAnnouncement(contractorUUID, tongPlaceUUID, announcementData, files);
```

## Best Practices

### Content Management
- **Clear Titles**: Use descriptive, actionable titles
- **Concise Content**: Keep descriptions focused and scannable
- **Rich Media**: Use images and files to enhance communication
- **Timely Updates**: Create announcements close to event dates

### Audience Targeting
- **Appropriate Scope**: Match audience type to content sensitivity
- **Role Awareness**: Consider user roles when creating content
- **Company Context**: Use agency targeting for company-specific information
- **Emergency Protocols**: Reserve urgent types for critical communications

### File Attachments
- **Relevant Files**: Only attach files that enhance the announcement
- **File Naming**: Use descriptive filenames for better organization
- **Size Optimization**: Compress large files when possible
- **Format Consistency**: Stick to standard business file formats