# Search TongPlace Major Risk Categories

Retrieves all major risk categories for a specific TongPlace. This endpoint provides the complete hierarchy of risk categories available for risk assessments.

## Endpoint

```
GET /documents/tong-places/:tongPlaceUUID/risk-categories/major
```

## Description

This endpoint retrieves all major risk categories configured for a specific TongPlace, including their complete hierarchical structure with sub-categories and risk factors. This information is essential for creating risk assessments and understanding the risk categorization structure of the construction site.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace to retrieve risk categories from |

## Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `includeDeleted` | boolean | No | Include soft-deleted categories (default: false) |
| `includeEmpty` | boolean | No | Include major categories with no sub-categories (default: true) |
| `sortBy` | string | No | Sort order: 'name', 'createdAt', 'updatedAt' (default: 'name') |
| `sortOrder` | string | No | Sort direction: 'asc' or 'desc' (default: 'asc') |

## Request Body

This endpoint does not require a request body.

## Response

### Success Response (200)

```typescript
{
  majorRiskCategories: Array<{
    _id: string;                          // MongoDB document ID
    uuid: string;                         // Unique identifier for major category
    text: string;                         // Major category name/description
    tongPlaceUUID: string;                // Associated TongPlace UUID
    subRiskCategories: Array<{            // Sub-categories within this major category
      _id: string;                        // Sub-category MongoDB ID
      uuid: string;                       // Sub-category UUID
      text: string;                       // Sub-category name/description
      majorCategoryUUID: string;          // Parent major category UUID
      riskFactorCategories: Array<{       // Risk factors within sub-category
        _id: string;                      // Risk factor MongoDB ID
        uuid: string;                     // Risk factor UUID
        text: string;                     // Risk factor description
        subCategoryUUID: string;          // Parent sub-category UUID
        counterMeasureCategory: {         // Associated counter measure
          _id: string;                    // Counter measure MongoDB ID
          uuid: string;                   // Counter measure UUID
          text: string;                   // Counter measure description
          riskFactorUUID: string;         // Associated risk factor UUID
        };
        createdAt: string;                // Risk factor creation time
        updatedAt: string;                // Risk factor last update
        deletedAt?: string;               // Soft delete timestamp
      }>;
      createdAt: string;                  // Sub-category creation time
      updatedAt: string;                  // Sub-category last update
      deletedAt?: string;                 // Soft delete timestamp
    }>;
    statistics: {                         // Category usage statistics
      totalSubCategories: number;         // Total number of sub-categories
      totalRiskFactors: number;           // Total number of risk factors
      totalCounterMeasures: number;       // Total number of counter measures
      usageInDocuments: number;           // Number of documents using this category
      lastUsedAt?: string;                // Last usage in risk assessment
    };
    createdBy: {                          // Creator information
      userUUID: string;                   // Creator user UUID
      name: string;                       // Creator name
      jobTitle?: string;                  // Creator job title
    };
    createdAt: string;                    // Major category creation time
    updatedAt: string;                    // Major category last update
    deletedAt?: string;                   // Soft delete timestamp
  }>;
  metadata: {                             // Response metadata
    totalMajorCategories: number;         // Total number of major categories
    totalSubCategories: number;           // Total number of sub-categories across all major categories
    totalRiskFactors: number;             // Total number of risk factors
    tongPlace: {                          // TongPlace information
      uuid: string;                       // TongPlace UUID
      name: string;                       // TongPlace name
    };
    lastUpdated: string;                  // Last category update time
    includeDeleted: boolean;              // Whether deleted categories are included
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
    "Invalid sortBy parameter",
    "Invalid sortOrder parameter"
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
  "message": "Insufficient permissions to view risk categories",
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

### Access Requirements
1. **TongPlace Access**: User must have access to the specified TongPlace
2. **Active TongPlace**: TongPlace must be in active state
3. **Permission Validation**: User must have appropriate role permissions
4. **Data Privacy**: Only returns categories user has permission to view

### Data Filtering
1. **Soft Delete Handling**: Deleted categories excluded by default
2. **Empty Categories**: Empty major categories included by default
3. **Hierarchy Completeness**: Complete hierarchy returned for each major category
4. **Active Status**: Only active sub-categories and risk factors included (unless specified)

### Sorting and Organization
1. **Default Sorting**: Categories sorted alphabetically by name by default
2. **Hierarchy Preservation**: Sub-categories and risk factors maintain hierarchical order
3. **Consistent Ordering**: Consistent ordering across multiple requests
4. **Performance Optimization**: Sorting optimized for large category sets

## Integration Points

### Risk Assessment Creation
- **Category Selection**: Provides categories for risk assessment creation interfaces
- **Template Building**: Used to build risk assessment templates
- **Validation**: Validates category references in risk assessment documents

### User Interface Support
- **Hierarchical Display**: Supports tree-view displays of risk categories
- **Search and Filter**: Enables search and filtering in user interfaces
- **Mobile Optimization**: Structured for efficient mobile application display

### Analytics and Reporting
- **Usage Statistics**: Provides data for category usage analytics
- **Structure Analysis**: Enables analysis of risk categorization effectiveness
- **Trend Monitoring**: Supports monitoring of category evolution over time

## Usage Examples

### Get All Major Categories with Full Hierarchy

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Get Categories Sorted by Creation Date

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major?sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Include Deleted Categories for Audit

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major?includeDeleted=true" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Get Only Categories with Sub-Categories

```bash
curl -X GET "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major?includeEmpty=false" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

## Notes

### Response Structure Understanding

#### Hierarchical Data
The response provides a complete three-level hierarchy:
1. **Major Categories**: Top-level risk classifications
2. **Sub-Categories**: Second-level classifications under each major category
3. **Risk Factors**: Specific risks with associated counter-measures

#### Statistics Information
Each major category includes usage statistics:
- **Count Metrics**: Numbers of sub-categories, risk factors, and counter-measures
- **Usage Tracking**: How frequently the category is used in risk assessments
- **Temporal Data**: When the category was last used in assessments

### Performance Considerations

#### Large Category Sets
- **Pagination**: Consider implementing pagination for sites with many categories
- **Selective Loading**: Option to load only major categories without sub-hierarchy
- **Caching**: Response data cached for improved performance
- **Mobile Optimization**: Hierarchical data optimized for mobile bandwidth

#### Database Optimization
- **Efficient Queries**: Single query retrieves complete hierarchy
- **Index Usage**: Database queries optimized with appropriate indexes
- **Memory Management**: Large hierarchies managed efficiently in memory

### Use Cases

#### Risk Assessment Creation
```typescript
// Example usage in risk assessment creation
const categories = response.majorRiskCategories;
const structuralWork = categories.find(cat => cat.text === "Structural Work");
const foundationWork = structuralWork.subRiskCategories.find(sub => sub.text === "Foundation Work");
const excavationRisks = foundationWork.riskFactorCategories.filter(rf => rf.text.includes("excavation"));
```

#### Category Analytics
```typescript
// Example analytics usage
const totalRiskFactors = response.metadata.totalRiskFactors;
const mostUsedCategory = response.majorRiskCategories
  .sort((a, b) => b.statistics.usageInDocuments - a.statistics.usageInDocuments)[0];
```

### Integration Patterns

#### Frontend Applications
1. **Tree View Components**: Use hierarchical data for expandable tree views
2. **Search Interfaces**: Enable search across all levels of the hierarchy
3. **Selection Components**: Support multi-level selection for risk assessments
4. **Analytics Dashboards**: Display category usage statistics and trends

#### Mobile Applications
1. **Progressive Loading**: Load major categories first, then expand sub-categories
2. **Offline Support**: Cache category data for offline risk assessment creation
3. **Touch-Optimized**: Hierarchical navigation optimized for touch interfaces
4. **Search Optimization**: Fast search across cached category data

### Data Management

#### Category Lifecycle
- **Creation Tracking**: Complete audit trail of category creation
- **Usage Monitoring**: Track how categories are used across risk assessments
- **Evolution Analysis**: Monitor how category structures evolve over time
- **Cleanup Identification**: Identify unused categories for potential cleanup

#### Quality Assurance
- **Completeness Validation**: Ensure all categories have appropriate sub-categories
- **Naming Consistency**: Monitor for consistent naming conventions
- **Structure Validation**: Validate logical hierarchy structure
- **Usage Optimization**: Optimize category structure based on usage patterns