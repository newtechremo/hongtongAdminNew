# Admins API - Insert Construction Types from Excel

## API Overview
**Endpoint:** `POST /v1/admins/construction-types/add/{type}/not-default/{uuid}`  
**Purpose:** Bulk imports construction work types from Excel files for contractors or construction sites  
**Scope:** Administrative data management and construction type standardization system  

## Authentication & Authorization
- **Type:** Bearer Token (JWT)
- **Guards:** JWTBackOfficeAdminGuard
- **Roles:** Back office administrator access only
- **Permission Context:** Administrative system access required for bulk data operations

## Request Specification

### HTTP Method & URL
```http
POST /v1/admins/construction-types/add/{type}/not-default/{uuid}
```

### Path Parameters
| Parameter | Type | Required | Values | Description |
|-----------|------|----------|--------|-------------|
| `type` | string | Yes | `contractors` or `tong-places` | Target organization type |
| `uuid` | string (UUID) | Yes | - | Target organization UUID |

### Request Content Type
```http
Content-Type: multipart/form-data
```

### Form Data Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `excelFile` | file | Yes | Excel file containing construction types |
| `sheetName` | string | Yes | Name of Excel sheet to process |

### Excel File Requirements
- **File Format**: .xlsx or .xls
- **Sheet Structure**: Must contain predefined columns for construction type data
- **Data Validation**: Excel content validated for proper construction type format
- **Unique Data**: Should only contain new construction types (no duplicates)

## Response Specification

### Success Response (201 Created)

#### For Contractors (`type=contractors`)
```json
{
  "majorCategories": [
    {
      "id": number,
      "uuid": "string",
      "name": "Structural Work",
      "description": "Foundation and structural construction activities",
      "contractorUUID": "string",
      "subCategories": [
        {
          "id": number,
          "uuid": "string", 
          "name": "Foundation Work",
          "description": "Excavation and foundation construction",
          "riskLevel": "HIGH",
          "safetyRequirements": ["Hard Hat", "Safety Boots", "Harness"]
        },
        {
          "id": number,
          "uuid": "string",
          "name": "Steel Framework",
          "description": "Steel beam and column installation",
          "riskLevel": "HIGH",
          "safetyRequirements": ["Hard Hat", "Safety Harness", "Cut-resistant Gloves"]
        }
      ],
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ]
}
```

#### For Construction Sites (`type=tong-places`)
```json
{
  "majorCategories": [
    {
      "id": number,
      "uuid": "string",
      "name": "Electrical Systems",
      "description": "Electrical installation and wiring work",
      "tongPlaceUUID": "string",
      "subCategories": [
        {
          "id": number,
          "uuid": "string",
          "name": "Wiring Installation",
          "description": "Internal electrical wiring systems",
          "riskLevel": "MEDIUM",
          "safetyRequirements": ["Insulated Gloves", "Hard Hat", "Safety Glasses"]
        }
      ],
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ]
}
```

## Business Logic

### Excel Processing Workflow
1. **File Validation**: Verifies Excel file format and accessibility
2. **Sheet Validation**: Confirms specified sheet exists and has proper structure
3. **Data Extraction**: Reads construction type data from Excel rows
4. **Duplicate Prevention**: Validates against existing construction types
5. **Batch Creation**: Creates major and minor categories in database transactions

### Data Structure Requirements
- **Hierarchical Organization**: Major categories contain multiple sub-categories
- **Risk Assessment**: Each construction type includes risk level classification
- **Safety Requirements**: Mandatory safety equipment specifications
- **Organizational Context**: Types associated with specific contractors or sites

### Error Handling
- **Invalid Excel**: Returns specific error for corrupted or inaccessible files
- **Wrong Sheet**: Error response when specified sheet name doesn't exist
- **Duplicate Data**: Prevents insertion of existing construction types
- **Rollback Protection**: Database transactions ensure data consistency

## Usage Examples

### Import Construction Types for Contractor
```bash
curl -X POST \
  'https://api.hongtong.com/v1/admins/construction-types/add/contractors/not-default/123e4567-e89b-12d3-a456-426614174000' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'excelFile=@construction_types_contractor.xlsx' \
  -F 'sheetName=Work Categories'
```

### Import Construction Types for Construction Site
```bash
curl -X POST \
  'https://api.hongtong.com/v1/admins/construction-types/add/tong-places/not-default/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'excelFile=@site_specific_types.xlsx' \
  -F 'sheetName=Site Work Types'
```

### JavaScript Implementation
```javascript
async function importConstructionTypes(type, uuid, excelFile, sheetName) {
  const formData = new FormData();
  formData.append('excelFile', excelFile);
  formData.append('sheetName', sheetName);
  
  try {
    const response = await fetch(
      `/v1/admins/construction-types/add/${type}/not-default/${uuid}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        },
        body: formData
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      console.log(`Successfully imported ${result.majorCategories.length} construction type categories`);
      return result;
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  } catch (error) {
    console.error('Failed to import construction types:', error);
    throw error;
  }
}

// Usage example
const fileInput = document.getElementById('excel-file');
const file = fileInput.files[0];
await importConstructionTypes('contractors', contractorUUID, file, 'Work Categories');
```

## Error Responses
- **400 Bad Request**: Invalid Excel file format or missing sheet name
- **401 Unauthorized**: Missing or invalid admin authentication
- **403 Forbidden**: Insufficient administrative privileges
- **413 Payload Too Large**: Excel file exceeds size limits

## Administrative Considerations
- **Data Validation**: Carefully review Excel data before upload
- **Backup Procedures**: No automatic rollback - manual intervention required for errors
- **Unique Content**: Only upload new construction types to prevent duplicates
- **Sheet Naming**: Ensure exact sheet name matching for successful processing

## System Impact
- **Database Changes**: Permanent additions to construction type taxonomies
- **Classification Updates**: New work types available for risk assessment assignments
- **Safety Integration**: Imported types integrate with safety requirement systems
- **Compliance**: Supports regulatory compliance through standardized work classifications

## Related APIs
- **Get Construction Types**: `GET /v1/construction-types/{type}/{uuid}`
- **Update Construction Type**: `PATCH /v1/construction-types/{uuid}`
- **Delete Construction Type**: `DELETE /v1/construction-types/{uuid}`