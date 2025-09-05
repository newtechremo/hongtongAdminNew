# Admin Business Management - Add Construction Types from Excel

## 1. Endpoint Overview
**Purpose**: Add construction types to contractors or TongPlaces from Excel file data  
**Description**: Administrative endpoint for bulk importing construction types from Excel files to specific organizational entities with sheet name validation.  
**Business Context**: Streamlines construction type configuration for contractors and TongPlaces from standardized Excel templates.

## 2. HTTP Method & URL
```http
POST /v1/admins/construction-types/add/{type}/not-default/{uuid}
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization Guards**: 
- `JWTBackOfficeAdminGuard` - Back office administrator role required

**Required Role**: Back Office Administrator  
**Token Type**: Admin Access Token  

## 4. Request Parameters
### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `type` | string | Yes | Entity type: "contractors" or "tongplaces" |
| `uuid` | string | Yes | UUID of target contractor or TongPlace |

### Headers
```typescript
{
  "Authorization": "Bearer {admin_jwt_token}",
  "Content-Type": "multipart/form-data"
}
```

### Request Body (Multipart Form Data)
```typescript
{
  "sheetName": string,        // Excel sheet name to process
  "excelFile": File          // Excel file with construction types data
}
```

### Body Parameters Detail
| Parameter | Type | Required | Description | Constraints |
|-----------|------|----------|-------------|-------------|
| `sheetName` | string | Yes | Name of Excel sheet containing construction types | Must exist in uploaded Excel file |
| `excelFile` | File | Yes | Excel file (.xlsx, .xls) with construction types data | Standard Excel format |

## 5. Request/Response Examples
### Success Request (Contractors)
```http
POST /v1/admins/construction-types/add/contractors/not-default/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

--boundary123
Content-Disposition: form-data; name="sheetName"

ConstructionTypes2025
--boundary123
Content-Disposition: form-data; name="excelFile"; filename="construction-types.xlsx"
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet

[Binary Excel File Data]
--boundary123--
```

### Success Response (201 Created)
```json
{
  "majorCategories": [
    {
      "id": "major-cat-1",
      "name": "토목공사",
      "description": "도로, 교량, 터널 등 토목 관련 공사",
      "constructionTypes": [
        {
          "id": "const-type-1",
          "name": "도로포장공사",
          "code": "ROAD_PAVING",
          "riskLevel": "MEDIUM"
        },
        {
          "id": "const-type-2", 
          "name": "교량공사",
          "code": "BRIDGE_CONSTRUCTION",
          "riskLevel": "HIGH"
        }
      ]
    },
    {
      "id": "major-cat-2",
      "name": "건축공사",
      "description": "건물 신축, 증축, 개축 공사",
      "constructionTypes": [
        {
          "id": "const-type-3",
          "name": "철골공사",
          "code": "STEEL_FRAME", 
          "riskLevel": "HIGH"
        }
      ]
    }
  ]
}
```

### Success Request (TongPlaces)
```http
POST /v1/admins/construction-types/add/tongplaces/not-default/660f9500-f30c-52e5-b827-557766551111
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

[Similar multipart request structure]
```

### Error Response Examples
#### 400 Bad Request - Invalid Sheet Name
```json
{
  "statusCode": 400,
  "message": "Bad Request - Invalid Excel file or sheet name not found",
  "error": "Bad Request"
}
```

#### 400 Bad Request - Invalid Type
```json
{
  "statusCode": 400,
  "message": "Bad Request - Type must be 'contractors' or 'tongplaces'",
  "error": "Bad Request"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor/TongPlace not found",
  "error": "Not Found"
}
```

## 6. Business Logic
### Excel Processing Flow
1. **Parameter Validation**: Validate type ("contractors" or "tongplaces") and UUID format
2. **Entity Verification**: Verify target contractor or TongPlace exists
3. **Excel Processing**: 
   - Parse uploaded Excel file
   - Validate sheet name exists
   - Extract construction types data from specified sheet
4. **Data Transformation**: Convert Excel data to construction type entities
5. **Database Operations**: Insert new construction types and major categories
6. **Response Formation**: Return created construction type hierarchy

### Key Business Rules
- **Entity-Specific Import**: Supports both contractors and TongPlaces
- **Sheet Validation**: Excel file must contain specified sheet name
- **Incremental Addition**: Only adds new construction types (prevents duplicates)
- **Category Hierarchy**: Maintains major category and construction type relationships
- **Data Integrity**: Validates Excel data format before import
- **Atomic Operations**: All imports occur within database transaction

### Excel File Requirements
- Standard Excel format (.xlsx, .xls)
- Specified sheet name must exist
- Predefined data structure expected
- Construction type codes and risk levels included
- Major category grouping maintained

## 7. Error Handling
| Code | Scenario | Resolution |
|------|----------|------------|
| 400 | Invalid type parameter, missing sheet name, malformed Excel | Validate inputs and Excel format |
| 401 | Invalid admin token | Refresh admin authentication |
| 403 | Insufficient admin privileges | Verify admin role |
| 404 | Entity (contractor/TongPlace) not found | Verify entity exists |
| 413 | Excel file too large | Reduce file size |
| 415 | Unsupported file type | Use Excel formats only |
| 422 | Excel data validation errors | Fix Excel data format |
| 500 | Excel processing failure | Check file format and data integrity |

## 8. Database Operations
- **SELECT**: Verify target entity exists
- **INSERT**: New construction types and major categories
- **BULK INSERT**: Efficient batch processing for multiple construction types
- **TRANSACTION**: Atomic operations with rollback on failure

## 9. Integration Points
- **Excel Processing Service**: File parsing and data extraction
- **Risk Categories Service**: Construction type categorization
- **Admin Service**: Orchestrates import operations
- **Database Transaction**: Ensures data consistency

## 10. Performance Considerations
- Target response time: < 5000ms for typical Excel files
- Excel file size limits prevent timeout issues
- Batch processing for multiple construction types
- Database transaction optimization for bulk inserts

## 11. Security & Compliance
- Restricted to back office administrators only
- Excel files may contain business-sensitive construction data
- File validation prevents malicious file uploads
- Audit trail for construction type additions
- Data integrity validation prevents corrupted imports

## Related APIs
- `GET /v1/construction-types` - View construction types
- `GET /v1/contractors/{contractorUUID}/construction-types` - Contractor construction types
- `GET /v1/tong-places/{tongPlaceUUID}/construction-types` - TongPlace construction types

## Notes
- Excel files should contain only new construction types to avoid duplicates
- Carefully validate Excel data before upload as operations are difficult to reverse
- Construction type imports directly affect risk assessment and safety compliance
- Consider implementing preview functionality before final import
- Excel template should be standardized across the organization