# Create TongPlace First Risk Assessment Document

Creates a first risk assessment document for a TongPlace (construction site). This is the initial safety assessment required when starting work on a construction site.

## Endpoint

```
POST /documents/tong-places/:tongPlaceUUID
```

## Description

This endpoint creates a first risk assessment document for a specific TongPlace. The first risk assessment is a critical safety document that must be completed before construction work begins. It establishes the baseline safety conditions and identifies initial risk factors for the construction site.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace where the risk assessment document will be created |

## Request Body

```typescript
{
  tongPlaceUUID: string;        // TongPlace UUID
  approveLineUUID: string;      // Approval line UUID for document workflow
  type: string;                 // Document type (API path enum)
  startDate: string;            // Work period start date (ISO date string)
  endDate: string;              // Work period end date (ISO date string)
  timeZone?: string;            // Client timezone (IANA TZ identifier)
  riskMode: string;             // Risk level mode (RiskLevel | Frequency)
  constructionTypes: Array<{    // Construction work types
    majorCategory: {
      uuid?: string;            // Major category UUID (optional)
      text: string;             // Major category description
      subCategories: Array<{
        uuid?: string;          // Sub category UUID (optional)
        text: string;           // Sub category description
        riskFactorCategories: Array<{
          uuid?: string;        // Risk factor UUID (optional)
          text: string;         // Risk factor description
          riskCounterMeasureCategory: {
            uuid?: string;      // Counter measure UUID (optional)
            text: string;       // Counter measure description
          };
          constructionStartDate: string; // Construction start date
          constructionEndDate: string;   // Construction end date
          riskLevel: string;    // Risk level (HIGH | MEDIUM | LOW)
        }>
      }>
    }
  }>
}
```

### Request Body Validation

#### Required Fields
- `tongPlaceUUID`: Must be a valid UUID v4
- `approveLineUUID`: Must be a valid UUID v4  
- `type`: Must be a valid DOCUMENT_API_PATH_ENUM value
- `startDate`: Must be a valid ISO date string
- `endDate`: Must be a valid ISO date string
- `riskMode`: Must be either `RiskLevel` or `Frequency`
- `constructionTypes`: Array of construction type objects with required nested structure

#### Optional Fields
- `timeZone`: IANA timezone identifier (defaults to TongPlace timezone)

#### Nested Validation
- All `text` fields must be non-empty strings
- All UUID fields must be valid UUID v4 format when provided
- Date fields must be valid ISO date strings
- `riskLevel` must be one of: `HIGH`, `MEDIUM`, `LOW`

### Risk Mode Options

| Value | Description |
|-------|-------------|
| `RiskLevel` | Standard risk level assessment (High/Medium/Low) |
| `Frequency` | Frequency-based risk assessment with priority ratings |

## Response

### Success Response (200)

```typescript
{
  firstAssessmentDocument: {
    _id: string;                          // MongoDB document ID
    isSingleTongPlaceDocument: boolean;   // Always true for TongPlace documents
    contractor?: {                        // Contractor info (null for TongPlace)
      _id: string;
      uuid: string;
      name: string;
      contractorCoordinated: [number, number]; // [longitude, latitude]
    };
    partnerCompany?: {                    // Partner company info (null for TongPlace)
      _id: string;
      uuid: string;
      name: string;
      partnerCompanyCoordinated: [number, number];
    };
    tongPlace: {                          // TongPlace information
      _id: string;
      uuid: string;
      name: string;
      tongPlaceCoordinated: [number, number]; // [longitude, latitude]
    };
    kind: string;                         // Document type collection name
    startedAt: string;                    // Work period start (ISO date)
    endedAt: string;                      // Work period end (ISO date)
    isApproved: boolean;                  // Overall approval status
    approvalLine: {                       // Approval workflow information
      _id: string;
      uuid: string;
      name: string;
      approvalItemList: Array<{           // Approval chain details
        _id: string;
        uuid: string;
        ownerUUID: string;
        sequenceNo: number;
        name: string;
        approvalState: boolean;
        approvalItemPosition: string;
        workersRepresentationStatus: boolean;
        profileUUID: string;
        signImageURL: string;
        deletedAt?: string;
      }>;
      deletedAt?: string;
    };
    constructionTypes: Array<{            // Risk assessment details
      _id: string;
      majorCategory: {
        _id: string;
        uuid: string;
        text: string;
        subRiskCategories: Array<{
          _id: string;
          uuid: string;
          text: string;
          riskFactorCategories: Array<{
            _id: string;
            uuid: string;
            text: string;
            counterMeasureCategory: {
              _id: string;
              uuid: string;
              text: string;
            };
          }>;
        }>;
      };
      constructionStartDate: string;
      constructionEndDate: string;
    }>;
    riskLevelMode: string;                // Risk assessment mode
    optionalInformation?: {               // Additional safety information
      // Optional safety data structure
    };
    deletedAt?: string;                   // Soft delete timestamp
    createdAt: string;                    // Document creation time
    updatedAt: string;                    // Last update time
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

**Common causes:**
- Invalid UUID format in path or body
- Missing required fields
- Invalid date format
- Invalid risk level values
- Empty or malformed construction types array

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for TongPlace",
  "error": "Forbidden"
}
```

**Causes:**
- User doesn't have OWNER, CO_OWNER, or MANAGER role for the TongPlace
- TongPlace access denied
- Emergency siren active (safety lockdown)

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "TongPlace not found or approval line not found",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Document creation conflict",
  "error": "Conflict"
}
```

**Causes:**
- First risk assessment already exists for the TongPlace
- Concurrent document creation
- Resource quota exceeded

## Business Rules

### Document Creation Rules
1. **Single First Assessment**: Only one first risk assessment per TongPlace
2. **Work Period Validation**: End date must be after start date
3. **Approval Line Validation**: Approval line must exist and be active for the TongPlace
4. **Construction Period**: Construction periods within risk factors must be within document work period

### Permission Requirements
1. **TongPlace Access**: User must have access to the specified TongPlace
2. **Role Requirements**: Must have OWNER, CO_OWNER, or MANAGER role
3. **Document Creation Rights**: User must have document creation permissions

### Approval Workflow
1. **Automatic Notification**: All approvers in the approval line receive notifications
2. **Sequential Approval**: Approvals follow the sequence defined in the approval line
3. **Document State**: Document remains in draft state until all approvals are received

## Integration Points

### Notification System
- **FCM Push Notifications**: Sent to all approvers upon document creation
- **Real-time Updates**: WebSocket notifications for approval state changes

### File System Integration
- **AWS S3**: Document metadata stored for potential file attachments
- **Access Control**: File access permissions aligned with document permissions

### Emergency System Integration
- **Emergency Siren Guard**: Document creation blocked during emergency situations
- **Safety Compliance**: Document creation follows emergency response protocols

## Usage Examples

### Basic First Risk Assessment

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "type": "FIRST_RISK_ASSESSMENT",
    "startDate": "2024-01-01T09:00:00.000Z",
    "endDate": "2024-12-31T18:00:00.000Z",
    "riskMode": "RiskLevel",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "Structural Work",
          "subCategories": [
            {
              "text": "Foundation Work",
              "riskFactorCategories": [
                {
                  "text": "Excavation hazards",
                  "riskCounterMeasureCategory": {
                    "text": "Proper shoring and safety barriers"
                  },
                  "constructionStartDate": "2024-01-01T09:00:00.000Z",
                  "constructionEndDate": "2024-03-31T18:00:00.000Z",
                  "riskLevel": "HIGH"
                }
              ]
            }
          ]
        }
      }
    ]
  }'
```

### With Custom Timezone

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "type": "FIRST_RISK_ASSESSMENT",
    "startDate": "2024-01-01T09:00:00.000Z",
    "endDate": "2024-12-31T18:00:00.000Z",
    "timeZone": "Asia/Seoul",
    "riskMode": "Frequency",
    "constructionTypes": [...]
  }'
```

## Notes

### Performance Considerations
- **Transaction-based**: All operations are wrapped in database transactions
- **Async Processing**: FCM notifications are sent asynchronously after document creation
- **Validation Overhead**: Comprehensive validation may impact response time for complex documents

### Data Consistency
- **MongoDB + MySQL**: Document stored in MongoDB with relational data in MySQL
- **Session Management**: MongoDB session ensures document consistency
- **Rollback Support**: Failed operations trigger complete transaction rollback

### Audit Trail
- **Document Creation**: Complete audit log of document creation
- **User Attribution**: Document author automatically set from JWT token
- **Timezone Handling**: All dates converted to TongPlace timezone for consistency