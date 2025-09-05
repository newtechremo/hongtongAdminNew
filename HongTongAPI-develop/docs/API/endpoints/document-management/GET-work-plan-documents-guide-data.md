# GET /v1/documents/work-plan-documents/guide-data

## 1. Endpoint Overview
Retrieves work plan guide data for construction project document creation. This API provides template data for creating work plan documents, specifically for vehicle operation plans used in construction sites. The guide data includes safety checklists and operating procedures that serve as templates for document creation workflows.

**Primary Functions:**
- Fetch work plan document template data
- Provide safety checklist guidelines
- Supply operating path and method templates
- Support multi-category work plan document types

## 2. HTTP Method & URL
- **Method:** `GET`
- **URL:** `/v1/documents/work-plan-documents/guide-data`
- **Content-Type:** `application/json`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication
- `EmergencySirenGuard` - Emergency status check

### Authorization Requirements
- Valid JWT token in Authorization header
- Active user status
- No emergency siren active for the user's context

### Permission Level
- Available to all authenticated users
- No specific role restrictions

## 4. Request Parameters

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `documentKind` | `string` | Yes | Work plan document type identifier. Currently accepts any string value for vehicle operation plans | `@IsString()` |
| `category` | `string` | Yes | Guide data category type | `@IsIn(['workplaceSafetyCheckList', 'operatingPathAndMethod'])` |

#### Category Types:
- **`workplaceSafetyCheckList`** - Safety inspection factors list
- **`operatingPathAndMethod`** - Operating plan and method procedures list

### Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/work-plan-documents/guide-data?documentKind=vehicle-operation&category=workplaceSafetyCheckList
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "DUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT": {
    "workplaceSafetyCheckList": [
      {
        "categoryIndex": 1,
        "index": 1,
        "category": "Vehicle Safety",
        "description": "Pre-operation vehicle inspection",
        "appropriateness": true,
        "safetyActionDescription": "Check brakes, lights, and safety equipment",
        "counterMeasureDescription": "Repair any defects before operation"
      },
      {
        "categoryIndex": 1,
        "index": 2,
        "category": "Loading Safety",
        "description": "Load capacity verification",
        "appropriateness": true,
        "safetyActionDescription": "Verify load does not exceed vehicle capacity",
        "counterMeasureDescription": "Redistribute or reduce load if necessary"
      }
    ]
  }
}
```

### Alternative Response (Operating Path and Method)
```json
{
  "EXCAVATOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING": {
    "operatingPathAndMethod": {
      "text": [
        "Establish clear operating boundaries",
        "Ensure proper communication protocols"
      ],
      "list": [
        {
          "categoryIndex": 2,
          "index": 1,
          "category": "Path Planning",
          "description": "Define excavation sequence",
          "appropriateness": true,
          "safetyActionDescription": "Plan excavation route to avoid utilities",
          "counterMeasureDescription": "Mark all underground utilities before work"
        }
      ]
    }
  }
}
```

### Error Response Examples

#### 400 Bad Request (Invalid Parameter)
```json
{
  "message": "Bad Request GetWorkPlanGuideData invalid query parameter",
  "statusCode": 400,
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

## 6. Business Logic

### Core Processing
1. **Data Source Loading**: Reads from pre-loaded JSON guide data (`work-plan-guide.json`)
2. **Category Filtering**: Filters guide data based on requested category type
3. **Structure Transformation**: Organizes data by work plan document types
4. **Response Construction**: Returns category-specific data for all document types

### Work Plan Document Types
The API supports multiple construction equipment types:
- Dump Truck Operation Plans
- Cargo Truck Operation Plans  
- Excavator Operation Plans
- Aerial Work Platform Plans
- Mobile Crane Operation Plans
- Concrete Pump Truck Plans
- Pile Driver/Extractor Plans
- Forklift Operation Plans
- Loader Operation Plans
- Roller Operation Plans

### Data Structure Logic
- **Safety Check Lists**: Structured arrays of safety inspection items
- **Operating Methods**: Combined text instructions and detailed procedures
- **Category Indexing**: Hierarchical organization for document templating
- **Appropriateness Flags**: Built-in safety validation indicators

## 7. Error Handling

### Error Scenarios

| Status Code | Condition | Response |
|-------------|-----------|----------|
| 400 | Invalid category parameter | Invalid query parameter message |
| 400 | Missing required parameters | Validation error details |
| 401 | Invalid or missing JWT token | Unauthorized access message |
| 403 | Emergency siren active | Access forbidden during emergency |
| 408 | Request timeout | Timeout error message |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Guide data loading failure | Internal server error |

### Error Response Format
```json
{
  "message": "Error description",
  "statusCode": 400,
  "error": "Error type"
}
```

## 8. Database Operations

### Data Sources
- **Static JSON File**: `work-plan-guide.json` containing template data
- **Memory Cache**: Guide data loaded at application startup
- **No Database Queries**: Pure static data retrieval

### Data Flow
1. Application startup loads guide data from JSON file
2. Data frozen in memory as read-only object
3. Request processing filters and returns specific categories
4. No persistent storage operations required

## 9. Integration Points

### External Dependencies
- **File System**: Reads guide data from local JSON file
- **Configuration Service**: Uses process.cwd() for file path resolution

### Internal Dependencies
- **Work Plan Document Service**: Provides document creation templates
- **Document Type Enumerations**: Maps equipment types to guide categories
- **Authentication System**: JWT token validation and user context

### Related APIs
- **POST** `/v1/documents/work-plan-documents` - Create work plan documents using guide data
- **GET** `/v1/documents/work-plan-documents/vehicle-operation/{tongPlaceUUID}` - Retrieve created work plan documents
- **PATCH** `/v1/documents/work-plan-documents/{documentId}` - Update work plan documents

## 10. Performance Considerations

### Optimization Features
- **Memory Caching**: Guide data loaded once at startup
- **Object Freezing**: Immutable data prevents accidental modifications
- **Minimal Processing**: Simple object filtering and copying
- **No Database Queries**: Fast static data retrieval

### Performance Metrics
- **Response Time**: < 50ms (memory-based lookup)
- **Memory Usage**: ~2MB for complete guide dataset
- **Concurrent Requests**: Supports high concurrency (read-only operations)
- **Cache Hit Ratio**: 100% (all data pre-loaded)

### Scalability Notes
- **Horizontal Scaling**: Stateless design supports multiple instances
- **Memory Efficiency**: Single copy shared across all requests
- **Update Mechanism**: Requires application restart for guide data updates

## 11. Security & Compliance

### Data Protection
- **No PII**: Guide data contains only generic template information
- **Read-Only Access**: No data modification capabilities
- **Static Content**: Pre-defined templates with no user input processing

### Security Measures
- **JWT Authentication**: Required for all requests
- **Emergency Override**: Access blocked during emergency situations
- **Rate Limiting**: Prevents API abuse and DoS attacks
- **Input Validation**: Strict parameter validation and sanitization

### Compliance Features
- **Construction Safety Standards**: Templates align with Korean construction safety regulations
- **Equipment Safety Guidelines**: Follows industrial equipment operation standards
- **Documentation Requirements**: Supports regulatory document creation workflows

### Audit Considerations
- **Access Logging**: All requests logged for audit trails
- **Usage Tracking**: Monitor template usage patterns
- **Version Control**: Track guide data updates and changes
- **Compliance Reporting**: Support for safety documentation audits