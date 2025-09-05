# GET /v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}

## 1. Endpoint Overview

The Safety Education Historical Compliance API provides comprehensive tracking of safety education records that exceed specified time thresholds, enabling proactive compliance management and regulatory audit preparation. This endpoint identifies safety education documents that are overdue for updates, approaching expiration, or require renewed confirmation, supporting construction site safety managers in maintaining continuous compliance with evolving safety regulations and worker certification requirements.

**Key Features:**
- Historical safety education compliance tracking with configurable time thresholds
- Overdue safety education identification for proactive compliance management
- Latest confirmation status tracking for expired education records
- Multi-category safety education analysis with compliance gap identification
- Regulatory audit preparation with comprehensive historical data analysis
- Real-time confirmation status for aging safety education documents
- Integration with worker certification renewal processes
- Construction site-specific compliance monitoring with organizational filtering

## 2. HTTP Method & URL

```http
GET /v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}
```

**Path Parameters:**
- `monthCount` (required): Number of months threshold for identifying overdue safety education (integer, 1-24)
- `tongPlaceUUID` (required): UUID of the construction site for historical compliance analysis

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Required Permissions**: TongPlace access permissions with compliance monitoring capabilities
- **Access Control**: Users must have appropriate management permissions for historical data access
- **Organizational Filtering**: Results filtered based on user's organizational permissions

**Permission Matrix:**
| User Role | Access Level | Available Historical Data |
|-----------|--------------|---------------------------|
| TongPlace Manager | Full historical access | All overdue safety education records for the site |
| Safety Manager | Safety compliance access | All safety-related historical records with detailed status |
| Contractor Manager | Contractor-specific | Historical records from user's contractor organization |
| Partner Company Manager | Partner-specific | Historical records from user's partner company |
| Compliance Officer | Audit access | Complete historical records with compliance analysis |

## 4. Request Parameters

### Path Parameters
```typescript
{
  monthCount: number;    // Required: Integer 1-24, months threshold for overdue identification
  tongPlaceUUID: string; // Required: UUID v4, construction site for historical analysis
}
```

### Query Parameters
```typescript
{
  // Category Filtering
  educationCategory?: SAFETY_EDUCATION_CATEGORY; // Optional: Filter by specific education category
  
  // Organizational Filtering
  contractorUUID?: string;        // Optional: Filter by specific contractor (requires permissions)
  partnerCompanyUUID?: string;    // Optional: Filter by specific partner company (requires permissions)
  
  // Status Filtering  
  confirmationStatus?: 'ALL' | 'CONFIRMED' | 'UNCONFIRMED' | 'PARTIAL'; // Optional: Filter by confirmation status
  approvalStatus?: 'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'; // Optional: Filter by approval status
  
  // Date Range Filtering
  fromDate?: string;              // Optional: ISO date, earliest education date to include
  toDate?: string;                // Optional: ISO date, latest education date to include
  
  // Pagination
  page?: number;                  // Optional: Page number (default: 0)
  count?: number;                 // Optional: Items per page (default: 20, max: 100)
  
  // Response Configuration
  includeConfirmationDetails?: boolean; // Optional: Include detailed confirmation user lists
  includeComplianceAnalysis?: boolean;  // Optional: Include compliance gap analysis
  sortBy?: 'EDUCATION_DATE' | 'CREATION_DATE' | 'OVERDUE_DAYS'; // Optional: Sorting criteria
  sortOrder?: 'ASC' | 'DESC';     // Optional: Sort order (default: DESC)
}
```

### Month Count Validation
- **Range**: 1-24 months (regulatory compliance typically requires 1-12 months)
- **Common Values**:
  - `1`: Monthly compliance checking
  - `3`: Quarterly compliance analysis
  - `6`: Semi-annual compliance review  
  - `12`: Annual compliance audit
- **Business Logic**: Values align with construction industry safety regulation cycles

### Validation Rules
- `monthCount` must be integer between 1 and 24
- `tongPlaceUUID` must be valid UUID v4 format
- `contractorUUID` and `partnerCompanyUUID` cannot both be specified
- Date parameters must be valid ISO date strings
- User must have appropriate permissions for organizational filtering
- `page` and `count` must be positive integers

## 5. Request/Response Examples

### Request Example - 3-Month Overdue Analysis
```http
GET /v1/safety-educations/over-month/3/list/6ba7b810-9dad-11d1-80b4-00c04fd430c8?educationCategory=NORMAL_EDUCATION&confirmationStatus=PARTIAL&includeComplianceAnalysis=true&page=0&count=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Request Example - Contractor-Specific 6-Month Analysis
```http
GET /v1/safety-educations/over-month/6/list/6ba7b810-9dad-11d1-80b4-00c04fd430c8?contractorUUID=550e8400-e29b-41d4-a716-446655440000&approvalStatus=APPROVED&sortBy=OVERDUE_DAYS&includeConfirmationDetails=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response Example
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "overdueAnalysis": {
    "searchCriteria": {
      "monthThreshold": 3,
      "tongPlaceUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "educationCategory": "NORMAL_EDUCATION",
      "confirmationStatus": "PARTIAL",
      "analysisDate": "2024-01-20T10:30:00.000Z"
    },
    "complianceSummary": {
      "totalOverdueDocuments": 5,
      "averageOverdueDays": 125,
      "mostOverdueAge": 180,
      "leastOverdueAge": 95,
      "complianceRisk": "MODERATE",
      "recommendedActions": [
        "Schedule immediate renewal for 3 high-risk education categories",
        "Implement monthly compliance monitoring for normal education",
        "Conduct worker re-certification for overdue safety training"
      ]
    }
  },
  "overdueDocuments": [
    {
      "_id": "60f7b2c8e1b2a3d4e5f6g7h8",
      "educationCategory": "NORMAL_EDUCATION",
      "educationCategorySub": "General Construction Safety",
      "userInputEducationCategory": "Site-specific safety protocols",
      "educationDate": "2023-10-15T00:00:00.000Z",
      "overdueDetails": {
        "daysSinceEducation": 125,
        "monthsSinceEducation": 4.1,
        "complianceStatus": "OVERDUE",
        "riskLevel": "MODERATE",
        "nextActionRequired": "2024-01-25T00:00:00.000Z"
      },
      "educationTarget": "All construction workers",
      "educationInstructor": "Safety Manager Kim",
      "targetTypeOfWork": "General construction activities",
      "educationContent": "Basic construction site safety protocols and emergency procedures",
      "educationalMethods": "MIXED_METHOD",
      "placeOfEducation": "Site Conference Room",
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
      "isApproved": true,
      "approvedAt": "2023-10-15T08:30:00.000Z",
      "confirmedCount": 12,
      "unconfirmedCount": 8,
      "totalTargetCount": 20,
      "completionRate": 60.0,
      "confirmationDetails": {
        "lastConfirmationUpdate": "2023-10-15T14:30:00.000Z",
        "confirmationGap": {
          "unconfirmedUsers": 8,
          "partiallyConfirmed": true,
          "riskAssessment": "Workers may not be up-to-date with current safety protocols"
        }
      },
      "complianceGapAnalysis": {
        "regulatoryRequirement": "Monthly safety education required for general construction",
        "currentGap": "125 days overdue",
        "complianceRisk": "MODERATE",
        "recommendedAction": "Schedule immediate renewal within 5 days",
        "potentialPenalties": [
          "Regulatory fine: $2,000-$5,000",
          "Work suspension risk: Low",
          "Insurance claim complications: Possible"
        ]
      },
      "createdAt": "2023-10-15T08:00:00.000Z",
      "updatedAt": "2023-10-15T14:30:00.000Z"
    },
    {
      "_id": "60f7b2c8e1b2a3d4e5f6g7i8",
      "educationCategory": "NORMAL_EDUCATION",
      "educationCategorySub": "Equipment Safety Training",
      "educationDate": "2023-09-20T00:00:00.000Z",
      "overdueDetails": {
        "daysSinceEducation": 150,
        "monthsSinceEducation": 4.9,
        "complianceStatus": "CRITICALLY_OVERDUE",
        "riskLevel": "HIGH",
        "nextActionRequired": "IMMEDIATE"
      },
      "educationTarget": "Equipment operators and maintenance staff",
      "educationInstructor": "Technical Safety Specialist",
      "targetTypeOfWork": "Heavy equipment operation and maintenance",
      "educationContent": "Safe operation procedures for construction equipment and maintenance protocols",
      "educationalMethods": "PRACTICAL_TRAINING",
      "placeOfEducation": "Equipment Training Yard",
      "authorName": "Equipment Manager",
      "jobTitle": "Heavy Equipment Supervisor",
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "ABC Construction Co."
      },
      "tongPlace": {
        "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
        "name": "Downtown Office Complex Construction Site"
      },
      "partnerCompany": null,
      "isApproved": true,
      "approvedAt": "2023-09-20T09:00:00.000Z",
      "confirmedCount": 5,
      "unconfirmedCount": 3,
      "totalTargetCount": 8,
      "completionRate": 62.5,
      "confirmationDetails": {
        "lastConfirmationUpdate": "2023-09-20T16:00:00.000Z",
        "confirmationGap": {
          "unconfirmedUsers": 3,
          "partiallyConfirmed": true,
          "riskAssessment": "Equipment operators may lack current safety certification"
        }
      },
      "complianceGapAnalysis": {
        "regulatoryRequirement": "Quarterly equipment safety training required",
        "currentGap": "150 days overdue",
        "complianceRisk": "HIGH",
        "recommendedAction": "IMMEDIATE renewal required - stop equipment operations",
        "potentialPenalties": [
          "Regulatory fine: $5,000-$10,000",
          "Equipment operation suspension: High risk",
          "Insurance claim rejection: Likely"
        ]
      },
      "createdAt": "2023-09-20T08:30:00.000Z",
      "updatedAt": "2023-09-20T16:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 0,
    "itemsPerPage": 10,
    "totalItems": 5,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  },
  "complianceRecommendations": {
    "immediateActions": [
      "Renew equipment safety training immediately (Critical priority)",
      "Schedule general safety education within 5 days",
      "Conduct worker re-confirmation for all overdue education"
    ],
    "preventiveActions": [
      "Implement automated monthly compliance monitoring",
      "Set up 30-day advance renewal notifications",
      "Establish quarterly compliance review meetings"
    ],
    "regulatoryCompliance": {
      "nextAuditDate": "2024-03-15T00:00:00.000Z",
      "complianceStatus": "AT_RISK",
      "recommendedPreparation": "Complete all overdue renewals before March audit"
    }
  }
}
```

### Error Response Examples

**400 Bad Request - Invalid Month Count**
```json
{
  "statusCode": 400,
  "message": "monthCount must be between 1 and 24",
  "error": "Bad Request"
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

### Overdue Safety Education Identification
```typescript
// 1. Calculate cutoff date based on month threshold
const cutoffDate = moment().subtract(monthCount, 'months').startOf('day').toDate();

// 2. Build MongoDB query for overdue documents
const filter: any = {
  'tongPlace.uuid': tongPlaceUUID,
  'educationDate': { $lt: cutoffDate }
};

// Add category filtering if specified
if (educationCategory) {
  filter['educationCategory'] = educationCategory;
}

// Add organizational filtering
if (contractorUUID) {
  const hasPermission = req.decodedToken.user.permission.Contractor?.[contractorUUID];
  if (!hasPermission) {
    throw new ForbiddenException("Not Contractor User");
  }
  filter['contractor.uuid'] = contractorUUID;
}

// 3. Execute query with pagination and sorting
const sortCriteria = this.buildSortCriteria(sortBy, sortOrder);
const overdueDocuments = await this.safetyEducationModel
  .find(filter)
  .sort(sortCriteria)
  .skip(page * count)
  .limit(count)
  .exec();
```

### Compliance Risk Assessment
```typescript
// Calculate compliance risk based on overdue duration and category
const assessComplianceRisk = (document: SafetyEducationDocument) => {
  const daysSinceEducation = moment().diff(moment(document.educationDate), 'days');
  const category = document.educationCategory;
  
  // Category-specific risk thresholds
  const riskThresholds = {
    'NORMAL_EDUCATION': { moderate: 60, high: 120, critical: 180 },
    'SPECIAL_EDUCATION': { moderate: 45, high: 90, critical: 135 },
    'FALL_PREVENTION': { moderate: 30, high: 60, critical: 90 },
    'ELECTRICAL_SAFETY': { moderate: 45, high: 90, critical: 135 },
    'CHEMICAL_SAFETY': { moderate: 45, high: 90, critical: 135 },
    'FIRE_SAFETY': { moderate: 60, high: 120, critical: 180 }
  };
  
  const threshold = riskThresholds[category] || riskThresholds['NORMAL_EDUCATION'];
  
  let riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  let complianceStatus: string;
  
  if (daysSinceEducation >= threshold.critical) {
    riskLevel = 'CRITICAL';
    complianceStatus = 'CRITICALLY_OVERDUE';
  } else if (daysSinceEducation >= threshold.high) {
    riskLevel = 'HIGH';
    complianceStatus = 'SEVERELY_OVERDUE';
  } else if (daysSinceEducation >= threshold.moderate) {
    riskLevel = 'MODERATE';
    complianceStatus = 'OVERDUE';
  } else {
    riskLevel = 'LOW';
    complianceStatus = 'RECENTLY_OVERDUE';
  }
  
  return {
    daysSinceEducation,
    monthsSinceEducation: Math.round((daysSinceEducation / 30.44) * 10) / 10,
    riskLevel,
    complianceStatus,
    nextActionRequired: riskLevel === 'CRITICAL' ? 'IMMEDIATE' : 
                      moment().add(5, 'days').toISOString()
  };
};
```

### Confirmation Status Analysis
```typescript
// Analyze confirmation gaps for overdue documents
const analyzeConfirmationGaps = (documents: SafetyEducationDocument[]) => {
  const confirmationAnalysis = documents.map(doc => {
    const completionRate = (doc.confirmedCount / doc.totalTargetCount) * 100;
    
    let confirmationStatus: 'CONFIRMED' | 'UNCONFIRMED' | 'PARTIAL';
    if (completionRate >= 95) {
      confirmationStatus = 'CONFIRMED';
    } else if (completionRate <= 10) {
      confirmationStatus = 'UNCONFIRMED';
    } else {
      confirmationStatus = 'PARTIAL';
    }
    
    return {
      documentId: doc._id,
      confirmationStatus,
      completionRate,
      confirmationGap: {
        unconfirmedUsers: doc.unconfirmedCount,
        partiallyConfirmed: confirmationStatus === 'PARTIAL',
        riskAssessment: generateRiskAssessment(doc, completionRate)
      }
    };
  });
  
  return confirmationAnalysis;
};
```

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Overdue safety education analysis retrieved successfully
- **400 Bad Request**: Invalid month count or query parameters
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions for historical data access
- **404 Not Found**: TongPlace not found or not accessible
- **422 Unprocessable Entity**: Invalid date ranges or business logic violations
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Database query or analysis processing errors

### Analysis Processing Errors
1. **Invalid Time Thresholds**: Month count outside acceptable range (1-24)
2. **Date Range Validation**: Invalid or conflicting date range parameters
3. **Permission Violations**: User lacks access to historical compliance data
4. **Organizational Access Errors**: Invalid contractor or partner company permissions
5. **Data Processing Errors**: Failures in compliance risk calculation or confirmation analysis

## 8. Database Operations

### Primary Data Sources
- **MongoDB Collections**:
  - `SafetyEducation`: Main documents with date-based overdue filtering
  - `RiskAssessmentConfirmedList`: Confirmation status for compliance analysis
  - `RiskAssessmentUnConfirmedList`: Unconfirmed user tracking for gap analysis
  - `SafetyEducationMetaData`: Template compliance requirements
- **MySQL Tables**:
  - `tong_places`: Construction site information and compliance settings
  - `contractors`: Contractor compliance history and settings
  - `partner_companies`: Partner company compliance tracking

### Optimized Overdue Query Execution
```javascript
// MongoDB aggregation pipeline for overdue analysis
const pipeline = [
  // Match overdue documents
  {
    $match: {
      'tongPlace.uuid': tongPlaceUUID,
      'educationDate': { $lt: cutoffDate },
      ...additionalFilters
    }
  },
  
  // Add overdue calculation fields
  {
    $addFields: {
      daysSinceEducation: {
        $dateDiff: {
          startDate: '$educationDate',
          endDate: new Date(),
          unit: 'day'
        }
      },
      monthsSinceEducation: {
        $divide: [
          { $dateDiff: { startDate: '$educationDate', endDate: new Date(), unit: 'day' } },
          30.44
        ]
      }
    }
  },
  
  // Sort by overdue duration or other criteria
  { $sort: sortCriteria },
  
  // Pagination
  { $skip: page * count },
  { $limit: count },
  
  // Project required fields
  { $project: SAFETY_EDUCATION_OVERDUE_PROJECTION }
];

const [overdueDocuments, totalCount] = await Promise.all([
  this.safetyEducationModel.aggregate(pipeline),
  this.safetyEducationModel.countDocuments(filter)
]);
```

### Compliance Analysis Aggregation
```javascript
// Real-time compliance statistics calculation
const complianceAnalysis = await this.safetyEducationModel.aggregate([
  { $match: filter },
  {
    $group: {
      _id: null,
      totalDocuments: { $sum: 1 },
      avgOverdueDays: {
        $avg: {
          $dateDiff: {
            startDate: '$educationDate',
            endDate: new Date(),
            unit: 'day'
          }
        }
      },
      maxOverdueDays: {
        $max: {
          $dateDiff: {
            startDate: '$educationDate',
            endDate: new Date(),
            unit: 'day'
          }
        }
      },
      minOverdueDays: {
        $min: {
          $dateDiff: {
            startDate: '$educationDate',
            endDate: new Date(),
            unit: 'day'
          }
        }
      }
    }
  }
]);
```

## 9. Integration Points

### External Services
- **Compliance Management System**: Integration for regulatory compliance tracking
- **TongPlace Service**: Construction site compliance settings and requirements
- **Check Documents Service**: Real-time confirmation status calculation
- **Notification Service**: Overdue education alerts and compliance notifications
- **Reporting Service**: Historical compliance report generation

### Related APIs
- `GET /v1/safety-educations/list/{tongPlaceUUID}`: Current safety education list with status
- `GET /v1/safety-educations/tong-places/{tongPlaceUUID}/latest/one`: Latest education by category
- `PATCH /v1/safety-educations/document/{documentId}/.../confirm-list`: Update confirmations for overdue education
- `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`: Create renewal education

### Compliance Integration
- **Audit Preparation**: Historical data feeds into regulatory audit preparation
- **Certification Renewal**: Integration with worker certification renewal processes
- **Risk Management**: Compliance risk assessment integration with site safety management
- **Dashboard Analytics**: Overdue education metrics feed into safety compliance dashboards

## 10. Performance Considerations

### Query Optimization Strategies
- **Date Indexing**: Optimized compound indexes on `educationDate`, `tongPlace.uuid`, and `educationCategory`
- **Aggregation Optimization**: Efficient aggregation pipelines for overdue calculation
- **Pagination Efficiency**: Cursor-based pagination for large historical datasets
- **Cache Strategy**: Compliance analysis results cached for frequently accessed time periods

### Scalability Factors
- **Historical Data Management**: Efficient handling of large historical safety education datasets
- **Concurrent Analysis**: Parallel processing of compliance risk assessment and confirmation analysis
- **Memory Optimization**: Streaming processing for large compliance analysis operations
- **Connection Pooling**: Optimized database connections for complex historical queries

### Performance Monitoring Metrics
- **Query Execution Time**: Monitor performance of overdue analysis queries across different time thresholds
- **Aggregation Performance**: Track aggregation pipeline performance for compliance calculations
- **Cache Effectiveness**: Monitor cache hit rates for compliance analysis results
- **Memory Usage**: Track memory consumption during large historical data analysis

## 11. Security & Compliance

### Access Control Security
- **Historical Data Protection**: Strict access controls for sensitive historical compliance data
- **Multi-Layer Permission Validation**: JWT authentication plus organizational permission verification
- **Audit Trail Maintenance**: Complete logging of historical compliance data access
- **Cross-Organization Protection**: Prevention of unauthorized access to other organizations' compliance history

### Data Protection
- **Sensitive Compliance Data**: Protection of compliance risk assessments and regulatory violation data
- **Historical Record Integrity**: Immutable historical records with timestamp protection
- **Personal Information Protection**: Worker confirmation data access limited based on permissions
- **Compliance Data Retention**: Historical data maintained according to regulatory retention requirements

### Construction Safety Compliance
- **Regulatory Audit Support**: Historical compliance data supports regulatory audit preparation
- **Compliance Risk Management**: Real-time risk assessment supports proactive compliance management
- **Documentation Standards**: Historical tracking meets construction industry compliance documentation requirements
- **Worker Safety Certification**: Overdue tracking supports worker safety certification renewal processes

### Business Compliance
- **Liability Risk Management**: Historical compliance tracking protects organizations from liability
- **Insurance Compliance**: Historical safety education data supports insurance compliance verification
- **Quality Assurance**: Historical tracking ensures consistent safety training quality over time
- **Regulatory Preparation**: Compliance history analysis supports preparation for regulatory inspections

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0