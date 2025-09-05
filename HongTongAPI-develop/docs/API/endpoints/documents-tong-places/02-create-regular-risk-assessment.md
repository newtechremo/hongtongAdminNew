# Create TongPlace Regular Risk Assessment Document

Creates a regular risk assessment document for a TongPlace (construction site). Regular risk assessments are periodic safety evaluations performed to ensure ongoing safety compliance and identify new risks.

## Endpoint

```
POST /documents/tong-places/:tongPlaceUUID/regular-risk-assessments
```

## Description

This endpoint creates a regular risk assessment document for a specific TongPlace. Regular risk assessments are conducted on a scheduled basis (monthly, quarterly, etc.) to maintain safety standards and identify evolving risks as construction progresses. Unlike first assessments, these can be created multiple times for the same TongPlace.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace where the regular risk assessment will be created |

## Request Body

```typescript
{
  tongPlaceUUID: string;        // TongPlace UUID (must match path parameter)
  approveLineUUID: string;      // Approval line UUID for document workflow
  type: string;                 // Document type (API path enum)
  startDate: string;            // Assessment period start date (ISO date string)
  endDate: string;              // Assessment period end date (ISO date string)
  timeZone?: string;            // Client timezone (IANA TZ identifier)
  riskMode: string;             // Risk assessment mode (RiskLevel | Frequency)
  constructionTypes: Array<{    // Current construction work types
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
- `tongPlaceUUID`: Must be a valid UUID v4 and match path parameter
- `approveLineUUID`: Must be a valid UUID v4
- `type`: Must be a valid DOCUMENT_API_PATH_ENUM value
- `startDate`: Must be a valid ISO date string
- `endDate`: Must be a valid ISO date string
- `riskMode`: Must be either `RiskLevel` or `Frequency`
- `constructionTypes`: Non-empty array of construction type objects

#### Optional Fields
- `timeZone`: IANA timezone identifier (defaults to TongPlace timezone)
- UUID fields in categories (auto-generated if not provided)

#### Validation Rules
- **Date Logic**: `endDate` must be after `startDate`
- **Assessment Period**: Cannot overlap with other active regular assessments
- **Construction Dates**: Must fall within the assessment period
- **Risk Categories**: Must reference valid risk categories for the TongPlace

## Response

### Success Response (200)

```typescript
{
  regularRiskAssessmentDocument: {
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
    kind: string;                         // "RegularRiskAssessmentDocument"
    startedAt: string;                    // Assessment period start (ISO date)
    endedAt: string;                      // Assessment period end (ISO date)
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
    constructionTypes: Array<{            // Current risk assessment details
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
      constructionStartDate: string;      // Construction period start
      constructionEndDate: string;        // Construction period end
    }>;
    riskLevelMode: string;                // Risk assessment mode used
    optionalInformation?: {               // Additional assessment data
      // Optional information structure
    };
    assessmentSequence?: number;          // Sequential number for regular assessments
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
  "message": "Regular risk assessment validation failed",
  "error": "Bad Request",
  "details": [
    "Assessment period overlaps with existing assessment",
    "Construction dates must be within assessment period"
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
  "message": "Insufficient permissions for regular risk assessment creation",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "TongPlace or approval line not found",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Assessment period conflict with existing regular assessment",
  "error": "Conflict"
}
```

## Business Rules

### Assessment Scheduling Rules
1. **Non-overlapping Periods**: Regular assessments cannot have overlapping assessment periods
2. **Minimum Interval**: Minimum time interval between regular assessments (configurable)
3. **Maximum Duration**: Assessment periods cannot exceed maximum allowed duration
4. **Future Dating**: Assessment periods can be scheduled for future dates

### Document Requirements
1. **First Assessment Prerequisite**: First risk assessment must exist before creating regular assessments
2. **Active TongPlace**: TongPlace must be in active status
3. **Valid Approval Line**: Approval line must be active and properly configured

### Risk Category Updates
1. **Category Evolution**: Risk categories can be updated to reflect changing construction phases
2. **New Risk Identification**: New risks identified since last assessment must be included
3. **Mitigation Tracking**: Previous risk mitigation effectiveness should be evaluated

## Integration Points

### Scheduling System
- **Automated Reminders**: Integration with scheduling system for assessment due dates
- **Calendar Integration**: Assessment periods synchronized with project calendars
- **Notification Alerts**: Automated notifications for upcoming assessment deadlines

### Previous Assessment Analysis
- **Risk Trend Analysis**: Comparison with previous assessments
- **Mitigation Effectiveness**: Tracking of previously identified risk mitigations
- **Progress Monitoring**: Construction progress impact on risk profiles

### Compliance Reporting
- **Regulatory Reporting**: Automated compliance report generation
- **Audit Trail**: Complete history of regular assessments for audit purposes
- **Safety Metrics**: Integration with overall site safety metrics

## Usage Examples

### Monthly Regular Assessment

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "type": "REGULAR_RISK_ASSESSMENT",
    "startDate": "2024-02-01T09:00:00.000Z",
    "endDate": "2024-02-29T18:00:00.000Z",
    "riskMode": "RiskLevel",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "Structural Work - Phase 2",
          "subCategories": [
            {
              "text": "Steel Frame Installation",
              "riskFactorCategories": [
                {
                  "text": "Working at height hazards",
                  "riskCounterMeasureCategory": {
                    "text": "Safety harnesses and guardrails mandatory"
                  },
                  "constructionStartDate": "2024-02-05T09:00:00.000Z",
                  "constructionEndDate": "2024-02-25T18:00:00.000Z",
                  "riskLevel": "HIGH"
                },
                {
                  "text": "Heavy machinery operation",
                  "riskCounterMeasureCategory": {
                    "text": "Certified operators and safety zones"
                  },
                  "constructionStartDate": "2024-02-01T09:00:00.000Z",
                  "constructionEndDate": "2024-02-29T18:00:00.000Z",
                  "riskLevel": "MEDIUM"
                }
              ]
            }
          ]
        }
      }
    ]
  }'
```

### Quarterly Assessment with Frequency Mode

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "type": "REGULAR_RISK_ASSESSMENT",
    "startDate": "2024-04-01T09:00:00.000Z",
    "endDate": "2024-06-30T18:00:00.000Z",
    "timeZone": "Asia/Seoul",
    "riskMode": "Frequency",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "Finishing Work",
          "subCategories": [
            {
              "text": "Interior Systems",
              "riskFactorCategories": [
                {
                  "text": "Chemical exposure from materials",
                  "riskCounterMeasureCategory": {
                    "text": "Proper ventilation and PPE"
                  },
                  "constructionStartDate": "2024-04-15T09:00:00.000Z",
                  "constructionEndDate": "2024-06-15T18:00:00.000Z",
                  "riskLevel": "MEDIUM"
                }
              ]
            }
          ]
        }
      }
    ]
  }'
```

## Notes

### Assessment Best Practices

1. **Comprehensive Review**: Include all active construction work in the assessment period
2. **Risk Evolution**: Consider how risks have evolved since the previous assessment
3. **Seasonal Factors**: Account for seasonal risks (weather, holidays, etc.)
4. **Lesson Integration**: Incorporate lessons learned from incidents or near-misses

### Performance Considerations

- **Batch Processing**: Large construction sites may require batch processing for complex assessments
- **Async Notifications**: Assessment creation triggers asynchronous notification processing
- **Historical Data**: Previous assessment data is automatically referenced for trend analysis

### Compliance Notes

- **Regulatory Requirements**: Regular assessments must meet local construction safety regulations
- **Documentation Standards**: All assessments maintain consistent documentation standards
- **Audit Preparation**: Documents structured to support regulatory audits and inspections