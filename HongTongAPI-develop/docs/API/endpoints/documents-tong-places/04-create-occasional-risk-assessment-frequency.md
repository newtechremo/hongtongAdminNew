# Create TongPlace Occasional Risk Assessment (Frequency Mode)

Creates an occasional risk assessment document for a TongPlace using frequency mode (probability/severity analysis). This mode provides detailed risk analysis based on frequency and priority ratings for comprehensive risk evaluation.

## Endpoint

```
POST /documents/tong-places/:tongPlaceUUID/occasional-risk-assessments/risk-frequency
```

## Description

This endpoint creates an occasional risk assessment document using the frequency mode for a specific TongPlace. The frequency mode provides a more detailed risk analysis by evaluating both the probability of occurrence (frequency) and the potential impact (priority/severity) of each risk factor. This method offers a more quantitative approach to risk assessment compared to the simple risk level mode.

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
  type: string;                 // Document type (OCCASIONAL_RISK_FREQUENCY_ASSESSMENT)
  startDate: string;            // Assessment validity start date (ISO date string)
  endDate: string;              // Assessment validity end date (ISO date string)
  timeZone?: string;            // Client timezone (IANA TZ identifier)
  riskMode: string;             // Must be "Frequency" for this endpoint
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
          riskLevel: {          // Frequency-based risk assessment
            riskPriority: string;     // Priority/Severity (VERY_HIGH | HIGH | MEDIUM | LOW | VERY_LOW)
            riskFrequency: string;    // Frequency (VERY_HIGH | HIGH | MEDIUM | LOW | VERY_LOW)
          };
          postImprovementRating: {    // Risk level after mitigation
            riskPriority: string;     // Expected priority after improvement
            riskFrequency: string;    // Expected frequency after improvement
          };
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
- `type`: Must be "OCCASIONAL_RISK_FREQUENCY_ASSESSMENT"
- `startDate`: Must be a valid ISO date string
- `endDate`: Must be a valid ISO date string
- `riskMode`: Must be "Frequency"
- `constructionTypes`: Non-empty array with valid construction type structure

#### Frequency and Priority Values
Both `riskFrequency` and `riskPriority` must be one of:
- `VERY_HIGH`: Maximum frequency/severity
- `HIGH`: High frequency/severity
- `MEDIUM`: Medium frequency/severity  
- `LOW`: Low frequency/severity
- `VERY_LOW`: Minimal frequency/severity

#### Risk Matrix Calculation
The system automatically calculates overall risk level based on:
- **Risk Score = riskFrequency × riskPriority**
- Results in risk matrix classification for prioritization

## Response

### Success Response (200)

```typescript
{
  occasionalRiskFrequencyAssessmentDocument: {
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
            riskLevel: {                  // Current risk assessment
              riskPriority: string;       // VERY_HIGH | HIGH | MEDIUM | LOW | VERY_LOW
              riskFrequency: string;      // VERY_HIGH | HIGH | MEDIUM | LOW | VERY_LOW
            };
            postImprovementRating: {      // Post-mitigation risk level
              riskPriority: string;       // Expected priority after mitigation
              riskFrequency: string;      // Expected frequency after mitigation
            };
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
    riskLevelMode: string;                // "Frequency"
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
  "message": "Frequency risk assessment validation failed",
  "error": "Bad Request",
  "details": [
    "Invalid frequency or priority value",
    "Post-improvement rating must be lower than current risk level",
    "Missing mitigation measures for high-risk items"
  ]
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for frequency risk assessment creation",
  "error": "Forbidden"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Active frequency assessment conflicts with existing assessment period",
  "error": "Conflict"
}
```

## Business Rules

### Risk Matrix Evaluation
The system uses a 5x5 risk matrix to evaluate overall risk:

| Priority\Frequency | VERY_LOW | LOW | MEDIUM | HIGH | VERY_HIGH |
|-------------------|----------|-----|--------|------|-----------|
| **VERY_HIGH**     | Medium   | High| Very High| Very High | Critical |
| **HIGH**          | Low      | Medium| High   | Very High | Critical |
| **MEDIUM**        | Very Low | Low | Medium | High     | Very High |
| **LOW**           | Very Low | Very Low| Low  | Medium   | High |
| **VERY_LOW**      | Very Low | Very Low| Very Low| Low    | Medium |

### Post-Improvement Requirements
1. **Improvement Validation**: Post-improvement ratings must show risk reduction
2. **Realistic Targets**: Post-improvement ratings must be achievable with proposed measures
3. **Action Alignment**: Counter measures must align with improvement targets

### Assessment Triggers for Frequency Mode
- **Complex Risk Scenarios**: When risks have multiple variables
- **Quantitative Analysis Needed**: When numerical risk prioritization is required
- **Regulatory Compliance**: When detailed risk matrices are mandated
- **Insurance Requirements**: When insurers require detailed risk quantification

## Integration Points

### Risk Analytics System
- **Risk Scoring**: Automatic calculation of risk scores based on frequency×priority
- **Trend Analysis**: Historical tracking of risk levels and improvement effectiveness
- **Benchmarking**: Comparison with industry standards and similar projects

### Resource Allocation System
- **Priority-Based Resource Assignment**: Higher risk scores get priority for resources
- **Budget Impact Analysis**: Cost-benefit analysis of risk mitigation measures
- **Timeline Planning**: Risk-based scheduling of safety measures

### Regulatory Reporting
- **Compliance Matrices**: Automated generation of regulatory risk matrices
- **Audit Documentation**: Detailed documentation for safety audits
- **Insurance Reporting**: Risk assessment data for insurance providers

## Usage Examples

### Comprehensive Frequency Risk Assessment

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-frequency" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "type": "OCCASIONAL_RISK_FREQUENCY_ASSESSMENT",
    "startDate": "2024-04-01T09:00:00.000Z",
    "endDate": "2024-04-30T18:00:00.000Z",
    "riskMode": "Frequency",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "High-Rise Construction Phase 3",
          "subCategories": [
            {
              "text": "Curtain Wall Installation",
              "takeActionDate": "2024-04-05T18:00:00.000Z",
              "takeActor": {
                "uuid": "actor-uuid-123",
                "permissionProfileUUID": "profile-uuid-456",
                "profileType": "CONTRACTOR",
                "name": "Mike Johnson",
                "contractorName": "XYZ Construction",
                "affiliatedCompany": "XYZ Construction",
                "jobTitle": "Facade Supervisor"
              },
              "takeActionChecker": {
                "uuid": "checker-uuid-789",
                "permissionProfileUUID": "profile-uuid-101",
                "profileType": "TONG_PLACE",
                "name": "Sarah Wilson",
                "affiliatedCompany": "Site Management",
                "jobTitle": "Safety Engineer"
              },
              "riskFactorCategories": [
                {
                  "text": "Working at extreme height (200m+) with glass panels",
                  "riskLevel": {
                    "riskPriority": "VERY_HIGH",
                    "riskFrequency": "HIGH"
                  },
                  "postImprovementRating": {
                    "riskPriority": "HIGH",
                    "riskFrequency": "MEDIUM"
                  },
                  "riskCounterMeasureCategory": {
                    "text": "Advanced fall protection systems, weather monitoring, and specialized glass handling equipment"
                  },
                  "isAcceptable": false,
                  "acceptAssignTeams": []
                },
                {
                  "text": "Weather-related work delays affecting project timeline",
                  "riskLevel": {
                    "riskPriority": "MEDIUM",
                    "riskFrequency": "HIGH"
                  },
                  "postImprovementRating": {
                    "riskPriority": "MEDIUM",
                    "riskFrequency": "MEDIUM"
                  },
                  "riskCounterMeasureCategory": {
                    "text": "Enhanced weather monitoring and flexible scheduling protocols"
                  },
                  "isAcceptable": true,
                  "acceptAssignTeams": [
                    {
                      "uuid": "team-uuid-abc",
                      "teamUUID": "team-id-123",
                      "name": "Facade Installation Team"
                    }
                  ]
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-04-01T09:00:00.000Z",
        "constructionEndDate": "2024-04-30T18:00:00.000Z"
      }
    ]
  }'
```

### Multiple Risk Factors with Different Severity Levels

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-frequency" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "type": "OCCASIONAL_RISK_FREQUENCY_ASSESSMENT",
    "startDate": "2024-05-01T09:00:00.000Z",
    "endDate": "2024-05-31T18:00:00.000Z",
    "timeZone": "Asia/Seoul",
    "riskMode": "Frequency",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "MEP Installation",
          "subCategories": [
            {
              "text": "Electrical Systems",
              "riskFactorCategories": [
                {
                  "text": "High voltage electrical work in confined spaces",
                  "riskLevel": {
                    "riskPriority": "VERY_HIGH",
                    "riskFrequency": "MEDIUM"
                  },
                  "postImprovementRating": {
                    "riskPriority": "HIGH",
                    "riskFrequency": "LOW"
                  },
                  "riskCounterMeasureCategory": {
                    "text": "Lockout/tagout procedures, confined space protocols, and certified electricians only"
                  },
                  "isAcceptable": false
                },
                {
                  "text": "Cable pulling strain injuries",
                  "riskLevel": {
                    "riskPriority": "MEDIUM",
                    "riskFrequency": "MEDIUM"
                  },
                  "postImprovementRating": {
                    "riskPriority": "LOW",
                    "riskFrequency": "LOW"
                  },
                  "riskCounterMeasureCategory": {
                    "text": "Mechanical cable pulling equipment and proper lifting techniques training"
                  },
                  "isAcceptable": true,
                  "acceptAssignTeams": [
                    {
                      "uuid": "team-uuid-def",
                      "teamUUID": "team-id-456",
                      "name": "Electrical Installation Team"
                    }
                  ]
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-05-10T09:00:00.000Z",
        "constructionEndDate": "2024-05-25T18:00:00.000Z"
      }
    ]
  }'
```

## Notes

### When to Use Frequency Mode
- **Complex Projects**: Multi-phase projects with varied risk profiles
- **Regulatory Requirements**: When detailed risk matrices are required
- **Insurance Documentation**: For comprehensive risk documentation
- **Quantitative Analysis**: When numerical risk prioritization is needed

### Risk Assessment Best Practices
1. **Historical Data**: Use historical incident data to inform frequency ratings
2. **Expert Judgment**: Combine data with expert assessment for priority ratings
3. **Regular Updates**: Reassess as conditions change throughout the project
4. **Mitigation Tracking**: Monitor effectiveness of implemented measures

### Post-Improvement Rating Guidelines
- Should show measurable risk reduction
- Must be achievable with proposed counter measures
- Consider resource constraints and implementation timeline
- Document assumptions used in improvement estimates