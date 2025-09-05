# Documents Entities Documentation

## Overview

The documents entities module defines the core data structures for document management in the HongTong system. This P1 priority module is fundamental to the document handling capabilities, providing TypeORM entities and interfaces for document-related operations.

## Architecture

### Module Structure
```
src/handler/documents/entities/
├── document.entity.ts     # Main Document entity
└── document.interface.ts  # Document interface definition
```

### Technical Stack
- **Framework**: TypeORM with NestJS
- **Pattern**: Entity-Interface separation pattern
- **Inheritance**: Extends RemoBaseParanoidEntity for soft deletion
- **API Documentation**: Swagger/OpenAPI annotations

## Core Components

### 1. Document Entity (`document.entity.ts`)

#### Purpose
Defines the primary Document entity for the system's document management functionality, handling various types of risk assessment and safety documents.

#### Technical Implementation

```typescript
@Entity()
export class Document extends RemoBaseParanoidEntity implements IDocument {
  @ApiProperty({
    description: `문서 타입 (최초, 정기, 수시, 상시 등)${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(DOCUMENT_TYPE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  type: DocumentTypeEnumType;
}
```

#### Key Features
- **Inheritance**: Extends `RemoBaseParanoidEntity` for:
  - UUID-based identification
  - Soft deletion (paranoid entity)
  - Timestamp management (createdAt, updatedAt)
  - Standard base entity functionality

- **Document Type Classification**: 
  - Required field defining document category
  - Uses enum-based typing for type safety
  - Maps to Korean descriptions for user display

- **API Documentation**:
  - Auto-generates Swagger documentation
  - Includes dynamic markdown table generation
  - Uses utility functions for enum documentation

#### Business Logic
- **Document Types**: Supports classification of documents into:
  - 최초 (FIRST_TIME): Initial assessments
  - 정기 (REGULAR_TERM): Regular/periodic assessments  
  - 수시 (OCCASIONAL): Occasional/ad-hoc assessments
  - 상시 (ALL_TIME): Continuous/ongoing assessments

### 2. Document Interface (`document.interface.ts`)

#### Purpose
Provides type-safe contract definition for document objects, ensuring consistency across the application.

#### Technical Implementation

```typescript
export interface IDocument {
  type: DocumentTypeEnumType;
}
```

#### Key Features
- **Type Safety**: Enforces document type requirement
- **Enum Integration**: Uses strongly-typed enum values
- **Contract Definition**: Defines minimum requirements for document objects

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity with paranoid delete
- `../enum/document-type.enum` - Document type definitions
- `../../../utils/MarkDownUtils` - Markdown table generation utilities
- `../../../utils/EnumUtil` - Enum processing utilities

### External Dependencies
- `@nestjs/swagger` - API documentation annotations
- `typeorm` - ORM entity decorators and functionality
- `class-validator` - Validation decorators (inherited)

## Integration Points

### Database Integration
- **Table Name**: Automatically generated as `documents` by TypeORM
- **Primary Key**: UUID-based from parent class
- **Soft Deletion**: Implemented via RemoBaseParanoidEntity
- **Indexing**: Inherits standard indexes from base entity

### API Integration
- **Swagger Documentation**: Auto-generated API documentation
- **Type Validation**: Integration with class-validator
- **Response Typing**: Used in API response DTOs

### Business Domain Integration
- **Risk Assessment**: Core entity for risk assessment documents
- **Safety Management**: Foundation for safety-related documentation
- **Compliance**: Supports regulatory document requirements
- **Workflow**: Integrates with approval and review processes

## Business Rules

### Document Type Constraints
1. **Required Field**: Document type must be specified
2. **Enum Validation**: Only predefined document types allowed
3. **Business Logic**: Type determines document processing workflow
4. **Audit Trail**: Changes tracked via paranoid entity timestamps

### Data Integrity
- **Non-nullable Type**: Prevents creation of untyped documents
- **Enum Consistency**: Type values must match defined enums
- **Soft Deletion**: Documents preserved for audit purposes
- **UUID Uniqueness**: Guaranteed unique identification

## Technical Specifications

### Performance Characteristics
- **Query Efficiency**: Indexed UUID primary key
- **Memory Usage**: Minimal entity footprint
- **Type Safety**: Compile-time type checking
- **Documentation**: Runtime API documentation generation

### Scalability Considerations
- **Soft Deletion**: Maintains referential integrity
- **Enum Extensibility**: Easy addition of new document types
- **Index Strategy**: Optimized for common query patterns
- **Cache Compatibility**: Suitable for entity caching

## Usage Patterns

### Common Operations
```typescript
// Create new document
const document = new Document();
document.type = DOCUMENT_TYPE_ENUM.FIRST_TIME;

// Query by type
const firstTimeDocuments = await repository.find({
  where: { type: DOCUMENT_TYPE_ENUM.FIRST_TIME }
});

// Type-safe interface usage
const processDocument = (doc: IDocument) => {
  // Type-safe access to document properties
  console.log(doc.type);
};
```

### Integration with Services
```typescript
@Injectable()
export class DocumentsService {
  async createDocument(type: DocumentTypeEnumType): Promise<Document> {
    const document = new Document();
    document.type = type;
    return await this.repository.save(document);
  }
}
```

## Error Handling

### Validation Errors
- **Type Mismatch**: Invalid enum values rejected at runtime
- **Null Values**: Column constraints prevent null type assignments
- **Database Constraints**: FK and unique constraints enforced

### Common Issues
1. **Invalid Type**: Assigning non-enum values to type field
2. **Missing Type**: Attempting to save without required type
3. **Soft Delete Confusion**: Accessing deleted entities without explicit inclusion

## Monitoring and Observability

### Key Metrics
- Document creation rate by type
- Soft deletion frequency
- Query performance by type filter
- API documentation access patterns

### Logging Integration
- Entity creation/update events logged via RemoLogger
- Type validation failures captured
- Soft deletion events tracked
- Performance metrics collected

## Security Considerations

### Access Control
- Entity-level access controlled by service layer
- Type-based authorization rules possible
- Audit trail maintained via timestamps
- Soft deletion prevents data loss

### Data Protection
- No sensitive data stored in base entity
- UUID prevents ID enumeration attacks  
- Soft deletion maintains compliance
- Type validation prevents injection

## Reconstruction Guidelines

### Dependencies Setup
1. Install TypeORM and NestJS dependencies
2. Set up base entity hierarchy (RemoBaseParanoidEntity)
3. Configure enum definitions
4. Set up utility functions for documentation

### Entity Creation
1. Create IDocument interface with type requirement
2. Implement Document entity extending base paranoid entity
3. Add type field with proper decorators
4. Configure Swagger documentation

### Integration Steps
1. Register entity in module providers
2. Create repository injection tokens
3. Set up service layer integration
4. Configure API documentation generation

### Testing Setup
1. Create test database configuration
2. Set up entity fixtures
3. Test enum validation
4. Verify soft deletion behavior

## Future Considerations

### Extensibility
- Additional document metadata fields
- Version control integration
- File attachment support
- Advanced search capabilities

### Performance Optimization
- Query optimization for type-based filtering
- Caching strategies for frequent queries
- Database indexing improvements
- Pagination support for large datasets

### Compliance Enhancement
- Audit log integration
- Retention policy implementation
- Encryption for sensitive documents
- Advanced access control models

---

**Note**: This entity forms the foundation of the documents domain. All document-related functionality builds upon this core structure. Changes to this entity should be carefully considered due to its fundamental role in the system.