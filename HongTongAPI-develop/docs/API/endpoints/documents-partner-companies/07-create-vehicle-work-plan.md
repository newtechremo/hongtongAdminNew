# Create Partner Company Vehicle Operation Work Plan Document

Creates a comprehensive vehicle operation work plan document for a partner company. This document includes detailed planning for vehicle operations, operator certifications, safety checks, and operational procedures.

## Endpoint Details

- **URL**: `/v1/documents/partner-companies/{partnerCompanyUUID}/work-plan-documents/vehicle-operation`
- **Method**: `POST`
- **Content Type**: `multipart/form-data` (supports multiple file types)
- **Controller**: `DocumentsPartnerCompaniesController.createPartnerCompanyWorkPlanForVehicleOperationDocument`

## Authentication & Authorization

- **Authentication**: Bearer token required (`JWTUserGuard`)
- **Authorization**: Role-based access (`RoleGuard`)
- **Allowed Roles**:
  - **Contractor Level** (hierarchy strength: 0): `OWNER`, `CO_OWNER`, `MANAGER`
  - **Partner Company Level** (hierarchy strength: 1): `OWNER`, `CO_OWNER`, `MANAGER`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

## Request

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | string (UUID v4) | Yes | The UUID of the partner company for which the work plan will be created |

### Request Body (Form Data)

```typescript
{
  // Required Core Fields
  "tongPlaceUUID": string,           // TongPlace UUID
  "approveLineUUID": string,         // Approval workflow UUID
  "workingCategory": number,         // Work category type
  "workingName": string,            // Work name/description
  "workingPlace": string,           // Work location description
  "workerCount": number,            // Number of workers
  "startDate": string,              // Work period start (ISO 8601)
  "endDate": string,                // Work period end (ISO 8601)
  
  // Optional Fields
  "contractorUUID": string,          // Contractor UUID
  "timeZone": string,               // Client timezone
  
  // JSON String Fields
  "operators": string,              // JSON array of operator information
  "flaggers": string,              // JSON array of flagger information
  "workplaceSafetyCheckList": string, // JSON array of safety check items
  "preliminaryResearch": string,    // JSON object for preliminary research
  "machineEquipmentSpecifications": string, // JSON object for equipment specs
  "operatingPathAndMethod": string, // JSON object for operation methods
  
  // File Upload Fields
  "operator_certification_images": File[],           // Operator certification images
  "operator_certificate_of_completion_images": File[], // Operator completion certificates
  "flagger_certification_images": File[],            // Flagger certification images
  "flagger_certificate_of_completion_images": File[], // Flagger completion certificates
  "preliminary_research_files": File[],              // Preliminary research files
  "machine_equipment_specification_files": File[],   // Equipment specification files
  "operating_path_and_method_files": File[],        // Operation method files
  "attachments": File[]                             // General attachments (max 20MB total)
}
```

#### Form Data Schema

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `tongPlaceUUID` | string | Yes | Valid UUID v4 | Construction site UUID |
| `contractorUUID` | string | No | Valid UUID v4 | Contractor UUID |
| `approveLineUUID` | string | Yes | Valid UUID v4 | Approval workflow UUID |
| `workingCategory` | number | Yes | Valid category enum | Work category classification |
| `workingName` | string | Yes | Max length limit | Name/description of work |
| `workingPlace` | string | Yes | Max length limit | Location description |
| `workerCount` | number | Yes | Positive integer | Number of workers involved |
| `startDate` | string | Yes | ISO 8601 date | Work period start date |
| `endDate` | string | Yes | ISO 8601 date | Work period end date |
| `timeZone` | string | No | IANA timezone | Client timezone |
| `operators` | string | Yes | Valid JSON array | Operator details array (JSON string) |
| `flaggers` | string | Yes | Valid JSON array | Flagger details array (JSON string) |
| `workplaceSafetyCheckList` | string | Yes | Valid JSON array | Safety check items (JSON string) |
| File fields | File[] | No | File size/type validation | Various document and image files |

#### Operators Array Structure (JSON)

```typescript
[
  {
    "name": string,              // Operator name
    "certificationNumber": string, // Certification number
    "expiryDate": string,        // Certification expiry date
    "specialization": string     // Area of specialization
  }
]
```

#### Flaggers Array Structure (JSON)

```typescript
[
  {
    "name": string,              // Flagger name
    "certificationNumber": string, // Certification number
    "expiryDate": string,        // Certification expiry date
    "experience": string         // Experience level
  }
]
```

#### Workplace Safety Check List Structure (JSON)

```typescript
[
  {
    "item": string,              // Safety check item
    "isRequired": boolean,       // Whether item is mandatory
    "description": string        // Item description
  }
]
```

#### Preliminary Research Structure (JSON)

```typescript
{
  "description": string,         // Research description
  "findings": Array<string>,     // Key findings
  "recommendations": Array<string> // Recommendations
}
```

### Request Example (Form Data)

```javascript
const formData = new FormData();

// Required fields
formData.append('tongPlaceUUID', '123e4567-e89b-12d3-a456-426614174000');
formData.append('approveLineUUID', '789e4567-e89b-12d3-a456-426614174002');
formData.append('workingCategory', '1');
formData.append('workingName', '타워크레인 설치 작업');
formData.append('workingPlace', '건설현장 A구역');
formData.append('workerCount', '5');
formData.append('startDate', '2024-02-10T08:00:00.000Z');
formData.append('endDate', '2024-02-15T18:00:00.000Z');

// JSON arrays
formData.append('operators', JSON.stringify([
  {
    "name": "김운전",
    "certificationNumber": "CRANE-2024-001",
    "expiryDate": "2025-12-31T23:59:59.999Z",
    "specialization": "타워크레인"
  }
]));

formData.append('flaggers', JSON.stringify([
  {
    "name": "박유도",
    "certificationNumber": "FLAG-2024-001",
    "expiryDate": "2025-12-31T23:59:59.999Z",
    "experience": "5년"
  }
]));

formData.append('workplaceSafetyCheckList', JSON.stringify([
  {
    "item": "크레인 안전점검",
    "isRequired": true,
    "description": "작업 전 크레인 전체 안전점검 실시"
  }
]));

// File uploads
formData.append('operator_certification_images', operatorCertFile);
formData.append('attachments', generalAttachment);
```

## Response

### Success Response (200 OK)

Returns the created vehicle operation work plan document.

```typescript
{
  success: boolean,
  data: {
    workPlanDocument: {
      _id: string,                    // MongoDB document ID
      authorName: string,             // Document author
      jobTitle: string,               // Author job title
      tongPlace: TongPlaceDocument,   // Associated TongPlace
      contractor: ContractorDocument, // Associated contractor
      partnerCompany: PartnerCompanyDocument, // Associated partner company
      approvalLine: ApprovalLine,     // Approval workflow
      documentType: string,           // Document type
      workingCategory: number,        // Work category
      workingName: string,           // Work name
      workingPlace: string,          // Work location
      workerCount: number,           // Worker count
      startedAt: Date,               // Work period start
      endedAt: Date,                 // Work period end
      operators: Array<OperatorInfo>, // Operator details
      flaggers: Array<FlaggerInfo>,   // Flagger details
      workplaceSafetyCheckList: Array<SafetyCheckItem>, // Safety checks
      preliminaryResearch: PreliminaryResearch, // Research data
      machineEquipmentSpecifications: EquipmentSpecs, // Equipment details
      operatingPathAndMethod: OperationMethod, // Operation procedures
      certificationImages: {          // Certification image URLs
        operatorCertifications: Array<string>,
        operatorCompletions: Array<string>,
        flaggerCertifications: Array<string>,
        flaggerCompletions: Array<string>
      },
      documentFiles: {               // Document file URLs
        preliminaryResearchFiles: Array<string>,
        equipmentSpecificationFiles: Array<string>,
        operationMethodFiles: Array<string>
      },
      attachments: Array<FileInfo>,  // General attachments
      createdAt: Date,              // Creation timestamp
      updatedAt: Date,              // Last update timestamp
      status: string                // Document status
    }
  }
}
```

### Success Response Example

```json
{
  "success": true,
  "data": {
    "workPlanDocument": {
      "_id": "657123456789abcdef012349",
      "authorName": "이계획",
      "jobTitle": "협력사 작업반장",
      "tongPlace": {
        "uuid": "123e4567-e89b-12d3-a456-426614174000",
        "name": "서울 건설현장 A"
      },
      "contractor": {
        "uuid": "456e4567-e89b-12d3-a456-426614174001",
        "name": "대한건설"
      },
      "partnerCompany": {
        "uuid": "789e4567-e89b-12d3-a456-426614174003",
        "name": "협력건설"
      },
      "documentType": "VEHICLE_OPERATION_WORK_PLAN",
      "workingCategory": 1,
      "workingName": "타워크레인 설치 작업",
      "workingPlace": "건설현장 A구역",
      "workerCount": 5,
      "startedAt": "2024-02-10T08:00:00.000Z",
      "endedAt": "2024-02-15T18:00:00.000Z",
      "operators": [
        {
          "name": "김운전",
          "certificationNumber": "CRANE-2024-001",
          "expiryDate": "2025-12-31T23:59:59.999Z",
          "specialization": "타워크레인"
        }
      ],
      "flaggers": [
        {
          "name": "박유도",
          "certificationNumber": "FLAG-2024-001",
          "expiryDate": "2025-12-31T23:59:59.999Z",
          "experience": "5년"
        }
      ],
      "status": "PENDING_APPROVAL",
      "createdAt": "2024-02-10T09:00:00.000Z",
      "updatedAt": "2024-02-10T09:00:00.000Z"
    }
  }
}
```

### Error Responses

| Status Code | Response Type | Description |
|-------------|---------------|-------------|
| 400 | `BadRequestResponse` | Invalid parameters, file validation errors, or JSON parsing errors |
| 401 | `UnAuthorizationResponse` | Invalid or missing authentication token |
| 403 | `ForbiddenRequestResponse` | Insufficient permissions |
| 408 | - | Request timeout during file processing |
| 409 | `ConflictResponse` | Conflicting work plan for the same period |
| 429 | `TooManyRequestResponse` | Rate limiting exceeded |
| 500 | `InternalServerRequestResponse` | Internal server error |
| 503 | `ServiceUnavailableResponse` | Temporary service unavailability |

## Business Logic

1. **File Validation**: Validates file counts, sizes, and types for all upload categories
2. **Multi-File Upload**: Handles multiple file categories with different processing rules
3. **Permission Integration**: Generates job title from permission profile
4. **Entity Validation**: Validates all referenced entities (contractor, TongPlace, approval line)
5. **Document Assembly**: Creates comprehensive work plan with all components
6. **FCM Notifications**: Notifies approval line participants

## Implementation Details

### File Upload Categories

| Category | Max Files | Storage | Description |
|----------|-----------|---------|-------------|
| Operator Certifications | Varies | S3 Private | Operator certification images |
| Operator Completions | Varies | S3 Private | Operator completion certificates |
| Flagger Certifications | Varies | S3 Private | Flagger certification images |
| Flagger Completions | Varies | S3 Private | Flagger completion certificates |
| Research Files | Varies | S3 Private | Preliminary research documents |
| Equipment Specs | Varies | S3 Private | Equipment specification files |
| Operation Methods | Varies | S3 Private | Operation method documents |
| Attachments | 20MB total | S3 Private | General purpose attachments |

### Service Layer
- Uses `DocumentsService.createWorkPlanForVehicleOperationDocument()`
- Multi-category file upload processing
- Permission profile validation and job title generation

### Database Operations
- **S3**: Multi-category file storage with organized prefixes
- **MongoDB**: Comprehensive work plan document creation
- **MySQL**: Entity validation and approval line management

## Usage Examples

### JavaScript Form Data Example

```javascript
const formData = new FormData();
formData.append('tongPlaceUUID', '123e4567-e89b-12d3-a456-426614174000');
formData.append('approveLineUUID', '789e4567-e89b-12d3-a456-426614174002');
formData.append('workingCategory', '1');
formData.append('workingName', 'Vehicle Operation Work');
formData.append('operators', JSON.stringify(operatorsArray));
formData.append('operator_certification_images', certFile);
formData.append('attachments', attachmentFile);

const response = await fetch('/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/work-plan-documents/vehicle-operation', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
  },
  body: formData
});

const result = await response.json();
```

## Related Endpoints

- [Update Work Plan Document](./update-work-plan.md)
- [Add Work Plan Attachments](./add-work-plan-attachments.md)
- [Create TBM Document](./06-create-tbm-document.md)

## Notes

- Comprehensive document supporting detailed vehicle operation planning
- Multiple file categories support complete certification and documentation tracking
- JSON fields allow complex structured data within form submissions
- File upload validation ensures compliance with size and type restrictions
- Integration with approval workflows for formal review processes