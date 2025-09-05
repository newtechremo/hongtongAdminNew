# Search TongPlace Risk Factor Categories

Retrieves all risk factor categories for a specific TongPlace with their associated counter-measures. This endpoint provides detailed information about specific risks and their mitigation strategies.

## Endpoint

```
GET /documents/tong-places/:tongPlaceUUID/risk-categories/risk-factor
```

## Description

This endpoint retrieves all risk factor categories configured for a specific TongPlace, including their associated counter-measures and hierarchical context. Risk factors represent specific hazards or risks that can occur during construction activities, each paired with appropriate counter-measures or mitigation strategies. This information is crucial for detailed risk assessment creation and safety planning.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace to retrieve risk factor categories from |

## Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `majorCategoryUUID` | string (UUID) | No | Filter by specific major category |
| `subCategoryUUID` | string (UUID) | No | Filter by specific sub-category |
| `includeDeleted` | boolean | No | Include soft-deleted risk factors (default: false) |
| `search` | string | No | Search term for risk factor text |
| `sortBy` | string | No | Sort order: 'name', 'createdAt', 'category' (default: 'category') |
| `sortOrder` | string | No | Sort direction: 'asc' or 'desc' (default: 'asc') |
| `page` | number | No | Page number for pagination (default: 1) |
| `limit` | number | No | Items per page (default: 50, max: 200) |

## Request Body

This endpoint does not require a request body.

## Response

### Success Response (200)

```typescript
{
  riskFactorCategories: Array<{
    _id: string;                          // MongoDB document ID
    uuid: string;                         // Risk factor UUID
    text: string;                         // Risk factor description
    subCategoryUUID: string;              // Parent sub-category UUID
    majorCategoryUUID: string;            // Parent major category UUID
    tongPlaceUUID: string;                // Associated TongPlace UUID
    counterMeasureCategory: {             // Associated counter-measure
      _id: string;                        // Counter-measure MongoDB ID
      uuid: string;                       // Counter-measure UUID
      text: string;                       // Counter-measure description
      riskFactorUUID: string;             // Associated risk factor UUID
      createdAt: string;                  // Counter-measure creation time
      updatedAt: string;                  // Counter-measure last update
      deletedAt?: string;                 // Soft delete timestamp
    };
    hierarchyContext: {                   // Hierarchical context information
      majorCategory: {
        _id: string;                      // Major category MongoDB ID
        uuid: string;                     // Major category UUID
        text: string;                     // Major category name
      };
      subCategory: {
        _id: string;                      // Sub-category MongoDB ID
        uuid: string;                     // Sub-category UUID
        text: string;                     // Sub-category name
      };
      fullPath: string;                   // Full hierarchical path (e.g., "Structural Work > Foundation > Excavation Risks")
    };
    usageStatistics: {                    // Usage statistics for this risk factor
      documentsCount: number;             // Number of documents using this risk factor
      assessmentsCount: number;           // Number of risk assessments using this risk factor
      lastUsedAt?: string;                // Last usage in risk assessment
      avgRiskLevel?: string;              // Average risk level assigned (if applicable)
      commonRiskLevels: Array<{           // Common risk level assignments
        level: string;                    // Risk level (HIGH, MEDIUM, LOW)
        count: number;                    // Number of times assigned this level
      }>;
    };
    createdBy: {                          // Creator information
      userUUID: string;                   // Creator user UUID
      name: string;                       // Creator name
      jobTitle?: string;                  // Creator job title
    };
    createdAt: string;                    // Risk factor creation time
    updatedAt: string;                    // Risk factor last update
    deletedAt?: string;                   // Soft delete timestamp
  }>;
  pagination: {                           // Pagination information
    currentPage: number;                  // Current page number
    totalPages: number;                   // Total number of pages
    totalItems: number;                   // Total number of risk factors
    itemsPerPage: number;                 // Items per page
    hasNext: boolean;                     // Whether next page exists
    hasPrevious: boolean;                 // Whether previous page exists
  };
  filters: {                              // Applied filters
    majorCategoryUUID?: string;           // Major category filter
    subCategoryUUID?: string;             // Sub-category filter
    search?: string;                      // Search term filter
    includeDeleted: boolean;              // Deleted items inclusion
  };
  metadata: {                             // Response metadata
    totalRiskFactors: number;             // Total risk factors in TongPlace
    totalCounterMeasures: number;         // Total counter-measures
    tongPlace: {                          // TongPlace information
      uuid: string;                       // TongPlace UUID
      name: string;                       // TongPlace name
    };
    lastUpdated: string;                  // Last risk factor update time
    searchPerformed: boolean;             // Whether search was performed
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid search parameters",
  "error": "Bad Request",
  "details": [
    "Invalid tongPlaceUUID format",
    "Invalid pagination parameters",
    "Invalid filter UUID format"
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
  "message": "Insufficient permissions to view risk factor categories",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "TongPlace not found",
  "error": "Not Found"
}
```

## Business Rules

### Access and Filtering
1. **Permission Validation**: User must have access to the specified TongPlace
2. **Active Data**: Only active risk factors returned by default
3. **Hierarchy Validation**: Category filters must exist within the TongPlace
4. **Search Functionality**: Text search across risk factor descriptions

### Pagination and Limits
1. **Default Pagination**: 50 items per page by default
2. **Maximum Limit**: Maximum 200 items per page to prevent performance issues
3. **Performance Optimization**: Large result sets automatically paginated
4. **Consistent Ordering**: Consistent sorting across paginated requests

### Data Completeness
1. **Counter-Measure Pairing**: Each risk factor includes its counter-measure
2. **Hierarchical Context**: Complete hierarchy path provided for each risk factor
3. **Usage Statistics**: Real usage data for risk planning and optimization
4. **Temporal Information**: Creation and update timestamps for audit trails

## Integration Points

### Risk Assessment Creation
- **Risk Selection**: Provides specific risks for assessment document creation
- **Counter-Measure Suggestions**: Automatic counter-measure suggestions based on selected risks
- **Context Awareness**: Hierarchical context helps in risk categorization

### Safety Planning
- **Hazard Identification**: Complete list of identified hazards for the construction site
- **Mitigation Planning**: Associated counter-measures for safety planning
- **Risk Prioritization**: Usage statistics help prioritize risk management efforts

### Analytics and Reporting
- **Risk Trend Analysis**: Historical usage data for risk trend analysis
- **Effectiveness Monitoring**: Track effectiveness of risk identification and mitigation
- **Compliance Reporting**: Comprehensive risk data for regulatory compliance

## Usage Examples

### Get All Risk Factors with Pagination

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/risk-factor" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Filter by Major Category

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/risk-factor?majorCategoryUUID=987fcdeb-51a2-43d7-8912-123456789abc" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Search for Specific Risk Factors

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/risk-factor?search=excavation&limit=20" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Get Risk Factors with Usage Statistics

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/risk-factor?sortBy=name&page=2&limit=25" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Filter by Sub-Category

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/risk-factor?subCategoryUUID=456e789f-01a2-34b5-6789-cdef01234567&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

## Notes

### Understanding Risk Factor Data

#### Risk Factor Structure
Each risk factor represents a specific hazard or risk scenario:
- **Description**: Clear, actionable description of the risk
- **Context**: Hierarchical placement within major and sub-categories
- **Counter-Measure**: Specific mitigation strategy for the risk
- **Usage History**: How the risk factor has been used in assessments

#### Counter-Measure Pairing
Every risk factor has an associated counter-measure:
- **1:1 Relationship**: Each risk factor has exactly one primary counter-measure
- **Mitigation Strategy**: Specific actions to reduce or eliminate the risk
- **Implementation Guidance**: Practical guidance for risk mitigation
- **Effectiveness Tracking**: Historical data on counter-measure effectiveness

### Search and Filtering Capabilities

#### Text Search
- **Full-Text Search**: Searches across risk factor descriptions
- **Case-Insensitive**: Search is not case-sensitive
- **Partial Matching**: Supports partial word matching
- **Relevance Scoring**: Results ordered by relevance when searching

#### Category Filtering
- **Major Category**: Filter by top-level risk category
- **Sub-Category**: Filter by second-level risk category
- **Hierarchical Filtering**: Maintains hierarchy relationships in filters
- **Combined Filters**: Multiple filters can be applied simultaneously

### Usage Statistics Analysis

#### Document Usage
- **Assessment Integration**: Shows how often risk factors appear in assessments
- **Trend Analysis**: Historical usage trends for risk management planning
- **Popular Risks**: Identifies most commonly identified risks
- **Unused Risks**: Highlights potentially obsolete risk factors

#### Risk Level Patterns
- **Common Classifications**: Shows typical risk level assignments
- **Severity Trends**: Patterns in risk severity assessment
- **Context-Dependent**: Risk levels may vary by construction phase or conditions
- **Calibration Data**: Helps calibrate risk assessment processes

### Performance and Optimization

#### Pagination Strategy
- **Efficient Loading**: Loads only requested page data
- **Consistent Results**: Maintains result consistency across pages
- **Search Performance**: Optimized search across large risk factor sets
- **Mobile Optimization**: Pagination optimized for mobile applications

#### Caching Considerations
- **Static Data Caching**: Risk factor categories cached for performance
- **Usage Statistics**: Statistics may be cached with periodic updates
- **Search Results**: Common search results cached for faster response
- **Hierarchical Context**: Category hierarchy cached for quick lookup

### Integration Patterns

#### Risk Assessment Applications
```typescript
// Example: Get risk factors for foundation work
const response = await getRiskFactors({
  tongPlaceUUID: "123e4567-e89b-12d3-a456-426614174000",
  search: "foundation",
  majorCategoryUUID: "structural-work-uuid"
});

const foundationRisks = response.riskFactorCategories.map(rf => ({
  risk: rf.text,
  counterMeasure: rf.counterMeasureCategory.text,
  category: rf.hierarchyContext.fullPath
}));
```

#### Safety Planning Tools
```typescript
// Example: Analyze high-usage risk factors
const highUsageRisks = response.riskFactorCategories
  .filter(rf => rf.usageStatistics.documentsCount > 10)
  .sort((a, b) => b.usageStatistics.documentsCount - a.usageStatistics.documentsCount);

const criticalRisks = highUsageRisks.filter(rf => 
  rf.usageStatistics.commonRiskLevels.some(level => level.level === "HIGH")
);
```

### Data Quality and Maintenance

#### Completeness Validation
- **Counter-Measure Coverage**: Ensure all risk factors have appropriate counter-measures
- **Description Quality**: Monitor quality and clarity of risk descriptions
- **Hierarchy Consistency**: Validate consistent placement within category hierarchy
- **Usage Validation**: Identify and review unused risk factors

#### Continuous Improvement
- **Usage-Based Optimization**: Optimize risk factor lists based on actual usage
- **Effectiveness Monitoring**: Track counter-measure effectiveness over time
- **User Feedback**: Incorporate user feedback for risk factor improvements
- **Regular Review**: Periodic review and update of risk factor library