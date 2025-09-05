# Agreements Responses Documentation

## Overview
The `agreements/responses` folder contains response DTOs for the agreements module API endpoints. These classes define the structure and format of successful responses returned by the agreements service, providing consistent API responses with proper documentation and type safety.

## Architecture & Structure

### File Structure
```
src/handler/agreements/responses/
└── agreement.success.response.ts          # Success response DTO for agreement operations
```

### Response Class Hierarchy
```
BaseParanoidResponse (base class)
└── AgreementDefaultSuccessResponse (concrete response)
    ├── Paranoid entity fields (id, uuid, timestamps, deletedAt)
    ├── Agreement-specific fields
    └── API documentation metadata
```

## Core Components

### AgreementDefaultSuccessResponse
The primary response class for successful agreement operations, extending the base paranoid response structure.

#### Response Structure
```typescript
export class AgreementDefaultSuccessResponse extends BaseParanoidResponse {
  fileUUID: string;                        // Associated file identifier
  userUUID: string;                        // User who created/signed agreement
  resource: AttendanceCompanyType;         // Resource type classification
  resourcePermissionProfileUUID: string;   // Permission context identifier
  type: FileEnumType;                      // Agreement document type
  agreementJson: string;                   // Structured agreement content
}
```

#### Inherited Fields (from BaseParanoidResponse)
- `id`: Database primary key
- `uuid`: Unique identifier
- `createdAt`: Creation timestamp
- `updatedAt`: Last modification timestamp
- `deletedAt`: Soft delete timestamp (nullable)

## Dependencies

### Internal Dependencies
- `../../../base/responseBaseClass`: Base response class with paranoid delete support
- `../../tong-place-attendance-infos/enum/affiliated-company-type`: Company type enums
- `../../files/enum/file.enum`: File type definitions

### External Dependencies
- `@nestjs/swagger`: API documentation decorators

## Technical Implementation

### API Documentation
Each field includes comprehensive Swagger documentation:
- **Description**: Clear field purpose and usage
- **Required**: Field necessity indication
- **Nullable**: Null value possibility
- **Type Information**: Data type specifications

### Field Specifications
```typescript
// File association
@ApiProperty({
  description: 'fileUUID',
  required: true,
  nullable: false,
})
fileUUID: string;

// User association
@ApiProperty({
  description: 'userUUID',
  required: true,
  nullable: false,
})
userUUID: string;

// Resource classification
@ApiProperty({
  description: 'resource',
  required: true,
  nullable: false,
})
resource: AttendanceCompanyType;

// Permission context
@ApiProperty({
  description: 'resourcePermissionProfileUUID',
  required: true,
  nullable: false,
})
resourcePermissionProfileUUID: string;

// Document type
@ApiProperty({
  description: 'file type',
  required: true,
  nullable: false,
})
type: FileEnumType;

// Agreement content
@ApiProperty({
  description: 'json',
  required: false,
  nullable: true,
})
agreementJson: string;
```

## Business Logic & Rules

### Response Construction
1. **Entity Mapping**: Direct mapping from Agreement entity
2. **Type Safety**: Enum-based type constraints
3. **Null Handling**: Proper nullable field handling
4. **Audit Information**: Timestamp and tracking data inclusion

### Data Transformation
- **JSON Serialization**: Agreement content as JSON string
- **UUID References**: Consistent UUID-based relationships
- **Enum Values**: Type-safe enum representations
- **Timestamp Formatting**: Standardized timestamp formats

### API Consistency
- **Standard Structure**: Consistent response format across endpoints
- **Documentation**: Complete API documentation integration
- **Type Safety**: Compile-time type checking
- **Validation**: Response structure validation

## Integration Points

### API Endpoints
Used by various agreement-related endpoints:
- **GET /agreements**: List agreements
- **GET /agreements/:uuid**: Get specific agreement
- **POST /agreements**: Create new agreement
- **PUT /agreements/:uuid**: Update agreement
- **DELETE /agreements/:uuid**: Soft delete agreement

### Response Scenarios
- **Success Operations**: Standard success response format
- **Data Retrieval**: Consistent data presentation
- **API Documentation**: Swagger schema generation
- **Client Integration**: Predictable response structure

### Error Handling
Works in conjunction with standard error responses:
- **BadRequestResponse**: Invalid request format
- **UnauthorizedResponse**: Authentication failures
- **ForbiddenResponse**: Permission denied
- **NotFoundResponse**: Resource not found

## Technical Specifications

### Response Format
```json
{
  "id": 123,
  "uuid": "agreement-uuid-456",
  "fileUUID": "file-uuid-789",
  "userUUID": "user-uuid-012",
  "resource": "CONTRACTOR",
  "resourcePermissionProfileUUID": "profile-uuid-345",
  "type": "AGREEMENT",
  "agreementJson": "{\"title\":\"개인정보 동의서\",\"locale\":\"ko-KR\",\"sectors\":[]}",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "deletedAt": null
}
```

### Content Type
- **Media Type**: application/json
- **Encoding**: UTF-8
- **Structure**: JSON object
- **Validation**: Schema-based validation

### Performance Considerations
- **Minimal Payload**: Only essential fields included
- **JSON Optimization**: Efficient JSON structure
- **Caching Headers**: Appropriate cache control
- **Compression**: Gzip-compatible format

## Reconstruction Guidelines

### Adding New Response Fields
1. Add field to response class
2. Include proper API documentation
3. Update field mappings in service layer
4. Ensure type safety
5. Update API documentation

### Creating New Response Types
1. Extend BaseParanoidResponse or create new base
2. Define field structure with proper types
3. Add comprehensive API documentation
4. Implement proper validation
5. Test response serialization

### Modifying Existing Responses
1. Maintain backward compatibility
2. Update API documentation
3. Version response if breaking changes
4. Update client integration guides
5. Test response transformation

## Usage Examples

### Service Layer Response Construction
```typescript
// In agreements service
async findAgreement(uuid: string): Promise<AgreementDefaultSuccessResponse> {
  const agreement = await this.agreementRepository.findOne({
    where: { uuid }
  });
  
  return {
    id: agreement.id,
    uuid: agreement.uuid,
    fileUUID: agreement.fileUUID,
    userUUID: agreement.userUUID,
    resource: agreement.resource,
    resourcePermissionProfileUUID: agreement.resourcePermissionProfileUUID,
    type: agreement.type,
    agreementJson: agreement.agreementJson,
    createdAt: agreement.createdAt,
    updatedAt: agreement.updatedAt,
    deletedAt: agreement.deletedAt
  };
}
```

### Controller Response Usage
```typescript
// In agreements controller
@Get(':uuid')
@ApiOkResponse({
  description: 'Agreement retrieved successfully',
  type: AgreementDefaultSuccessResponse
})
async getAgreement(@Param('uuid') uuid: string): Promise<AgreementDefaultSuccessResponse> {
  return await this.agreementsService.findAgreement(uuid);
}
```

### Client-Side Response Handling
```typescript
// Client-side TypeScript
interface AgreementResponse {
  id: number;
  uuid: string;
  fileUUID: string;
  userUUID: string;
  resource: string;
  resourcePermissionProfileUUID: string;
  type: string;
  agreementJson: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

// Response processing
const response: AgreementResponse = await fetch('/api/agreements/uuid-123')
  .then(res => res.json());
```

This response system provides consistent, well-documented API responses that integrate seamlessly with the broader agreements management system while maintaining type safety and proper documentation standards.