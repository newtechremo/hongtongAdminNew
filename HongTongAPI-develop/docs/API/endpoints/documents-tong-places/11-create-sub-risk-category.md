# Create TongPlace Sub Risk Category

Creates a sub risk category under an existing major risk category for a TongPlace. Sub-categories provide more detailed classification of risks within major risk areas.

## Endpoint

```
POST /documents/tong-places/:tongPlaceUUID/risk-categories/major/:majorCategoryUUID/sub
```

## Description

This endpoint creates a sub risk category under a specific major risk category for a TongPlace. Sub risk categories provide the second level of risk classification hierarchy, allowing for more granular organization of safety risks. Each sub-category exists within a major category and can contain multiple risk factors and their associated counter-measures.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace containing the major risk category |
| `majorCategoryUUID` | string (UUID) | Yes | UUID of the major risk category that will contain the sub-category |

## Request Body

```typescript
{
  majorCategoryUUID: string;    // Major category UUID (must match path parameter)
  text: string;                 // Sub risk category description/name
}
```

### Request Body Validation

#### Required Fields
- `majorCategoryUUID`: Must be valid UUID v4 and match the path parameter
- `text`: Non-empty string containing the sub risk category description

#### Validation Rules
- **Parent Category Validation**: Major category must exist and belong to the specified TongPlace
- **Uniqueness**: Sub-category text must be unique within the parent major category
- **Length Constraints**: Text must comply with system length limitations
- **Content Validation**: Should be meaningful and relevant to construction safety context

### Common Sub Risk Categories

Examples of typical sub-categories under major categories:

#### Under "Structural Work":
- Foundation Work
- Steel Frame Installation
- Concrete Operations
- Reinforcement Installation
- Precast Element Handling

#### Under "Electrical Work":
- High Voltage Installation
- Low Voltage Systems
- Lighting Systems
- Control Panel Installation
- Testing and Commissioning

#### Under "Heavy Machinery":
- Crane Operations
- Excavator Work
- Concrete Pumps
- Material Hoists
- Mobile Equipment

## Response

### Success Response (201)

```typescript
{
  subRiskCategory: {
    _id: string;                        // MongoDB document ID
    uuid: string;                       // Unique identifier for the sub-category
    text: string;                       // Sub risk category description
    majorCategoryUUID: string;          // Parent major category UUID
    tongPlaceUUID: string;              // Associated TongPlace UUID
    majorCategory: {                    // Parent major category information
      _id: string;
      uuid: string;
      text: string;
    };
    riskFactorCategories: Array<{       // Risk factors (initially empty)
      _id: string;
      uuid: string;
      text: string;
      counterMeasureCategory: {
        _id: string;
        uuid: string;
        text: string;
      };
    }>;
    createdBy: {                        // Creator information
      userUUID: string;
      name: string;
      jobTitle?: string;
    };
    createdAt: string;                  // Creation timestamp (ISO date)
    updatedAt: string;                  // Last update timestamp (ISO date)
    deletedAt?: string;                 // Soft delete timestamp (null for active)
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Sub risk category validation failed",
  "error": "Bad Request",
  "details": [
    "Text field is required",
    "Major category UUID mismatch between path and body",
    "Invalid major category UUID format"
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
  "message": "Insufficient permissions to create risk sub-categories",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Major risk category not found",
  "error": "Not Found",
  "details": [
    "Major category with specified UUID not found in TongPlace"
  ]
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Sub risk category already exists",
  "error": "Conflict",
  "details": [
    "A sub-category with this name already exists under the major category"
  ]
}
```

## Business Rules

### Sub-Category Creation Rules
1. **Parent Dependency**: Sub-category must have a valid parent major category
2. **Hierarchy Constraints**: Sub-categories exist within the major category hierarchy
3. **Unique Within Parent**: Sub-category names must be unique within the parent major category
4. **Active Parent**: Parent major category must be active (not deleted)

### Naming and Organization Guidelines
1. **Descriptive Names**: Sub-category names should clearly describe the specific risk area
2. **Logical Grouping**: Sub-categories should logically group related risk factors
3. **Construction Context**: Names should be relevant to construction operations
4. **Consistent Terminology**: Use consistent terminology across related sub-categories

### Usage in Risk Management
1. **Risk Factor Organization**: Sub-categories serve as containers for specific risk factors
2. **Assessment Structure**: Used to structure risk assessments hierarchically
3. **Reporting Granularity**: Enable detailed risk reporting and analysis
4. **Template Building**: Serve as building blocks for risk assessment templates

## Integration Points

### Risk Factor Management
- **Container Function**: Sub-categories contain multiple risk factors
- **Hierarchical Navigation**: Enable drill-down from major to sub to risk factors
- **Bulk Operations**: Operations on sub-categories can affect contained risk factors

### Risk Assessment Integration
- **Document Structure**: Sub-categories used in risk assessment document structure
- **Selection Interface**: Available for selection when creating risk assessments
- **Filtering**: Enable filtering and searching within risk assessment interfaces

### Analytics and Reporting
- **Detailed Analysis**: Enable risk analysis at sub-category level
- **Trend Tracking**: Track risk trends within specific sub-categories
- **Comparative Analysis**: Compare risk levels across different sub-categories

## Usage Examples

### Create Foundation Work Sub-Category

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/987fcdeb-51a2-43d7-8912-123456789abc/sub" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "majorCategoryUUID": "987fcdeb-51a2-43d7-8912-123456789abc",
    "text": "Foundation Work"
  }'
```

### Create High Voltage Sub-Category

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/456e789f-01a2-34b5-6789-cdef01234567/sub" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "majorCategoryUUID": "456e789f-01a2-34b5-6789-cdef01234567",
    "text": "High Voltage Installation"
  }'
```

### Create Crane Operations Sub-Category

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/789fabcd-12e3-45f6-7890-abcdef123456/sub" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "majorCategoryUUID": "789fabcd-12e3-45f6-7890-abcdef123456",
    "text": "Crane Operations and Lifting"
  }'
```

### Create MEP Systems Sub-Category

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/bcdef012-3456-789a-bcde-f0123456789a/sub" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "majorCategoryUUID": "bcdef012-3456-789a-bcde-f0123456789a",
    "text": "MEP Systems Integration"
  }'
```

## Notes

### Sub-Category Planning Best Practices

#### Logical Organization
1. **Consistent Granularity**: Maintain consistent level of detail across sub-categories
2. **Avoid Overlap**: Ensure sub-categories don't overlap in scope
3. **Complete Coverage**: Ensure sub-categories cover all aspects of the major category
4. **Future-Proof**: Consider future construction phases and activities

#### Naming Conventions
1. **Descriptive**: Names should clearly indicate the specific work or risk area
2. **Standardized**: Use standardized industry terminology where possible
3. **Concise**: Keep names concise while maintaining clarity
4. **Actionable**: Names should help users quickly identify relevant risks

### Common Sub-Category Patterns

#### By Construction Phase
- Site Preparation
- Foundation Phase
- Structural Phase
- MEP Installation
- Finishing Work

#### By Work Type
- Manual Work
- Mechanical Operations
- Electrical Work
- Chemical Operations
- Environmental Work

#### By Risk Severity
- High Risk Operations
- Medium Risk Activities
- Routine Operations
- Emergency Procedures

### Integration with Risk Factors

Each sub-category serves as a container for multiple risk factors:

#### Example: "Foundation Work" Sub-Category
- **Risk Factors**:
  - Excavation cave-in hazards
  - Heavy equipment operation near workers
  - Concrete placement risks
  - Reinforcement handling injuries
  - Underground utility strikes

#### Example: "Crane Operations" Sub-Category
- **Risk Factors**:
  - Load dropping or swing hazards
  - Crane tipping or structural failure
  - Electrical contact with power lines
  - Weather-related operational risks
  - Communication failures during operations

### Performance and Scalability

- **Hierarchy Depth**: Three-level hierarchy (Major → Sub → Risk Factor) optimized for performance
- **Search Optimization**: Sub-categories indexed for efficient searching and filtering
- **Mobile Performance**: Hierarchical structure optimized for mobile device navigation
- **Caching Strategy**: Sub-category data cached for improved response times

### Future Enhancements

- **Template Sub-Categories**: Pre-defined sub-category templates for common construction types
- **Smart Suggestions**: AI-powered suggestions for relevant sub-categories
- **Cross-Project Learning**: Learn from sub-category usage across similar projects
- **Dynamic Organization**: Automatic organization based on usage patterns and risk data