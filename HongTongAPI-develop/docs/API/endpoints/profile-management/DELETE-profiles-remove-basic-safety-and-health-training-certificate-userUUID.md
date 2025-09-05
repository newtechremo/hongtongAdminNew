# Profile Management - Remove Safety Certificate

## 1. Endpoint Overview
**Purpose**: Remove basic safety and health training certificate for specified user  
**Description**: Deletes safety certificate file and all associated file sharing records.  
**Business Context**: Administrative function for certificate management and compliance updates.

## 2. HTTP Method & URL
```http
DELETE /v1/profiles/remove-basic-safety-and-health-training-certificate/{userUUID}
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization**: `JWTUserGuard`

## 4. Request Parameters
### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userUUID` | string | Yes | UUID of user whose certificate to remove |

### Headers
```typescript
{
  "Authorization": "Bearer {user_jwt_token}"
}
```

## 5. Request/Response Examples
### Success Request
```http
DELETE /v1/profiles/remove-basic-safety-and-health-training-certificate/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response (200 OK)
```json
{
  "uuid": "file-uuid-here",
  "name": "기초안전보건교육증",
  "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
  "url": "https://s3.amazonaws.com/private-bucket/cert.pdf",
  "deletedAt": "2025-01-15T15:30:00Z"
}
```

## 6. Business Logic
1. **Find Certificate**: Locate safety certificate for specified user
2. **Remove File**: Delete from database and S3 storage
3. **Cleanup Shares**: Remove all file sharing records
4. **Response**: Return deleted certificate information

## 7. Error Handling
| Code | Scenario | Resolution |
|------|----------|------------|
| 400 | Invalid userUUID format | Provide valid UUID |
| 404 | Certificate not found | Verify certificate exists |
| 401 | Invalid token | Refresh authentication |

## 8. Database Operations
- **SELECT**: Find existing safety certificate
- **DELETE**: Remove file record and shares
- **S3 DELETE**: Remove physical files

## 9. Security & Compliance
- Authorized users only can remove certificates
- Complete removal including file shares
- Audit trail for certificate deletions