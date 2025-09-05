# PATCH /v1/tong-places/manage/{tongPlaceUUID}/info - TongPlace Information Update

## Overview

Updates comprehensive information for an existing TongPlace (construction site). This endpoint provides full control over TongPlace metadata, construction details, business registration information, location data, and associated contractor information. Supports both partial updates and file uploads for images and business registration certificates.

**Key Features:**
- Comprehensive TongPlace metadata update
- File upload support (site images, business registration certificates)
- Location and construction timeline management
- Contractor association updates
- Business registration and DUNS number management
- Construction type and amount specification
- System leave configuration
- Site operation state control

**Business Context:**
- Essential for TongPlace lifecycle management
- Supports business registration compliance
- Enables construction project timeline updates
- Facilitates contractor relationship management
- Critical for regulatory compliance and business operations

## Technical Specification

**Endpoint:** `PATCH /v1/tong-places/manage/{tongPlaceUUID}/info`  
**Method:** `PATCH`  
**Authentication:** Bearer Token (JWTUserGuard)  
**Authorization:** Site owner or authorized manager permissions  
**Rate Limiting:** Standard throttling applied  
**Content Type:** `multipart/form-data` (supports file uploads)

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | Unique identifier of the TongPlace to update |

### Request Body (Form Data)

The request supports all fields as optional for partial updates:

#### Basic Information
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | No | TongPlace name (1-50 characters) |
| `address` | string | No | Site address |
| `addressDetail` | string | No | Detailed address information |
| `longitude` | number | No | Site longitude (-180 to 180) |
| `latitude` | number | No | Site latitude (-90 to 90) |
| `tongPlaceNumber` | string | No | Site phone/fax number |
| `locale` | string | No | Mobile phone locale code |

#### Construction Details
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `constructionStartDate` | string (ISO date) | No | Construction start date |
| `constructionEndDate` | string (ISO date) | No | Construction end date |
| `constructionType` | enum | No | `ARCHITECTURE`, `CIVIL_ENGINEERING`, `PLANT`, `ETC` |
| `constructionAmount` | number | No | Construction amount in million KRW |
| `timeZoneLocale` | string | No | IANA timezone (e.g., 'Asia/Seoul') |
| `workersCompensationClaimNumber` | string | No | Workers' compensation claim number |

#### Business Registration
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `businessRegisterNumber` | string | No | Site business registration number (digits only) |
| `dunsNumber` | string | No | Site D-U-N-S number (digits only) |

#### Contractor Information
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `contractorName` | string | No | Associated contractor name |
| `contractorBusinessRegisterNumber` | string | No | Contractor business registration number |
| `contractorDunsNumber` | string | No | Contractor D-U-N-S number |

#### File Uploads
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `placeImg` | file | No | Site image file (uploaded to public S3) |
| `businessRegisterNumberImg` | file | No | Business registration certificate (uploaded to private S3) |

#### System Configuration
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `useSystemLeave` | boolean | No | Enable system-managed leave tracking |
| `stop` | boolean | No | Set site to stopped state |
| `deleteImage` | boolean | No | Remove current site image |
| `deleteBusinessRegisterNumberImg` | boolean | No | Remove current business registration image |

#### Owner Information Updates
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `contractorOwnerInfo` | object | No | Contractor owner information update |
| `contractorOwnerInfo.name` | string | No | Contractor owner name |
| `contractorOwnerInfo.jobTitle` | object | No | Job title information |
| `contractorOwnerInfo.phone` | string | No | Owner phone number |
| `tongPlaceOwnerInfo` | object | No | TongPlace owner information update |
| `tongPlaceOwnerInfo.name` | string | No | TongPlace owner name |
| `tongPlaceOwnerInfo.jobTitle` | object | No | Job title information |
| `tongPlaceOwnerInfo.phone` | string | No | Owner phone number |

## Response Schema

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "TongPlace information updated successfully",
  "data": {
    "tongPlace": {
      "uuid": "tongplace-uuid-123",
      "name": "Updated Construction Site",
      "state": "IN_OPERATION",
      "allowState": "ALLOWED",
      "allowStateSorting": 1,
      "initializationState": "ALL_INITIALIZED",
      "industryClassification": "CONSTRUCTION",
      "placeClassification": "INITIAL_CONTRACTOR",
      "placeImg": "https://s3.amazonaws.com/public-bucket/tongplace-image.jpg",
      "businessRegisterNumberImg": "https://s3.amazonaws.com/private-bucket/business-cert.pdf",
      "contractorName": "Updated Contractor Co.",
      "businessRegisterNumber": "1234567890",
      "dunsNumber": "123456789",
      "constructionStartDate": "2024-02-01T00:00:00.000Z",
      "constructionEndDate": "2025-01-31T23:59:59.999Z",
      "address": "Updated Address, Seoul",
      "addressDetail": "Updated Building Details",
      "longitude": 127.0500,
      "latitude": 37.5000,
      "tongPlaceNumber": "02-9876-5432",
      "locale": "ko-KR",
      "constructionType": "ARCHITECTURE",
      "constructionAmount": 10000,
      "timeZoneLocale": "Asia/Seoul",
      "useSystemLeave": true,
      "workersCompensationClaimNumber": "WC-2024-002",
      "ownerUUID": "user-uuid",
      "version": 4,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-20T15:30:00.000Z"
    },
    "contractor": {
      "uuid": "contractor-uuid-123",
      "name": "Updated Contractor Co.",
      "businessRegisterNumber": "1234567890",
      "allowState": "ALLOWED",
      "ownerUUID": "user-uuid",
      "updatedAt": "2024-01-20T15:30:00.000Z"
    },
    "updatedFields": [
      "name",
      "constructionAmount",
      "placeImg",
      "businessRegisterNumberImg"
    ]
  }
}
```

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": [
    "constructionAmount must be a number",
    "longitude must be between -180 and 180",
    "businessRegisterNumber must be a valid business registration number"
  ],
  "error": "Bad Request"
}
```

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired JWT token",
  "error": "Unauthorized"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to modify this TongPlace",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "TongPlace not found",
  "error": "Not Found"
}
```

**409 Conflict**
```json
{
  "statusCode": 409,
  "message": "Business registration number already exists",
  "error": "Conflict"
}
```

**503 Service Unavailable**
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

### 1. Request Validation & Authentication
- JWT token validation and user context extraction
- Path parameter validation (tongPlaceUUID format)
- Permission verification (user must be owner or authorized manager)
- Emergency siren status check

### 2. File Upload Processing
- **Site Image**: Upload to public S3 bucket with TongPlace prefix
- **Business Registration**: Upload to private S3 bucket for compliance
- File validation (type, size, format)
- S3 URL generation and metadata storage

### 3. Data Validation & Business Rules
- **Business Registration Numbers**: Format validation and uniqueness check
- **Construction Dates**: Logical date range validation
- **Geographic Coordinates**: Valid latitude/longitude ranges
- **Contractor Association**: Verify contractor exists and is accessible
- **Construction Amount**: Positive number validation

### 4. Database Operations
- Transactional update of TongPlace entity
- Contractor information synchronization if provided
- File metadata and URL updates
- Version increment and audit trail creation

### 5. Response Preparation
- Transform updated entities to response DTOs
- Include list of actually updated fields
- Apply security filtering for sensitive data

## Database Operations

### Primary Update Pattern
```sql
-- 1. Validate permissions and existence
SELECT tp.*, tpp.role 
FROM tong_places tp
JOIN tong_place_permissions tpp ON tp.uuid = tpp.tongPlaceUUID
WHERE tp.uuid = ? AND tpp.userUUID = ? AND tpp.state = 'ALLOWED'

-- 2. Update TongPlace with provided fields
UPDATE tong_places 
SET 
  name = COALESCE(?, name),
  constructionStartDate = COALESCE(?, constructionStartDate),
  constructionEndDate = COALESCE(?, constructionEndDate),
  constructionAmount = COALESCE(?, constructionAmount),
  placeImg = COALESCE(?, placeImg),
  businessRegisterNumberImg = COALESCE(?, businessRegisterNumberImg),
  version = version + 1,
  updatedAt = NOW()
WHERE uuid = ?

-- 3. Update associated contractor if provided
UPDATE contractors 
SET 
  name = COALESCE(?, name),
  businessRegisterNumber = COALESCE(?, businessRegisterNumber),
  dunsNumber = COALESCE(?, dunsNumber),
  updatedAt = NOW()
WHERE uuid = (SELECT contractorUUID FROM tong_places WHERE uuid = ?)
```

### Performance Optimizations
- Single transaction for consistency
- Conditional updates (only changed fields)
- Indexed permission lookups
- Efficient file upload handling

## Security Considerations

### Access Control
- **Owner/Manager Only**: Only authorized users can update TongPlace information
- **Permission-Based**: Validates user permissions before allowing updates
- **Role Verification**: Checks user role within the TongPlace context
- **Emergency Restrictions**: Blocks updates during emergency situations

### Data Validation
- **Input Sanitization**: All input fields validated against business rules
- **File Security**: Uploaded files scanned and validated
- **Business Logic**: Enforces business registration number uniqueness
- **Data Integrity**: Transactional updates prevent partial failures

### File Security
- **Public/Private Segregation**: Site images public, certificates private
- **Access Control**: Business registration certificates restricted
- **Virus Scanning**: Uploaded files processed through security filters
- **Size Limits**: File upload size restrictions enforced

## Performance Considerations

### File Upload Optimization
- **Direct S3 Upload**: Files uploaded directly to S3 storage
- **Async Processing**: Large file processing handled asynchronously
- **CDN Integration**: Public files served through CDN
- **Compression**: Image compression for optimal storage

### Database Optimization
- **Selective Updates**: Only modified fields updated
- **Transaction Management**: Minimal transaction scope
- **Index Usage**: Leverages database indexes for efficient lookups
- **Version Control**: Optimistic locking prevents concurrent update conflicts

### Caching Strategy
- **Permission Cache**: User permissions cached for performance
- **File URL Cache**: S3 URLs cached to reduce API calls
- **Business Rule Cache**: Validation rules cached for performance

## Usage Examples

### Example 1: Basic Information Update
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/manage/tongplace-uuid-123/info" \
  -H "Authorization: Bearer <jwt_token>" \
  -F "name=Updated Construction Site" \
  -F "constructionAmount=12000" \
  -F "address=New Site Address, Seoul"
```

### Example 2: File Upload with Data Update
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/manage/tongplace-uuid-123/info" \
  -H "Authorization: Bearer <jwt_token>" \
  -F "name=Site with New Images" \
  -F "placeImg=@site-photo.jpg" \
  -F "businessRegisterNumberImg=@business-certificate.pdf" \
  -F "constructionType=ARCHITECTURE"
```

### Example 3: JavaScript FormData Example
```javascript
async function updateTongPlaceInfo(tongPlaceUUID, updateData, files) {
  const formData = new FormData();
  
  // Add text fields
  Object.keys(updateData).forEach(key => {
    if (updateData[key] !== undefined) {
      formData.append(key, updateData[key]);
    }
  });
  
  // Add files
  if (files.placeImg) {
    formData.append('placeImg', files.placeImg);
  }
  if (files.businessRegisterNumberImg) {
    formData.append('businessRegisterNumberImg', files.businessRegisterNumberImg);
  }
  
  try {
    const response = await fetch(`/v1/tong-places/manage/${tongPlaceUUID}/info`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const result = await response.json();
    console.log('TongPlace updated:', result.data.tongPlace);
    console.log('Updated fields:', result.data.updatedFields);
    
    return result.data;
  } catch (error) {
    console.error('Update error:', error);
    throw error;
  }
}

// Usage example
const updateData = {
  name: "New Site Name",
  constructionAmount: 15000,
  constructionType: "CIVIL_ENGINEERING",
  useSystemLeave: true
};

const files = {
  placeImg: document.getElementById('siteImage').files[0],
  businessRegisterNumberImg: document.getElementById('businessCert').files[0]
};

updateTongPlaceInfo('tongplace-uuid-123', updateData, files);
```

## Integration Notes

### Related APIs
- `GET /v1/tong-places/find-one/{tongPlaceUUID}` - Retrieve current TongPlace data
- `POST /v1/tong-places/` - Create new TongPlace
- `PATCH /v1/tong-places/business-number-duplicate-check` - Validate business numbers
- `GET /v1/tong-places/accessible-with-infos` - List accessible TongPlaces

### Business Process Integration
- **Construction Management**: Updates construction timeline and status
- **Compliance Tracking**: Maintains business registration and legal documents
- **Contractor Management**: Synchronizes contractor information
- **Financial Tracking**: Updates project value and compensation details

### File Management Integration
- **S3 Storage**: Integrates with AWS S3 for file storage
- **CDN Distribution**: Public images served through CDN
- **Document Management**: Business certificates stored securely
- **Version Control**: Maintains file version history

### Notification Integration
- **Update Notifications**: Notifies relevant stakeholders of changes
- **Compliance Alerts**: Triggers alerts for compliance-related updates
- **Approval Workflows**: Integrates with approval processes for significant changes

This endpoint provides comprehensive TongPlace management capabilities, supporting both operational updates and compliance requirements essential for construction site management.