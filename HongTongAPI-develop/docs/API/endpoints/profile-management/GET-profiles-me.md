# Profile Management - Get My Profile

## 1. Endpoint Overview
**Purpose**: Retrieves the authenticated user's complete profile information including associated files  
**Description**: This endpoint allows users to fetch their own profile data with comprehensive file listings, filtering to show only basic safety certificates and other relevant documents.  
**Business Context**: Essential for profile management features, allowing users to view and manage their personal information and associated documents.

## 2. HTTP Method & URL
```http
GET /v1/profiles/me
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization Guards**:
- `HealthStatusCheckGuard` - System health validation
- `JWTUserGuard` - Standard user authentication required

**Required Role**: Authenticated User  
**Token Type**: User Access Token  

## 4. Request Parameters

### Headers
```typescript
{
  "Authorization": "Bearer {user_jwt_token}"
}
```

### Query Parameters
None required - user identity extracted from JWT token.

### Path Parameters
None - endpoint automatically retrieves profile for authenticated user.

## 5. Request/Response Examples

### Success Request Example
```http
GET /v1/profiles/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response Example (200 OK)
```json
{
  "uuid": "user-profile-uuid-here",
  "phone": "+82-10-1234-5678",
  "locale": "ko-KR",
  "name": "홍길동",
  "birthDay": "1985-03-15T00:00:00.000Z",
  "gender": "MALE",
  "nationality": "대한민국",
  "address": "서울시 강남구 테헤란로 123",
  "addressDetail": "456호",
  "representativeIndustry": "건설업",
  "career": 10,
  "emergencyContactName": "홍길순",
  "emergencyContactGender": "FEMALE",
  "emergencyContactRelation": 1,
  "emergencyContactPhone": "+82-10-9876-5432",
  "emergencyContactLocale": "ko-KR",
  "bloodType": 1,
  "dailySmoking": 0,
  "weeklyDrinking": 2,
  "oneTimeAlcoholDrink": 1,
  "careerDisclosureStatus": true,
  "highestBloodPressure": 120,
  "lowestBloodPressure": 80,
  "underlyingDiseases": false,
  "profileImg": "https://s3.amazonaws.com/bucket/user-profile-images/profile.jpg",
  "profileImg_thumbnail": "https://s3.amazonaws.com/bucket/user-profile-images/profile_thumb.jpg",
  "signature": "https://s3.amazonaws.com/bucket/user-signatures/signature.png",
  "signature_thumbnail": "https://s3.amazonaws.com/bucket/user-signatures/signature_thumb.png",
  "fileList": [
    {
      "uuid": "file-uuid-1",
      "name": "기초안전보건교육증",
      "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
      "url": "https://s3.amazonaws.com/private-bucket/certificates/cert.pdf",
      "thumbnail_url": "https://s3.amazonaws.com/private-bucket/certificates/cert_thumb.jpg",
      "createdAt": "2025-01-10T09:00:00Z",
      "updatedAt": "2025-01-10T09:00:00Z"
    },
    {
      "uuid": "file-uuid-2",
      "name": "자격증사본",
      "type": "OTHER_FILE",
      "url": "https://s3.amazonaws.com/private-bucket/documents/license.jpg",
      "thumbnail_url": "https://s3.amazonaws.com/private-bucket/documents/license_thumb.jpg",
      "createdAt": "2025-01-12T14:30:00Z",
      "updatedAt": "2025-01-12T14:30:00Z"
    }
  ],
  "createdAt": "2024-12-01T08:00:00Z",
  "updatedAt": "2025-01-15T12:00:00Z"
}
```

### Error Response Examples

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized - Invalid or expired user token",
  "error": "Unauthorized"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Profile not found for user",
  "error": "Not Found"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error - Failed to retrieve profile",
  "error": "Internal Server Error"
}
```

## 6. Business Logic

### Profile Retrieval Flow
1. **User Authentication**: Extract user UUID from JWT token
2. **Profile Lookup**: Query user profile using authenticated user UUID
3. **File Filtering**: Filter file list to show only relevant document types:
   - `BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE`
   - `OTHER_FILE`
4. **Response Assembly**: Return complete profile with filtered file list

### Key Business Rules
- Only authenticated users can access their own profile
- File list is filtered to exclude system-internal file types
- Profile includes comprehensive personal and professional information
- Emergency contact information included for safety purposes
- Health-related information (blood pressure, smoking, drinking habits) included
- Career and industry information for professional context

### Data Privacy Considerations
- Users can only access their own profile data
- Sensitive health information is included in response
- Contact information and personal details are exposed
- Profile images and signatures are accessible via URLs

## 7. Error Handling

### Standard HTTP Error Codes
| Code | Scenario | Resolution |
|------|----------|------------|
| 401 | Missing/invalid/expired JWT token | Refresh user authentication |
| 403 | User authentication failed | Verify token validity |
| 404 | User profile not found | Ensure user has completed profile setup |
| 429 | Rate limiting exceeded | Implement request throttling |
| 500 | Internal server error | Check system health, database connectivity |
| 503 | Service temporarily unavailable | Wait and retry |

### Error Response Structure
All error responses follow the standard NestJS error format with statusCode, message, and error fields.

## 8. Database Operations

### Primary Operations
- **SELECT**: User profile data from profiles table
- **JOIN**: Associated files through file relationships
- **FILTER**: File types to relevant document categories

### Query Performance
- Primary key lookup using userUUID for optimal performance
- File filtering applied at application level after retrieval
- No complex joins required for basic profile data

### Data Consistency
- Profile data returned reflects current database state
- File URLs are validated for accessibility
- Soft-deleted files excluded from results

## 9. Integration Points

### Internal Service Dependencies
- **ProfilesService**: Core profile business logic
- **FilesService**: File management and filtering
- **JWT Token Service**: User authentication validation
- **S3 Service**: File URL generation and validation

### External System Impact
- **File Storage**: S3 URLs for profile images and documents
- **CDN Integration**: Thumbnail and image delivery optimization
- **Audit Logging**: Profile access may be logged for security

### Data Sources
- **MySQL Database**: Primary profile and file metadata
- **Amazon S3**: Profile images, signatures, and documents
- **File Metadata**: Document types and access permissions

## 10. Performance Considerations

### Response Time Expectations
- Target response time: < 300ms for profile retrieval
- Database query optimization using indexed userUUID
- File filtering performed in-memory for optimal performance

### Caching Strategy
- Profile data suitable for short-term caching (5-10 minutes)
- File list caching with cache invalidation on file updates
- S3 URL caching for frequently accessed images

### Data Transfer
- Comprehensive profile response may be large (2-5KB typical)
- File thumbnails reduce bandwidth for image previews
- Consider pagination for users with many files (>10 files)

## 11. Security & Compliance

### Data Security
- User JWT tokens prevent unauthorized profile access
- Profile images and signatures stored in private S3 bucket
- Personal health information (PHI) included in response
- Emergency contact information exposed

### Privacy Considerations
- Profile data contains personally identifiable information (PII)
- Health-related data requires careful handling
- File access URLs provide temporary access to private documents
- Career and contact information for professional use

### Compliance Requirements
- Data protection regulations apply to personal information
- Health information handling may require special compliance
- File access logging for audit purposes
- User consent required for profile data usage

### Security Best Practices
- JWT token validation prevents unauthorized access
- S3 URLs use pre-signed URLs for secure file access
- Rate limiting protects against profile data harvesting
- Input validation prevents response manipulation

## Related APIs
- `PATCH /v1/profiles/` - Update user profile
- `DELETE /v1/profiles/remove-profile-img` - Remove profile image
- `POST /v1/profiles/basic-safety-and-health-training-certificate` - Upload safety certificate
- `GET /v1/files/{fileUUID}` - Access specific profile files

## Notes
- This endpoint provides comprehensive user profile information
- File list filtering ensures only relevant documents are shown
- Profile images and signatures accessible via secure S3 URLs
- Health and emergency information included for safety compliance
- Consider implementing profile data caching for performance optimization
- Profile completeness affects user access to other platform features