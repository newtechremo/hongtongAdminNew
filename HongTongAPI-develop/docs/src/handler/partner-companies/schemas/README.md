# Partner Companies Schemas

## Overview

The Partner Companies Schemas module contains MongoDB document schemas for partner company data storage. This is part of the dual database architecture where partner company metadata, location data, and document-related information are stored in MongoDB for flexible document-based operations.

## Component Purpose

This module defines the MongoDB schema for partner companies (협력업체), providing a document-based representation that complements the relational MySQL data. The schema supports geospatial queries for location-based features and maintains audit trail information.

## Technical Architecture

### File Structure
```
schemas/
└── partner-company.schema.ts    # MongoDB schema definition
```

### Core Schema: PartnerCompanySchema

**File**: `partner-company.schema.ts`

The `PartnerCompanySchema` extends `RemoBaseSchema` and provides a MongoDB document model for partner company data.

#### Key Properties

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `uuid` | String | Yes | Unique identifier matching MySQL entity |
| `name` | String | Yes | Partner company name (현장 이름) |
| `partnerCompanyCoordinated` | GeoJSON Point | No | Geospatial coordinates [longitude, latitude] |
| `createdAt` | Date | Yes | Creation timestamp (auto-generated) |
| `updatedAt` | Date | Yes | Last modification timestamp (auto-generated) |
| `deletedAt` | Date | No | Soft deletion timestamp |

#### Geospatial Features

```typescript
partnerCompanyCoordinated: {
  type: { type: String, enum: ['Point'] },
  coordinates: {
    type: [Number],  // [longitude, latitude]
    required: false,
  },
}
```

**Geospatial Index**: `2dsphere` index on `partnerCompanyCoordinated` for efficient location-based queries.

## Dependencies

### Internal Dependencies
- `RemoBaseSchema` - Base schema class providing common functionality
- `RemoBaseGetSchemaReturnType` - MongoDB module type definitions
- `uuidValidator` - UUID validation utility

### External Dependencies
- `mongoose` - MongoDB ODM for schema definition and document hydration
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### Schema Definition Pattern

```typescript
static getSchema = (): RemoBaseGetSchemaReturnType => {
  const options = {
    collection: 'partnercompanyschemas',
    autoCreate: true,
    autoIndex: true,
    timestamps: true
  };
  
  const schema = new Schema({
    uuid: { type: String, required: true, validate: uuidValidator },
    name: { type: String, required: true },
    partnerCompanyCoordinated: { /* GeoJSON Point */ },
    deletedAt: { type: Date, required: false }
  }, options);
  
  schema.index({ partnerCompanyCoordinated: '2dsphere' });
  return { schema, options };
};
```

### Model Injection

```typescript
static getModelInjectName = (): string => `${this.name}.model`;
static getCollectionName = () => PartnerCompanySchema.name.toLowerCase() + 's';
```

**Collection Name**: `partnercompanyschemas`
**Injection Token**: `PartnerCompanySchema.model`

## Business Logic and Rules

### Data Synchronization
- **UUID Consistency**: UUID field maintains referential integrity with MySQL `PartnerCompanyEntity`
- **Name Mapping**: Partner company name stored for document queries and aggregations
- **Location Services**: Coordinates stored as GeoJSON Point for proximity searches and mapping features

### Soft Deletion
- Uses `deletedAt` timestamp for soft deletion pattern
- Maintains data integrity while allowing logical removal

### Audit Trail
- Automatic timestamps via Mongoose `timestamps` option
- Creation and modification tracking for compliance

## Integration Points

### With MySQL Layer
- **Dual Database Pattern**: Complements relational `PartnerCompanyEntity` in MySQL
- **UUID Synchronization**: Maintains consistency across database systems
- **Transactional Coordination**: Used in dual-database transaction patterns

### With Business Modules
- **Location Services**: Geospatial queries for partner company proximity
- **Document Management**: Metadata storage for partner company documents
- **Audit and Reporting**: Historical data and change tracking

### With External Services
- **Mapping Integration**: Coordinates used for location-based features
- **Geofencing**: Proximity-based notifications and validations

## Technical Specifications

### Performance Characteristics
- **Geospatial Index**: Optimized for location-based queries
- **UUID Index**: Implicit index for fast UUID lookups
- **Collection Size**: Lightweight schema optimized for read performance

### Query Patterns
```typescript
// Geospatial queries
await partnerCompanyModel.find({
  partnerCompanyCoordinated: {
    $near: {
      $geometry: { type: "Point", coordinates: [longitude, latitude] },
      $maxDistance: 1000
    }
  }
});

// UUID-based lookups
await partnerCompanyModel.findOne({ uuid: partnerCompanyUUID });
```

### Validation Rules
- **UUID Format**: Validated using `uuidValidator`
- **Coordinate Format**: GeoJSON Point validation
- **Required Fields**: UUID and name are mandatory

## Reconstruction Guidelines

### Schema Evolution
1. **Add New Fields**: Add optional fields with proper defaults
2. **Modify Existing**: Use MongoDB schema versioning
3. **Index Changes**: Update index strategy carefully to avoid performance impact

### Migration Patterns
```typescript
// Add new field
{
  newField: { type: String, default: null, required: false }
}

// Update index
schema.index({ newField: 1 });
schema.index({ partnerCompanyCoordinated: '2dsphere' }); // Maintain existing
```

### Testing Considerations
- **Geospatial Testing**: Test coordinate validation and proximity queries
- **UUID Consistency**: Verify synchronization with MySQL layer
- **Performance Testing**: Monitor index performance with scale

## Error Handling

### Validation Errors
- **UUID Validation**: Invalid UUID format handling
- **GeoJSON Validation**: Coordinate validation and format checking
- **Required Field Validation**: Name and UUID presence validation

### Common Issues
- **Coordinate Format**: Ensure [longitude, latitude] order
- **Index Performance**: Monitor geospatial query performance
- **Memory Usage**: Large coordinate datasets require optimization

## Security Considerations

### Data Protection
- **Location Privacy**: Sensitive coordinate data handling
- **UUID Security**: Prevent UUID enumeration attacks
- **Soft Deletion**: Ensure deleted data is properly filtered

### Access Control
- **Schema-Level Security**: MongoDB collection-level permissions
- **Application-Level**: Guard and permission integration
- **Data Encryption**: Consider encryption for sensitive location data

---

**Component Classification**: P1 (Core Business Functionality)
**Domain**: Partner Company Management
**Database**: MongoDB (Document Store)
**Integration Level**: High (Dual Database Architecture)

✅ Created documentation: ./docs/src/handler/partner-companies/schemas/README.md