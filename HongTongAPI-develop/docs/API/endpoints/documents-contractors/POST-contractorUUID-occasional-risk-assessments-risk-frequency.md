# Create Contractor Occasional Risk Frequency Assessment Document

**Endpoint:** `POST /v1/documents/contractors/:contractorUUID/occasional-risk-assessments/risk-frequency`

**Description:** Creates an occasional risk assessment document using frequency-intensity methodology for a contractor. This assessment method evaluates risks based on the frequency of occurrence and intensity/severity of potential consequences, providing more granular risk analysis.

---

## Authentication & Authorization

- **Authentication:** JWT Bearer Token required
- **Authorization Roles:** 
  - OWNER (Contractor Owner)
  - CO_OWNER (Contractor Co-Owner)  
  - MANAGER (Contractor Manager)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard

---

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ | UUID of the contractor for whom the occasional risk frequency assessment document is being created |

### Request Body
| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ | UUID of the construction site/workplace | - |
| `partnerCompanyUUID` | string (UUID v4) | ❌ | UUID of partner company (only set when creating document for partner company) | - |
| `approveLineUUID` | string (UUID v4) | ✅ | UUID of the approval line for document approval workflow | - |
| `type` | enum | ✅ | Document type - must be `occasional-risk-assessment` | Values from DOCUMENT_API_PATH_ENUM |
| `startDate` | string (ISO Date) | ✅ | Work period start date | ISO 8601 format |
| `endDate` | string (ISO Date) | ✅ | Work period end date | ISO 8601 format |
| `timeZone` | enum | ❌ | Client timezone (IANA TZ identifier) | TIME_ZONE enum values |
| `riskMode` | enum | ✅ | Risk assessment mode - must be `Frequency` for this endpoint | Fixed value: `Frequency` |
| `constructionTypes` | array | ✅ | List of construction work types with frequency-based risk categories | See Frequency Construction Types Structure |

### Frequency Construction Types Structure
Enhanced structure with frequency-intensity risk evaluation:
```typescript
{
  "majorCategory": {
    "uuid": "string", // UUID of major category
    "text": "string", // Major category name
    "subCategories": [
      {
        "uuid": "string", // UUID of sub category  
        "text": "string", // Sub category name
        "takeActionDate": "2024-01-15T00:00:00.000Z", // Date when action was taken
        "takeActor": {
          "uuid": "string", // User UUID who took action
          "permissionProfileUUID": "string", // Permission profile UUID
          "profileType": "TongPlace" | "Contractor" | "PartnerCompany", 
          "name": "string", // Actor name
          "contractorName": "string", // Contractor name (if applicable)
          "affiliatedCompany": "string", // Company affiliation
          "jobTitle": "string" // Job title/position
        },
        "takeActionChecker": {
          "uuid": "string", // User UUID who checked the action
          "permissionProfileUUID": "string", 
          "profileType": "TongPlace" | "Contractor" | "PartnerCompany",
          "name": "string", 
          "contractorName": "string",
          "affiliatedCompany": "string",
          "jobTitle": "string"
        },
        "reviewItems": [
          {
            "uuid": "string", // Reviewer UUID
            "permissionProfileUUID": "string",
            "profileType": "TongPlace" | "Contractor" | "PartnerCompany", 
            "name": "string", // Reviewer name
            "contractorName": "string",
            "affiliatedCompany": "string", 
            "jobTitle": "string",
            "text": "string" // Review content/comments
          }
        ],
        "riskFactorCategories": [
          {
            "uuid": "string", // UUID of risk factor
            "text": "string", // Risk factor description
            "riskCounterMeasureCategory": {
              "uuid": "string", // UUID of counter measure
              "text": "string"  // Counter measure description
            },
            "riskLevel": { // Current risk level (frequency x intensity)
              "riskPriority": "CATASTROPHIC" | "MAJOR" | "MODERATE" | "MINOR" | "NEGLIGIBLE", // Intensity/Severity
              "riskFrequency": "VERY_FREQUENT" | "FREQUENT" | "OCCASIONAL" | "REMOTE" | "VERY_REMOTE" // Frequency of occurrence
            },
            "postImprovementRating": { // Expected risk level after implementing counter measures
              "riskPriority": "CATASTROPHIC" | "MAJOR" | "MODERATE" | "MINOR" | "NEGLIGIBLE",
              "riskFrequency": "VERY_FREQUENT" | "FREQUENT" | "OCCASIONAL" | "REMOTE" | "VERY_REMOTE"
            },
            "isAcceptable": true, // Whether workers need to confirm this risk
            "acceptAssignTeams": [ // Teams that need to accept/confirm (only if isAcceptable=true)
              {
                "uuid": "string", // Team UUID
                "teamUUID": "string", 
                "name": "string" // Team name
              }
            ]
          }
        ]
      }
    ]
  }
}
```

### Risk Priority (Intensity/Severity) Values
- `CATASTROPHIC`: Complete system failure, multiple fatalities
- `MAJOR`: Severe injuries, major system damage
- `MODERATE`: Moderate injuries, significant equipment damage
- `MINOR`: Minor injuries, small equipment damage
- `NEGLIGIBLE`: No injuries, minimal impact

### Risk Frequency Values  
- `VERY_FREQUENT`: Expected to occur frequently (multiple times per day/week)
- `FREQUENT`: Will occur several times (monthly)
- `OCCASIONAL`: Likely to occur sometimes (annually)
- `REMOTE`: Unlikely but possible (once in system lifetime)
- `VERY_REMOTE`: Extremely unlikely (almost impossible)

### Request Example
```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "approveLineUUID": "123e4567-e89b-12d3-a456-426614174001", 
  "type": "occasional-risk-assessment",
  "startDate": "2024-04-01T00:00:00.000Z",
  "endDate": "2024-04-15T23:59:59.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "Frequency",
  "constructionTypes": [
    {
      "majorCategory": {
        "uuid": "major-cat-uuid-4",
        "text": "High-Rise Steel Work",
        "subCategories": [
          {
            "uuid": "sub-cat-uuid-4", 
            "text": "Beam Installation at Height",
            "takeActionDate": "2024-04-05T14:00:00.000Z",
            "takeActor": {
              "uuid": "user-uuid-4",
              "permissionProfileUUID": "profile-uuid-4",
              "profileType": "Contractor",
              "name": "Robert Chen",
              "contractorName": "ABC Construction Co.",
              "affiliatedCompany": "ABC Construction Co.", 
              "jobTitle": "Structural Steel Supervisor"
            },
            "takeActionChecker": {
              "uuid": "user-uuid-5", 
              "permissionProfileUUID": "profile-uuid-5",
              "profileType": "Contractor",
              "name": "Lisa Park",
              "contractorName": "ABC Construction Co.",
              "affiliatedCompany": "ABC Construction Co.",
              "jobTitle": "Fall Protection Coordinator"
            },
            "reviewItems": [
              {
                "uuid": "user-uuid-6",
                "permissionProfileUUID": "profile-uuid-6", 
                "profileType": "TongPlace",
                "name": "James Kim",
                "contractorName": "ABC Construction Co.",
                "affiliatedCompany": "Seoul Construction Site",
                "jobTitle": "Safety Engineer",
                "text": "Fall protection systems reviewed and approved. Additional safety nets installed."
              }
            ],
            "riskFactorCategories": [
              {
                "uuid": "risk-factor-uuid-4",
                "text": "Fall from height during beam positioning", 
                "riskCounterMeasureCategory": {
                  "uuid": "counter-measure-uuid-4",
                  "text": "Full-body harness with double lanyards, safety nets, and spotters"
                },
                "riskLevel": {
                  "riskPriority": "MAJOR", // High severity if fall occurs
                  "riskFrequency": "OCCASIONAL" // Might happen during complex maneuvers
                },
                "postImprovementRating": {
                  "riskPriority": "MODERATE", // Reduced severity with safety systems
                  "riskFrequency": "REMOTE" // Much less likely with controls
                },
                "isAcceptable": true,
                "acceptAssignTeams": [
                  {
                    "uuid": "team-uuid-2",
                    "teamUUID": "team-uuid-2", 
                    "name": "Steel Erection Crew"
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  ]
}
```

---

## Response Specification

### Success Response (200 OK)
```json
{
  "occasionalRiskFrequencyAssessmentDocument": {
    "_id": "60d5ec49e8d4f73d8c8b4590",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "_id": "60d5ec49e8d4f73d8c8b4560",
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "ABC Construction Co.",
      "contractorCoordinated": [126.9780, 37.5665]
    },
    "partnerCompany": null,
    "tongPlace": {
      "_id": "60d5ec49e8d4f73d8c8b4562",
      "uuid": "123e4567-e89b-12d3-a456-426614174002", 
      "name": "Seoul Construction Site",
      "tongPlaceCoordinated": [126.9780, 37.5665]
    },
    "approvalLine": {
      "_id": "60d5ec49e8d4f73d8c8b4563",
      "uuid": "123e4567-e89b-12d3-a456-426614174003",
      "name": "Construction Approval Line",
      "approvalItemList": [
        {
          "_id": "60d5ec49e8d4f73d8c8b4564",
          "uuid": "123e4567-e89b-12d3-a456-426614174004",
          "ownerUUID": "123e4567-e89b-12d3-a456-426614174005", 
          "sequenceNo": 1,
          "name": "John Doe",
          "approvalState": false,
          "approvalItemPosition": "Site Manager",
          "workersRepresentationStatus": false,
          "profileUUID": "123e4567-e89b-12d3-a456-426614174006",
          "signImageURL": "https://bucket.s3.amazonaws.com/signatures/sign1.png"
        }
      ]
    },
    "kind": "occasionalriskassessmentdocuments",
    "startedAt": "2024-04-01T00:00:00.000Z",
    "endedAt": "2024-04-15T23:59:59.000Z", 
    "isApproved": false,
    "riskLevelMode": "Frequency",
    "constructionTypes": [
      {
        "_id": "60d5ec49e8d4f73d8c8b4591", 
        "majorCategory": {
          "_id": "60d5ec49e8d4f73d8c8b4592", 
          "uuid": "major-cat-uuid-4",
          "text": "High-Rise Steel Work",
          "subRiskCategories": [
            {
              "_id": "60d5ec49e8d4f73d8c8b4593",
              "uuid": "sub-cat-uuid-4",
              "text": "Beam Installation at Height",
              "takeActionDate": "2024-04-05T14:00:00.000Z",
              "takeActor": {
                "_id": "60d5ec49e8d4f73d8c8b4594",
                "uuid": "user-uuid-4",
                "permissionProfileUUID": "profile-uuid-4",
                "profileType": "Contractor",
                "name": "Robert Chen",
                "contractorName": "ABC Construction Co.",
                "affiliatedCompany": "ABC Construction Co.", 
                "jobTitle": "Structural Steel Supervisor"
              },
              "takeActionChecker": {
                "_id": "60d5ec49e8d4f73d8c8b4595",
                "uuid": "user-uuid-5", 
                "permissionProfileUUID": "profile-uuid-5",
                "profileType": "Contractor",
                "name": "Lisa Park",
                "contractorName": "ABC Construction Co.",
                "affiliatedCompany": "ABC Construction Co.",
                "jobTitle": "Fall Protection Coordinator"
              },
              "reviewItems": [
                {
                  "_id": "60d5ec49e8d4f73d8c8b4596",
                  "uuid": "user-uuid-6",
                  "permissionProfileUUID": "profile-uuid-6", 
                  "profileType": "TongPlace",
                  "name": "James Kim",
                  "contractorName": "ABC Construction Co.",
                  "affiliatedCompany": "Seoul Construction Site",
                  "jobTitle": "Safety Engineer",
                  "text": "Fall protection systems reviewed and approved. Additional safety nets installed."
                }
              ],
              "riskFactorCategories": [
                {
                  "_id": "60d5ec49e8d4f73d8c8b4597",
                  "uuid": "risk-factor-uuid-4", 
                  "text": "Fall from height during beam positioning",
                  "riskLevel": {
                    "riskPriority": "MAJOR",
                    "riskFrequency": "OCCASIONAL"
                  },
                  "postImprovementRating": {
                    "riskPriority": "MODERATE",
                    "riskFrequency": "REMOTE"
                  },
                  "isAcceptable": true,
                  "acceptAssignTeams": [
                    {
                      "_id": "60d5ec49e8d4f73d8c8b4598",
                      "uuid": "team-uuid-2",
                      "teamUUID": "team-uuid-2", 
                      "name": "Steel Erection Crew"
                    }
                  ],
                  "riskCounterMeasureCategory": {
                    "_id": "60d5ec49e8d4f73d8c8b4599",
                    "uuid": "counter-measure-uuid-4",
                    "text": "Full-body harness with double lanyards, safety nets, and spotters"
                  }
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-04-01T00:00:00.000Z",
        "constructionEndDate": "2024-04-15T23:59:59.000Z"
      }
    ],
    "authorName": "Jane Smith",
    "jobTitle": "Safety Manager", 
    "createdAt": "2024-04-01T09:00:00.000Z",
    "updatedAt": "2024-04-01T09:00:00.000Z",
    "documentConfirmData": {
      "confirmCount": 0,
      "unConfirmCount": 1
    }
  }
}
```

### Error Responses

Same error response patterns as other risk assessment endpoints.

---

## Business Logic

### Frequency-Intensity Risk Methodology
- **Two-Dimensional Analysis**: Evaluates both how often an incident might occur and how severe the consequences would be
- **Risk Matrix**: Creates a comprehensive risk profile by combining frequency and intensity scores
- **Before/After Comparison**: Shows expected improvement after implementing counter measures
- **Quantitative Assessment**: Provides more precise risk evaluation than simple HIGH/MEDIUM/LOW ratings

### Risk Calculation Matrix
The risk level is determined by combining frequency and intensity:

| Frequency ↓ / Priority → | NEGLIGIBLE | MINOR | MODERATE | MAJOR | CATASTROPHIC |
|---------------------------|------------|--------|-----------|--------|--------------|
| VERY_FREQUENT | MEDIUM | HIGH | HIGH | EXTREME | EXTREME |
| FREQUENT | LOW | MEDIUM | HIGH | HIGH | EXTREME |
| OCCASIONAL | LOW | MEDIUM | MEDIUM | HIGH | HIGH |
| REMOTE | LOW | LOW | MEDIUM | MEDIUM | HIGH |
| VERY_REMOTE | LOW | LOW | LOW | MEDIUM | MEDIUM |

### Post-Improvement Assessment
- **postImprovementRating**: Expected risk level after counter measures are implemented
- Demonstrates the effectiveness of proposed safety controls
- Helps prioritize which risks need additional mitigation efforts
- Provides measurable safety improvement targets

### Enhanced Action Tracking
Same action tracking system as risk-level assessments but with added emphasis on:
- Measuring effectiveness of counter measures
- Validating that post-improvement risk levels are achieved
- Continuous improvement through frequency/intensity monitoring

---

## Notes

- This endpoint specifically uses frequency-intensity methodology
- More complex risk evaluation than simple risk level approach
- Provides quantitative basis for risk management decisions
- Post-improvement ratings help validate effectiveness of safety measures
- Particularly useful for complex, high-risk operations
- Required risk mode must be `Frequency` (not `RiskLevel`)

---

## Related Operations

- `POST /v1/documents/contractors/:contractorUUID/occasional-risk-assessments/risk-level` - Create occasional level-based assessment
- `POST /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId/review-items` - Add review items
- `DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId/review-items` - Remove review items
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/approval-state` - Toggle approval state
- `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID` - List all risk assessment documents