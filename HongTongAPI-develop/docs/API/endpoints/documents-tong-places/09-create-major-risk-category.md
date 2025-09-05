# Create TongPlace Major Risk Category

Creates a major risk category for a TongPlace (construction site). Major risk categories are the top-level classifications used to organize safety risks specific to the construction site.

## Endpoint

```
POST /documents/tong-places/:tongPlaceUUID/risk-categories/major
```

## Description

This endpoint creates a major risk category for a specific TongPlace. Major risk categories serve as the primary classification system for organizing safety risks on construction sites. These categories are site-specific and can be customized based on the type of construction work, site conditions, and regulatory requirements. Each major category can contain multiple sub-categories for more detailed risk organization.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace where the major risk category will be created |

## Request Body

```typescript
{
  text: string;    // Major risk category description/name
}
```

### Request Body Validation

#### Required Fields
- `text`: Non-empty string containing the major risk category description

#### Validation Rules
- **Uniqueness**: Major risk category text must be unique within the TongPlace
- **Length**: Must comply with system text length constraints
- **Content**: Should be descriptive and meaningful for construction safety context
- **Format**: Plain text, special characters allowed for technical terminology

### Common Major Risk Categories

Examples of typical major risk categories for construction sites:
- **Structural Work**: Risks related to building structure and framework
- **Electrical Work**: Electrical installation and maintenance risks
- **Mechanical Systems**: HVAC, plumbing, and mechanical equipment risks
- **Height Work**: Working at elevation and fall protection
- **Heavy Machinery**: Crane operations, excavators, and heavy equipment
- **Material Handling**: Lifting, moving, and storage of construction materials
- **Environmental Hazards**: Weather, ground conditions, and site-specific hazards
- **Chemical Hazards**: Hazardous materials, paints, solvents, and chemicals

## Response

### Success Response (201)

```typescript
{
  majorRiskCategory: {
    _id: string;                    // MongoDB document ID
    uuid: string;                   // Unique identifier for the risk category
    text: string;                   // Major risk category description
    tongPlaceUUID: string;          // Associated TongPlace UUID
    subCategories?: Array<{         // Sub-categories (initially empty)
      _id: string;
      uuid: string;
      text: string;
      riskFactorCategories: Array<{
        _id: string;
        uuid: string;
        text: string;
        counterMeasureCategory: {
          _id: string;
          uuid: string;
          text: string;
        };
      }>;
    }>;
    createdBy: {                    // Creator information
      userUUID: string;
      name: string;
      jobTitle?: string;
    };
    createdAt: string;              // Creation timestamp (ISO date)
    updatedAt: string;              // Last update timestamp (ISO date)
    deletedAt?: string;             // Soft delete timestamp (null for active)
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Major risk category validation failed",
  "error": "Bad Request",
  "details": [
    "Text field is required",
    "Text exceeds maximum length",
    "Invalid characters in category description"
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
  "message": "Insufficient permissions to create risk categories",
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

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Major risk category already exists",
  "error": "Conflict",
  "details": [
    "A major risk category with this name already exists for this TongPlace"
  ]
}
```

## Business Rules

### Category Creation Rules
1. **Site-Specific**: Risk categories are specific to each TongPlace
2. **Unique Names**: Major category names must be unique within the TongPlace
3. **Hierarchy Foundation**: Major categories serve as containers for sub-categories
4. **Active Construction**: Can only create categories for active TongPlaces

### Naming Guidelines
1. **Descriptive**: Category names should clearly describe the risk area
2. **Construction Context**: Names should be relevant to construction industry
3. **Standardization**: Consider following industry-standard risk categorization
4. **Localization**: Support for local language and terminology

### Usage in Risk Assessments
1. **Assessment Integration**: Categories used in all types of risk assessments
2. **Document Templates**: Categories serve as templates for new documents
3. **Filtering and Search**: Categories enable efficient risk document organization
4. **Reporting**: Categories support safety reporting and analytics

## Integration Points

### Risk Assessment System
- **Document Creation**: Major categories available when creating risk assessment documents
- **Template System**: Categories used as templates for common risk scenarios
- **Consistency**: Ensures consistent risk categorization across all assessments

### Sub-Category Management
- **Hierarchical Structure**: Major categories contain multiple sub-categories
- **Drill-Down Navigation**: Enables hierarchical browsing of risk categories
- **Bulk Operations**: Operations on major categories can affect all sub-categories

### Analytics and Reporting
- **Risk Metrics**: Categories enable risk analysis by type
- **Trend Analysis**: Historical risk data organized by category
- **Compliance Reporting**: Category-based compliance and audit reporting

## Usage Examples

### Create Structural Work Category

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Structural Work"
  }'
```

### Create Electrical Systems Category

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Electrical Systems Installation"
  }'
```

### Create Heavy Machinery Category

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Heavy Machinery and Equipment Operations"
  }'
```

### Create Environmental Hazards Category

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Environmental and Site-Specific Hazards"
  }'
```

## Notes

### Category Planning Best Practices

1. **Comprehensive Coverage**: Ensure categories cover all major risk areas on the construction site
2. **Logical Organization**: Create categories that logically group related risks
3. **Future Expansion**: Consider future construction phases when designing categories
4. **Team Input**: Involve safety managers and workers in category definition
5. **Standard Alignment**: Align with industry standards and regulatory requirements

### Typical Category Hierarchies

#### Building Construction
- **Foundation Work**
  - Excavation and earthwork
  - Concrete pouring
  - Reinforcement installation

- **Structural Framework**
  - Steel erection
  - Concrete structure
  - Precast installation

- **Building Systems**
  - Electrical installation
  - Plumbing and HVAC
  - Fire safety systems

#### Infrastructure Projects
- **Site Preparation**
  - Surveying and layout
  - Utilities relocation
  - Environmental protection

- **Civil Works**
  - Road construction
  - Bridge work
  - Drainage systems

### Integration with Standards

#### Regulatory Compliance
- **OSHA Standards**: Align with OSHA construction safety standards
- **Local Regulations**: Comply with local construction safety regulations
- **Industry Standards**: Follow industry-specific safety categorization
- **International Standards**: Consider ISO and other international safety standards

#### Quality Management
- **Document Control**: Categories support document management systems
- **Audit Trails**: Category creation and modification fully audited
- **Version Control**: Changes to categories tracked and versioned
- **Approval Workflows**: Category creation may require approval in some organizations

### Performance Considerations

- **Caching**: Frequently accessed categories cached for performance
- **Search Optimization**: Categories optimized for search and filtering operations
- **Mobile Access**: Category data optimized for mobile application access
- **Offline Support**: Categories available for offline risk assessment creation

### Future Enhancements

- **Template Library**: Pre-defined category templates for common construction types
- **Import/Export**: Ability to import categories from other TongPlaces or standards
- **Automated Suggestions**: AI-powered category suggestions based on construction type
- **Multi-language Support**: Category names and descriptions in multiple languages