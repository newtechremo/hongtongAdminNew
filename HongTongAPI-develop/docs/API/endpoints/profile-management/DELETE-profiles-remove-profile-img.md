# Profile Management - Remove Profile Image

## 1. Endpoint Overview
**Purpose**: Removes the user's profile image and thumbnail from their profile  
**Description**: This endpoint allows users to delete their profile images by setting profile image fields to null, without physically deleting the S3 files to prevent shared profile image issues.  
**Business Context**: Profile management feature for users who want to remove their profile photos.

## 2. HTTP Method & URL
```http
DELETE /v1/profiles/remove-profile-img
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

### Request Body
None required - user identity extracted from JWT token.

## 5. Request/Response Examples

### Success Request Example
```http
DELETE /v1/profiles/remove-profile-img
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
  "profileImg": null,
  "profileImg_thumbnail": null,
  "signature": "https://s3.amazonaws.com/bucket/user-signatures/signature.png",
  "signature_thumbnail": "https://s3.amazonaws.com/bucket/user-signatures/signature_thumb.png",
  "createdAt": "2024-12-01T08:00:00Z",
  "updatedAt": "2025-01-15T14:45:00Z"
}
```

## 6. Business Logic

### Image Removal Flow
1. **User Authentication**: Extract user UUID from JWT token
2. **Transaction Start**: Begin database transaction
3. **Profile Update**: Set `profileImg` and `profileImg_thumbnail` fields to null
4. **Transaction Commit**: Complete operation atomically
5. **Response**: Return updated profile data

### Key Business Rules
- Only sets database fields to null (soft removal)
- Does not physically delete S3 files to prevent shared image issues
- Preserves other profile information and files
- Operation is reversible by uploading new profile image

## 7. Error Handling

### Standard HTTP Error Codes
| Code | Scenario | Resolution |
|------|----------|------------|
| 401 | Missing/invalid/expired JWT token | Refresh user authentication |
| 500 | Internal server error | Check system health |
| 503 | Service temporarily unavailable | Wait and retry |

## 8. Database Operations
- **UPDATE**: Profile record to null image fields
- **TRANSACTION**: Atomic operation within transaction

## 9. Integration Points
- **ProfilesService**: Core profile update logic
- **JWT Token Service**: User authentication

## 10. Performance Considerations
- Target response time: < 200ms
- Simple database update operation

## 11. Security & Compliance
- User can only remove their own profile image
- JWT token validation ensures authorized access

## Related APIs
- `PATCH /v1/profiles/` - Update profile with new image
- `GET /v1/profiles/me` - View updated profile