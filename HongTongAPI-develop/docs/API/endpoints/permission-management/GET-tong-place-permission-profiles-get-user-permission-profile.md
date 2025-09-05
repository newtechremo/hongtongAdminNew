# GET /v1/tong-place-permission-profiles/get-user-permission-profile

Retrieve comprehensive user permission profile with associated files for construction site access control.

## Overview

This endpoint retrieves complete user permission profiles including comprehensive personal data, organizational affiliations, team assignments, job titles, file permissions, and attendance information. It provides the complete user context needed for access control decisions in construction management systems.

**Priority Level**: MEDIUM PRIORITY  
**Business Domain**: Permission Management System  
**Integration Points**: File Management, Attendance System, User Profiles, Organizational Hierarchy

## Endpoint Details

- **HTTP Method**: GET
- **Route**: `/v1/tong-place-permission-profiles/get-user-permission-profile`
- **Controller**: `TongPlacePermissionProfilesController`
- **Service Method**: `findOneTongPlacePermissionProfileWithFiles`

## Authentication & Authorization

### Required Authentication
- **Guard**: `JWTUserGuard` (JWT Bearer Token)
- **Additional Guards**: 
  - `HealthStatusCheckGuard` - System health validation
  - `EmergencySirenGuard` - Emergency status verification

### Authorization Requirements
- Valid JWT token with user authentication
- User must have access to the requested permission profile
- No additional role-based restrictions (accessible to authenticated users)

### Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## Request Parameters

### Query Parameters

The endpoint accepts flexible query parameters for profile identification:

#### Option 1: Direct Profile UUID
```typescript
interface DirectProfileQuery {
  tongPlacePermissionProfileUUID: string;  // UUID v4 format
}
```

#### Option 2: User and TongPlace UUIDs
```typescript
interface UserTongPlaceQuery {
  userUUID: string;       // UUID v4 format (required if no profile UUID)
  tongPlaceUUID: string;  // UUID v4 format (required if no profile UUID)
}
```

### Validation Rules

- **tongPlacePermissionProfileUUID**: Optional UUID v4 string
- **userUUID**: Required if `tongPlacePermissionProfileUUID` is not provided
- **tongPlaceUUID**: Required if `tongPlacePermissionProfileUUID` is not provided
- At least one identification method must be provided

### Example Requests

**Using Profile UUID:**
```
GET /v1/tong-place-permission-profiles/get-user-permission-profile?tongPlacePermissionProfileUUID=550e8400-e29b-41d4-a716-446655440000
```

**Using User and TongPlace UUIDs:**
```
GET /v1/tong-place-permission-profiles/get-user-permission-profile?userUUID=550e8400-e29b-41d4-a716-446655440001&tongPlaceUUID=550e8400-e29b-41d4-a716-446655440002
```

## Business Logic

### Permission Profile Resolution

1. **Profile Identification**:
   - If `tongPlacePermissionProfileUUID` provided: Direct lookup by profile UUID
   - If `userUUID` and `tongPlaceUUID` provided: Lookup by user-tongplace combination
   - Validation ensures at least one identification method is present

2. **File Permission Integration**:
   - Retrieves all shared files associated with the permission profile
   - Includes file access permissions and sharing status
   - Loads file metadata including types, URLs, and thumbnails

3. **Attendance Information**:
   - Fetches attendance information for the user at the specific construction site
   - Includes team assignments and job title information
   - Provides attendance status and company affiliation details

4. **Multi-Organizational Context**:
   - Loads contractor and partner company affiliations
   - Resolves organizational hierarchy and permissions
   - Provides complete organizational context

## Response Structure

### Success Response (200 OK)

```typescript
interface PermissionProfileResponse {
  tongPlacePermissionProfile: {
    // Base permission profile information
    uuid: string;
    state: "ALLOWED" | "DENIED" | "PENDING" | "EXPIRED";
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;

    // Personal Information
    name?: string;
    phone: string;
    locale: string;
    birthDay?: Date;
    gender?: "MALE" | "FEMALE" | "OTHER";
    nationality?: string;
    address?: string;
    addressDetail?: string;
    
    // Professional Information
    affiliation?: string;
    representativeIndustry?: string;
    career?: number;
    careerDisclosureStatus?: boolean;

    // Emergency Contact Information
    emergencyContactName?: string;
    emergencyContactGender?: "MALE" | "FEMALE" | "OTHER";
    emergencyContactRelation?: string;
    emergencyContactPhone?: string;
    emergencyContactLocale?: string;

    // Health Information
    bloodType?: string;
    dailySmoking?: string;
    weeklyDrinking?: string;
    oneTimeAlcoholDrink?: string;
    highestBloodPressure?: number;
    lowestBloodPressure?: number;
    underlyingDiseases?: boolean;

    // Profile Images and Signatures
    profileImg?: string;
    profileImg_thumbnail?: string;
    signature?: string;
    signature_thumbnail?: string;

    // Organizational Identifiers
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    userUUID: string;
    tongPlaceUUID: string;

    // Relationships
    jobTitle: {
      uuid: string;
      position: string;
      occupation: string;
      category: string;
      default: boolean;
      version: number;
      createdAt: Date;
      updatedAt: Date;
      deletedAt?: Date;
    };

    team: {
      uuid: string;
      name: string;
      default: boolean;
      address?: string;
      addressDetail?: string;
      longitude?: number;
      latitude?: number;
      email?: string;
      tel?: string;
      phone?: string;
      businessRegisterNumber?: string;
      dunsNumber?: string;
      timeZoneLocale: string;
      logoImg?: string;
      businessRegisterNumberImg?: string;
      version: number;
      createdAt: Date;
      updatedAt: Date;
      deletedAt?: Date;
    };

    user: {
      uuid: string;
      phone: string;
      locale: string;
      state: string;
      deviceToken?: string;
    };

    tongPlace: {
      uuid: string;
      name: string;
      // Additional TongPlace details
    };

    // Associated Files and Permissions
    fileShareTongPlacePermissionProfileList: Array<{
      uuid: string;
      userUUID: string;
      fileUUID: string;
      tongPlacePermissionProfileUUID: string;
      name: string;
      type: FileType;
      url: string;
      thumbnail_url?: string;
      createdAt: Date;
      updatedAt: Date;
      deletedAt?: Date;
    }>;
  };

  tongPlaceAttendanceInfo: {
    uuid: string;
    firstAttendanceTime?: Date;
    lastAttendanceTime?: Date;
    affiliatedCompany?: string;
    affiliatedCompanyType: "CONTRACTOR" | "PARTNER_COMPANY" | "TONG_PLACE";
    attendanceApproved: boolean;
    role?: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    userUUID: string;
    tongPlaceUUID: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;

    team: {
      // Team details same as above
    };

    jobTitle: {
      // JobTitle details same as above
    };
  };
}
```

### File Types

Files associated with permission profiles include:

```typescript
enum FileType {
  // Construction Site Specific Files
  TONG_PLACE_OTHER_FILE = "현장 프로필 기타 서류 (10개 제한)";
  CONSENT_TO_PERSONAL_INFORMATION = "개인정보 수집 이용 및 제공 동의서";
  TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION = "교육 이수 및 보호구 수령 확인서";
  SAFETY_MANAGEMENT_PLEDGE = "안전관리 서약서";
  HEALTH_QUESTIONNAIRE = "건강문진표";
  BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE = "기초안전보건교육증";
}
```

## Error Responses

### 400 Bad Request
**Condition**: Invalid query parameters
```json
{
  "statusCode": 400,
  "message": "Bad Request. tongPlaceUUID and userUUID is required.",
  "error": "Bad Request"
}
```

### 401 Unauthorized
**Condition**: Invalid or missing JWT token
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden
**Condition**: User lacks permission to access profile
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

### 404 Not Found
**Condition**: Permission profile not found
```json
{
  "statusCode": 404,
  "message": "Not Found. tong place permission profile.",
  "error": "Not Found"
}
```

### 408 Request Timeout
**Condition**: Database query timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Request Timeout"
}
```

### 410 Gone
**Condition**: Resource permanently deleted
```json
{
  "statusCode": 410,
  "message": "Gone",
  "error": "Gone"
}
```

### 429 Too Many Requests
**Condition**: Rate limiting exceeded
```json
{
  "statusCode": 429,
  "message": "Too Many Requests",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
**Condition**: Server processing error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
**Condition**: Temporary service disruption
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

## Integration Points

### File Management System
- **Purpose**: Access shared files and permissions
- **Integration**: FileShareTongPlacePermissionProfilesService
- **Data Flow**: File metadata, access URLs, permission status

### Attendance Management System
- **Purpose**: User attendance context and status
- **Integration**: TongPlaceAttendanceInfosService
- **Data Flow**: Attendance records, team assignments, company affiliations

### User Profile System
- **Purpose**: Complete user information and preferences
- **Integration**: User entity relationships
- **Data Flow**: Personal data, contact information, profile settings

### Organizational Hierarchy
- **Purpose**: Multi-level organizational context
- **Integration**: Contractor, PartnerCompany, TongPlace entities
- **Data Flow**: Organizational memberships, roles, hierarchical permissions

## Business Rules

### Permission Profile Access
1. **Profile Ownership**: Users can access their own permission profiles
2. **Organizational Access**: Users with appropriate roles can access profiles within their organization
3. **Construction Site Context**: Access limited to relevant construction site contexts
4. **Data Privacy**: Sensitive information filtered based on user permissions

### File Access Control
1. **File Sharing**: Only shared files are included in the response
2. **File Types**: Different file types have different access rules
3. **Document Permissions**: Safety documents may have additional access controls
4. **Thumbnail Access**: Thumbnail URLs provided for quick preview

### Attendance Integration
1. **Site-Specific**: Attendance information specific to the construction site
2. **Company Affiliation**: Reflects current company assignment and role
3. **Team Context**: Includes team membership and responsibilities
4. **Job Title Integration**: Current job title and occupation details

## Use Cases

### 1. User Profile Display
**Scenario**: Mobile app displaying user's construction site profile
**Parameters**: 
```
userUUID=current-user-uuid
tongPlaceUUID=current-site-uuid
```
**Usage**: Complete profile information for user interface

### 2. Access Control Validation
**Scenario**: System validating user permissions for site access
**Parameters**:
```
tongPlacePermissionProfileUUID=profile-uuid
```
**Usage**: Quick permission validation with complete context

### 3. Document Management Integration
**Scenario**: Document system checking user file permissions
**Parameters**:
```
userUUID=target-user-uuid
tongPlaceUUID=document-site-uuid
```
**Usage**: File access permissions and document sharing status

### 4. Team Assignment Verification
**Scenario**: Validating user team membership and role
**Parameters**:
```
tongPlacePermissionProfileUUID=profile-uuid
```
**Usage**: Team context and job title information

## Performance Considerations

### Database Queries
- **Single Transaction**: All queries executed within transaction for consistency
- **Optimized Selects**: Specific field selection to minimize data transfer
- **Relationship Loading**: Efficient eager loading of related entities
- **Index Usage**: UUID-based queries leverage database indexes

### Caching Strategy
- **Profile Data**: Consider caching frequently accessed profiles
- **File URLs**: File URLs may be cached with appropriate expiration
- **Team/JobTitle**: Organizational data suitable for caching
- **Attendance Info**: Real-time data, minimal caching recommended

### Response Size Optimization
- **Selective Loading**: Only necessary fields included in response
- **File Thumbnails**: Lower resolution thumbnails for quick loading
- **Relationship Depth**: Controlled depth of relationship loading
- **Data Compression**: Consider response compression for large profiles

## Security Implementation

### Data Protection
- **JWT Validation**: Secure token verification and user identification
- **Profile Isolation**: Users can only access authorized profiles
- **Data Sanitization**: Sensitive information filtered based on permissions
- **File Access Control**: Secure file URL generation with access validation

### Privacy Compliance
- **Personal Data**: Health and personal information access controlled
- **Emergency Contacts**: Sensitive contact information protection
- **Profile Images**: Image access restricted to authorized users
- **Signature Data**: Electronic signatures secured with appropriate access

### Audit Trail
- **Access Logging**: Profile access events logged for security audit
- **Permission Validation**: Access control decisions recorded
- **Data Access**: File access and sharing events tracked
- **User Activity**: Profile viewing activity monitored

## Implementation Notes

### Transaction Management
- Uses `executeQueryWithTransaction` for data consistency
- Proper error handling with serialized error responses
- Query runner management for database operations

### Service Integration
- Multiple service dependencies managed efficiently
- Service calls coordinated within single transaction
- Error propagation handled appropriately

### Response Construction
- Complex response object assembled from multiple data sources
- Relationship data properly populated
- File sharing information integrated seamlessly

## Testing Considerations

### Test Scenarios
1. **Valid Profile UUID**: Test direct profile retrieval
2. **User/TongPlace UUIDs**: Test composite key retrieval
3. **Missing Profile**: Test 404 response handling
4. **Invalid Parameters**: Test validation error responses
5. **File Permissions**: Verify file sharing data accuracy
6. **Attendance Integration**: Confirm attendance info accuracy

### Data Setup
- Test users with various permission states
- Multiple file types and sharing configurations
- Different organizational affiliations
- Various team and job title assignments

### Performance Testing
- Large file lists performance
- Multiple relationship loading efficiency
- Transaction timeout handling
- Concurrent access patterns

---

**Related Documentation:**
- [Permission Management System Overview](./README.md)
- [File Sharing System](../file-sharing/)
- [Attendance Management](../attendance-management/)
- [User Profile Management](../mobile-profile-management/)
- [Authentication System](../authentication-core/)

**Last Updated**: 2025-08-29  
**Version**: 1.0  
**Maintainer**: API Documentation Team