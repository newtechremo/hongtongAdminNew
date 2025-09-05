# GET /v1/tong-place-permission-profiles/search/workers-with-files

## 📋 Overview
**Search Workers with File Attachments**

This endpoint provides construction site managers with the ability to search and retrieve worker information along with their associated file attachments for document management and safety compliance verification. It's specifically designed for construction site document review workflows where managers need to examine worker safety certificates, compliance documents, and other attached files.

- **Method**: `GET`
- **Path**: `/v1/tong-place-permission-profiles/search/workers-with-files`
- **Content Type**: `application/json`
- **Controller**: `TongPlacePermissionProfilesController.searchWorkerTongPlacePermissionProfileWithFile`

## 🔐 Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation  
- `EmergencySirenGuard` - Emergency response state validation
- `RoleGuard` - Role-based access control

### Role-Based Access Control
```typescript
@Roles([
  RoleGuardDTOFactory.build('query', 'tongPlaceUUID', TongPlace, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 0,
    },
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'], 
      hierarchyStrength: 1,
    },
    TongPlace: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 2,
    },
  })
])
```

### Authorization Requirements
- **Bearer Token**: Required in `Authorization` header
- **User Role**: Must have OWNER, CO_OWNER, MANAGER, or VIEWER role for the TongPlace
- **Hierarchy Access**: Access validated based on organizational hierarchy (Contractor → PartnerCompany → TongPlace)
- **Emergency State**: Emergency siren status checked for site access

## 📤 Request Specification

### Headers
```http
Authorization: Bearer <jwt_token>
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | `string` | ✓ | UUID v4 of the construction site |
| `page` | `number` | ✗ | Page number for pagination (default: 1) |
| `count` | `number` | ✗ | Items per page (default: 20) |
| `keyword` | `string` | ✗ | Search keyword for worker names/info (max 1000 chars) |
| `firstAttendanceStartDate` | `string` | ✗ | Filter by first attendance start date (ISO 8601) |
| `firstAttendanceEndDate` | `string` | ✗ | Filter by first attendance end date (ISO 8601) |

### Query Parameter Details
```http
GET /v1/tong-place-permission-profiles/search/workers-with-files?tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000&page=1&count=20&keyword=홍길동&firstAttendanceStartDate=2024-01-01&firstAttendanceEndDate=2024-01-31
```

## 📥 Response Specification

### Success Response (200 OK)
```json
{
  "tongPlacePermissionProfile": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "userUUID": "550e8400-e29b-41d4-a716-446655440000",
      "tongPlaceUUID": "789e4567-e89b-12d3-a456-426614174001",
      "profileImg": "https://s3.amazonaws.com/bucket/user/profile.jpg",
      "profileImg_thumbnail": "https://s3.amazonaws.com/bucket/user/profile_thumb.jpg",
      "signature": "https://s3.amazonaws.com/bucket/user/signature.jpg", 
      "signature_thumbnail": "https://s3.amazonaws.com/bucket/user/signature_thumb.jpg",
      "name": "홍길동",
      "phone": {
        "phone": "+821012345678",
        "locale": "ko-KR"
      },
      "birthDate": "1985-03-15",
      "gender": "MALE",
      "fileList": [
        {
          "uuid": "file-uuid-1",
          "name": "기초안전보건교육이수증",
          "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
          "url": "https://s3.amazonaws.com/bucket/user/certificate.jpg",
          "thumbnail_url": "https://s3.amazonaws.com/bucket/user/certificate_thumb.jpg",
          "createdAt": "2024-01-15T09:30:00.000Z",
          "updatedAt": "2024-01-15T09:30:00.000Z"
        },
        {
          "uuid": "file-uuid-2",
          "name": "개인정보 수집 동의서",
          "type": "CONSENT_TO_PERSONAL_INFORMATION",
          "url": "https://s3.amazonaws.com/bucket/user/consent.pdf",
          "thumbnail_url": "https://s3.amazonaws.com/bucket/user/consent_thumb.jpg",
          "createdAt": "2024-01-16T10:30:00.000Z",
          "updatedAt": "2024-01-16T10:30:00.000Z"
        }
      ],
      "user": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "state": "ACTIVE",
        "email": "worker@example.com"
      },
      "team": {
        "uuid": "team-uuid-1",
        "name": "팀 A"
      },
      "jobTitle": {
        "uuid": "job-title-uuid-1", 
        "name": "현장 관리자"
      },
      "createdAt": "2024-01-10T08:00:00.000Z",
      "updatedAt": "2024-01-20T12:00:00.000Z"
    }
  ],
  "count": 1
}
```

### Response Schema
- **Type**: `getWorkerTongPlacePermissionProfilesWithFileSuccessResponse`
- **Contains**: Array of TongPlace permission profiles with complete file information
- **Pagination**: Total count included for pagination UI

## ❌ Error Responses

### 400 Bad Request
```json
{
  "message": "Bad request. Invalid query parameters.",
  "statusCode": 400,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized request.",
  "statusCode": 401,
  "type": "COMMON_MEMBER"
}
```

### 403 Forbidden
```json
{
  "message": "Forbidden. Insufficient permissions for this TongPlace.",
  "statusCode": 403,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

### 410 Gone - Emergency State
```json
{
  "message": "Emergency siren is active. Access restricted.",
  "statusCode": 410,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

## 🔄 Business Logic & Workflow

### 1. Worker File Search Process
```mermaid
graph TD
    A[Search Request] --> B[Validate Query Parameters]
    B --> C[Check Role-Based Access]
    C --> D[Verify Emergency Siren State]
    D --> E[Query TongPlace Attendance Info]
    E --> F[Retrieve Permission Profiles with Files]
    F --> G[Apply Search Filters]
    G --> H[Paginate Results]
    H --> I[Return Worker Profiles with Files]
```

### 2. File Information Retrieval
The endpoint retrieves comprehensive file information for each worker:

#### File Types Included
- **Safety Certificates**: Basic Safety and Health Training Certificate
- **Compliance Documents**: Personal information consent, safety pledges, health questionnaires
- **Other Files**: Custom uploaded documents and certificates
- **Profile Images**: Worker photos and signatures

#### Data Structure
```typescript
// Worker profile with complete file information
interface WorkerWithFiles {
  uuid: string;                    // Permission profile UUID
  userUUID: string;               // Worker user UUID
  tongPlaceUUID: string;          // Construction site UUID
  profileImg?: string;            // Profile image URL
  signature?: string;             // Signature image URL
  fileList: FileAttachment[];     // All associated files
  user: UserInfo;                 // Basic user information
  team?: TeamInfo;                // Team assignment
  jobTitle?: JobTitleInfo;        // Job title/occupation
}
```

### 3. Search and Filter Logic
```typescript
// Attendance-based filtering
const attendanceInfoQuery = new GetAttendanceInfoDefaultQueryDto();
attendanceInfoQuery.count = query.count || DEFAULT_PAGE_ITEM_COUNT;
attendanceInfoQuery.page = query.page || DEFAULT_PAGE_NO;
attendanceInfoQuery.keyword = query.keyword;
attendanceInfoQuery.firstAttendanceStartDate = query.firstAttendanceStartDate;
attendanceInfoQuery.firstAttendanceEndDate = query.firstAttendanceEndDate;

// Get attendance info first, then retrieve permission profiles
const { tongPlaceAttendanceInfo, count } = 
  await getTongPlaceAttendanceInfos(params, attendanceInfoQuery);

// Map attendance info to permission profiles with files
const tongPlacePermissionProfile = await Promise.all(
  tongPlaceAttendanceInfo.map(info => 
    findOneTongPlacePermissionProfileWithFiles({
      userUUID: info.userUUID,
      tongPlaceUUID: info.tongPlaceUUID
    })
  )
);
```

## 🔗 Integration Points

### Attendance System Integration
- **Attendance Info Service**: Uses `TongPlaceAttendanceInfosService` to get filtered worker list
- **First Attendance Filtering**: Supports date range filtering by worker's first attendance
- **Keyword Search**: Searches through worker names and basic information

### File Management Integration
- **File Association**: Retrieves all files associated with worker permission profiles
- **File Types**: Includes safety certificates, compliance documents, and other files
- **Storage Access**: Provides secure S3 URLs for file access

### Permission System Integration
- **Role Validation**: Comprehensive role-based access control across organizational hierarchy
- **Emergency Response**: Integration with emergency siren system for access control
- **Multi-Tenant Security**: Ensures users can only access workers from authorized TongPlaces

## 🔒 Security Considerations

### Hierarchical Access Control
- **Three-Tier Hierarchy**: Contractor → Partner Company → TongPlace access validation
- **Role-Based Filtering**: Different access levels (OWNER, CO_OWNER, MANAGER, VIEWER) with appropriate data visibility
- **Emergency State Validation**: Prevents access during emergency situations

### File Access Security
- **Secure File URLs**: All file URLs are pre-signed S3 URLs with time-based expiration
- **Permission-Scoped Access**: Workers' files only visible to authorized site managers
- **PII Protection**: Personal information access restricted to appropriate roles

### Data Privacy
- **Role-Based Data Exposure**: Different user roles see different levels of worker information
- **Audit Trail**: All search operations logged for compliance and security monitoring
- **Cross-Tenant Isolation**: Strict separation between different construction sites and organizations

## 🏗️ Construction Safety Integration

### Document Management Workflow
- **Safety Compliance Verification**: Managers can quickly verify worker safety certificate status
- **Document Completeness Check**: Identify workers missing required compliance documents
- **Audit Support**: Comprehensive document view for regulatory inspections

### File Type Categories
```typescript
// File types commonly found in worker profiles
enum FileCategories {
  SAFETY_CERTIFICATES = 'BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE',
  COMPLIANCE_DOCS = [
    'CONSENT_TO_PERSONAL_INFORMATION',
    'TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION', 
    'SAFETY_MANAGEMENT_PLEDGE',
    'HEALTH_QUESTIONNAIRE'
  ],
  OTHER_FILES = ['OTHER_FILE', 'TONG_PLACE_OTHER_FILE']
}
```

### Regulatory Compliance Features
- **Document Status Tracking**: Real-time view of worker compliance status
- **Missing Document Identification**: Quickly identify workers lacking required documents
- **Audit Trail**: Complete document history for compliance reporting
- **Emergency Access**: Rapid access to worker information during emergency situations

## 💡 Implementation Notes

### Performance Optimizations
- **Pagination Support**: Built-in pagination to handle large worker datasets efficiently
- **Selective Data Loading**: Only loads necessary file information to minimize response size
- **Database Query Optimization**: Uses optimized queries with appropriate joins and indexes

### Data Transformation
- **Attendance-First Approach**: Queries attendance info first to get active workers, then retrieves detailed profiles
- **File Association**: Efficiently maps file associations to worker profiles
- **Response Formatting**: Structured response format for consistent client-side processing

### Error Handling
- **Role Validation**: Comprehensive role checking with detailed error messages
- **Emergency State Handling**: Proper error responses during emergency situations
- **Permission Failures**: Clear error messages for access denied scenarios

## 🚀 Usage Examples

### Basic Worker Search
```bash
curl -X GET \
  'https://api.example.com/v1/tong-place-permission-profiles/search/workers-with-files?tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Advanced Search with Filters
```bash
curl -X GET \
  'https://api.example.com/v1/tong-place-permission-profiles/search/workers-with-files?tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000&keyword=홍길동&page=1&count=10&firstAttendanceStartDate=2024-01-01&firstAttendanceEndDate=2024-01-31' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript Implementation
```javascript
const searchWorkersWithFiles = async (tongPlaceUUID, filters = {}) => {
  const queryParams = new URLSearchParams({
    tongPlaceUUID,
    ...filters
  });

  const response = await fetch(
    `/v1/tong-place-permission-profiles/search/workers-with-files?${queryParams}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    }
  );

  if (response.ok) {
    const data = await response.json();
    return {
      workers: data.tongPlacePermissionProfile,
      totalCount: data.count
    };
  }
  
  throw new Error('Failed to fetch workers with files');
};

// Usage example
const workersData = await searchWorkersWithFiles(
  '550e8400-e29b-41d4-a716-446655440000',
  {
    keyword: '홍길동',
    page: 1,
    count: 20,
    firstAttendanceStartDate: '2024-01-01',
    firstAttendanceEndDate: '2024-01-31'
  }
);
```

### Document Compliance Check
```javascript
// Check worker document compliance
const checkWorkerCompliance = (worker) => {
  const requiredDocuments = [
    'BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE',
    'CONSENT_TO_PERSONAL_INFORMATION',
    'SAFETY_MANAGEMENT_PLEDGE',
    'HEALTH_QUESTIONNAIRE'
  ];

  const workerFileTypes = worker.fileList.map(file => file.type);
  const missingDocs = requiredDocuments.filter(docType => 
    !workerFileTypes.includes(docType)
  );

  return {
    isCompliant: missingDocs.length === 0,
    missingDocuments: missingDocs,
    completionPercentage: 
      ((requiredDocuments.length - missingDocs.length) / requiredDocuments.length) * 100
  };
};

// Apply to all workers
const complianceReport = workersData.workers.map(worker => ({
  worker,
  compliance: checkWorkerCompliance(worker)
}));
```

## 📊 Monitoring & Analytics

### Key Performance Metrics
- **Search Response Time**: Monitor query performance for large worker datasets
- **File Load Performance**: Track time to load worker file associations
- **Access Pattern Analysis**: Monitor which managers access worker files most frequently

### Compliance Monitoring
- **Document Completeness Rates**: Track percentage of workers with complete documentation
- **Missing Document Patterns**: Identify common missing document types
- **File Upload Trends**: Monitor worker file upload patterns and completeness over time

### Security Monitoring
- **Access Attempts**: Monitor and log all worker file access attempts
- **Role Violation Attempts**: Track attempts to access workers without proper permissions
- **Emergency State Access**: Monitor file access attempts during emergency situations

---

**Related Endpoints:**
- `GET /v1/tong-place-permission-profiles/search/workers` - Search workers without file details
- `POST /v1/tong-place-permission-profiles/tong-place-file/:tongPlacePermissionProfileUUID` - Associate files with workers
- `GET /v1/tong-place-permission-profiles/get-user-permission-profile` - Get specific worker profile with files
- `PATCH /v1/profiles/file-share-other-file-into-tong-place` - Share files across construction sites