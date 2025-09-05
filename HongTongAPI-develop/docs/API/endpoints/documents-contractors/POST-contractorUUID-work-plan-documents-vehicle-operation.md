# Create Contractor Work Plan Document for Vehicle Operations

**Endpoint:** `POST /v1/documents/contractors/:contractorUUID/work-plan-documents/vehicle-operation`

**Description:** Creates a comprehensive work plan document for vehicle-based construction equipment operations. This document outlines safety procedures, operator qualifications, and operational plans for various types of construction vehicles and equipment.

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
| `contractorUUID` | string (UUID v4) | ✅ | UUID of the contractor for whom the work plan document is being created |

### Request Body (Multipart Form Data)
| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ | UUID of the construction site/workplace | - |
| `partnerCompanyUUID` | string (UUID v4) | ❌ | UUID of partner company (only set when creating document for partner company) | - |
| `approveLineUUID` | string (UUID v4) | ✅ | UUID of the approval line for document approval workflow | - |
| `startDate` | string (ISO Date) | ✅ | Work period start date | ISO 8601 format |
| `endDate` | string (ISO Date) | ✅ | Work period end date | ISO 8601 format |
| `timeZone` | enum | ❌ | Client timezone (IANA TZ identifier) | TIME_ZONE enum values |
| `workingCategory` | number | ✅ | Type of vehicle/equipment operation | WORK_PLAN_WORKING_CATEGORY_ENUM values |
| `workingName` | string | ✅ | Name/title of the work operation | Max length: TITLE_LENGTH_CONSTANT |
| `workingPlace` | string | ✅ | Location description where work will be performed | Max length: TITLE_LENGTH_CONSTANT |
| `workerCount` | number | ✅ | Number of workers involved in the operation | Positive integer |
| `operators` | JSON string | ✅ | List of equipment operators | JSON array of operator objects |
| `flaggers` | JSON string | ✅ | List of traffic/safety flaggers | JSON array of flagger objects |
| `preliminaryResearch` | JSON string | ❌ | Preliminary site research and analysis | JSON object |
| `machineEquipmentSpecifications` | JSON string | ❌ | Equipment specifications and requirements | JSON object |
| `workplaceSafetyCheckList` | JSON string | ✅ | Safety checklist items | JSON array |
| `operatingPathAndMethod` | JSON string | ❌ | Operating routes and methods | JSON object |
| `operator_certification_images` | file[] | ❌ | Operator certification documents | Image files with naming pattern |
| `operator_certificate_of_completion_images` | file[] | ❌ | Operator training completion certificates | Image files |
| `flagger_certification_images` | file[] | ❌ | Flagger certification documents | Image files |
| `flagger_certificate_of_completion_images` | file[] | ❌ | Flagger training completion certificates | Image files |
| `preliminary_research_files` | file[] | ❌ | Site research documentation files | Various file types |
| `machine_equipment_specification_files` | file[] | ❌ | Equipment specification documents | Various file types |
| `operating_path_and_method_files` | file[] | ❌ | Route and method documentation | Various file types |
| `attachments` | file[] | ❌ | Additional supporting documents | Max DOCUMENT_ATTACHMENT_MAX_LENGTH files |

### Working Category Values
| ID | Korean Name | English Description |
|----|-------------|-------------------|
| 1 | 일반 | General Operations |
| 2 | 덤프트럭 작업계획서 -차량계 건설기계- | Dump Truck Operation Plan - Vehicle-Based Construction Equipment |
| 3 | 화물자동차 등 트럭 작업계획서 -차량계 하역운반기계- | Cargo Truck Operation Plan - Vehicle-Based Loading/Transport Equipment |
| 4 | 굴삭기 작업계획서 -차량계 건설기계 /중량물 취급작업- | Excavator Operation Plan - Vehicle-Based Construction Equipment/Heavy Load Handling |
| 5 | 고소작업대(차량형) 작업계획서 -차량계 하역운반기계- | Aerial Work Platform (Vehicle Type) - Vehicle-Based Loading/Transport Equipment |
| 6 | 고소작업대(시저형) 작업계획서 -차량계 하역운반기계- | Aerial Work Platform (Scissor Type) - Vehicle-Based Loading/Transport Equipment |
| 7 | 이동식 크레인 작업계획서 -중량물 취급작업- | Mobile Crane Operation Plan - Heavy Load Handling |
| 8 | 콘크리트 펌프카 작업계획서 -차량계 건설기계- | Concrete Pump Truck Operation Plan - Vehicle-Based Construction Equipment |
| 9 | 항타기/항발기 작업계획서 -차량계 건설기계/ 조립 해재 변경 또는 이동- | Pile Driver/Extractor Operation Plan - Vehicle-Based Construction Equipment/Assembly-Disassembly-Relocation |
| 10 | 지게차 작업계획서 -차량계 하역운반기계- | Forklift Operation Plan - Vehicle-Based Loading/Transport Equipment |
| 11 | 로더 작업계획서 -차량계 건설기계 /중량물 취급작업- | Loader Operation Plan - Vehicle-Based Construction Equipment/Heavy Load Handling |
| 12 | 롤러 작업계획서 -차량계 건설기계- | Roller Operation Plan - Vehicle-Based Construction Equipment |

### Work Plan Actor Structure (Operators/Flaggers)
```typescript
{
  "name": "string", // Actor name
  "jobTitle": "string", // Position/role
  "licenseNumber": "string", // License or certification number
  "licenseExpiryDate": "2024-12-31T23:59:59.000Z", // License expiration
  "experienceYears": 5, // Years of experience
  "specialQualifications": ["Heavy Equipment Operator", "Safety Certified"], // Additional qualifications
  "settled": false // Whether assignment is confirmed
}
```

### Preliminary Research Structure
```typescript
{
  "description": "string", // Research description
  "findings": "string", // Key findings
  "recommendations": "string", // Recommendations based on research
  "completedBy": "string", // Who conducted the research
  "completedDate": "2024-01-01T00:00:00.000Z" // When research was completed
}
```

### Safety Check List Structure
```typescript
[
  {
    "item": "string", // Safety check item description
    "required": true, // Whether this is a mandatory check
    "checked": false, // Whether item has been verified
    "checkedBy": "string", // Who performed the check
    "checkedDate": "2024-01-01T00:00:00.000Z", // When check was performed
    "notes": "string" // Additional notes about the check
  }
]
```

### File Naming Conventions
- **operator_certification_images**: `operator[index]_cert_original_filename.jpg`
- **flagger_certification_images**: `flagger[index]_cert_original_filename.jpg`
- Files should be named with consistent indexing to match operator/flagger arrays

### Request Example (Simplified Structure)
```
POST /v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/work-plan-documents/vehicle-operation
Content-Type: multipart/form-data

--boundary123
Content-Disposition: form-data; name="tongPlaceUUID"

123e4567-e89b-12d3-a456-426614174000
--boundary123
Content-Disposition: form-data; name="approveLineUUID"

123e4567-e89b-12d3-a456-426614174001
--boundary123
Content-Disposition: form-data; name="startDate"

2024-05-01T00:00:00.000Z
--boundary123
Content-Disposition: form-data; name="endDate"

2024-05-31T23:59:59.000Z
--boundary123
Content-Disposition: form-data; name="workingCategory"

2
--boundary123
Content-Disposition: form-data; name="workingName"

Foundation Excavation with Dump Truck Support
--boundary123
Content-Disposition: form-data; name="workingPlace"

Section A foundation area, Seoul Construction Site
--boundary123
Content-Disposition: form-data; name="workerCount"

8
--boundary123
Content-Disposition: form-data; name="operators"

[{"name": "Kim Min-soo", "jobTitle": "Senior Dump Truck Operator", "licenseNumber": "HDL-2024-001", "licenseExpiryDate": "2025-12-31T23:59:59.000Z", "experienceYears": 7, "specialQualifications": ["Heavy Equipment Operator", "Safety Certified"], "settled": true}]
--boundary123
Content-Disposition: form-data; name="flaggers"

[{"name": "Park Ji-hye", "jobTitle": "Traffic Safety Flagger", "licenseNumber": "TSF-2024-005", "licenseExpiryDate": "2025-06-30T23:59:59.000Z", "experienceYears": 3, "specialQualifications": ["Traffic Control Certified"], "settled": true}]
--boundary123
Content-Disposition: form-data; name="workplaceSafetyCheckList"

[{"item": "Verify all operators have valid licenses", "required": true, "checked": true, "checkedBy": "Safety Manager", "checkedDate": "2024-04-30T10:00:00.000Z", "notes": "All certifications verified and current"}]
--boundary123
Content-Disposition: form-data; name="operator_certification_images"; filename="operator0_cert_heavy_equipment_license.jpg"
Content-Type: image/jpeg

[binary image data]
--boundary123--
```

---

## Response Specification

### Success Response (200 OK)
```json
{
  "workPlanDocument": {
    "_id": "60d5ec49e8d4f73d8c8b45b0",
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
    "kind": "workplanforvehicleoperationsdocuments",
    "startedAt": "2024-05-01T00:00:00.000Z",
    "endedAt": "2024-05-31T23:59:59.000Z",
    "isApproved": false,
    "workingCategory": 2,
    "workingName": "Foundation Excavation with Dump Truck Support",
    "workingPlace": "Section A foundation area, Seoul Construction Site",
    "workerCount": 8,
    "operators": [
      {
        "_id": "60d5ec49e8d4f73d8c8b45b1",
        "name": "Kim Min-soo",
        "jobTitle": "Senior Dump Truck Operator",
        "licenseNumber": "HDL-2024-001",
        "licenseExpiryDate": "2025-12-31T23:59:59.000Z",
        "experienceYears": 7,
        "specialQualifications": ["Heavy Equipment Operator", "Safety Certified"],
        "settled": true,
        "certificationImages": [
          {
            "_id": "60d5ec49e8d4f73d8c8b45b2",
            "fileURL": "https://bucket.s3.amazonaws.com/work-plans/operator0_cert_heavy_equipment_license.jpg",
            "fileName": "operator0_cert_heavy_equipment_license.jpg",
            "fileSize": 187392,
            "mimeType": "image/jpeg",
            "uploadedAt": "2024-05-01T09:00:00.000Z"
          }
        ]
      }
    ],
    "flaggers": [
      {
        "_id": "60d5ec49e8d4f73d8c8b45b3",
        "name": "Park Ji-hye",
        "jobTitle": "Traffic Safety Flagger",
        "licenseNumber": "TSF-2024-005",
        "licenseExpiryDate": "2025-06-30T23:59:59.000Z",
        "experienceYears": 3,
        "specialQualifications": ["Traffic Control Certified"],
        "settled": true,
        "certificationImages": []
      }
    ],
    "workplaceSafetyCheckList": [
      {
        "_id": "60d5ec49e8d4f73d8c8b45b4",
        "item": "Verify all operators have valid licenses",
        "required": true,
        "checked": true,
        "checkedBy": "Safety Manager",
        "checkedDate": "2024-04-30T10:00:00.000Z",
        "notes": "All certifications verified and current"
      }
    ],
    "preliminaryResearch": null,
    "machineEquipmentSpecifications": null,
    "operatingPathAndMethod": null,
    "attachments": [],
    "authorName": "Jane Smith",
    "jobTitle": "Safety Manager",
    "createdAt": "2024-05-01T09:00:00.000Z",
    "updatedAt": "2024-05-01T09:00:00.000Z"
  }
}
```

### Error Responses

#### 400 Bad Request
- Invalid UUID format
- Missing required fields
- Invalid working category
- JSON parsing errors
- Worker count validation errors
- File naming convention violations

#### 401 Unauthorized
- Missing or invalid JWT token
- Token expired

#### 403 Forbidden
- User lacks required role permissions
- Access denied to contractor resource

#### 413 Payload Too Large
- Uploaded files exceed size limits
- Total request body too large

#### 415 Unsupported Media Type
- Invalid file formats
- Unsupported file types

#### 429 Too Many Requests
- Rate limit exceeded

#### 500 Internal Server Error
- File upload failure
- Database operation failure
- Document processing errors

---

## Business Logic

### Work Plan Document Purpose
- **Equipment Operation Planning**: Detailed plans for vehicle-based construction operations
- **Operator Qualification**: Verification and documentation of operator certifications
- **Safety Compliance**: Comprehensive safety checklists and procedures
- **Regulatory Compliance**: Meets construction safety regulations for equipment operation

### Work Plan Categories
The system supports 12 different types of vehicle/equipment operations, each with specific requirements:
- Heavy construction equipment (excavators, loaders, dump trucks)
- Specialized lifting equipment (cranes, aerial work platforms)
- Support equipment (forklifts, rollers, concrete pumps)

### Operator Management
- **Certification Tracking**: Documents operator licenses and certifications
- **Experience Validation**: Records years of experience and special qualifications
- **Settlement Status**: Tracks whether operators are confirmed for assignments
- **License Expiry**: Monitors certification expiration dates for compliance

### Safety Check System
- **Mandatory Checks**: Required safety verifications before work begins
- **Verification Tracking**: Records who performed checks and when
- **Notes System**: Additional observations and recommendations
- **Completion Status**: Tracks progress through safety requirements

### File Management
- **Structured Organization**: Files organized by type (certifications, specifications, etc.)
- **Naming Conventions**: Consistent file naming for easy identification
- **Multiple File Types**: Supports images and documents
- **Index Matching**: File indices correspond to operator/flagger array positions

---

## File Upload Constraints

### Image Files (Certifications)
- **Supported Formats**: JPEG, PNG, PDF
- **Maximum File Size**: 5MB per file
- **Maximum Count**: Up to WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH per category
- **Naming Pattern**: Must follow `[type][index]_[description]_[original_name]` format

### Document Files
- **Supported Formats**: PDF, DOC, DOCX, XLS, XLSX
- **Maximum File Size**: 10MB per file
- **Purpose**: Equipment specs, research reports, operational procedures

### General Attachments
- **Maximum Count**: DOCUMENT_ATTACHMENT_MAX_LENGTH files
- **Total Size Limit**: 50MB for all attachments
- **Purpose**: Supporting documentation and references

---

## Notes

- This endpoint requires multipart/form-data due to extensive file upload requirements
- Complex JSON structures must be properly encoded as strings in form data
- File naming conventions are critical for proper operator/certification matching
- Settlement status tracking enables progressive assignment confirmation
- Safety checklist completion is tracked for compliance auditing
- Work plan categories determine specific regulatory requirements and templates

---

## Related Operations

- `PATCH /v1/documents/contractors/:contractorUUID/work-plan-documents/vehicle-operation/:documentId` - Update work plan
- `PATCH /v1/documents/contractors/:contractorUUID/work-plan-documents/:documentId/actor-settled` - Update operator settlement status
- `GET /v1/documents/work-plan-documents/vehicle-operation/:tongPlaceUUID` - List work plan documents
- `DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId` - Delete work plan document