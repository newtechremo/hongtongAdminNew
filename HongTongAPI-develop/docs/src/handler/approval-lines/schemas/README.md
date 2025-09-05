# Approval Lines Schema Documentation

## Overview

The approval-lines schemas folder contains MongoDB schema definitions for the approval line workflow system in the HongTong construction management platform. This schema manages the document approval workflow data structure and integrates with the dual-database architecture.

## Component Structure

```
schemas/
└── approval-line.schema.ts      # MongoDB schema for approval line documents
```

## Technical Architecture

### Database Architecture Context

The approval line schema is part of the dual-database architecture:

- **MySQL (TypeORM)**: Stores relational approval line entities with foreign key relationships
- **MongoDB (Mongoose)**: Stores document-based approval line data with embedded approval items

### Schema Hierarchy

```typescript
RemoBaseSchema → ApprovalLine (MongoDB Schema)
```

## Core Implementation Details

### ApprovalLine Schema

**File**: `approval-line.schema.ts:13-117`

MongoDB document schema for approval line workflow data.

#### Key Properties

**Primary Identifiers**:
- `uuid`: string - 세팅한 결제라인 엔티티의 uuid (required, validated)
- `name`: string - 세팅한 결제라인 엔티티의 이름 (required)

**Organizational Context**:
- `tongPlaceUUID`: string - 현장UUID (required, validated)
- `contractorUUID`: string - 시공사 결재 라인 (optional, validated)
- `partnerCompanyUUID`: string - 협력사 결재 라인 (optional, validated)

**Approval Flow Data**:
- `approvalItemList`: ApprovalItemDocument[] - 결제라인 아이템 리스트 (required, default: [])

**Audit Trail**:
- `createdAt`: Date - 생성일 (auto-generated)
- `updatedAt`: Date - 수정일 (auto-generated)
- `deletedAt`: Date - 삭제 여부 (optional, soft delete)

#### Schema Configuration

**Collection Settings**:
```typescript
const options = {
  collection: ApprovalLine.getCollectionName(),    // 'approvallines'
  autoCreate: true,                                // Auto-create collection
  autoIndex: true,                                 // Auto-create indexes
  timestamps: {
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
  },
};
```

**Validation Rules**:
- `uuid`: Uses `uuidValidator` for UUID format validation
- `contractorUUID`: Optional UUID validation
- `partnerCompanyUUID`: Optional UUID validation
- `tongPlaceUUID`: Required UUID validation
- `approvalItemList`: Array with min/max length constraints (0-5 items)

#### Embedded Documents

**ApprovalItemList Structure**:
```typescript
approvalItemList: {
  type: [ApprovalItem.getSchema().schema],
  required: true,
  default: [],
  minLength: 0,
  maxLength: 5,
}
```

This embeds the complete ApprovalItem schema, allowing for denormalized document storage while maintaining relational integrity.

## Dependencies

### Internal Dependencies

- `../../../base/remoBaseSchema` - Base schema class
- `../../../mongo-database/mongodb.module` - MongoDB module types
- `../../approval-items/schemas/approval-item.schema` - Embedded approval item schema
- `../../../mongo-database/utils/validators/schema-property-validators` - UUID validation utilities

### External Dependencies

- `mongoose` - MongoDB ODM for schema definition and document handling
- `@nestjs/swagger` - API documentation decorators

## Business Logic Rules

### Validation Constraints

1. **UUID Validation**: All UUID fields must conform to UUID v4 format
2. **Approval Item Limits**: Maximum 5 approval items per approval line
3. **Exclusive Ownership**: Either `contractorUUID` OR `partnerCompanyUUID` should be set, not both
4. **Required References**: Must reference a valid `tongPlaceUUID`

### Data Integrity

1. **Embedded Consistency**: Approval items are embedded to ensure consistency
2. **Soft Delete**: Uses `deletedAt` field for soft deletion
3. **Audit Trail**: Automatic timestamp management
4. **Schema Validation**: Mongoose schema validation enforces data integrity

## Integration Points

### With MySQL Entities

The MongoDB schema complements the MySQL ApprovalLine entity:

**MySQL Entity** (`approval-line.entity.ts`):
- Stores relational data and foreign key relationships
- Handles complex queries and joins
- Manages transactional integrity

**MongoDB Schema** (`approval-line.schema.ts`):
- Stores denormalized document data
- Embeds approval items for efficient queries
- Handles complex nested document structures

### With Other Schemas

1. **ApprovalItem Schema**: Embedded as nested documents
2. **TongPlace References**: Links to TongPlace collection via UUID
3. **User References**: Connects to user data through approval items

## Technical Specifications

### Schema Methods

#### Static Methods

**getModelInjectName()**: Returns DI token for NestJS injection
```typescript
static getModelInjectName = (): string => `${this.name}.model`;
```

**getCollectionName()**: Returns MongoDB collection name
```typescript
static getCollectionName = () => ApprovalLine.name.toLowerCase() + 's';
```

**getSchema()**: Returns complete schema definition with options
```typescript
static getSchema = (): RemoBaseGetSchemaReturnType => {
  // Returns { schema, options }
}
```

### Document Type

```typescript
export type ApprovalLineDocument = HydratedDocument<ApprovalLine>;
```

This provides TypeScript type safety for MongoDB documents.

## Performance Considerations

### Index Strategy

The schema uses `autoIndex: true` for automatic index creation. Key indexes:
- `uuid` (unique identifier)
- `tongPlaceUUID` (query optimization)
- `contractorUUID` and `partnerCompanyUUID` (conditional queries)

### Query Optimization

1. **Embedded Documents**: Approval items are embedded for single-query retrieval
2. **Selective Loading**: Schema supports partial document loading
3. **Efficient Filtering**: UUID-based queries for optimal performance

## Reconstruction Guidelines

### Adding New Fields

1. **Schema Definition**: Add field to MongoDB schema
2. **Validation**: Include appropriate validators
3. **Documentation**: Add ApiProperty documentation
4. **Migration**: Consider data migration for existing documents

### Modifying Existing Fields

1. **Backward Compatibility**: Ensure existing documents remain valid
2. **Validation Updates**: Update validators as needed
3. **Index Updates**: Consider index implications
4. **Documentation**: Update API documentation

### Schema Evolution

1. **Version Control**: Consider schema versioning for major changes
2. **Migration Scripts**: Create migration scripts for data transformation
3. **Testing**: Thorough testing of schema changes
4. **Rollback Plans**: Plan for rollback scenarios

## Security Considerations

### Data Validation

1. **UUID Validation**: Prevents injection attacks through UUID validation
2. **Array Limits**: Prevents DoS attacks through array size limits
3. **Required Fields**: Ensures data integrity through required field validation
4. **Type Safety**: Mongoose schema validation provides type safety

### Access Control

1. **Document-Level Security**: Schema integrates with application-level security
2. **Field-Level Privacy**: Sensitive fields should be handled carefully
3. **Audit Trail**: Comprehensive audit trail for security monitoring

## Error Handling

### Validation Errors

Schema validation errors are handled by:
- Mongoose validation middleware
- Custom validation error handlers
- Integration with NestJS exception filters

### Common Error Patterns

1. **UUID Validation Failures**: Invalid UUID format
2. **Required Field Errors**: Missing required fields
3. **Array Length Errors**: Exceeding approval item limits
4. **Type Errors**: Invalid data types

## Best Practices

### Schema Design

1. **Denormalization**: Use embedded documents for related data
2. **Validation**: Implement comprehensive validation rules
3. **Indexing**: Strategic index placement for query optimization
4. **Documentation**: Comprehensive field documentation

### Data Modeling

1. **Embedded vs Referenced**: Choose appropriate data modeling strategy
2. **Consistency**: Maintain consistency with relational data
3. **Performance**: Optimize for common query patterns
4. **Scalability**: Design for future growth

## Testing Strategies

### Unit Testing

1. **Schema Validation**: Test validation rules
2. **Method Testing**: Test static methods
3. **Document Creation**: Test document creation and manipulation

### Integration Testing

1. **Database Operations**: Test CRUD operations
2. **Validation Integration**: Test validation with real data
3. **Performance Testing**: Test query performance

---

*This documentation provides a comprehensive guide to the approval-lines MongoDB schema, its structure, validation rules, and integration patterns within the HongTong construction management system.*