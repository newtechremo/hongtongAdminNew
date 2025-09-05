# Search Contractor Risk Factor Categories

**Endpoint:** `GET /v1/documents/contractors/:contractorUUID/risk-categories/risk-factor`

**Description:** Searches and retrieves risk factor categories for a specific contractor. Risk factors represent specific hazards or dangers that can occur within construction work, along with their associated counter measures. This endpoint provides detailed risk information for building comprehensive risk assessments.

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
| `contractorUUID` | string (UUID v4) | ✅ | UUID of the contractor whose risk factor categories are being searched |

### Query Parameters
| Parameter | Type | Required | Description | Constraints |
|-----------|------|----------|-------------|-------------|
| `search` | string | ❌ | Search term to filter risk factors by text content | Case-insensitive partial matching |
| `majorCategoryUUID` | string (UUID v4) | ❌ | Filter by specific major category | - |
| `subCategoryUUID` | string (UUID v4) | ❌ | Filter by specific sub-category | - |
| `limit` | number | ❌ | Maximum number of results to return | Default: 50, Max: 200 |
| `offset` | number | ❌ | Number of results to skip (for pagination) | Default: 0 |
| `sortBy` | enum | ❌ | Field to sort results by | `text`, `createdAt`, `updatedAt` |
| `sortOrder` | enum | ❌ | Sort order | `asc`, `desc` (default: `asc`) |
| `includeCounterMeasures` | boolean | ❌ | Whether to include counter measures in response | Default: true |
| `includeHierarchy` | boolean | ❌ | Whether to include parent category information | Default: false |

### Request Example
```
GET /v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/risk-categories/risk-factor?search=fall&majorCategoryUUID=123e4567-e89b-12d3-a456-426614174010&limit=20&includeCounterMeasures=true&includeHierarchy=true
```

---

## Response Specification

### Success Response (200 OK)
```json
{
  "riskFactorCategories": [
    {
      "_id": "60d5ec49e8d4f73d8c8b45e0",
      "uuid": "123e4567-e89b-12d3-a456-426614174025",
      "text": "Worker falls from scaffolding due to missing guardrails",
      "counterMeasureCategory": {
        "_id": "60d5ec49e8d4f73d8c8b45e1",
        "uuid": "123e4567-e89b-12d3-a456-426614174026",
        "text": "Install compliant guardrails, mid-rails, and toe boards on all scaffold platforms"
      },
      "hierarchy": {
        "majorCategory": {
          "_id": "60d5ec49e8d4f73d8c8b45d0",
          "uuid": "123e4567-e89b-12d3-a456-426614174010",
          "text": "Fall Hazards and Height-Related Risks"
        },
        "subCategory": {
          "_id": "60d5ec49e8d4f73d8c8b45d1",
          "uuid": "123e4567-e89b-12d3-a456-426614174011", 
          "text": "Scaffolding Operations"
        }
      },
      "createdAt": "2024-05-20T11:00:00.000Z",
      "updatedAt": "2024-05-20T11:00:00.000Z"
    },
    {
      "_id": "60d5ec49e8d4f73d8c8b45e2",
      "uuid": "123e4567-e89b-12d3-a456-426614174027",
      "text": "Falls through floor openings or roof openings",
      "counterMeasureCategory": {
        "_id": "60d5ec49e8d4f73d8c8b45e3",
        "uuid": "123e4567-e89b-12d3-a456-426614174028",
        "text": "Cover openings with secured plywood or install standard railings around perimeter"
      },
      "hierarchy": {
        "majorCategory": {
          "_id": "60d5ec49e8d4f73d8c8b45d0",
          "uuid": "123e4567-e89b-12d3-a456-426614174010",
          "text": "Fall Hazards and Height-Related Risks"
        },
        "subCategory": {
          "_id": "60d5ec49e8d4f73d8c8b45e4",
          "uuid": "123e4567-e89b-12d3-a456-426614174029",
          "text": "Floor and Roof Openings"
        }
      },
      "createdAt": "2024-05-20T11:15:00.000Z",
      "updatedAt": "2024-05-20T11:15:00.000Z"
    },
    {
      "_id": "60d5ec49e8d4f73d8c8b45e5",
      "uuid": "123e4567-e89b-12d3-a456-426614174030",
      "text": "Ladder slipping at base during climbing",
      "counterMeasureCategory": {
        "_id": "60d5ec49e8d4f73d8c8b45e6",
        "uuid": "123e4567-e89b-12d3-a456-426614174031",
        "text": "Ensure proper ladder angle (4:1 ratio), level footing, and use ladder stabilizers"
      },
      "hierarchy": {
        "majorCategory": {
          "_id": "60d5ec49e8d4f73d8c8b45d0",
          "uuid": "123e4567-e89b-12d3-a456-426614174010",
          "text": "Fall Hazards and Height-Related Risks"
        },
        "subCategory": {
          "_id": "60d5ec49e8d4f73d8c8b45e7",
          "uuid": "123e4567-e89b-12d3-a456-426614174032",
          "text": "Ladder Safety"
        }
      },
      "createdAt": "2024-05-20T12:00:00.000Z",
      "updatedAt": "2024-05-20T12:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 3,
    "limit": 20,
    "offset": 0,
    "hasMore": false
  },
  "searchCriteria": {
    "search": "fall",
    "majorCategoryUUID": "123e4567-e89b-12d3-a456-426614174010",
    "includeCounterMeasures": true,
    "includeHierarchy": true,
    "sortBy": "createdAt",
    "sortOrder": "asc"
  }
}
```

### Response (Without Counter Measures or Hierarchy)
```json
{
  "riskFactorCategories": [
    {
      "_id": "60d5ec49e8d4f73d8c8b45e0",
      "uuid": "123e4567-e89b-12d3-a456-426614174025",
      "text": "Worker falls from scaffolding due to missing guardrails",
      "createdAt": "2024-05-20T11:00:00.000Z",
      "updatedAt": "2024-05-20T11:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 45,
    "limit": 50,
    "offset": 0,
    "hasMore": false
  },
  "searchCriteria": {
    "includeCounterMeasures": false,
    "includeHierarchy": false,
    "sortBy": "text",
    "sortOrder": "asc"
  }
}
```

### Error Responses

#### 400 Bad Request
- Invalid UUID format for contractor or category filters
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
- Specified major or sub-category not found
- No risk factor categories found matching criteria

#### 429 Too Many Requests
- Rate limit exceeded

#### 500 Internal Server Error
- Database query failure
- Unexpected server error

---

## Business Logic

### Risk Factor Structure
Risk factors represent specific hazards with detailed information:
- **Specific Hazard Description**: Detailed description of what could go wrong
- **Counter Measure**: Specific actions to prevent or mitigate the risk
- **Hierarchical Context**: Relationship to major and sub-categories
- **Reusability**: Can be referenced across multiple risk assessments

### Search and Filtering
- **Text Search**: Searches within risk factor descriptions
- **Category Filtering**: Filter by major or sub-category
- **Hierarchical Filtering**: Can combine major and sub-category filters
- **Performance Optimized**: Indexed search fields for fast queries

### Data Relationships
- **Parent Categories**: Risk factors belong to sub-categories, which belong to major categories
- **Counter Measures**: Each risk factor has associated mitigation strategies
- **Bidirectional**: Can navigate up the hierarchy or find factors within categories

### Optional Data Loading
- **Counter Measures**: Can be included or excluded based on need
- **Hierarchy Information**: Parent category context can be included
- **Performance Control**: Reduces response size when detailed information not needed

---

## Usage Patterns

### Find All Risk Factors
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor
```
Returns all risk factors for the contractor.

### Search by Text
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor?search=electrical
```
Finds all risk factors related to electrical hazards.

### Filter by Category
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor?majorCategoryUUID={uuid}
```
Returns all risk factors within a specific major category.

### Detailed Information
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor?includeCounterMeasures=true&includeHierarchy=true
```
Returns comprehensive risk factor information with mitigation strategies and category context.

### Specific Sub-Category
```
GET /v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor?subCategoryUUID={uuid}
```
Returns risk factors for a specific sub-category.

---

## Risk Factor Examples

### Construction Industry Common Risk Factors

**Fall Hazards:**
- Worker falls from scaffolding due to missing guardrails
- Falls through floor openings or roof openings  
- Ladder slipping at base during climbing
- Falls from roof edges without protection

**Equipment Operations:**
- Equipment rollover on unstable ground
- Struck by moving equipment or vehicles
- Equipment mechanical failure during operation
- Improper equipment operation procedures

**Electrical Hazards:**
- Contact with overhead power lines
- Electrical shock from damaged cords
- Arc flash from electrical panels
- Improper grounding of electrical equipment

**Material Handling:**
- Lifting injuries from heavy materials
- Materials falling from height
- Improper rigging of loads
- Storage rack collapse

---

## Performance Considerations

### Query Optimization
- **Indexed Search**: Text search uses database indexing
- **Category Indexes**: Major and sub-category filters are optimized
- **Selective Loading**: Optional data reduces unnecessary network transfer
- **Result Caching**: Common queries may be cached

### Response Management
- **Pagination**: Prevents oversized responses for large result sets
- **Optional Fields**: Include only needed information to reduce bandwidth
- **Efficient Serialization**: Optimized JSON structure

---

## Notes

- Risk factors are the most granular level in the risk management hierarchy
- Counter measures provide specific actionable guidance for risk mitigation
- Search is performed on risk factor text, not counter measure text
- Hierarchy information helps understand risk context and organization
- Risk factors can be reused across multiple risk assessment documents
- Results are contractor-specific and isolated between contractors

---

## Related Operations

- `GET /v1/documents/contractors/:contractorUUID/risk-categories/major` - Search major risk categories
- `POST /v1/documents/contractors/:contractorUUID/risk-categories/major` - Create major category
- `POST /v1/documents/contractors/:contractorUUID/risk-categories/major/:majorCategoryUUID/sub` - Create sub-category
- `DELETE /v1/documents/contractors/:contractorUUID/risk-categories/major/:majorCategoryUUID` - Delete major category