# Status DTO Documentation

## Component Overview

**Path**: `./src/handler/status/dto`  
**Type**: DTO Folder  
**Priority**: P2 (Supporting Functionality)  
**File Count**: 4 files

### Purpose
Data Transfer Objects for system status and announcement API operations, including creation, updates, querying, and deletion of status entries.

## Technical Architecture

### Structure
```
dto/
├── create-status-body.dto.ts     # Status creation request body
├── delete-status.dto.ts          # Status deletion request
├── find-status.dto.ts            # Status query parameters
└── update-status.dto.ts          # Status update request
```

### Dependencies

#### Internal Dependencies
- `../enums/health-status-enum` - Health status enumeration
- `../entities/status.entity` - Status entity type definitions
- `../../../base/pageNation` - Base pagination class
- `../../../utils/MarkDownUtils` - Markdown utility functions
- `../../../utils/EnumUtil` - Enum utility functions
- `../../../utils/transformWrapper` - Transform wrapper utility

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `class-validator` - Validation decorators
- `class-transformer` - Data transformation decorators

## Core Implementation

### CreateStatusBodyDto
**Location**: `create-status-body.dto.ts:20`

```typescript
export class CreateStatusBodyDto {
  healthStatus: HealthStatusEnum;
  title?: string;
  description: string;
  isNormalAnnouncement?: boolean;
  issuedAt?: Date;
  estimatedCompletionTime?: Date;
  parentStatusUUID?: string;
  files?: string[] | StatusFilesType;
}
```

**Purpose**: Base DTO for status creation requests

**Key Features**:
- **Health Status**: Enum validation with GFM table documentation
- **Flexible Content**: Optional title, required description
- **Announcement Type**: Distinguishes between maintenance and announcements
- **Temporal Fields**: Start time and estimated completion
- **Hierarchical Support**: Parent status UUID for extensions
- **File Attachments**: Support for up to 5 files

### CreateStatusDto
**Location**: `create-status-body.dto.ts:102`

```typescript
export class CreateStatusDto extends CreateStatusBodyDto {
  authorName: string;
}
```

**Purpose**: Extended DTO including author information for complete status creation

### DeleteStatusDto
**Location**: `delete-status.dto.ts:3`

```typescript
export class DeleteStatusDto {
  statusUUID: string;
}
```

**Purpose**: Simple DTO for status deletion requests

**Validation**: UUID v4 format validation

### FindAllStatusDto
**Location**: `find-status.dto.ts:5`

```typescript
export class FindAllStatusDto extends PageNation {
  healthStatus?: HealthStatusEnum;
}
```

**Purpose**: Query parameters for status listing with pagination

**Features**:
- **Pagination**: Inherits from base PageNation class
- **Health Filter**: Optional health status filtering

### FindAllNormalAnnouncementsStatusDto
**Location**: `find-status.dto.ts:10`

```typescript
export class FindAllNormalAnnouncementsStatusDto extends PageNation {}
```

**Purpose**: Query parameters specifically for normal announcements

### UpdateStatusDto
**Location**: `update-status.dto.ts:5`

```typescript
export class UpdateStatusDto extends PickType(CreateStatusBodyDto, [
  'issuedAt',
  'estimatedCompletionTime',
]) {
  description: string;
  isClosed: boolean;
  statusUUID: string;
}
```

**Purpose**: DTO for status update operations

**Features**:
- **Selective Fields**: Uses PickType for temporal fields
- **Status Control**: Can mark status as closed
- **Content Update**: Can update description
- **Target Identification**: Requires status UUID

## Business Logic

### Status System Design

#### Health Status Management
- **Health Monitoring**: Tracks system health with enum values
- **Maintenance Mode**: Supports maintenance status tracking
- **Hotfix Application**: Handles hotfix deployment status
- **Normal Operations**: Manages regular system announcements

#### Announcement vs. Maintenance
- **isNormalAnnouncement**: `true` for general announcements
- **healthStatus**: `null` for normal announcements
- **Maintenance Status**: Specific health status for system maintenance

#### Hierarchical Status Structure
- **Parent Status**: Initial status for extended operations
- **Child Status**: Extension statuses for longer maintenance
- **Status History**: Maintains relationship between parent and child statuses

### Validation Rules

#### Required Fields
- **description**: Always required for content
- **authorName**: Required for creation
- **statusUUID**: Required for updates and deletion

#### Optional Fields
- **title**: Optional supplementary information
- **healthStatus**: Optional for normal announcements
- **isNormalAnnouncement**: Optional, defaults to true
- **temporal fields**: Optional for flexible scheduling

#### Data Constraints
- **UUID Format**: V4 UUID validation for all UUID fields
- **Date Format**: ISO date string validation
- **File Limit**: Maximum 5 files for attachments
- **Boolean Transform**: Automatic boolean conversion

## Integration Points

### API Documentation Integration
- **Swagger Decorators**: Comprehensive API documentation
- **GFM Tables**: Rich enum documentation in API docs
- **File Upload**: Proper file upload endpoint documentation
- **Validation Messages**: Clear validation error descriptions

### Database Integration
- **Entity Mapping**: DTOs map to Status entity structure
- **Type Safety**: TypeScript interfaces ensure consistency
- **Relationship Support**: Parent-child status relationships
- **File Handling**: Supports both URL strings and file objects

### Service Layer Integration
- **Create Operations**: Complete status creation with validation
- **Update Operations**: Partial updates with field selection
- **Query Operations**: Flexible filtering and pagination
- **Delete Operations**: Safe deletion with UUID validation

## Technical Specifications

### Validation Schema
```typescript
interface StatusValidation {
  healthStatus: HealthStatusEnum;      // Enum validation
  title: string;                       // Optional string
  description: string;                 // Required string
  isNormalAnnouncement: boolean;       // Boolean transform
  issuedAt: Date;                      // ISO date string
  estimatedCompletionTime: Date;       // ISO date string
  parentStatusUUID: string;            // UUID v4
  files: string[] | StatusFilesType;   // File array or type
}
```

### API Documentation Features
- **Enum Tables**: Auto-generated enum documentation
- **File Upload**: Binary file upload specification
- **Date Formats**: ISO 8601 date-time format
- **Nested Objects**: Complex object structure documentation

## Usage Patterns

### Status Creation
```typescript
const createStatusDto: CreateStatusDto = {
  healthStatus: HealthStatusEnum.InMaintenanceMode,
  title: "System Maintenance",
  description: "Scheduled maintenance for system upgrade",
  isNormalAnnouncement: false,
  issuedAt: new Date(),
  estimatedCompletionTime: new Date(Date.now() + 3600000),
  authorName: "System Administrator"
};
```

### Status Query
```typescript
const findStatusDto: FindAllStatusDto = {
  page: 1,
  limit: 10,
  healthStatus: HealthStatusEnum.InMaintenanceMode
};
```

### Status Update
```typescript
const updateStatusDto: UpdateStatusDto = {
  statusUUID: "550e8400-e29b-41d4-a716-446655440000",
  description: "Maintenance extended by 30 minutes",
  isClosed: false,
  estimatedCompletionTime: new Date(Date.now() + 5400000)
};
```

## Error Handling

### Validation Errors
- **UUID Format**: Invalid UUID format errors
- **Date Format**: Invalid date string errors
- **Enum Values**: Invalid health status enum errors
- **Required Fields**: Missing required field errors

### Business Logic Validation
- **Announcement Logic**: Health status must be null for normal announcements
- **Parent Status**: Parent status must exist for child statuses
- **File Limits**: File count validation for attachments

## Performance Considerations

### DTO Optimization
- **Field Selection**: Only necessary fields for each operation
- **Inheritance**: Reuse base DTOs to reduce duplication
- **Validation**: Efficient validation with class-validator
- **Transformation**: Minimal data transformation overhead

### API Performance
- **Pagination**: Built-in pagination for large result sets
- **Filtering**: Efficient filtering by health status
- **Selective Updates**: Partial updates reduce payload size

## Maintenance Guidelines

### Adding New Fields
1. Add field to appropriate base DTO
2. Update validation decorators
3. Update Swagger documentation
4. Update entity mappings
5. Test validation rules

### Modifying Validation Rules
1. Update class-validator decorators
2. Update API documentation
3. Check backward compatibility
4. Update error handling
5. Test with various inputs

### Enum Updates
1. Update HealthStatusEnum
2. Update GFM table generation
3. Update API documentation
4. Check existing status compatibility

## Dependencies on System Components

### Required Services
- **Status Entity**: Database entity definition
- **Health Status Enum**: Status type definitions
- **Pagination Base**: Common pagination functionality
- **Validation System**: class-validator framework

### Utility Dependencies
- **MarkDownUtils**: Documentation generation
- **EnumUtil**: Enum processing utilities
- **TransformWrapper**: Data transformation helpers

## Reconstruction Guidelines

### File Recreation
1. **create-status-body.dto.ts**:
   - Define base creation DTO with all necessary fields
   - Add comprehensive validation decorators
   - Include Swagger documentation with enum tables
   - Support file uploads and hierarchical structure

2. **create-status.dto.ts**:
   - Extend base DTO with author information
   - Maintain validation consistency

3. **delete-status.dto.ts**:
   - Simple UUID validation for deletion
   - Ensure security with proper UUID format

4. **find-status.dto.ts**:
   - Extend pagination base class
   - Add health status filtering
   - Support both filtered and unfiltered queries

5. **update-status.dto.ts**:
   - Use PickType for selective field inheritance
   - Add status control fields
   - Maintain UUID validation

### Testing Strategy
- **Validation Testing**: Test all validation rules
- **Integration Testing**: Test with actual API endpoints
- **Error Handling**: Test invalid inputs and edge cases
- **Performance Testing**: Test with large datasets

### Documentation Maintenance
- Keep Swagger documentation updated
- Update GFM table generation for enum changes
- Maintain example usage patterns
- Document breaking changes

---

**System Context**: These DTOs are part of the Status system, providing standardized data structures for system health monitoring and announcement functionality in the workplace management platform. They support both maintenance status tracking and general announcement capabilities.