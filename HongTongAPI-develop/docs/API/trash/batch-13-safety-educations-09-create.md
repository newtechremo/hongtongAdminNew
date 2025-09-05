# Safety Educations API - Create Safety Education

## API Overview
**Endpoint:** `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`  
**Purpose:** Creates safety education documents for construction site compliance and training management  
**Scope:** Construction safety compliance and documentation system  

## Authentication & Authorization
- **Type:** Bearer Token (JWT)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard  
- **Roles:** OWNER, CO_OWNER, MANAGER
- **Entity:** TongPlace (Construction Site)

## Request Specification

### HTTP Method & URL
```http
POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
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
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Safety education title |
| `description` | string | Yes | Safety education content |
| `isPublic` | boolean | Yes | Public visibility status |
| `targetAudienceType` | enum | No | Target audience specification |
| `images` | file[] | No | Safety instruction images |
| `files` | file[] | No | Safety documentation files |

### Target Audience Types
- `ALL_MEMBERS`: All site personnel
- `ONLY_MANAGERS`: Management roles only
- `EACH_AGENCY`: Specific company/agency

## Response Specification

### Success Response (201 Created)
```json
{
  "_id": "ObjectId",
  "contractor": {
    "_id": "ObjectId",
    "uuid": "string",
    "name": "string"
  },
  "tongPlace": {
    "_id": "ObjectId",
    "uuid": "string",
    "name": "string"
  },
  "authorName": "string",
  "authorUUID": "string",
  "jobTitle": "string",
  "title": "Weekly Safety Training",
  "description": "Mandatory safety training for all personnel working with heavy machinery.",
  "isPublic": true,
  "targetAudienceType": "ALL_MEMBERS",
  "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER", "COMMON_MEMBER"],
  "images": [
    {
      "uuid": "string",
      "originalFileName": "safety_procedures.jpg",
      "url": "string",
      "mimeType": "image/jpeg",
      "size": 1024000
    }
  ],
  "files": [
    {
      "uuid": "string", 
      "originalFileName": "safety_manual.pdf",
      "url": "string",
      "mimeType": "application/pdf",
      "size": 2048000
    }
  ],
  "createdAt": "2024-01-01T09:00:00.000Z",
  "updatedAt": "2024-01-01T09:00:00.000Z"
}
```

## Business Logic
- **Compliance Tracking**: Creates documentation for regulatory compliance
- **Training Management**: Organizes safety education materials for site personnel
- **File Management**: Secure storage of safety documents and images
- **Access Control**: Role-based targeting for appropriate audience reach

## Usage Examples

### Create Standard Safety Education
```bash
curl -X POST \
  'https://api.hongtong.com/v1/safety-educations/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=Monthly Safety Briefing' \
  -F 'description=Comprehensive safety review covering new protocols and incident prevention.' \
  -F 'isPublic=true' \
  -F 'targetAudienceType=ALL_MEMBERS' \
  -F 'images=@safety_poster.jpg' \
  -F 'files=@safety_manual.pdf'
```

### Create Management-Only Safety Education
```bash
curl -X POST \
  'https://api.hongtong.com/v1/safety-educations/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=Safety Management Protocol Updates' \
  -F 'description=Updated safety management procedures for supervisory staff.' \
  -F 'isPublic=false' \
  -F 'targetAudienceType=ONLY_MANAGERS' \
  -F 'files=@management_guidelines.pdf'
```

## Related APIs
- **Get Safety Education List**: `GET /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/confirmed-list`
- **Confirm Safety Education**: `PATCH /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{documentId}/confirm`