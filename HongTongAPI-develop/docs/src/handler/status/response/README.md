# Status Response Documentation

## Overview
The status response folder contains response type definitions for the system status API endpoints. This module provides standardized response structures for status-related API operations in the HongTong platform.

## Priority Level
**P2 (Supporting Functionality)** - This is a supporting module that defines API response contracts for system status operations.

## Technical Architecture

### Core Response Structure
```typescript
StatusBaseResponse → SystemStatusBaseResponse → Various Response Types
```

**Location**: `src/handler/status/response/createStatusResponse.ts`

## Dependencies

### Internal Dependencies
- `HealthStatusEnum` - System health status enumeration
- `generateGFMTable` - Markdown table generation utility
- `lineBreakFromMD` - Markdown line break utility
- `getKenAndValueArrayFromEnum` - Enum utility function

### External Dependencies
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### Response Class Hierarchy

#### StatusBaseResponse
Base response class containing core status fields.

**Properties:**
- `authorName`: String - Status author name (backoffice admin)
- `description`: String | null - Status description content
- `isNormalAnnouncement`: Boolean - Whether this is a normal announcement
- `isClosed`: Boolean - Whether the status work is completed
- `healthStatus`: HealthStatusEnum | null - Current server health status
- `issuedAt`: Date | null - Start time of maintenance/hotfix
- `closedAt`: Date | null - End time of maintenance/hotfix
- `estimatedCompletionTime`: Date | null - Estimated completion time
- `parentStatusUUID`: String | null - Parent status UUID

#### SystemStatusBaseResponse
Extended response class with hierarchical relationships.

**Additional Properties:**
- `parentStatus`: SystemStatusBaseResponse | null - Parent status object
- `childStatusHistoryList`: SystemStatusBaseResponse[] | null - Child status list

### Response Types

#### CreateStatusResponse
Response for creating a new status record.
```typescript
{
  status: StatusBaseResponse
}
```

#### StatusesResponse
Response for listing status records.
```typescript
{
  statuses: StatusBaseResponse[]
}
```

#### SystemStatusesResponse
Response for listing system status records with hierarchical data.
```typescript
{
  statuses: SystemStatusBaseResponse[]
}
```

#### StatusesWithCountResponse
Response for paginated status listing.
```typescript
{
  statuses: StatusBaseResponse[]
  totalCount: number
}
```

#### SystemStatusesWithCountResponse
Response for paginated system status listing with hierarchical data.
```typescript
{
  statuses: SystemStatusBaseResponse[]
  totalCount: number
}
```

## Business Logic and Rules

### Response Transformation Rules
- **Null Handling**: Properly handles null values for optional fields
- **Date Formatting**: Dates are formatted as ISO 8601 strings
- **Enum Serialization**: Health status enums are serialized as string values
- **Hierarchical Data**: Parent-child relationships are properly serialized

### Field Validation Rules
- **Required Fields**: `authorName`, `isNormalAnnouncement`, `isClosed` are always required
- **Conditional Fields**: `healthStatus` is null when `isNormalAnnouncement` is true
- **Timestamp Fields**: All timestamp fields follow ISO 8601 format

## Integration Points

### API Endpoints
- **GET /status**: Returns `StatusesResponse` or `StatusesWithCountResponse`
- **POST /status**: Returns `CreateStatusResponse`
- **GET /status/system**: Returns `SystemStatusesResponse` or `SystemStatusesWithCountResponse`

### Service Layer Integration
- **Data Transformation**: Converts entity objects to response DTOs
- **Relationship Loading**: Handles loading of parent-child relationships
- **Filtering**: Supports filtering by health status, closure state, etc.

### Client Integration
- **TypeScript Clients**: Provides type-safe response structures
- **API Documentation**: Generates comprehensive Swagger documentation
- **Validation**: Ensures response data integrity

## Technical Specifications

### API Documentation Features
```typescript
@ApiProperty({
  description: `서버 상태${lineBreakFromMD}${generateGFMTable(
    [['key', 'description']].concat(
      getKenAndValueArrayFromEnum(HealthStatusEnum),
    ),
  )}`,
  required: false,
  nullable: true,
  enum: HealthStatusEnum,
})
```

### Response Serialization
- **JSON Format**: All responses are serialized as JSON
- **Date Format**: Timestamps use ISO 8601 format (`YYYY-MM-DDTHH:mm:ss.sssZ`)
- **Enum Format**: Enums are serialized as string values
- **Null Values**: Properly handles null values without omitting fields

### Performance Considerations
- **Lazy Loading**: Hierarchical data is loaded on-demand
- **Pagination**: Supports count-based pagination for large datasets
- **Selective Loading**: Only loads necessary fields for each response type

## Usage Examples

### API Response Examples

#### Create Status Response
```json
{
  "status": {
    "authorName": "System Admin",
    "description": "Scheduled maintenance for database upgrades",
    "isNormalAnnouncement": false,
    "isClosed": false,
    "healthStatus": "InMaintenanceMode",
    "issuedAt": "2024-01-01T02:00:00.000Z",
    "closedAt": null,
    "estimatedCompletionTime": "2024-01-01T04:00:00.000Z",
    "parentStatusUUID": null
  }
}
```

#### System Status Response with Hierarchy
```json
{
  "statuses": [
    {
      "authorName": "System Admin",
      "description": "Maintenance extended due to complications",
      "isNormalAnnouncement": false,
      "isClosed": false,
      "healthStatus": "InMaintenanceMode",
      "issuedAt": "2024-01-01T04:00:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": "2024-01-01T06:00:00.000Z",
      "parentStatusUUID": "123e4567-e89b-12d3-a456-426614174000",
      "parentStatus": {
        "authorName": "System Admin",
        "description": "Scheduled maintenance for database upgrades",
        "isNormalAnnouncement": false,
        "isClosed": true,
        "healthStatus": "InMaintenanceMode",
        "issuedAt": "2024-01-01T02:00:00.000Z",
        "closedAt": "2024-01-01T04:00:00.000Z",
        "estimatedCompletionTime": "2024-01-01T04:00:00.000Z",
        "parentStatusUUID": null,
        "parentStatus": null,
        "childStatusHistoryList": null
      },
      "childStatusHistoryList": null
    }
  ]
}
```

#### Paginated Response
```json
{
  "statuses": [
    {
      "authorName": "System Admin",
      "description": "System is operating normally",
      "isNormalAnnouncement": false,
      "isClosed": true,
      "healthStatus": "OperatingNormally",
      "issuedAt": "2024-01-01T06:00:00.000Z",
      "closedAt": "2024-01-01T06:00:00.000Z",
      "estimatedCompletionTime": null,
      "parentStatusUUID": null
    }
  ],
  "totalCount": 1
}
```

### Service Layer Usage
```typescript
// Transform entity to response DTO
const transformToResponse = (status: Status): StatusBaseResponse => {
  return {
    authorName: status.authorName,
    description: status.description,
    isNormalAnnouncement: status.isNormalAnnouncement,
    isClosed: status.isClosed,
    healthStatus: status.healthStatus,
    issuedAt: status.issuedAt,
    closedAt: status.closedAt,
    estimatedCompletionTime: status.estimatedCompletionTime,
    parentStatusUUID: status.parentStatusUUID,
  };
};

// Create response with count
const createStatusListResponse = (
  statuses: Status[],
  totalCount: number
): StatusesWithCountResponse => {
  return {
    statuses: statuses.map(transformToResponse),
    totalCount,
  };
};
```

## Reconstruction Guidelines

### Response Class Recreation Steps
1. **Define Base Response**: Create `StatusBaseResponse` with core fields
2. **Add Hierarchy Support**: Create `SystemStatusBaseResponse` with relationships
3. **Create Specific Responses**: Define operation-specific response types
4. **Add Documentation**: Include comprehensive Swagger documentation
5. **Implement Validation**: Add validation decorators where needed
6. **Test Serialization**: Ensure proper JSON serialization

### API Documentation Setup
```typescript
// Example API endpoint documentation
@ApiOperation({
  summary: 'Get system status list',
  description: 'Retrieve list of system status records with optional filtering',
})
@ApiOkResponse({
  description: 'Status list retrieved successfully',
  type: SystemStatusesWithCountResponse,
})
@ApiQuery({
  name: 'healthStatus',
  required: false,
  enum: HealthStatusEnum,
  description: 'Filter by health status',
})
```

### Response Transformation
```typescript
// Entity to response transformation
class StatusResponseTransformer {
  static toBaseResponse(entity: Status): StatusBaseResponse {
    return {
      authorName: entity.authorName,
      description: entity.description,
      isNormalAnnouncement: entity.isNormalAnnouncement,
      isClosed: entity.isClosed,
      healthStatus: entity.healthStatus,
      issuedAt: entity.issuedAt,
      closedAt: entity.closedAt,
      estimatedCompletionTime: entity.estimatedCompletionTime,
      parentStatusUUID: entity.parentStatusUUID,
    };
  }

  static toSystemResponse(entity: Status): SystemStatusBaseResponse {
    return {
      ...this.toBaseResponse(entity),
      parentStatus: entity.parentStatus ? this.toSystemResponse(entity.parentStatus) : null,
      childStatusHistoryList: entity.childStatusHistoryList 
        ? entity.childStatusHistoryList.map(child => this.toSystemResponse(child))
        : null,
    };
  }
}
```

## Testing Requirements

### Unit Tests
- Test response object construction
- Test field validation and serialization
- Test null value handling
- Test enum serialization

### Integration Tests
- Test API response format
- Test hierarchical data loading
- Test pagination functionality
- Test response transformation

### Performance Tests
- Test response serialization performance
- Test large dataset handling
- Test hierarchical data loading performance

## Domain Context
Within the HongTong system architecture, the status response types serve as:
- **API Contract**: Standardized response structure for status endpoints
- **Type Safety**: Compile-time type checking for response data
- **Documentation**: Comprehensive API documentation for clients
- **Integration**: Consistent data format for frontend and external systems

This response module is part of the **System Operations** domain and provides the interface layer between the status service and client applications.