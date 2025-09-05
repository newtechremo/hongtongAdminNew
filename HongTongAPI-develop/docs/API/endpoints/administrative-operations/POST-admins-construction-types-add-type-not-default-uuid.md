# POST /v1/admins/construction-types/add/:type/not-default/:uuid - Add Custom Construction Types

## Overview
**Endpoint:** `POST /v1/admins/construction-types/add/:type/not-default/:uuid`  
**Description:** Adds custom construction types from Excel files to specific organizations (contractors or construction sites)  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT Back Office Admin Token
- **Guard:** `JWTBackOfficeAdminGuard`
- **Minimum Role:** Back Office Administrator

## Request Parameters

### Path Parameters
| Parameter | Type   | Required | Description                           |
|-----------|--------|----------|---------------------------------------|
| type      | string | Yes      | Organization type: "contractors" or "tong-places" |
| uuid      | string | Yes      | UUID of the target organization       |

### Body Parameters (multipart/form-data)
| Parameter  | Type                | Required | Description                      |
|------------|---------------------|----------|----------------------------------|
| excelFile  | Express.Multer.File | Yes      | Excel file containing construction types |
| sheetName  | string             | Yes      | Name of the Excel sheet to process |

### Example Request
```http
POST /v1/admins/construction-types/add/contractors/not-default/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer <admin_jwt_token>
Content-Type: multipart/form-data

--boundary
Content-Disposition: form-data; name="excelFile"; filename="construction-types.xlsx"
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet

[Excel file content]
--boundary
Content-Disposition: form-data; name="sheetName"

Sheet1
--boundary--
```

## Response Format

### Success Response (201) - For Contractors
```json
{
  "majorCategories": [
    {
      "uuid": "cat-123e4567-e89b-12d3-a456-426614174000",
      "categoryName": "건축 공사",
      "categoryCode": "ARCH_001",
      "subCategories": [
        {
          "uuid": "sub-123e4567-e89b-12d3-a456-426614174001",
          "subCategoryName": "철골 공사",
          "subCategoryCode": "ARCH_001_01",
          "riskLevel": "HIGH",
          "requiredCertifications": ["용접기능사", "철골제작기능사"]
        },
        {
          "uuid": "sub-123e4567-e89b-12d3-a456-426614174002",
          "subCategoryName": "콘크리트 공사",
          "subCategoryCode": "ARCH_001_02",
          "riskLevel": "MEDIUM",
          "requiredCertifications": ["콘크리트기능사"]
        }
      ]
    },
    {
      "uuid": "cat-123e4567-e89b-12d3-a456-426614174003",
      "categoryName": "토목 공사",
      "categoryCode": "CIVIL_001",
      "subCategories": [
        {
          "uuid": "sub-123e4567-e89b-12d3-a456-426614174004",
          "subCategoryName": "굴착 공사",
          "subCategoryCode": "CIVIL_001_01",
          "riskLevel": "HIGH",
          "requiredCertifications": ["굴착기운전기능사"]
        }
      ]
    }
  ]
}
```

### Success Response (201) - For Tong Places
```json
{
  "majorCategories": [
    {
      "uuid": "cat-456e7890-e89b-12d3-a456-426614174000",
      "categoryName": "현장 관리",
      "categoryCode": "SITE_001",
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "subCategories": [
        {
          "uuid": "sub-456e7890-e89b-12d3-a456-426614174001",
          "subCategoryName": "안전 관리",
          "subCategoryCode": "SITE_001_01",
          "riskLevel": "CRITICAL",
          "safetyRequirements": ["안전관리자 배치", "일일 안전점검"]
        }
      ]
    }
  ]
}
```

### Error Responses

#### 400 Bad Request - Invalid Excel File
```json
{
  "statusCode": 400,
  "message": "Invalid Excel file. Sheet 'Sheet1' not found",
  "error": "Bad Request",
  "details": {
    "availableSheets": ["Sheet2", "Sheet3"],
    "requestedSheet": "Sheet1"
  }
}
```

#### 400 Bad Request - Invalid Organization Type
```json
{
  "statusCode": 400,
  "message": "Invalid organization type. Must be 'contractors' or 'tong-places'",
  "error": "Bad Request"
}
```

#### 404 Not Found - Organization Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor with UUID 123e4567-e89b-12d3-a456-426614174000 not found",
  "error": "Not Found"
}
```

## Excel File Format Requirements

### Expected Excel Structure
```
| Category Name | Category Code | Sub Category Name | Sub Category Code | Risk Level | Certifications |
|---------------|---------------|-------------------|-------------------|------------|----------------|
| 건축 공사     | ARCH_001      | 철골 공사         | ARCH_001_01       | HIGH       | 용접기능사,철골제작기능사 |
| 건축 공사     | ARCH_001      | 콘크리트 공사     | ARCH_001_02       | MEDIUM     | 콘크리트기능사 |
| 토목 공사     | CIVIL_001     | 굴착 공사         | CIVIL_001_01      | HIGH       | 굴착기운전기능사 |
```

### Column Specifications
- **Category Name:** Korean name for the major construction category
- **Category Code:** Alphanumeric code for the category (max 20 characters)
- **Sub Category Name:** Korean name for the sub-category
- **Sub Category Code:** Alphanumeric code for sub-category (max 30 characters)
- **Risk Level:** One of HIGH, MEDIUM, LOW, CRITICAL
- **Certifications:** Comma-separated list of required certifications

## Business Logic & Features

### Dynamic Construction Type Management
- **Excel Processing:** Parses Excel files to extract construction type hierarchies
- **Validation:** Ensures data integrity and prevents duplicate entries
- **Risk Assessment:** Automatically categorizes risk levels for safety planning
- **Certification Mapping:** Links required certifications to construction types

### Organization-Specific Configuration
- **Contractor Types:** Custom construction types for specific contracting companies
- **Site-Specific Types:** Construction types tailored to individual construction sites
- **Hierarchical Structure:** Supports major categories with multiple sub-categories
- **Code Generation:** Automatic generation of unique category codes

### Data Processing Features
- **Duplicate Prevention:** Checks for existing construction types to avoid conflicts
- **Bulk Import:** Processes multiple construction types in single operation
- **Error Recovery:** Detailed error reporting for data validation failures
- **Transaction Safety:** All-or-nothing import to maintain data consistency

## Implementation Notes

### File Processing
- **Excel Parsing:** Uses specialized Excel parsing libraries for reliable data extraction
- **Memory Management:** Efficient processing of large Excel files
- **Validation Pipeline:** Multi-stage validation before database insertion
- **Error Logging:** Comprehensive logging of processing errors and warnings

### Database Operations
- **Transaction Management:** Uses database transactions for atomic operations
- **Constraint Handling:** Manages foreign key relationships between organizations and types
- **Indexing:** Optimized queries for construction type lookups
- **Audit Trail:** Maintains history of construction type modifications

## Korean Construction Industry Context

### Construction Classification Standards
- **Korean Standard Industrial Classification (KSIC):** Aligns with Korean construction industry standards
- **Ministry of Land Standards:** Supports government construction project categorization
- **Safety Regulations:** Integrates with Korean construction safety requirements
- **Certification System:** Maps to Korean professional certification requirements

### Industry-Specific Features
- **Risk-Based Classification:** Supports Korean construction safety risk assessment standards
- **Professional Qualifications:** Integrates with Korean professional certification system
- **Project Types:** Covers various Korean construction project categories
- **Compliance Support:** Assists with regulatory compliance for construction projects

## Usage Examples

### Adding Contractor Construction Types
```javascript
const formData = new FormData();
formData.append('excelFile', excelFile);
formData.append('sheetName', 'ConstructionTypes');

const response = await fetch(
  '/v1/admins/construction-types/add/contractors/not-default/123e4567-e89b-12d3-a456-426614174000',
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`
    },
    body: formData
  }
);
```

### Processing Response Data
```javascript
const result = await response.json();
result.majorCategories.forEach(category => {
  console.log(`Added category: ${category.categoryName}`);
  category.subCategories.forEach(sub => {
    console.log(`  - ${sub.subCategoryName} (Risk: ${sub.riskLevel})`);
  });
});
```

## Important Warnings

⚠️ **Data Irreversibility:** Construction types added through this API are difficult to remove. Ensure Excel data is thoroughly reviewed before upload.

⚠️ **Production Usage:** This endpoint should only be used in production with carefully validated Excel files.

⚠️ **Backup Recommendation:** Create database backup before large construction type imports.

## Related APIs
- `GET /v1/contractors/{contractorUUID}/construction-types` - Retrieve contractor construction types
- `GET /v1/tong-places/{tongPlaceUUID}/construction-types` - Retrieve site construction types
- `DELETE /v1/admins/construction-types/{categoryUUID}` - Remove construction type (if supported)