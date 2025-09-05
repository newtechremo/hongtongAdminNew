# Safety Educations API - Confirm Safety Education

## API Overview
**Endpoint:** `PATCH /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{documentId}/confirm`  
**Purpose:** Confirms completion of safety education training by authorized personnel  
**Scope:** Safety compliance validation and training completion tracking  

## Authentication & Authorization
- **Type:** Bearer Token (JWT)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard
- **Roles:** OWNER, CO_OWNER, MANAGER
- **Entity:** TongPlace (Construction Site)

## Request Specification

### HTTP Method & URL
```http
PATCH /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{documentId}/confirm
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | Construction company identifier |
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |
| `documentId` | string (ObjectId) | Yes | Safety education document identifier |

### Request Body Schema
```json
{
  "isConfirmed": boolean,
  "confirmationNotes": "string (optional)"
}
```

### Request Body Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `isConfirmed` | boolean | Yes | Confirmation status (true = confirmed, false = revoke confirmation) |
| `confirmationNotes` | string | No | Optional notes about confirmation |

## Response Specification

### Success Response (200 OK)
```json
{
  "_id": "ObjectId",
  "title": "Heavy Machinery Safety Training",
  "description": "Comprehensive training on heavy machinery operation and safety protocols.",
  "authorName": "Safety Coordinator",
  "authorUUID": "string",
  "jobTitle": "Site Safety Officer",
  "isPublic": true,
  "targetAudienceType": "ALL_MEMBERS",
  "confirmationStatus": {
    "isConfirmed": true,
    "confirmedAt": "2024-01-01T14:30:00.000Z",
    "confirmedBy": "string",
    "confirmedByName": "Site Supervisor",
    "confirmationNotes": "All personnel completed training and demonstrated competency."
  },
  "images": [
    {
      "uuid": "string",
      "originalFileName": "machinery_safety.jpg",
      "url": "string"
    }
  ],
  "files": [
    {
      "uuid": "string",
      "originalFileName": "safety_checklist.pdf",
      "url": "string"
    }
  ],
  "createdAt": "2024-01-01T09:00:00.000Z",
  "updatedAt": "2024-01-01T14:30:00.000Z"
}
```

## Business Logic

### Confirmation Process
- **Authorization Check**: Only management roles can confirm safety education
- **Timestamp Recording**: Captures exact time of confirmation for audit trails
- **Identity Tracking**: Records who performed the confirmation
- **Status Management**: Supports both confirmation and revocation of confirmation

### Compliance Requirements
- **Training Validation**: Ensures safety education has been properly reviewed
- **Regulatory Compliance**: Maintains records for safety inspections and audits
- **Progress Tracking**: Updates site-wide safety training completion metrics
- **Documentation**: Creates permanent record of safety education acknowledgment

## Usage Examples

### Confirm Safety Education Completion
```bash
curl -X PATCH \
  'https://api.hongtong.com/v1/safety-educations/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/documents/507f1f77bcf86cd799439011/confirm' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "isConfirmed": true,
    "confirmationNotes": "All required personnel have completed the training and demonstrated understanding of safety protocols."
  }'
```

### Revoke Confirmation
```bash
curl -X PATCH \
  'https://api.hongtong.com/v1/safety-educations/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/documents/507f1f77bcf86cd799439011/confirm' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "isConfirmed": false,
    "confirmationNotes": "Additional training required before confirmation."
  }'
```

### JavaScript Implementation
```javascript
async function confirmSafetyEducation(contractorUUID, tongPlaceUUID, documentId, confirmationData) {
  try {
    const response = await fetch(
      `/v1/safety-educations/contractors/${contractorUUID}/tong-places/${tongPlaceUUID}/documents/${documentId}/confirm`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          isConfirmed: confirmationData.isConfirmed,
          confirmationNotes: confirmationData.notes || ''
        })
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      console.log(`Safety education ${confirmationData.isConfirmed ? 'confirmed' : 'confirmation revoked'}`);
      return result;
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  } catch (error) {
    console.error('Failed to update safety education confirmation:', error);
    throw error;
  }
}

// Usage examples
await confirmSafetyEducation(contractorUUID, tongPlaceUUID, documentId, {
  isConfirmed: true,
  notes: 'Training completed successfully by all personnel.'
});

await confirmSafetyEducation(contractorUUID, tongPlaceUUID, documentId, {
  isConfirmed: false,
  notes: 'Requires additional training session.'
});
```

## Error Responses
- **400 Bad Request**: Invalid document ID or malformed request
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Insufficient permissions (non-management roles)
- **404 Not Found**: Safety education document not found

## Audit and Compliance
- **Permanent Records**: Confirmation actions are permanently logged
- **Regulatory Compliance**: Supports OSHA and other safety regulation requirements
- **Audit Trail**: Complete history of all confirmation actions and changes
- **Management Oversight**: Only authorized management can perform confirmations

## Related APIs
- **Get Safety Education List**: `GET /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/confirmed-list`
- **Create Safety Education**: `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`