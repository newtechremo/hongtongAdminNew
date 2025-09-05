# Create Contractor Major Risk Category

**Endpoint:** `POST /v1/documents/contractors/:contractorUUID/risk-categories/major`

**Description:** Creates a new major risk category for a contractor. Major categories represent top-level classifications of construction risks (e.g., "Fall Hazards", "Equipment Operations", "Environmental Risks"). These serve as parent categories for more specific sub-categories and risk factors.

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
| `contractorUUID` | string (UUID v4) | ✅ | UUID of the contractor for whom the major risk category is being created |

### Request Body
| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `text` | string | ✅ | Name/description of the major risk category | Max length: NAME_LENGTH_CONSTANT |

### Request Example
```json
{
  "text": "Fall Hazards and Height-Related Risks"
}
```

---

## Response Specification

### Success Response (200 OK)
```json
{
  "majorRiskCategory": {
    "_id": "60d5ec49e8d4f73d8c8b45d0",
    "uuid": "123e4567-e89b-12d3-a456-426614174010",
    "text": "Fall Hazards and Height-Related Risks",
    "createdAt": "2024-05-20T10:00:00.000Z",
    "updatedAt": "2024-05-20T10:00:00.000Z"
  }
}
```

### Error Responses

#### 400 Bad Request
- Invalid UUID format for contractor
- Missing or empty text field
- Text exceeds maximum length limit
- Duplicate category name (if uniqueness enforced)

#### 401 Unauthorized
- Missing or invalid JWT token
- Token expired

#### 403 Forbidden
- User lacks required role permissions
- Access denied to contractor resource

#### 409 Conflict
- Major risk category with same text already exists
- Resource conflict

#### 429 Too Many Requests
- Rate limit exceeded

#### 500 Internal Server Error
- Database operation failure
- Unexpected server error

#### 503 Service Unavailable
- Temporary service outage

---

## Business Logic

### Risk Category Hierarchy
```
Major Risk Categories (Top Level)
├── Sub Risk Categories (Specific Types)
    ├── Risk Factors (Specific Hazards)
        └── Counter Measures (Mitigation Actions)
```

### Major Category Purpose
- **Top-Level Classification**: Broad groupings of related construction risks
- **Organization Structure**: Provides hierarchical organization for risk management
- **Template Building**: Foundation for creating risk assessment templates
- **Standardization**: Consistent risk categorization across projects and teams

### Common Major Risk Categories
Examples of typical major risk categories in construction:
- **Fall Hazards and Height-Related Risks**: Working at elevation, scaffolding, ladders
- **Equipment and Machinery Operations**: Heavy equipment, tools, mechanical hazards
- **Structural and Material Hazards**: Structural collapse, material handling, storage
- **Environmental and Weather Risks**: Weather conditions, site conditions, natural hazards
- **Chemical and Substance Exposure**: Hazardous materials, dust, fumes, chemicals
- **Electrical and Utility Hazards**: Power lines, electrical systems, underground utilities
- **Fire and Explosion Risks**: Flammable materials, hot work, gas systems
- **Traffic and Transportation**: Vehicle operations, traffic control, pedestrian safety

### Category Management
- **UUID Assignment**: Each category receives unique identifier for referencing
- **Text Validation**: Category names validated for length and content
- **Hierarchical Relationships**: Major categories can contain multiple sub-categories
- **Reusability**: Categories can be used across multiple risk assessments

### Integration with Risk Assessments
- Major categories are referenced in risk assessment documents
- Sub-categories and risk factors are organized under major categories
- Templates can be built using pre-defined major categories
- Consistency across assessments through standardized categories

---

## Usage Patterns

### Category Creation Workflow
1. **Identify Risk Domain**: Determine broad area of construction risk
2. **Define Category**: Create descriptive name for the risk domain
3. **Create Major Category**: Use this endpoint to establish top-level category
4. **Add Sub-Categories**: Create more specific categories under this major category
5. **Define Risk Factors**: Add specific hazards under sub-categories
6. **Assign Counter Measures**: Define mitigation strategies for each risk factor

### Template Development
- Major categories form the foundation of risk assessment templates
- Templates can be created with pre-populated major categories
- Standardizes risk assessment approach across projects
- Enables consistent risk identification and evaluation

### Best Practices
- **Clear Naming**: Use descriptive, unambiguous category names
- **Logical Grouping**: Group related risks under appropriate major categories
- **Avoid Overlap**: Minimize overlap between major category scopes
- **Industry Standards**: Align with industry-standard risk classifications where appropriate

---

## Notes

- Major risk categories are contractor-specific and can be customized
- Category names should be clear and descriptive for easy identification
- These categories form the foundation for the entire risk management hierarchy
- Created categories can be reused across multiple risk assessment documents
- Consider industry standards and best practices when defining category names
- Categories support the hierarchical structure required for comprehensive risk assessments

---

## Related Operations

- `DELETE /v1/documents/contractors/:contractorUUID/risk-categories/major/:majorCategoryUUID` - Delete major risk category
- `POST /v1/documents/contractors/:contractorUUID/risk-categories/major/:majorCategoryUUID/sub` - Create sub-category
- `DELETE /v1/documents/contractors/:contractorUUID/risk-categories/major/:majorCategoryUUID/sub/:subCategoryUUID` - Delete sub-category  
- `GET /v1/documents/contractors/:contractorUUID/risk-categories/major` - Search major risk categories
- `GET /v1/documents/contractors/:contractorUUID/risk-categories/risk-factor` - Search risk factor categories