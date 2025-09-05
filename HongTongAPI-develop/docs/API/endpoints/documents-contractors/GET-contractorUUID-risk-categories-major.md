# Search Contractor Major Risk Categories

**Endpoint:** `GET /v1/documents/contractors/:contractorUUID/risk-categories/major`

**Description:** Searches and retrieves major risk categories for a specific contractor. This endpoint supports filtering and searching through the contractor's defined major risk categories, which form the top level of their risk management hierarchy.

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
| `contractorUUID` | string (UUID v4) | ✅ | UUID of the contractor whose major risk categories are being searched |

### Query Parameters
| Parameter | Type | Required | Description | Constraints |
|-----------|------|----------|-------------|-------------|
| `search` | string | ❌ | Search term to filter categories by text content | Case-insensitive partial matching |
| `limit` | number | ❌ | Maximum number of results to return | Default: 50, Max: 100 |
| `offset` | number | ❌ | Number of results to skip (for pagination) | Default: 0 |
| `sortBy` | enum | ❌ | Field to sort results by | `text`, `createdAt`, `updatedAt` |
| `sortOrder` | enum | ❌ | Sort order | `asc`, `desc` (default: `asc`) |
| `includeSubCategories` | boolean | ❌ | Whether to include sub-categories in response | Default: false |

### Request Example
```
GET /v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/risk-categories/major?search=fall&limit=20&includeSubCategories=true&sortBy=text&sortOrder=asc
```

---

## Response Specification

### Success Response (200 OK)
```json
{
  "majorRiskCategories": [
    {
      "_id": "60d5ec49e8d4f73d8c8b45d0",
      "uuid": "123e4567-e89b-12d3-a456-426614174010",
      "text": "Fall Hazards and Height-Related Risks",
      "subRiskCategories": [
        {
          "_id": "60d5ec49e8d4f73d8c8b45d1",
          "uuid": "123e4567-e89b-12d3-a456-426614174011",
          "text": "Scaffolding Operations",
          "riskFactorCategories": [
            {
              "_id": "60d5ec49e8d4f73d8c8b45d2",
              "uuid": "123e4567-e89b-12d3-a456-426614174012",
              "text": "Improper scaffolding assembly",
              "counterMeasureCategory": {
                "_id": "60d5ec49e8d4f73d8c8b45d3",
                "uuid": "123e4567-e89b-12d3-a456-426614174013",
                "text": "Follow manufacturer assembly instructions and conduct daily inspections"
              }
            }
          ]
        },
        {
          "_id": "60d5ec49e8d4f73d8c8b45d4",
          "uuid": "123e4567-e89b-12d3-a456-426614174014",
          "text": "Ladder Safety",
          "riskFactorCategories": [
            {
              "_id": "60d5ec49e8d4f73d8c8b45d5",
              "uuid": "123e4567-e89b-12d3-a456-426614174015",
              "text": "Ladder slipping or tipping",
              "counterMeasureCategory": {
                "_id": "60d5ec49e8d4f73d8c8b45d6",
                "uuid": "123e4567-e89b-12d3-a456-426614174016",
                "text": "Use 4:1 ladder angle rule and have spotter when possible"
              }
            }
          ]
        }
      ],
      "createdAt": "2024-05-20T10:00:00.000Z",
      "updatedAt": "2024-05-20T10:00:00.000Z"
    },
    {
      "_id": "60d5ec49e8d4f73d8c8b45d7",
      "uuid": "123e4567-e89b-12d3-a456-426614174017",
      "text": "Equipment and Machinery Operations",
      "subRiskCategories": [
        {
          "_id": "60d5ec49e8d4f73d8c8b45d8",
          "uuid": "123e4567-e89b-12d3-a456-426614174018",
          "text": "Heavy Equipment Operations",
          "riskFactorCategories": [
            {
              "_id": "60d5ec49e8d4f73d8c8b45d9",
              "uuid": "123e4567-e89b-12d3-a456-426614174019",
              "text": "Equipment rollover or tip-over",
              "counterMeasureCategory": {
                "_id": "60d5ec49e8d4f73d8c8b45da",
                "uuid": "123e4567-e89b-12d3-a456-426614174020",
                "text": "Operator training, ROPS systems, and slope limitations"
              }
            }
          ]
        }
      ],
      "createdAt": "2024-05-18T14:30:00.000Z",
      "updatedAt": "2024-05-18T14:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 2,
    "limit": 20,
    "offset": 0,
    "hasMore": false
  },
  "searchCriteria": {
    "search": "fall",
    "includeSubCategories": true,
    "sortBy": "text",
    "sortOrder": "asc"
  }
}
```

### Response (Without Sub-Categories)
```json
{
  "majorRiskCategories": [
    {
      "_id": "60d5ec49e8d4f73d8c8b45d0",
      "uuid": "123e4567-e89b-12d3-a456-426614174010",
      "text": "Fall Hazards and Height-Related Risks",
      "createdAt": "2024-05-20T10:00:00.000Z",
      "updatedAt": "2024-05-20T10:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 12,
    "limit": 50,
    "offset": 0,
    "hasMore": false
  },
  "searchCriteria": {
    "includeSubCategories": false,
    "sortBy": "createdAt",
    "sortOrder": "asc"
  }
}
```

### Error Responses

#### 400 Bad Request
- Invalid UUID format for contractor
- Invalid query parameter values
- Invalid limit or offset values
- Invalid sort field or order

#### 401 Unauthorized
- Missing or invalid JWT token
- Token expired

#### 403 Forbidden
- User lacks required role permissions
- Access denied to contractor resource

#### 404 Not Found
- Contractor not found
- No major risk categories found

#### 429 Too Many Requests
- Rate limit exceeded

#### 500 Internal Server Error
- Database query failure
- Unexpected server error

---

## Business Logic

### Search Functionality
- **Text Search**: Searches within the `text` field of major categories
- **Case-Insensitive**: Search is not case-sensitive
- **Partial Matching**: Supports partial text matching (contains search)
- **No Wildcards**: Direct text search without wildcard support

### Pagination
- **Limit Control**: Controls maximum number of results returned
- **Offset-Based**: Uses offset-based pagination for result sets
- **Total Count**: Returns total number of matching records
- **Has More Flag**: Indicates if additional results are available

### Sorting Options
- **Text Sorting**: Alphabetical sorting by category name
- **Date Sorting**: Sort by creation or modification date
- **Custom Order**: Both ascending and descending order support

### Hierarchical Data Loading
- **Selective Loading**: Option to include or exclude sub-category data
- **Performance Optimization**: Reduces payload size when hierarchy not needed
- **Complete Hierarchy**: When included, provides full category tree structure

### Data Relationships
When `includeSubCategories` is true, the response includes:
- **Sub-Categories**: Second-level risk classifications
- **Risk Factors**: Specific hazards within each sub-category
- **Counter Measures**: Mitigation strategies for each risk factor

---

## Usage Patterns

### Basic Category Listing
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/major
```
Returns all major categories without hierarchical data.

### Filtered Search
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/major?search=equipment&limit=10
```
Searches for categories containing "equipment" with limited results.

### Complete Hierarchy
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/major?includeSubCategories=true
```
Returns full category hierarchy for comprehensive risk assessment building.

### Sorted Results
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/major?sortBy=createdAt&sortOrder=desc
```
Returns newest categories first.

---

## Performance Considerations

### Query Optimization
- **Indexed Fields**: Search and sort fields are database-indexed
- **Selective Loading**: Only loads requested hierarchical levels
- **Pagination**: Prevents large result set performance issues
- **Caching**: Results may be cached for frequently accessed categories

### Response Size Management
- **Hierarchical Control**: `includeSubCategories` prevents unnecessary data transfer
- **Result Limiting**: Default and maximum limits prevent oversized responses
- **Efficient Serialization**: Optimized JSON structure for network transfer

---

## Notes

- Search is performed only on major category text, not sub-categories
- Default sorting is alphabetical by category text
- Sub-category inclusion significantly increases response size
- Categories are contractor-specific and isolated between contractors
- Search results maintain hierarchical relationships when included
- Pagination metadata helps with client-side result management

---

## Related Operations

- `POST /v1/documents/contractors/:contractorUUID/risk-categories/major` - Create major risk category
- `DELETE /v1/documents/contractors/:contractorUUID/risk-categories/major/:majorCategoryUUID` - Delete major category
- `GET /v1/documents/contractors/:contractorUUID/risk-categories/risk-factor` - Search risk factor categories
- `POST /v1/documents/contractors/:contractorUUID/risk-categories/major/:majorCategoryUUID/sub` - Create sub-category