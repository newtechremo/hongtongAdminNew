# Safety Educations API - Get Safety Education Confirmed List

## API Overview
**Endpoint:** `GET /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/confirmed-list`  
**Purpose:** Retrieves list of safety education documents with confirmation status tracking  
**Scope:** Safety compliance monitoring and training status management  

## Authentication & Authorization
- **Type:** Bearer Token (JWT)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard
- **Roles:** OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Entity:** TongPlace (Construction Site)

## Request Specification

### HTTP Method & URL
```http
GET /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/confirmed-list
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | Construction company identifier |
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number for pagination |
| `count` | number | No | 20 | Items per page |
| `confirmed` | boolean | No | - | Filter by confirmation status |

## Response Specification

### Success Response (200 OK)
```json
{
  "documents": [
    {
      "_id": "ObjectId",
      "title": "Weekly Safety Training",
      "description": "Mandatory safety training covering equipment operation and emergency procedures.",
      "authorName": "Safety Manager",
      "authorUUID": "string",
      "jobTitle": "Site Safety Officer",
      "isPublic": true,
      "targetAudienceType": "ALL_MEMBERS",
      "confirmationStatus": {
        "isConfirmed": true,
        "confirmedAt": "2024-01-01T10:00:00.000Z",
        "confirmedBy": "string",
        "confirmedByName": "Site Supervisor"
      },
      "images": [
        {
          "uuid": "string",
          "originalFileName": "safety_chart.jpg",
          "url": "string"
        }
      ],
      "files": [
        {
          "uuid": "string",
          "originalFileName": "training_manual.pdf", 
          "url": "string"
        }
      ],
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T10:00:00.000Z"
    }
  ],
  "totalCount": number,
  "confirmedCount": number,
  "unconfirmedCount": number
}
```

## Response Field Descriptions
- **documents**: Array of safety education documents with confirmation details
- **totalCount**: Total number of safety education documents
- **confirmedCount**: Number of documents confirmed by personnel
- **unconfirmedCount**: Number of documents awaiting confirmation

## Business Logic
- **Compliance Tracking**: Monitors safety education completion status
- **Progress Monitoring**: Shows training completion rates across site personnel
- **Status Filtering**: Allows filtering by confirmation status for targeted management
- **Training Accountability**: Provides audit trail for safety training compliance

## Usage Examples

### Get All Safety Education Documents
```bash
curl -X GET \
  'https://api.hongtong.com/v1/safety-educations/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/documents/confirmed-list' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Get Only Confirmed Documents
```bash
curl -X GET \
  'https://api.hongtong.com/v1/safety-educations/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/documents/confirmed-list?confirmed=true' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Get Pending Confirmations
```bash
curl -X GET \
  'https://api.hongtong.com/v1/safety-educations/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/documents/confirmed-list?confirmed=false&page=1&count=10' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript Implementation
```javascript
async function getSafetyEducationList(contractorUUID, tongPlaceUUID, options = {}) {
  const params = new URLSearchParams();
  
  if (options.page) params.append('page', options.page);
  if (options.count) params.append('count', options.count);
  if (options.confirmed !== undefined) params.append('confirmed', options.confirmed);
  
  try {
    const response = await fetch(
      `/v1/safety-educations/contractors/${contractorUUID}/tong-places/${tongPlaceUUID}/documents/confirmed-list?${params}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      return {
        documents: result.documents,
        stats: {
          total: result.totalCount,
          confirmed: result.confirmedCount,
          unconfirmed: result.unconfirmedCount,
          completionRate: (result.confirmedCount / result.totalCount) * 100
        }
      };
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  } catch (error) {
    console.error('Failed to get safety education list:', error);
    throw error;
  }
}

// Usage examples
const allDocuments = await getSafetyEducationList(contractorUUID, tongPlaceUUID);
const pendingConfirmations = await getSafetyEducationList(contractorUUID, tongPlaceUUID, { confirmed: false });
```

## Related APIs
- **Create Safety Education**: `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Confirm Safety Education**: `PATCH /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{documentId}/confirm`