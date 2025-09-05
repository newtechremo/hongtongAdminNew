# Create TongPlace Occasional Risk Assessment (Risk Level Mode)

Creates an occasional risk assessment document for a TongPlace using risk level mode (High/Medium/Low). Occasional risk assessments are created when new risks are identified or when specific incidents require immediate safety evaluation.

## Endpoint

```
POST /documents/tong-places/:tongPlaceUUID/occasional-risk-assessments/risk-level
```

## Description

This endpoint creates an occasional risk assessment document using the risk level mode for a specific TongPlace. Occasional assessments are triggered by specific events such as new hazards, incidents, changes in construction methods, or identified gaps in safety measures. The risk level mode uses a simple High/Medium/Low classification system.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace where the occasional risk assessment will be created |

## Request Body

```typescript
{
  tongPlaceUUID: string;        // TongPlace UUID (must match path parameter)
  approveLineUUID: string;      // Approval line UUID for document workflow
  type: string;                 // Document type (OCCASIONAL_RISK_LEVEL_ASSESSMENT)
  startDate: string;            // Assessment validity start date (ISO date string)
  endDate: string;              // Assessment validity end date (ISO date string)
  timeZone?: string;            // Client timezone (IANA TZ identifier)
  riskMode: string;             // Must be "RiskLevel" for this endpoint
  constructionTypes: Array<{    // Risk assessment construction types
    majorCategory: {
      uuid?: string;            // Major category UUID (optional)
      text: string;             // Major category description
      subCategories: Array<{
        uuid?: string;          // Sub category UUID (optional)
        text: string;           // Sub category description
        takeActionDate?: string; // Date when action is required (ISO date)
        takeActor?: {           // Person responsible for action
          uuid: string;
          permissionProfileUUID: string;
          profileType: string;  // "CONTRACTOR" | "PARTNER_COMPANY" | "TONG_PLACE"
          name: string;
          contractorName?: string;
          affiliatedCompany: string;
          jobTitle: string;
        };
        takeActionChecker?: {   // Person responsible for verification
          uuid: string;
          permissionProfileUUID: string;
          profileType: string;
          name: string;
          contractorName?: string;
          affiliatedCompany: string;
          jobTitle: string;
        };
        reviewItems?: Array<{   // Review comments and notes
          uuid: string;
          permissionProfileUUID: string;
          profileType: string;
          name: string;
          contractorName?: string;
          affiliatedCompany: string;
          jobTitle: string;
          text: string;         // Review content
        }>;
        riskFactorCategories: Array<{
          uuid?: string;        // Risk factor UUID (optional)
          text: string;         // Risk factor description
          riskLevel: string;    // Risk level (HIGH | MEDIUM | LOW)
          riskCounterMeasureCategory: {
            uuid?: string;      // Counter measure UUID (optional)
            text: string;       // Counter measure description
          };
          isAcceptable: boolean; // Whether risk is acceptable to workers
          acceptAssignTeams?: Array<{ // Teams that need to accept the risk
            uuid: string;       // Team UUID
            teamUUID: string;   // Team identifier
            name: string;       // Team name
          }>;
        }>
      }>
    };
    constructionStartDate: string; // Construction period start
    constructionEndDate: string;   // Construction period end
  }>
}
```

### Request Body Validation

#### Required Fields
- `tongPlaceUUID`: Must be a valid UUID v4 and match path parameter
- `approveLineUUID`: Must be a valid UUID v4
- `type`: Must be "OCCASIONAL_RISK_LEVEL_ASSESSMENT"
- `startDate`: Must be a valid ISO date string
- `endDate`: Must be a valid ISO date string
- `riskMode`: Must be "RiskLevel"
- `constructionTypes`: Non-empty array with valid construction type structure

#### Risk Level Values
- `HIGH`: High risk requiring immediate attention
- `MEDIUM`: Medium risk requiring planned mitigation
- `LOW`: Low risk with standard precautions

#### Actor and Reviewer Validation
- `profileType`: Must be one of "CONTRACTOR", "PARTNER_COMPANY", "TONG_PLACE"
- All UUID fields must be valid UUID v4 format
- Names and job titles must be non-empty strings

## Response

### Success Response (200)

```typescript
{
  occasionalRiskLevelAssessmentDocument: {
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
    kind: string;                         // "OccasionalRiskAssessmentDocument"
    startedAt: string;                    // Assessment validity start (ISO date)
    endedAt: string;                      // Assessment validity end (ISO date)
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
          takeActionDate?: string;        // Action due date
          takeActor?: {                   // Assigned action owner
            _id: string;
            uuid: string;
            permissionProfileUUID: string;
            profileType: string;
            name: string;
            contractorName?: string;
            affiliatedCompany: string;
            jobTitle: string;
          };
          takeActionChecker?: {           // Action verification person
            _id: string;
            uuid: string;
            permissionProfileUUID: string;
            profileType: string;
            name: string;
            contractorName?: string;
            affiliatedCompany: string;
            jobTitle: string;
          };
          reviewItems: Array<{            // Review and comment items
            _id: string;
            uuid: string;
            permissionProfileUUID: string;
            profileType: string;
            name: string;
            contractorName?: string;
            affiliatedCompany: string;
            jobTitle: string;
            text: string;
          }>;
          riskFactorCategories: Array<{
            _id: string;
            uuid: string;
            text: string;
            riskLevel: string;            // HIGH | MEDIUM | LOW
            riskCounterMeasureCategory: {
              _id: string;
              uuid: string;
              text: string;
            };
            isAcceptable: boolean;
            acceptAssignTeams: Array<{
              _id: string;
              uuid: string;
              teamUUID: string;
              name: string;
            }>;
          }>;
        }>;
      };
      constructionStartDate: string;      // Construction period start
      constructionEndDate: string;        // Construction period end
    }>;
    riskLevelMode: string;                // "RiskLevel"
    documentConfirmData?: {               // Worker confirmation tracking
      confirmCount: number;               // Number of workers who confirmed
      unConfirmCount: number;             // Number of workers pending confirmation
    };
    optionalInformation?: {               // Additional assessment information
      // Optional data structure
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
  "message": "Occasional risk assessment validation failed",
  "error": "Bad Request",
  "details": [
    "Invalid risk level value",
    "Missing action assignments for high-risk items",
    "Construction dates must be within assessment period"
  ]
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for occasional risk assessment creation",
  "error": "Forbidden"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Active occasional assessment already exists for this period",
  "error": "Conflict"
}
```

## Business Rules

### Assessment Triggers
1. **Incident Response**: Created following safety incidents or near-misses
2. **New Hazard Identification**: When new risks are discovered on site
3. **Method Changes**: When construction methods or procedures change
4. **Regulatory Updates**: When new safety regulations require assessment

### Risk Level Classifications
- **HIGH Risk**: 
  - Requires immediate action assignment
  - Must have action owner and checker assigned
  - Requires approval before work can continue
- **MEDIUM Risk**: 
  - Requires planned mitigation within specified timeframe
  - Action assignment recommended
- **LOW Risk**: 
  - Standard precautions sufficient
  - Documentation for awareness

### Worker Acceptance Requirements
1. **isAcceptable = true**: Workers must acknowledge and accept the risk
2. **Team Assignment**: Specific teams must confirm understanding
3. **Confirmation Tracking**: System tracks confirmation status for each worker

## Integration Points

### Incident Management System
- **Automatic Triggers**: Integration with incident reporting system
- **Follow-up Actions**: Tracks completion of assigned actions
- **Effectiveness Monitoring**: Monitors if mitigation measures reduce incidents

### Worker Communication System
- **Risk Notifications**: Automatic notifications to affected workers
- **Confirmation Tracking**: Real-time tracking of worker acknowledgments
- **Training Integration**: Links to relevant safety training materials

### Action Management
- **Task Assignment**: Integration with task management system
- **Deadline Tracking**: Monitors action completion deadlines
- **Escalation Procedures**: Automatic escalation for overdue actions

## Usage Examples

### Emergency Risk Assessment After Incident

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-level" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "type": "OCCASIONAL_RISK_LEVEL_ASSESSMENT",
    "startDate": "2024-03-15T08:00:00.000Z",
    "endDate": "2024-03-22T18:00:00.000Z",
    "riskMode": "RiskLevel",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "Emergency Response - Electrical Hazard",
          "subCategories": [
            {
              "text": "Exposed Wiring Area",
              "takeActionDate": "2024-03-16T18:00:00.000Z",
              "takeActor": {
                "uuid": "actor-uuid-123",
                "permissionProfileUUID": "profile-uuid-456",
                "profileType": "CONTRACTOR",
                "name": "John Smith",
                "contractorName": "ABC Construction",
                "affiliatedCompany": "ABC Construction",
                "jobTitle": "Electrical Supervisor"
              },
              "takeActionChecker": {
                "uuid": "checker-uuid-789",
                "permissionProfileUUID": "profile-uuid-101",
                "profileType": "TONG_PLACE",
                "name": "Jane Doe",
                "affiliatedCompany": "Site Management",
                "jobTitle": "Safety Manager"
              },
              "riskFactorCategories": [
                {
                  "text": "Risk of electrical shock from exposed cables",
                  "riskLevel": "HIGH",
                  "riskCounterMeasureCategory": {
                    "text": "Immediate isolation and protective covering of all exposed cables"
                  },
                  "isAcceptable": false,
                  "acceptAssignTeams": []
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-03-15T08:00:00.000Z",
        "constructionEndDate": "2024-03-22T18:00:00.000Z"
      }
    ]
  }'
```

### New Hazard Assessment with Worker Acceptance

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-level" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "type": "OCCASIONAL_RISK_LEVEL_ASSESSMENT",
    "startDate": "2024-03-20T09:00:00.000Z",
    "endDate": "2024-04-20T18:00:00.000Z",
    "riskMode": "RiskLevel",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "New Equipment Introduction",
          "subCategories": [
            {
              "text": "Crane Operation Zone",
              "riskFactorCategories": [
                {
                  "text": "Overhead lifting operations near work areas",
                  "riskLevel": "MEDIUM",
                  "riskCounterMeasureCategory": {
                    "text": "Designated safety zones and communication protocols"
                  },
                  "isAcceptable": true,
                  "acceptAssignTeams": [
                    {
                      "uuid": "team-uuid-abc",
                      "teamUUID": "team-id-123",
                      "name": "Ground Work Team A"
                    },
                    {
                      "uuid": "team-uuid-def",
                      "teamUUID": "team-id-456",
                      "name": "Foundation Team B"
                    }
                  ]
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-03-25T09:00:00.000Z",
        "constructionEndDate": "2024-04-15T18:00:00.000Z"
      }
    ]
  }'
```

## Notes

### Risk Level Mode vs Frequency Mode
- **Risk Level Mode**: Simple High/Medium/Low classification, faster to complete
- **Frequency Mode**: More detailed probability/severity analysis, more comprehensive
- Choose based on assessment complexity and available time

### Action Assignment Best Practices
1. **Clear Ownership**: Always assign specific individuals, not roles or departments
2. **Realistic Deadlines**: Set achievable action completion dates
3. **Verification Process**: Always assign a different person to verify completion
4. **Escalation Path**: Define what happens if actions are not completed on time

### Worker Confirmation Process
- High-risk items typically do not require worker acceptance (immediate action required)
- Medium/Low risks may require worker acknowledgment and acceptance
- Teams must be specifically assigned for risks requiring acceptance
- System tracks confirmation status and sends reminders for pending confirmations