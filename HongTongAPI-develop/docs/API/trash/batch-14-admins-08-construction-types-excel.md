# Construction Types Excel Data Processing API

**API Endpoint**: `POST /v1/admins/construction-types/add/{type}/not-default/{uuid}`  
**API Name**: Excel data processing for construction types  
**Category**: Admin Analytics  
**Priority**: Critical  
**Last Updated**: 2025-08-22

## Overview

Processes Excel files to insert construction type data into contractor or TongPlace entities. This API handles bulk data import for construction work categories, managing major and minor construction type classifications essential for construction site management and reporting.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - Administrative authentication (implied by admin controller)

## Request Specification

### HTTP Method
```
POST
```

### Route Pattern
```
/v1/admins/construction-types/add/{type}/not-default/{uuid}
```

### Path Parameters

| Parameter | Type | Required | Description | Values |
|-----------|------|----------|-------------|---------|
| `type` | string | Yes | Target entity type for construction type insertion | "contractors" \| "tong-places" |
| `uuid` | string (UUID v4) | Yes | UUID of the target contractor or TongPlace entity | Valid UUID v4 format |

#### Path Parameter Details

- **type**: 
  - "contractors": Insert construction types into a contractor entity
  - "tong-places": Insert construction types into a TongPlace entity
  - Validation: Must be exactly one of these two values

- **uuid**: 
  - Format: UUID v4 (e.g., "123e4567-e89b-12d3-a456-426614174000")
  - Purpose: Identifies the specific contractor or TongPlace for construction type insertion
  - Validation: Must be valid UUID v4 format and exist in system

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for admin authentication |
| `Content-Type` | string | Yes | Must be `multipart/form-data` for file upload |

### Request Body (Multipart Form Data)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `sheetName` | string | Yes | Name of the Excel sheet containing construction type data |
| `excelFile` | File | Yes | Excel file containing construction type data |

#### Field Descriptions

- **sheetName**: 
  - Example: "Sheet1", "Construction Types", "작업공종"
  - Purpose: Specifies which sheet in the Excel file contains the construction type data
  - Validation: Must be a valid sheet name that exists in the uploaded Excel file

- **excelFile**: 
  - Format: Excel file (.xlsx, .xls)
  - Content: Structured construction type data with major and minor categories
  - Size Limit: Subject to system file upload limits
  - Structure: Expected to contain construction type hierarchy data

### Excel File Structure

The Excel file should contain construction type data in the following expected format:

| Column | Description | Example |
|--------|-------------|---------|
| Major Category | Main construction category | "건축공사" (Construction Work) |
| Minor Category | Subcategory of construction work | "철근콘크리트공사" (Reinforced Concrete Work) |
| Additional Columns | May include codes, descriptions, etc. | Various metadata |

## Response Specification

### Success Response (201 Created)

```typescript
{
  insertionResult: {
    totalProcessed: number;            // Total rows processed from Excel
    successfulInsertions: number;      // Successfully inserted construction types
    failedInsertions: number;          // Failed insertion attempts
    duplicatesSkipped: number;         // Duplicate entries skipped
  };
  targetEntity: {
    type: "contractors" | "tong-places"; // Target entity type
    uuid: string;                      // Target entity UUID
    name: string;                      // Entity name
    existingTypesCount: number;        // Construction types before insertion
    newTypesCount: number;             // Construction types after insertion
  };
  processedData: {
    majorCategories: Array<{
      name: string;                    // Major category name
      uuid: string;                    // Generated major category UUID
      minorCategories: Array<{
        name: string;                  // Minor category name
        uuid: string;                  // Generated minor category UUID
        parentUUID: string;            // Reference to major category UUID
      }>;
    }>;
  };
  excelFileMetadata: {
    originalFilename: string;          // Original Excel filename
    fileSize: number;                  // File size in bytes
    sheetName: string;                 // Processed sheet name
    totalRows: number;                 // Total rows in Excel sheet
    processedRows: number;             // Rows actually processed
  };
  validationResults: {
    validRows: number;                 // Rows passing validation
    invalidRows: number;               // Rows failing validation
    validationErrors: Array<{
      row: number;                     // Row number (1-based)
      error: string;                   // Validation error message
      data: object;                    // Row data that failed validation
    }>;
  };
  processingMetadata: {
    processedAt: string;               // ISO timestamp of processing
    processingDuration: number;        // Processing time in milliseconds
    transactionId: string;             // Transaction identifier for tracking
  };
}
```

#### Response Field Details

- **insertionResult**: Summary of the insertion operation results
- **targetEntity**: Information about the contractor or TongPlace receiving the data
- **processedData**: Details of the construction types that were successfully processed
- **excelFileMetadata**: Information about the uploaded Excel file
- **validationResults**: Validation outcomes and error details
- **processingMetadata**: Technical metadata about the processing operation

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
}
```

**Common Causes:**
- Invalid path parameters (type must be "contractors" or "tong-places")
- Invalid UUID format
- Missing required form fields (sheetName or excelFile)
- Invalid Excel file format
- Specified sheet name doesn't exist in Excel file

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

**Common Causes:**
- Target contractor or TongPlace UUID doesn't exist
- Referenced entity is inactive or deleted

#### 408 Request Timeout
```typescript
{
  statusCode: 408;
  message: string;
  error: "Request Timeout";
}
```

#### 413 Payload Too Large
```typescript
{
  statusCode: 413;
  message: string;
  error: "Payload Too Large";
}
```

#### 415 Unsupported Media Type
```typescript
{
  statusCode: 415;
  message: string;
  error: "Unsupported Media Type";
}
```

#### 422 Unprocessable Entity
```typescript
{
  statusCode: 422;
  message: string;
  error: "Unprocessable Entity";
  details: {
    excelErrors: Array<string>;       // Excel parsing errors
    validationErrors: Array<string>;  // Data validation errors
  };
}
```

#### 429 Too Many Requests
```typescript
{
  statusCode: 429;
  message: string;
  error: "Too Many Requests";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **Parameter Validation**:
   - Validates path parameters (type and UUID)
   - Verifies target entity exists and is accessible
   - Validates multipart form data

2. **File Processing**:
   - Validates Excel file format and accessibility
   - Extracts specified worksheet data
   - Parses Excel rows into structured data

3. **Data Validation**:
   - Validates construction type data structure
   - Checks for required fields and data integrity
   - Identifies duplicates and conflicts

4. **Database Transaction**:
   - Creates major construction category records
   - Creates minor construction category records
   - Links construction types to target entity
   - Maintains referential integrity

5. **Response Generation**:
   - Compiles insertion results and statistics
   - Provides detailed feedback on processing outcomes
   - Includes error details for failed operations

### Excel Processing

- **File Format Support**: .xlsx and .xls files
- **Sheet Selection**: Dynamic sheet selection by name
- **Row Processing**: Sequential row processing with error handling
- **Data Extraction**: Structured extraction of construction type hierarchy
- **Validation**: Comprehensive validation of extracted data

### Database Operations

- **Transactional Processing**: All operations wrapped in database transaction
- **Duplicate Handling**: Detection and appropriate handling of duplicate entries
- **Referential Integrity**: Maintenance of foreign key relationships
- **Rollback Strategy**: Complete rollback on any critical failure

## Usage Examples

### Contractor Construction Types Upload

```bash
curl -X POST "https://api.example.com/v1/admins/construction-types/add/contractors/not-default/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "sheetName=Construction Types" \
  -F "excelFile=@construction-types.xlsx"
```

### TongPlace Construction Types Upload

```bash
curl -X POST "https://api.example.com/v1/admins/construction-types/add/tong-places/not-default/456e7890-e89b-12d3-a456-426614174001" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "sheetName=작업공종" \
  -F "excelFile=@tongplace-construction-work.xlsx"
```

### JavaScript Form Submission

```javascript
const uploadConstructionTypes = async (type, uuid, sheetName, excelFile) => {
  const formData = new FormData();
  formData.append('sheetName', sheetName);
  formData.append('excelFile', excelFile);
  
  const response = await fetch(`/v1/admins/construction-types/add/${type}/not-default/${uuid}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`
    },
    body: formData
  });
  
  if (response.ok) {
    return await response.json();
  } else {
    const error = await response.json();
    throw new Error(`Upload failed: ${error.message}`);
  }
};
```

### Response Example

```json
{
  "insertionResult": {
    "totalProcessed": 156,
    "successfulInsertions": 152,
    "failedInsertions": 4,
    "duplicatesSkipped": 8
  },
  "targetEntity": {
    "type": "contractors",
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "ABC Construction Co., Ltd.",
    "existingTypesCount": 45,
    "newTypesCount": 197
  },
  "processedData": {
    "majorCategories": [
      {
        "name": "건축공사",
        "uuid": "major-001-uuid",
        "minorCategories": [
          {
            "name": "철근콘크리트공사",
            "uuid": "minor-001-uuid",
            "parentUUID": "major-001-uuid"
          },
          {
            "name": "조적공사",
            "uuid": "minor-002-uuid",
            "parentUUID": "major-001-uuid"
          }
        ]
      }
    ]
  },
  "excelFileMetadata": {
    "originalFilename": "construction-types.xlsx",
    "fileSize": 45678,
    "sheetName": "Construction Types",
    "totalRows": 160,
    "processedRows": 156
  },
  "validationResults": {
    "validRows": 152,
    "invalidRows": 4,
    "validationErrors": [
      {
        "row": 15,
        "error": "Missing major category name",
        "data": { "minorCategory": "Sample Work" }
      }
    ]
  },
  "processingMetadata": {
    "processedAt": "2025-08-22T10:30:00.000Z",
    "processingDuration": 2340,
    "transactionId": "tx-789e0123-e89b-12d3-a456-426614174002"
  }
}
```

## Business Rules & Constraints

### Data Validation Rules

1. **Construction Type Hierarchy**: Major categories must exist before minor categories
2. **Name Uniqueness**: Construction type names must be unique within scope
3. **Data Completeness**: Required fields must be populated for successful insertion
4. **Format Consistency**: Consistent data format requirements across all entries

### File Processing Rules

1. **File Size Limits**: Maximum file size restrictions for performance and security
2. **Format Support**: Limited to Excel formats (.xlsx, .xls)
3. **Sheet Requirements**: Specified sheet must exist and contain valid data
4. **Row Limits**: Maximum number of rows processable in single operation

### Construction Industry Standards

1. **Classification Standards**: Adherence to construction industry classification standards
2. **Terminology**: Standardized construction terminology and naming conventions
3. **Code Compliance**: Construction type codes following industry standards
4. **Regulatory Alignment**: Alignment with construction industry regulations

## Error Handling & Edge Cases

### Excel File Issues

1. **Corrupted Files**: Graceful handling of corrupted Excel files
2. **Empty Sheets**: Appropriate handling of empty or minimal data sheets
3. **Format Issues**: Error handling for unexpected Excel formats or structures
4. **Large Files**: Memory-efficient processing of large Excel files

### Data Quality Issues

1. **Incomplete Data**: Handling rows with missing critical information
2. **Duplicate Entries**: Detection and resolution of duplicate construction types
3. **Invalid Characters**: Handling of special characters and encoding issues
4. **Inconsistent Formatting**: Normalization of inconsistent data formatting

### System Integration Issues

1. **Database Constraints**: Proper handling of database constraint violations
2. **Transaction Failures**: Rollback and recovery from transaction failures
3. **Concurrent Access**: Handling concurrent access to construction type data
4. **Resource Limitations**: Managing system resources during large data processing

## Security Considerations

### File Upload Security

1. **File Type Validation**: Strict validation of uploaded file types
2. **Malware Scanning**: Security scanning of uploaded files
3. **Size Restrictions**: File size limits to prevent abuse
4. **Content Validation**: Validation of Excel file content and structure

### Data Security

1. **Access Control**: Administrative access required for construction type management
2. **Audit Trail**: Comprehensive logging of construction type modifications
3. **Data Integrity**: Validation and protection of construction type data
4. **Backup Strategy**: Proper backup before bulk data modifications

### Administrative Controls

1. **Permission Validation**: Verification of administrative permissions
2. **Operation Logging**: Detailed logging of administrative operations
3. **Approval Workflows**: Optional approval workflows for bulk data changes
4. **Recovery Procedures**: Data recovery procedures for failed operations

## Performance Characteristics

### Expected Performance

- **Processing Time**: < 30s for files with 1000+ construction types
- **Memory Usage**: Optimized memory usage for large Excel files
- **Database Impact**: Batch processing to minimize database load
- **Transaction Duration**: Minimized transaction time for data consistency

### Optimization Strategies

1. **Batch Processing**: Efficient batch insertion of construction types
2. **Memory Management**: Streaming Excel processing for large files
3. **Database Optimization**: Optimized queries and indexes for construction type insertion
4. **Error Recovery**: Efficient error recovery and partial processing capabilities

## Integration Patterns

### Administrative Interface Integration

```javascript
// Admin dashboard integration
const processConstructionTypesFile = async (formData) => {
  try {
    const result = await uploadConstructionTypes(
      formData.type,
      formData.entityUuid,
      formData.sheetName,
      formData.excelFile
    );
    
    // Update admin dashboard with results
    updateDashboardStatus({
      processed: result.insertionResult.totalProcessed,
      successful: result.insertionResult.successfulInsertions,
      errors: result.validationResults.validationErrors
    });
    
    return result;
  } catch (error) {
    handleUploadError(error);
  }
};
```

### Bulk Data Management Integration

```javascript
// Bulk data import workflow
const bulkImportConstructionTypes = async (entityList, excelFile) => {
  const results = [];
  
  for (const entity of entityList) {
    try {
      const result = await uploadConstructionTypes(
        entity.type,
        entity.uuid,
        'Construction Types',
        excelFile
      );
      results.push({ entity, result, status: 'success' });
    } catch (error) {
      results.push({ entity, error, status: 'failed' });
    }
  }
  
  return results;
};
```

## Monitoring & Observability

### Processing Metrics

1. **File Processing Time**: Duration of Excel file processing operations
2. **Success Rate**: Percentage of successful construction type insertions
3. **Error Distribution**: Types and frequencies of processing errors
4. **File Size Impact**: Correlation between file size and processing performance

### Business Metrics

1. **Construction Type Growth**: Growth in construction type database over time
2. **Data Quality**: Validation success rates and data completeness metrics
3. **Usage Patterns**: Frequency and patterns of construction type updates
4. **Administrative Activity**: Administrative usage patterns and efficiency

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

Construction type classification is essential for project management, cost estimation, resource allocation, and regulatory compliance in the construction industry. This API enables efficient bulk management of construction work categories across different organizational entities.

### Excel Template Considerations

Organizations should use standardized Excel templates for construction type data to ensure consistent processing and minimize validation errors. The API supports flexible Excel structures while maintaining data quality standards.

### Data Governance

Construction type data requires careful governance due to its impact on project planning, resource allocation, and compliance reporting. The API includes comprehensive validation and audit features to support proper data governance.

### Future Enhancements

1. **Template Management**: Standardized Excel template generation and validation
2. **Advanced Validation**: Enhanced validation rules for construction industry standards
3. **Batch Processing**: Support for multiple file processing in single operation
4. **Data Migration**: Enhanced data migration and transformation capabilities