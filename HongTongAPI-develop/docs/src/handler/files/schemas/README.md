# Files Schemas Component Documentation

## Component Overview
**Path**: `./src/handler/files/schemas/`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

The files schemas component provides MongoDB schema definitions for file storage and management within the HongTong system. This component defines the structure and validation rules for file documents stored in MongoDB.

## Technical Architecture

### Files Structure
```
src/handler/files/schemas/
└── default-file.schema.ts      # Default file MongoDB schema
```

### Core Components

#### 1. DefaultFileSchema
MongoDB schema class for file document structure:

```typescript
export class DefaultFileSchema extends RemoBaseSchema {
  name: string;                    // Original file name
  url: string;                     // File URL (S3/CloudFront)
  sizeInBytes?: number;            // File size in bytes
  createdAt: Date;                 // Creation timestamp
  updatedAt: Date;                 // Last update timestamp
  deletedAt?: Date;                // Soft deletion timestamp
}
```

#### 2. Type Definitions
Supporting TypeScript types for type safety:

```typescript
export type DefaultFilePropsType = {
  url: string;
  name: string;
  sizeInBytes?: number;
};

export type DefaultFileDocument = HydratedDocument<DefaultFileSchema>;
```

#### 3. Static Methods
Schema utility methods for dependency injection and collection management:

```typescript
static getModelInjectName = (): string => `${this.name}.model`;
static getCollectionName = () => DefaultFileSchema.name.toLowerCase() + 's';
static getSchema = (): RemoBaseGetSchemaReturnType => { /* ... */ };
```

## Dependencies

### Internal Dependencies
- **Base Schema**: `../../../base/remoBaseSchema`
  - `RemoBaseSchema` - Base MongoDB schema class
- **Constants**: `../../../constants/VarcharConstants`
  - `FILE_NAME_LENGTH_CONSTANT` - File name length validation
- **MongoDB Module**: `../../../mongo-database/mongodb.module`
  - `RemoBaseGetSchemaReturnType` - Schema return type definition

### External Dependencies
- **@nestjs/swagger**: API documentation
  - `@ApiProperty` - Property documentation decorator
- **mongoose**: MongoDB ODM
  - `HydratedDocument` - Document type definition
  - `Schema` - Schema constructor

## Core Implementation Details

### Schema Definition

#### 1. Field Specifications
```typescript
const schema = new Schema({
  name: {
    type: String,
    required: true,
    maxLength: FILE_NAME_LENGTH_CONSTANT,
  },
  url: {
    type: String,
    required: true,
  },
  sizeInBytes: {
    type: Number,
    required: false,
    default: 0,
  },
  deletedAt: { 
    type: Date, 
    required: false 
  },
}, options);
```

#### 2. Schema Options
```typescript
const options = {
  collection: DefaultFileSchema.getCollectionName(),
  autoCreate: true,
  autoIndex: true,
  timestamps: {
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
  },
};
```

#### 3. Collection Management
- **Collection Name**: `defaultfiles` (auto-generated from class name)
- **Auto Creation**: Enabled for automatic collection creation
- **Auto Index**: Enabled for automatic index creation
- **Timestamps**: Automatic createdAt and updatedAt handling

### Field Validation Rules

#### 1. Name Field
- **Type**: String
- **Required**: Yes
- **Max Length**: Defined by `FILE_NAME_LENGTH_CONSTANT`
- **Purpose**: Store original file name

#### 2. URL Field
- **Type**: String
- **Required**: Yes
- **Purpose**: Store file URL (S3 or CloudFront)

#### 3. Size Field
- **Type**: Number
- **Required**: No
- **Default**: 0
- **Purpose**: Store file size in bytes
- **Legacy Support**: Handles files processed before size tracking

#### 4. Deletion Field
- **Type**: Date
- **Required**: No
- **Purpose**: Soft deletion timestamp
- **Pattern**: Paranoid deletion implementation

## Business Logic and Rules

### File Storage Strategy
- **Primary Storage**: MongoDB for file metadata
- **File Content**: Stored in AWS S3 or served via CloudFront
- **Size Tracking**: Optional with default value for backward compatibility
- **Soft Deletion**: Paranoid deletion pattern with deletedAt timestamp

### Validation Rules
- **Name Validation**: Maximum length constraint applied
- **URL Validation**: Required field, assumes valid URL format
- **Size Validation**: Optional numeric field, defaults to 0
- **Timestamp Validation**: Automatic handling via Mongoose timestamps

### Legacy Compatibility
- **Size Field**: Optional to support files created before size tracking
- **Default Values**: Proper defaults for backward compatibility
- **Migration Support**: Handles existing files without size information

## Integration Points

### 1. File Management Service
- Used by file upload/download services
- Integrated with file CRUD operations
- Connected to file validation logic

### 2. MongoDB Integration
- Extends `RemoBaseSchema` for consistent base functionality
- Uses MongoDB native timestamps
- Implements paranoid deletion pattern

### 3. AWS S3 Integration
- Stores S3 URLs for file access
- Supports CloudFront CDN URLs
- Handles presigned URL generation

### 4. API Documentation
- Swagger integration via `@ApiProperty` decorators
- Provides clear field descriptions
- Supports API contract validation

## Technical Specifications

### MongoDB Configuration
- **Collection**: `defaultfiles`
- **Indexes**: Auto-generated indexes enabled
- **Timestamps**: Automatic createdAt/updatedAt
- **Validation**: Schema-level validation rules

### Schema Inheritance
- **Base Class**: `RemoBaseSchema`
- **Pattern**: Consistent schema structure across application
- **Utilities**: Common schema utility methods

### Type Safety
- **TypeScript Types**: Full type safety with DefaultFilePropsType
- **Mongoose Types**: HydratedDocument for proper document typing
- **NestJS Integration**: Proper dependency injection typing

## Reconstruction Guidelines

### 1. Adding New Fields
```typescript
export class DefaultFileSchema extends RemoBaseSchema {
  // ... existing fields
  
  @ApiProperty({
    description: `새로운 파일 속성`,
    required: false,
    nullable: true,
  })
  newProperty?: string;
}

// Update schema definition
const schema = new Schema({
  // ... existing fields
  newProperty: {
    type: String,
    required: false,
  },
}, options);
```

### 2. Modifying Validation Rules
```typescript
// Update field constraints
name: {
  type: String,
  required: true,
  maxLength: NEW_FILE_NAME_LENGTH_CONSTANT,
  minLength: 1,  // Add minimum length
},
```

### 3. Adding Indexes
```typescript
static getSchema = (): RemoBaseGetSchemaReturnType => {
  const schema = new Schema(/* ... */);
  
  // Add custom indexes
  schema.index({ name: 1 });
  schema.index({ url: 1 });
  schema.index({ createdAt: -1 });
  
  return { schema, options };
};
```

### 4. Extending Type Definitions
```typescript
export type DefaultFilePropsType = {
  url: string;
  name: string;
  sizeInBytes?: number;
  newProperty?: string;  // Add new property
};

export type DefaultFileExtendedDocument = HydratedDocument<DefaultFileSchema> & {
  customMethod(): string;
};
```

### 5. Testing Guidelines
- Test schema validation rules
- Verify field constraints
- Test MongoDB document creation
- Validate timestamp handling
- Test soft deletion behavior
- Verify index creation
- Test type safety

## Domain Terminology
- **Schema**: 스키마 - Data structure definition
- **Document**: 문서 - MongoDB document instance
- **Collection**: 컬렉션 - MongoDB collection
- **Index**: 인덱스 - Database index for performance
- **Validation**: 검증 - Data validation rules
- **Timestamp**: 타임스탬프 - Time-based record tracking

## Integration with Other Components
- **RemoBaseSchema**: Inherits from base schema class
- **File Constants**: Uses system-wide file constants
- **MongoDB Module**: Integrates with MongoDB connection module
- **Swagger**: Provides API documentation
- **File Services**: Used by file management services

## Performance Considerations
- **Auto Index**: Enabled for optimal query performance
- **Field Lengths**: Constrained to prevent storage bloat
- **Optional Fields**: Reduces required storage for legacy files
- **Timestamps**: Efficient timestamp handling via Mongoose

## Security Considerations
- **URL Validation**: Assumes secure URL handling at service level
- **Size Limits**: File size tracking for storage management
- **Soft Deletion**: Paranoid deletion for audit trails
- **Field Constraints**: Proper field length limitations

## Notes
- This component follows the P2 priority level as supporting functionality
- The schema provides a clean interface for file metadata storage
- Legacy compatibility is maintained through optional fields and defaults
- The component integrates seamlessly with the dual database architecture
- Auto-indexing ensures good performance for file queries
- The paranoid deletion pattern maintains data integrity
- Type safety is enforced through comprehensive TypeScript definitions

✅ Created documentation: ./docs/src/handler/files/schemas/README.md