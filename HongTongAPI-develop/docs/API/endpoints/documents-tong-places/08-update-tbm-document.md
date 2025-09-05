# Update TongPlace TBM Document

Updates the content of an existing TBM (Tool Box Meeting) assessment document for a TongPlace. This endpoint allows modification of key TBM document fields such as task description, risk factors, safety measures, and working day.

## Endpoint

```
PATCH /documents/tong-places/:tongPlaceUUID/tbm-assessments/:documentId
```

## Description

This endpoint updates an existing TBM assessment document for a specific TongPlace. TBM documents can be modified to reflect changing conditions, updated safety measures, or corrections to initially entered information. The system has specific rules about when modifications are allowed, particularly regarding date changes and document locking.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace containing the TBM document |
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the TBM document to update |

## Request Body

```typescript
{
  workingDay?: string;          // TBM working day (ISO date string)
  taskDescription?: string;     // Updated task description
  riskFactor?: string;         // Updated risk factors
  safetyMeasure?: string;      // Updated safety measures
  etcDescription?: string;     // Updated additional safety information
}
```

### Request Body Validation

#### Optional Fields (All fields are optional)
- `workingDay`: Must be a valid ISO date string when provided
- `taskDescription`: String with length constraints (TBM_TASK_DESCRIPTION_MAX_LENGTH)
- `riskFactor`: String with length constraints (TBM_TASK_DESCRIPTION_MAX_LENGTH)
- `safetyMeasure`: String with length constraints (TBM_TASK_DESCRIPTION_MAX_LENGTH)
- `etcDescription`: String with length constraints (TBM_ETC_DESCRIPTION_MAX_LENGTH)

#### Update Rules
- **Same-Day Updates**: For current day TBM documents, `workingDay` changes are ignored but other fields are updated
- **Past Documents**: Documents for past dates cannot be updated (will return error)
- **Future Documents**: Documents for future dates can be fully updated including `workingDay`

### Field Length Limits

| Field | Maximum Length | Constant |
|-------|----------------|----------|
| `taskDescription` | Defined by system | TBM_TASK_DESCRIPTION_MAX_LENGTH |
| `riskFactor` | Defined by system | TBM_TASK_DESCRIPTION_MAX_LENGTH |
| `safetyMeasure` | Defined by system | TBM_TASK_DESCRIPTION_MAX_LENGTH |
| `etcDescription` | Defined by system | TBM_ETC_DESCRIPTION_MAX_LENGTH |

## Response

### Success Response (200)

```typescript
{
  tbmDocument: {
    _id: string;                          // MongoDB document ID
    isSingleTongPlaceDocument: boolean;   // Always true for TongPlace documents
    contractor?: null;                    // Always null for TongPlace documents
    partnerCompany?: null;                // Always null for TongPlace documents
    tongPlace: {                          // TongPlace information
      _id: string;
      uuid: string;
      name: string;
      tongPlaceCoordinated: [number, number]; // [longitude, latitude]
    };
    kind: string;                         // "TBMDocument"
    workingDay: string;                   // TBM working day (ISO date)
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
    riskLevelMode: number;                // TBM risk level mode
    taskDescription?: string;             // Updated work task description
    riskFactor?: string;                  // Updated identified risk factors
    safetyMeasure?: string;               // Updated safety measures
    etcDescription?: string;              // Updated additional safety information
    riskAssessmentDocumentId?: string;    // Reference to imported risk assessment
    constructionTypes?: Array<{           // Work types (if imported from risk assessment)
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
    tbmImages?: Array<{                   // TBM images (unchanged)
      _id: string;
      url: string;
      filename: string;
      mimetype: string;
      size: number;
      uploadedAt: string;
    }>;
    notes?: Array<{                       // TBM notes (unchanged)
      _id: string;
      text: string;
      authorUUID: string;
    }>;
    aChaAccidents?: Array<{               // Near-miss/accident information (unchanged)
      _id: string;
      text: string;
      authorUUID: string;
    }>;
    riskAssessmentConfirmedList?: Array<{ // Worker confirmations
      // Confirmation details
    }>;
    riskAssessmentUnConfirmedList?: Array<{ // Pending worker confirmations
      // Unconfirmed worker details
    }>;
    deletedAt?: string;                   // Soft delete timestamp
    createdAt: string;                    // Document creation time
    updatedAt: string;                    // Last update time (updated with changes)
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "TBM document update validation failed",
  "error": "Bad Request",
  "details": [
    "Field exceeds maximum length",
    "Invalid working day format",
    "Past date TBM documents cannot be modified"
  ]
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Authentication required",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to update TBM document",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "TBM document not found",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "TBM document already used - cannot be modified",
  "error": "Conflict"
}
```

## Business Rules

### Document Update Permissions
1. **Active Document**: TBM document must be in active state (not deleted)
2. **Edit Rights**: User must have OWNER, CO_OWNER, or MANAGER role for the TongPlace
3. **Time-Based Restrictions**: Update permissions vary based on document date relative to current date

### Date-Based Update Rules
1. **Current Day Updates**: 
   - Can update task description, risk factors, safety measures, etc.
   - Working day changes are ignored (date parameter ignored but other fields updated)
   - All other fields can be modified freely

2. **Past Date Documents**:
   - Updates are generally not allowed
   - Returns "already used" error
   - Prevents modification of historical safety records

3. **Future Date Documents**:
   - All fields including working day can be updated
   - Full update flexibility maintained

### Content Validation
1. **Length Limits**: All text fields must comply with maximum length constraints
2. **Required Context**: Updates should maintain document coherence and safety context
3. **Audit Trail**: All updates are logged with user attribution and timestamps

## Integration Points

### Document Management System
- **Version Control**: Document version updated with each modification
- **Change Tracking**: Complete audit trail of all changes
- **Integrity Validation**: Ensures document remains valid after updates

### Notification System
- **Update Alerts**: Stakeholders notified of document modifications
- **Real-time Sync**: Connected applications receive updated document state
- **Approval Impact**: Updates may affect approval status

### Time Zone Management
- **TongPlace Timezone**: Working day updates consider TongPlace timezone settings
- **Current Date Calculation**: Current date calculated based on TongPlace timezone
- **Date Comparison**: Date-based rules use TongPlace-specific date calculations

## Usage Examples

### Update Task Description and Risk Factors

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "taskDescription": "Updated: Concrete pouring for foundation Level 1 - North Section",
    "riskFactor": "Heavy machinery operation, concrete truck access, updated weather conditions (high wind warning)",
    "safetyMeasure": "All workers wear safety vests and hard hats, designated spotter for concrete truck, work suspended if wind exceeds 25mph"
  }'
```

### Update Additional Safety Information

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "etcDescription": "제103조(안전교육) 준수 - 당일 공사작업자 대상 매일 공사 착수 전 안전교육 실시. 추가: 새로운 안전 프로토콜 적용 - 모든 작업자는 추가 안전 브리핑 완료 후 작업 시작"
  }'
```

### Update Future Date TBM Document

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "workingDay": "2024-03-20T08:00:00.000Z",
    "taskDescription": "Rescheduled: Steel beam installation on Level 5",
    "riskFactor": "Working at height, crane operations, forecasted rain conditions",
    "safetyMeasure": "Fall protection equipment mandatory, weather monitoring with hourly updates, waterproof covering for materials"
  }'
```

### Partial Update - Safety Measures Only

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "safetyMeasure": "Updated safety protocol: All workers must use new generation harnesses, buddy system implemented for height work"
  }'
```

## Notes

### Update Best Practices

1. **Incremental Updates**: Make specific, targeted updates rather than wholesale changes
2. **Context Preservation**: Ensure updates maintain the document's overall safety context
3. **Timing Considerations**: Make updates as close to real-time as possible
4. **Change Documentation**: Consider adding notes about why changes were made

### System Behavior Details

#### Same-Day Update Logic
- **Working Day Ignored**: If TBM is for current day, working day parameter is ignored
- **Other Fields Updated**: All other provided fields are updated normally
- **No Error Generated**: System silently ignores working day but processes other fields
- **Audit Trail**: Change log shows attempted working day change (for transparency)

#### Past Date Protection
- **Historical Integrity**: Protects integrity of historical safety records
- **Compliance**: Supports regulatory requirements for document immutability
- **Audit Requirements**: Maintains audit trail integrity
- **Exception Handling**: Clear error messages explain why updates are not allowed

### Performance Considerations

- **Minimal Overhead**: Only provided fields are validated and updated
- **Transaction Safety**: Updates wrapped in database transactions for consistency
- **Timezone Calculations**: Efficient timezone-based date comparisons
- **Audit Efficiency**: Optimized audit trail generation

### Mobile Application Support

- **Field-Specific Updates**: Mobile apps can update individual fields efficiently
- **Offline Handling**: Consider offline update queuing for field environments
- **Validation Feedback**: Immediate validation feedback for field users
- **Network Optimization**: Minimal data transfer for targeted updates