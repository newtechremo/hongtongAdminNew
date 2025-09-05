# POST /v1/documents/contractors/{contractorUUID}

## Overview

Creates a contractor-specific first-time risk assessment document in the construction safety and compliance system. This endpoint is critical for establishing initial safety documentation for contractors working at construction sites.

**Endpoint**: `POST /v1/documents/contractors/{contractorUUID}`  
**Content-Type**: `application/json`  
**Authentication**: Required (JWT Bearer Token)

## Authentication & Authorization

### Authentication Guards
- **HealthStatusCheckGuard**: Verifies system health status
- **JWTUserGuard**: Validates JWT token and user authentication
- **EmergencySirenGuard**: Checks emergency system status
- **RoleGuard**: Enforces role-based access control

### Authorization Requirements
**Roles Required**: User must have one of the following roles for the specified contractor:
- `OWNER`: Full control over contractor operations
- `CO_OWNER`: Co-ownership privileges  
- `MANAGER`: Management-level access

**Role Hierarchy**: Level 0 (strictest enforcement)

## Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | UUID of the contractor for whom the risk assessment document will be created |

### Request Body

The request body uses `CreateContractorFirstRiskAssessmentDocumentBodyDto`:

#### Required Fields

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID v4) | Yes | UUID of the construction site/workplace | Valid UUID v4 format |
| `approveLineUUID` | string (UUID v4) | Yes | UUID of the approval line for document workflow | Valid UUID v4 format |
| `type` | string (enum) | Yes | Document API path type | Must be `first-risk-assessment` |
| `startDate` | string (ISO Date) | Yes | Work period start date | ISO date string format |
| `endDate` | string (ISO Date) | Yes | Work period end date | ISO date string format |
| `riskMode` | string (enum) | Yes | Risk assessment mode | `RiskLevel` or `FrequencyLevel` |
| `constructionTypes` | array | Yes | List of construction work types with risk assessments | See Construction Types Structure |

#### Optional Fields

| Field | Type | Required | Description | Default |
|-------|------|----------|-------------|---------|
| `partnerCompanyUUID` | string (UUID v4) | No | UUID of partner company (if applicable) | null |
| `timeZone` | string (enum) | No | Client timezone (IANA TZ identifier) | System default |

#### Construction Types Structure

Each construction type follows this nested structure:

```json
{
  "majorCategory": {
    "uuid": "string (UUID v4, optional)",
    "text": "string (required)",
    "subCategories": [
      {
        "uuid": "string (UUID v4, optional)",
        "text": "string (required)",
        "riskFactorCategories": [
          {
            "uuid": "string (UUID v4, optional)",
            "text": "string (required)",
            "riskCounterMeasureCategory": {
              "uuid": "string (UUID v4, optional)",
              "text": "string (required)"
            },
            "constructionStartDate": "string (ISO Date)",
            "constructionEndDate": "string (ISO Date)",
            "riskLevel": "HIGH | MEDIUM | LOW"
          }
        ]
      }
    ]
  }
}
```

### Example Request

```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174001",
  "approveLineUUID": "123e4567-e89b-12d3-a456-426614174002",
  "type": "first-risk-assessment",
  "startDate": "2024-01-15T00:00:00.000Z",
  "endDate": "2024-12-31T23:59:59.999Z",
  "riskMode": "RiskLevel",
  "timeZone": "Asia/Seoul",
  "constructionTypes": [
    {
      "majorCategory": {
        "text": "Excavation Work",
        "subCategories": [
          {
            "text": "Deep Excavation",
            "riskFactorCategories": [
              {
                "text": "Soil Collapse Risk",
                "riskCounterMeasureCategory": {
                  "text": "Install temporary shoring and continuous monitoring"
                },
                "constructionStartDate": "2024-01-15T00:00:00.000Z",
                "constructionEndDate": "2024-02-15T00:00:00.000Z",
                "riskLevel": "HIGH"
              }
            ]
          }
        ]
      }
    }
  ]
}
```

## Response Format

### Success Response (201 Created)

```json
{
  "firstAssessmentDocument": {
    "_id": "507f1f77bcf86cd799439011",
    "kind": "FirstRiskAssessmentDocuments",
    "documentType": "FIRST_TIME",
    "riskLevelMode": "RiskLevel",
    "authorName": "John Smith",
    "jobTitle": "Safety Manager",
    "isSingleTongPlaceDocument": false,
    "tongPlace": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Seoul Construction Site A",
      "address": "123 Construction St, Seoul"
    },
    "contractor": {
      "_id": "507f1f77bcf86cd799439013",
      "companyName": "ABC Construction Co.",
      "businessNumber": "123-45-67890"
    },
    "approvalLine": {
      "uuid": "123e4567-e89b-12d3-a456-426614174002",
      "name": "Standard Approval Line"
    },
    "partnerCompany": {
      "_id": "507f1f77bcf86cd799439014",
      "companyName": "XYZ Partners Ltd."
    },
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "Excavation Work",
          "subCategories": [...]
        }
      }
    ],
    "startedAt": "2024-01-15T00:00:00.000Z",
    "endedAt": "2024-12-31T23:59:59.999Z",
    "createdAt": "2024-01-10T10:30:00.000Z",
    "updatedAt": "2024-01-10T10:30:00.000Z"
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "details": [
    {
      "field": "contractorUUID",
      "message": "contractorUUID must be a valid UUID"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for contractor access",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

### 1. Request Validation
- Validates UUID format for `contractorUUID` path parameter
- Validates request body against `CreateContractorFirstRiskAssessmentDocumentBodyDto`
- Checks required fields and data types
- Validates construction types structure and nested objects

### 2. Authentication & Authorization
- Verifies JWT token authenticity and expiration
- Extracts user information from token
- Checks user's role permissions for the specified contractor
- Validates hierarchical access rights

### 3. Entity Validation
- **Contractor Lookup**: Validates contractor exists and is accessible
- **TongPlace Validation**: Ensures construction site exists and is active
- **Partner Company Check**: Validates partner company if specified
- **Approval Line Verification**: Confirms approval line exists for the site

### 4. Document Creation Process
- Creates new `FirstRiskAssessmentDocument` in MongoDB
- Sets document metadata (author, creation date, type)
- Processes construction types and risk assessments
- Establishes relationships between entities
- Assigns document to approval workflow

### 5. Confirmation List Initialization
- Automatically creates risk assessment confirmation lists
- Initializes with attendance history from the construction site
- Sets up confirmation/rejection workflow for stakeholders
- Links document to existing attendance records

### 6. Transaction Management
- All operations executed within database transaction
- Ensures data consistency across MySQL and MongoDB operations
- Rollback capability if any step fails
- Maintains referential integrity

## Document Types & Risk Assessment

### Risk Assessment Modes
- **RiskLevel**: Standard risk level assessment (HIGH/MEDIUM/LOW)
- **FrequencyLevel**: Frequency-based risk assessment approach

### Construction Work Categories
The system supports various construction work types including:
- Excavation and earthwork
- Structural work
- Mechanical installation
- Electrical work
- Finishing work
- Demolition
- Heavy equipment operation

### Risk Assessment Components
Each risk assessment includes:
- **Major Category**: Primary work classification
- **Sub Categories**: Detailed work breakdown
- **Risk Factors**: Specific hazards identified
- **Risk Counter Measures**: Mitigation strategies
- **Risk Levels**: Severity assessment (HIGH/MEDIUM/LOW)
- **Construction Periods**: Specific date ranges for each risk

## Compliance & Safety Standards

### Regulatory Compliance
- Adheres to Korean construction safety regulations
- Follows Occupational Safety and Health Act requirements
- Implements mandatory risk assessment documentation
- Supports regulatory audit requirements

### Safety Documentation
- Creates legally compliant safety documents
- Establishes formal approval workflows
- Maintains audit trails for all document changes
- Supports regulatory reporting requirements

### Quality Assurance
- Validates all input data for completeness
- Ensures proper document versioning
- Maintains data integrity across systems
- Supports document lifecycle management

## Integration Points

### Database Operations
- **MySQL**: Stores entity relationships and approval lines
- **MongoDB**: Stores document content and risk assessments
- **Redis**: Caches frequently accessed data and sessions

### File Management
- **AWS S3**: Document storage and archival (when applicable)
- **CloudFront**: Content delivery for document access
- **File Permission Profiles**: Role-based file access control

### Notification System
- **FCM**: Push notifications for document status changes
- **Email Notifications**: Approval workflow notifications
- **Real-time Updates**: WebSocket-based status updates

## Performance Considerations

### Optimization Features
- Database connection pooling for improved performance
- Transaction timeout handling for long-running operations
- Efficient query patterns for large datasets
- Caching strategies for frequently accessed data

### Scalability
- Horizontal scaling support through microservice architecture
- Load balancing for high-traffic scenarios
- Database sharding capabilities for large document volumes
- Queue-based processing for background operations

## Security Features

### Data Protection
- JWT-based authentication with expiration handling
- Role-based access control with hierarchical permissions
- Encrypted data transmission (HTTPS)
- Secure file storage with access controls

### Audit & Compliance
- Complete audit trails for document creation and modifications
- User activity logging for security monitoring
- Compliance with data protection regulations
- Regular security assessments and updates

## Usage Examples

### cURL Example
```bash
curl -X POST "https://api.example.com/v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approveLineUUID": "123e4567-e89b-12d3-a456-426614174002",
    "type": "first-risk-assessment",
    "startDate": "2024-01-15T00:00:00.000Z",
    "endDate": "2024-12-31T23:59:59.999Z",
    "riskMode": "RiskLevel",
    "constructionTypes": [...]
  }'
```

### JavaScript/TypeScript Example
```typescript
import axios from 'axios';

const createContractorDocument = async (contractorUUID: string, documentData: any) => {
  try {
    const response = await axios.post(
      `/v1/documents/contractors/${contractorUUID}`,
      documentData,
      {
        headers: {
          'Authorization': `Bearer ${jwtToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return response.data.firstAssessmentDocument;
  } catch (error) {
    console.error('Document creation failed:', error.response?.data);
    throw error;
  }
};
```

## Related Endpoints

### Document Management
- `GET /v1/documents/contractors/{contractorUUID}` - List contractor documents
- `PUT /v1/documents/contractors/{contractorUUID}/{documentId}` - Update document
- `DELETE /v1/documents/contractors/{contractorUUID}/{documentId}` - Delete document

### Risk Assessment Variants
- `POST /v1/documents/contractors/{contractorUUID}/regular-risk-assessments` - Regular assessment
- `POST /v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level` - Occasional assessment
- `POST /v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency` - Frequency-based assessment

### Additional Document Types
- `POST /v1/documents/contractors/{contractorUUID}/tbm-assessments` - TBM (Toolbox Meeting) documents
- `POST /v1/documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation` - Work plan documents
- `POST /v1/documents/contractors/{contractorUUID}/risk-assessment-meeting-record-documents` - Meeting records

## Support & Troubleshooting

### Common Issues
1. **UUID Format Errors**: Ensure all UUIDs are valid v4 format
2. **Authorization Failures**: Verify user has appropriate role permissions
3. **Validation Errors**: Check all required fields are provided with correct data types
4. **Date Format Issues**: Use ISO 8601 date string format
5. **Construction Type Structure**: Ensure proper nesting of categories and risk factors

### Best Practices
- Always validate input data before making API calls
- Implement proper error handling for all response codes
- Use appropriate timezone settings for accurate date handling
- Maintain consistent document versioning across updates
- Follow security best practices for JWT token management

---

**Note**: This endpoint is critical for construction safety compliance and regulatory requirements. Ensure proper testing and validation in development environments before production deployment.