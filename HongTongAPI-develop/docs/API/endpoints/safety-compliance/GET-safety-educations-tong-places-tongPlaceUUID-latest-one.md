# GET /v1/safety-educations/tong-places/{tongPlaceUUID}/latest/one

## 1. Endpoint Overview

The Latest Safety Education Query API provides access to the most recent safety education document for a specific education category within a construction site. This endpoint enables contractors to quickly retrieve the latest safety education records for compliance verification, progress tracking, and regulatory audit preparation. It supports category-specific filtering and includes comprehensive confirmation status information for real-time safety compliance monitoring.

**Key Features:**
- Latest safety education retrieval by specific education category
- Real-time confirmation status with confirmed/unconfirmed user counts
- Category-specific filtering for targeted safety education tracking
- Integration with attendance systems for completion verification
- Comprehensive safety education metadata and approval status
- Mobile-optimized responses for field operations and inspections
- Support for regulatory compliance verification and audit preparation
- Contractor-specific access control with proper permission validation

## 2. HTTP Method & URL

```http
GET /v1/safety-educations/tong-places/{tongPlaceUUID}/latest/one
```

**Path Parameters:**
- `tongPlaceUUID` (required): UUID of the construction site to query for latest safety education

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Access Control**: Users must have access permissions to the specified TongPlace
- **Resource Validation**: System validates TongPlace access rights and safety education visibility
- **Multi-Organization Support**: Supports both contractor and partner company access patterns

**Permission Matrix:**
| User Role | Access Level | Available Data |
|-----------|--------------|----------------|
| TongPlace Manager | Full access | All safety education records for the site |
| Contractor User | Contractor-specific | Safety education records from user's contractor |
| Partner Company User | Partner-specific | Safety education records from user's partner company |
| Site Supervisor | Limited access | Recent safety education records within supervision scope |

## 4. Request Parameters

### Path Parameters
```typescript
{
  tongPlaceUUID: string; // UUID v4, construction site for latest safety education query
}
```

### Query Parameters
```typescript
{
  // Education Category Filtering
  educationCategory: SAFETY_EDUCATION_CATEGORY; // Required: Specific education category to find latest record
  
  // Optional Filtering
  contractorUUID?: string;        // Optional: Filter by specific contractor (requires contractor permissions)
  partnerCompanyUUID?: string;    // Optional: Filter by specific partner company (requires partner permissions)
  includeApprovalDetails?: boolean; // Optional: Include detailed approval line information (default: false)
  includeConfirmationDetails?: boolean; // Optional: Include detailed confirmation user lists (default: false)
}
```

### Education Category Options
- `NORMAL_EDUCATION`: Standard construction safety education
- `SPECIAL_EDUCATION`: High-risk activity safety education
- `FALL_PREVENTION`: Fall prevention and height safety
- `FIRE_SAFETY`: Fire prevention and emergency procedures
- `ELECTRICAL_SAFETY`: Electrical hazard awareness
- `CHEMICAL_SAFETY`: Hazardous material handling
- `ETC`: Other safety education categories

### Validation Rules
- `tongPlaceUUID` must be valid UUID v4 format
- `educationCategory` is required and must be valid enum value
- `contractorUUID` and `partnerCompanyUUID` cannot both be specified
- User must have appropriate permissions for the specified organization filter
- TongPlace must exist and be accessible to the requesting user

## 5. Request/Response Examples

### Request Example - Latest Normal Education
```http
GET /v1/safety-educations/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8/latest/one?educationCategory=NORMAL_EDUCATION&includeConfirmationDetails=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Request Example - Latest Special Education for Contractor
```http
GET /v1/safety-educations/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8/latest/one?educationCategory=SPECIAL_EDUCATION&contractorUUID=550e8400-e29b-41d4-a716-446655440000&includeApprovalDetails=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response Example
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "safetyEducation": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7h8",
    "educationCategory": "NORMAL_EDUCATION",
    "educationCategorySub": "General Construction Safety",
    "userInputEducationCategory": "Site-specific fall prevention training",
    "educationDate": "2024-01-20T00:00:00.000Z",
    "educationTimes": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7h9",
        "startedAt": "2024-01-20T09:00:00.000Z",
        "endedAt": "2024-01-20T10:00:00.000Z"
      },
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7ha",
        "startedAt": "2024-01-20T14:00:00.000Z",
        "endedAt": "2024-01-20T15:00:00.000Z"
      }
    ],
    "educationTarget": "All construction workers and supervisors",
    "educationInstructor": "Safety Manager Kim Min-soo",
    "targetTypeOfWork": "General construction and scaffolding work",
    "educationContent": "Comprehensive safety education covering construction site hazards, personal protective equipment usage, emergency procedures, and fall prevention techniques specific to this construction site.",
    "educationalMethods": "MIXED_METHOD",
    "placeOfEducation": "Site Office Conference Room",
    "authorName": "Site Manager Lee",
    "jobTitle": "Construction Site Manager",
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "name": "ABC Construction Co."
    },
    "tongPlace": {
      "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "name": "Downtown Office Complex Construction Site"
    },
    "partnerCompany": null,
    "approvalLine": {
      "_id": "60f7b2c8e1b2a3d4e5f6g7hb",
      "tongPlaceUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
      "approvalItemList": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7hc",
          "name": "Safety Director Park",
          "profileUUID": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
          "approvalState": true,
          "approvedAt": "2024-01-20T08:30:00.000Z"
        }
      ]
    },
    "isApproved": true,
    "approvedAt": "2024-01-20T08:30:00.000Z",
    "safetyEducationImages": [
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/training-session-1.jpg",
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-equipment-demo.jpg"
    ],
    "attachments": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hd",
        "originalName": "safety-manual-v2.pdf",
        "fileName": "safety-manual-v2-20240120-090000.pdf",
        "url": "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-manual-v2-20240120-090000.pdf",
        "sizeInBytes": 2048576,
        "mimeType": "application/pdf"
      }
    ],
    "notes": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7he",
        "authorUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
        "text": "Special emphasis on fall prevention due to high-rise construction activities"
      }
    ],
    "safetyEducationMetaData": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hf",
        "uuid": "safety-template-001",
        "title": "Basic Construction Site Safety",
        "description": "Fundamental safety principles for construction sites",
        "sortingIndex": 1
      }
    ],
    "createdAt": "2024-01-20T08:00:00.000Z",
    "updatedAt": "2024-01-20T10:30:00.000Z",
    "confirmedCount": 15,
    "unconfirmedCount": 3,
    "totalTargetCount": 18,
    "completionRate": 83.33,
    "lastConfirmationUpdate": "2024-01-20T10:30:00.000Z"
  },
  "confirmationDetails": {
    "confirmedUsers": [
      {
        "userUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
        "userName": "Kim Min-soo",
        "jobTitle": "Safety Manager",
        "confirmedAt": "2024-01-20T10:15:00.000Z",
        "confirmationMethod": "DIGITAL",
        "confirmedBy": "6ba7b820-9dad-11d1-80b4-00c04fd430c8"
      },
      {
        "userUUID": "6ba7b815-9dad-11d1-80b4-00c04fd430c8",
        "userName": "Lee Su-jin",
        "jobTitle": "Site Supervisor",
        "confirmedAt": "2024-01-20T10:20:00.000Z",
        "confirmationMethod": "MANUAL",
        "confirmedBy": "6ba7b820-9dad-11d1-80b4-00c04fd430c8"
      }
    ],
    "unconfirmedUsers": [
      {
        "userUUID": "6ba7b816-9dad-11d1-80b4-00c04fd430c8",
        "userName": "Park Dong-hyun",
        "jobTitle": "Construction Worker",
        "reason": "Absent during training session"
      },
      {
        "userUUID": "6ba7b817-9dad-11d1-80b4-00c04fd430c8",
        "userName": "Choi Jung-woo",
        "jobTitle": "Equipment Operator",
        "reason": "Left early, incomplete training"
      }
    ]
  },
  "complianceStatus": {
    "isCompliant": true,
    "lastEducationAge": 5,
    "nextRequiredEducation": "2024-02-20T00:00:00.000Z",
    "regulatoryRequirements": {
      "standardCode": "KOSHA-GUIDE-C-02-2024",
      "description": "Korea Occupational Safety and Health Agency General Safety Guidelines",
      "requiredFrequency": "MONTHLY",
      "lastComplianceCheck": "2024-01-20T10:30:00.000Z"
    }
  }
}
```

### Success Response Example - No Records Found
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "safetyEducation": null,
  "message": "No safety education records found for category SPECIAL_EDUCATION in the specified TongPlace",
  "searchCriteria": {
    "tongPlaceUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "educationCategory": "SPECIAL_EDUCATION",
    "searchDate": "2024-01-20T10:30:00.000Z"
  },
  "recommendations": [
    "Consider creating a new SPECIAL_EDUCATION safety education document",
    "Check if safety education records exist for other categories",
    "Verify that all required safety education has been conducted"
  ]
}
```

### Error Response Examples

**400 Bad Request - Missing Education Category**
```json
{
  "statusCode": 400,
  "message": "educationCategory query parameter is required",
  "error": "Bad Request"
}
```

**403 Forbidden - Insufficient Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST not allowed access this resource data",
  "error": "Forbidden"
}
```

**404 Not Found - TongPlace Not Found**
```json
{
  "statusCode": 404,
  "message": "TongPlace not found or not accessible",
  "error": "Not Found"
}
```

## 6. Business Logic

### Latest Safety Education Query Logic
```typescript
// 1. Permission and resource validation
const tongPlace = await this.tongPlaceService.findOne(tongPlaceUUID);
if (!tongPlace) {
  throw new NotFoundException("TongPlace not found");
}

// 2. Build MongoDB query based on filters
const filter: any = {
  'tongPlace.uuid': tongPlaceUUID,
  'educationCategory': educationCategory
};

// Add organizational filtering if specified
if (contractorUUID) {
  // Validate contractor permissions
  const hasPermission = req.decodedToken.user.permission.Contractor?.[contractorUUID];
  if (!hasPermission) {
    throw new ForbiddenException("Not Contractor User");
  }
  filter['contractor.uuid'] = contractorUUID;
}

if (partnerCompanyUUID) {
  // Validate partner company permissions  
  const hasPermission = req.decodedToken.user.permission.PartnerCompany?.[partnerCompanyUUID];
  if (!hasPermission) {
    throw new ForbiddenException("Not Partner Company User");
  }
  filter['partnerCompany.uuid'] = partnerCompanyUUID;
}

// 3. Execute query with latest record sorting
const latestSafetyEducation = await this.safetyEducationModel
  .findOne(filter)
  .sort({ educationDate: -1, createdAt: -1 })
  .exec();
```

### Confirmation Status Integration
```typescript
// Real-time confirmation status calculation
if (latestSafetyEducation) {
  const confirmationData = await this.checkDocumentsService
    .findMappedSafetyEducationUnConfirmedAndConfirmedCountList([{
      document: latestSafetyEducation._id.toHexString(),
      checkWorkingDate: moment.tz(latestSafetyEducation.educationDate, tongPlace.timeZoneLocale)
        .startOf('day').toDate()
    }]);

  // Merge confirmation counts with safety education data
  const confirmationInfo = confirmationData[0];
  latestSafetyEducation.confirmedCount = confirmationInfo.confirmedCount;
  latestSafetyEducation.unconfirmedCount = confirmationInfo.unconfirmedCount;
  latestSafetyEducation.totalTargetCount = confirmationInfo.totalTargetCount;
  latestSafetyEducation.completionRate = 
    (confirmationInfo.confirmedCount / confirmationInfo.totalTargetCount) * 100;
}
```

### Category-Specific Processing
- **Normal Education**: Standard safety education with basic compliance requirements
- **Special Education**: High-risk activity education with enhanced tracking and template integration
- **Fall Prevention**: Height safety education with specific regulatory requirements
- **Hazard-Specific Categories**: Electrical, chemical, and fire safety with specialized compliance tracking

### Compliance Status Calculation
```typescript
// Calculate compliance status based on education age and requirements
const calculateComplianceStatus = (safetyEducation: SafetyEducationDocument) => {
  const educationAge = moment().diff(moment(safetyEducation.educationDate), 'days');
  const category = safetyEducation.educationCategory;
  
  // Get regulatory requirements for category
  const requirements = this.safetyEducationMetaDataService.getRequirements(category);
  const maxAge = this.getMaxEducationAge(category); // e.g., 30 days for normal, 90 for special
  
  const isCompliant = educationAge <= maxAge && safetyEducation.isApproved;
  const nextRequired = moment(safetyEducation.educationDate).add(maxAge, 'days').toDate();
  
  return {
    isCompliant,
    lastEducationAge: educationAge,
    nextRequiredEducation: nextRequired,
    regulatoryRequirements: requirements
  };
};
```

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Latest safety education retrieved successfully (may be null if no records found)
- **400 Bad Request**: Missing required parameters or invalid education category
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions for TongPlace or organizational access
- **404 Not Found**: TongPlace not found or not accessible
- **422 Unprocessable Entity**: Invalid query parameters or business logic violations
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Database query or processing errors

### Query Processing Errors
1. **Invalid Education Category**: Specified category not in valid enum values
2. **TongPlace Access Denied**: User lacks permissions to access specified construction site
3. **Organizational Permission Errors**: User lacks contractor or partner company permissions
4. **Parameter Conflicts**: Both contractor and partner company UUIDs specified
5. **Database Query Errors**: MongoDB query execution failures

## 8. Database Operations

### Primary Data Sources
- **MongoDB Collections**:
  - `SafetyEducation`: Main safety education documents with comprehensive filtering
  - `RiskAssessmentConfirmedList`: Real-time confirmation status data
  - `RiskAssessmentUnConfirmedList`: Unconfirmed user tracking
  - `SafetyEducationMetaData`: Template and compliance requirement data
- **MySQL Tables**:
  - `tong_places`: Construction site information and timezone settings
  - `contractors`: Contractor organization information
  - `partner_companies`: Partner company organization information

### Optimized Query Execution
```javascript
// MongoDB aggregation pipeline for latest safety education with confirmation data
const pipeline = [
  // Match filters
  { $match: filter },
  
  // Sort by latest first
  { $sort: { educationDate: -1, createdAt: -1 } },
  
  // Get only the latest record
  { $limit: 1 },
  
  // Project required fields
  { $project: SAFETY_EDUCATION_DETAIL_PROJECTION },
  
  // Optional: Add approval line details
  ...(includeApprovalDetails ? [
    {
      $lookup: {
        from: 'approval_lines',
        localField: 'approvalLine._id',
        foreignField: '_id',
        as: 'approvalLineDetails'
      }
    }
  ] : [])
];

const result = await this.safetyEducationModel.aggregate(pipeline);
const latestEducation = result[0] || null;
```

### Confirmation Data Integration
```javascript
// Real-time confirmation status integration
const addConfirmationData = async (safetyEducation) => {
  if (!safetyEducation) return null;

  const confirmationMap = await this.checkDocumentsService
    .findMappedSafetyEducationUnConfirmedAndConfirmedCountList([{
      document: safetyEducation._id.toHexString(),
      checkWorkingDate: moment.tz(safetyEducation.educationDate, tongPlace.timeZoneLocale)
        .startOf('day').toDate()
    }]);

  const confirmationData = confirmationMap[0];
  return {
    ...safetyEducation,
    confirmedCount: confirmationData.confirmedCount,
    unconfirmedCount: confirmationData.unconfirmedCount,
    totalTargetCount: confirmationData.totalTargetCount,
    completionRate: (confirmationData.confirmedCount / confirmationData.totalTargetCount) * 100
  };
};
```

## 9. Integration Points

### External Services
- **TongPlace Service**: Construction site information and timezone handling
- **Check Documents Service**: Real-time confirmation status calculation
- **Permission Service**: User permission validation for organizational access
- **Safety Education Metadata Service**: Template and compliance requirement data
- **Notification Service**: Latest education status notifications

### Related APIs
- `GET /v1/safety-educations/list/{tongPlaceUUID}`: List all safety education records with filtering
- `GET /v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}`: Get detailed safety education information
- `GET /v1/safety-educations/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/latest/one`: Partner company latest education
- `GET /v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}`: Historical safety education tracking

### Mobile Integration
- **Offline Support**: Latest education data cached for offline mobile access
- **Real-time Updates**: Push notifications for new safety education completion requirements
- **Field Operations**: Quick access to latest education requirements for on-site workers
- **Compliance Checking**: Mobile compliance verification using latest education data

## 10. Performance Considerations

### Query Optimization Strategies
- **MongoDB Indexing**: Compound indexes on `tongPlace.uuid`, `educationCategory`, `educationDate`, and `createdAt`
- **Projection Optimization**: Limited field projection for faster response times
- **Cache Implementation**: Latest education results cached for frequently accessed categories
- **Connection Pooling**: Efficient database connection management

### Scalability Factors
- **Query Limitation**: Single record retrieval minimizes data transfer and processing time
- **Aggregation Optimization**: Efficient aggregation pipeline for complex filtering requirements
- **Memory Management**: Minimal memory footprint for single record operations
- **Cache Strategy**: Category-specific caching for improved response times

### Performance Monitoring Metrics
- **Query Response Time**: Monitor query execution time across different categories
- **Cache Hit Rate**: Track cache effectiveness for latest education queries
- **Database Connection Usage**: Monitor connection pool utilization
- **Confirmation Data Integration Time**: Track performance of real-time confirmation calculations

## 11. Security & Compliance

### Access Control Security
- **Multi-Layer Permission Validation**: JWT authentication plus organization-specific permission checks
- **Resource Boundary Enforcement**: Strict validation of TongPlace access rights
- **Organizational Data Isolation**: Clear separation between contractor and partner company data
- **Query Parameter Validation**: Comprehensive input validation to prevent injection attacks

### Data Protection
- **Sensitive Information Filtering**: Appropriate data filtering based on user permissions
- **File URL Security**: Pre-signed URLs for secure attachment and image access
- **Audit Trail Maintenance**: Complete logging of latest education access patterns
- **Personal Data Protection**: User information access limited based on permissions

### Construction Safety Compliance
- **Regulatory Alignment**: Latest education retrieval supports regulatory compliance verification
- **Real-time Compliance Status**: Current compliance status calculation for audit purposes
- **Category-Specific Requirements**: Education category compliance aligned with industry standards
- **Documentation Standards**: Retrieved data meets construction industry documentation requirements

### Business Compliance
- **Safety Training Verification**: Latest education data supports safety training verification processes
- **Liability Protection**: Current safety education status protects organizations from liability
- **Insurance Requirements**: Latest education information supports insurance compliance verification
- **Quality Assurance**: Access to latest education ensures up-to-date safety training compliance

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0