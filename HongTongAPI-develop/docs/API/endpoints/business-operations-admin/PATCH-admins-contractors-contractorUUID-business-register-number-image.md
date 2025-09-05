# Admin Business Management - Update Contractor Business Registration Image

## 1. Endpoint Overview
**Purpose**: Update business registration number image for specified contractor  
**Description**: Administrative endpoint for back office to update contractor business registration documentation with new image files.  
**Business Context**: Critical for contractor verification and compliance management in the construction industry.

## 2. HTTP Method & URL
```http
PATCH /v1/admins/contractors/{contractorUUID}/business-register-number-image
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization Guards**: 
- `JWTBackOfficeAdminGuard` - Back office administrator role required

**Required Role**: Back Office Administrator  
**Token Type**: Admin Access Token  

## 4. Request Parameters
### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string | Yes | UUID of contractor to update |

### Headers
```typescript
{
  "Authorization": "Bearer {admin_jwt_token}",
  "Content-Type": "multipart/form-data"
}
```

### Request Body (Multipart Form Data)
```typescript
{
  "businessRegisterNumberImg": File    // Business registration image file
}
```

## 5. Request/Response Examples
### Success Request
```http
PATCH /v1/admins/contractors/550e8400-e29b-41d4-a716-446655440000/business-register-number-image
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

--boundary123
Content-Disposition: form-data; name="businessRegisterNumberImg"; filename="business-reg.pdf"
Content-Type: application/pdf

[Binary File Data]
--boundary123--
```

### Success Response (200 OK)
```json
{
  "uuid": "contractor-uuid-here",
  "companyName": "ABC건설주식회사",
  "businessRegisterNumber": "123-45-67890",
  "businessRegisterNumberImg": "https://s3.amazonaws.com/private-bucket/contractors/business-reg-new.pdf",
  "createdAt": "2024-10-15T09:00:00Z",
  "updatedAt": "2025-01-15T16:00:00Z"
}
```

### Error Response Examples
#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request - Invalid contractor UUID format",
  "error": "Bad Request"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found",
  "error": "Not Found"
}
```

## 6. Business Logic
### Update Process Flow
1. **Contractor Lookup**: Find contractor by UUID
2. **File Validation**: Validate uploaded business registration image
3. **S3 Upload**: Upload new image to private S3 bucket with contractor UUID prefix
4. **Database Update**: Update contractor record with new image URL
5. **Response**: Return updated contractor information

### Key Business Rules
- Only back office administrators can update business registration images
- Files uploaded to private S3 bucket for security
- Contractor must exist before image can be updated
- Old business registration image is replaced (not deleted from S3)
- File naming uses contractor UUID prefix for organization

## 7. Error Handling
| Code | Scenario | Resolution |
|------|----------|------------|
| 400 | Invalid contractor UUID, missing file | Validate inputs |
| 401 | Invalid admin token | Refresh admin authentication |
| 403 | Insufficient admin privileges | Verify admin role |
| 404 | Contractor not found | Verify contractor exists |
| 413 | File too large | Reduce file size |
| 415 | Unsupported file type | Use supported formats |
| 500 | S3 upload failure | Check S3 connectivity |

## 8. Database Operations
- **SELECT**: Find contractor by UUID
- **UPDATE**: Update contractor business registration image URL
- **TRANSACTION**: Atomic operation with rollback on failure

## 9. Integration Points
- **S3 Storage**: Private bucket for business documents
- **Contractor Service**: Contractor management operations
- **File Upload Service**: Multer S3 integration

## 10. Performance Considerations
- Target response time: < 3000ms including file upload
- File size limits prevent timeout issues
- S3 upload optimization for document files

## 11. Security & Compliance
- Business registration documents stored in private S3 bucket
- Access restricted to back office administrators
- File access via pre-signed URLs
- Business registration information is compliance-critical
- Audit trail for document updates

## Related APIs
- `GET /v1/contractors/{contractorUUID}` - View contractor details
- `GET /v1/admins/contractors` - List contractors
- `POST /v1/contractors` - Create new contractor