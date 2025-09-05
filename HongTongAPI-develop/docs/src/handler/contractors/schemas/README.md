# Contractors Schemas Module

## Overview

This module contains MongoDB schema definitions for the Contractors domain, providing document-based storage for contractor-related geographic and supplementary data in the HongTong construction management system. The schemas module implements the MongoDB side of the dual database architecture, handling spatial data and document-based information that complements the relational data stored in MySQL.

## Component Purpose

**Domain**: Contractor Management (개인 근로자 관리)  
**Type**: P1 - Major Business Domain  
**Location**: `./src/handler/contractors/schemas`  
**Dependencies**: MongoDB/Mongoose, Base schema classes, UUID validators

The schemas module defines the MongoDB document structure for contractors, focusing primarily on geospatial data management and providing a document-based view of contractor information for location-based queries and spatial operations.

## Technical Architecture

### Module Structure

```
schemas/
└── contractor.schema.ts      # MongoDB schema for contractor spatial and document data
```

### Dependencies

#### Internal Dependencies
- `../../../base/remoBaseSchema` - Base MongoDB schema class
- `../../../mongo-database/mongodb.module` - MongoDB module types
- `../../../mongo-database/utils/validators/schema-property-validators` - Schema validation utilities

#### External Dependencies
- `mongoose` - MongoDB ODM (HydratedDocument, Schema)
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### ContractorSchema Class

**Primary Schema**: `ContractorSchema`  
**Collection**: `contractors` (lowercase + plural)  
**Document Type**: `ContractorDocument` (HydratedDocument<ContractorSchema>)

#### Schema Structure

```typescript
export class ContractorSchema extends RemoBaseSchema {
  uuid: string                    // Unique identifier linking to MySQL entity
  name: string                   // Contractor company name
  contractorCoordinated: any     // GeoJSON Point for spatial queries
  createdAt: Date               // Document creation timestamp
  updatedAt: Date               // Document update timestamp  
  deletedAt?: Date              // Soft deletion timestamp (optional)
}
```

#### Key Features

1. **Geospatial Data Management**
   ```typescript
   contractorCoordinated: {
     type: { type: String, enum: ['Point'] },  // GeoJSON Point type
     coordinates: {
       type: [Number],                         // [longitude, latitude] array
       required: false,
     },
   }
   ```

2. **Spatial Indexing**
   ```typescript
   schema.index({ contractorCoordinated: '2dsphere' });
   ```

3. **UUID Validation**
   ```typescript
   uuid: {
     type: String,
     required: true,
     validate: uuidValidator,  // Custom UUID validation
   }
   ```

## Business Logic and Rules

### Geospatial Data Management

**Purpose**: Enable location-based contractor queries and spatial analysis

**Implementation Details**:
- Uses GeoJSON Point format for standard compliance
- Supports MongoDB's 2dsphere index for efficient spatial queries
- Coordinates stored as `[longitude, latitude]` array (GeoJSON standard)
- Optional coordinates allow for contractors without specified locations

**Spatial Query Capabilities**:
- Find contractors within radius of a point
- Calculate distances between contractors and TongPlaces (현장)
- Perform geographic clustering and analysis
- Support location-based search and filtering

### Document Synchronization

**Dual Database Pattern**:
- MySQL stores transactional contractor data (business details, permissions)
- MongoDB stores document and spatial data (location, supplementary info)
- UUID field provides cross-database linking
- Maintains data consistency between relational and document stores

### Soft Deletion Support

**Implementation**:
- `deletedAt` field enables soft deletion in MongoDB
- Maintains referential integrity with MySQL paranoid entities
- Allows for data recovery and audit trails
- Supports temporal queries and historical data analysis

## Integration Points

### MySQL-MongoDB Synchronization

**Data Flow**:
1. Contractor entity operations in MySQL trigger MongoDB updates
2. UUID serves as primary linking mechanism
3. Transactional consistency maintained through service layer coordination
4. Geographic data changes propagated from MySQL to MongoDB

**Consistency Management**:
- Service layer handles dual database transactions
- Error handling ensures data consistency across databases
- Rollback mechanisms for failed synchronization operations

### Spatial Query Integration

**Location Services**:
- Integration with TongPlace location data for proximity analysis
- Support for attendance tracking based on geographic proximity
- Mobile app location services integration
- Map-based contractor discovery and management

### Search and Discovery

**Geographic Search**:
- Location-based contractor search capabilities
- Integration with search services for combined text and spatial queries
- Performance optimization through spatial indexing
- Support for complex geographic filtering

## Technical Specifications

### Schema Configuration

**Collection Settings**:
```typescript
const options = {
  collection: 'contractors',        // Explicit collection name
  autoCreate: true,                // Auto-create collection
  autoIndex: true,                 // Auto-create indexes
  timestamps: {
    createdAt: 'createdAt',        // Custom timestamp field names
    updatedAt: 'updatedAt',
  },
};
```

**Index Strategy**:
- **2dsphere index** on `contractorCoordinated` for spatial queries
- Automatic timestamp indexing for temporal queries
- UUID indexing for cross-database lookups

### Data Validation

**Field Validation**:
- UUID format validation using custom validator
- GeoJSON Point type enforcement
- Required field validation for core data
- Optional field handling for incomplete data

**Schema-Level Constraints**:
- Type safety through TypeScript interface definition
- Mongoose schema validation for runtime checks
- API documentation integration through decorators

### Performance Considerations

**Indexing Strategy**:
- 2dsphere index optimizes spatial queries
- Compound indexes may be needed for complex queries
- Regular index maintenance for optimal performance

**Query Optimization**:
- Spatial queries use MongoDB's optimized geospatial engine
- Proper coordinate ordering (longitude, latitude) for performance
- Index hints for complex spatial operations

## Reconstruction Guidelines

### Adding New Fields

1. **Schema Extension**
   ```typescript
   // Add new fields to schema definition
   @ApiProperty({
     description: 'Field description in Korean',
     required: false,
     nullable: true,
   })
   newField?: FieldType;
   ```

2. **Database Schema Update**
   ```typescript
   // Update MongoDB schema
   const schema = new Schema({
     // existing fields...
     newField: {
       type: FieldType,
       required: false,
       // additional constraints
     },
   }, options);
   ```

3. **Migration Considerations**
   - Plan for existing document migration
   - Consider default values for new fields
   - Test with large datasets for performance impact

### Extending Geospatial Features

1. **Additional Spatial Data**
   ```typescript
   // Add new geospatial fields
   serviceArea: {
     type: {
       type: String,
       enum: ['Polygon', 'MultiPolygon']
     },
     coordinates: [[[Number]]]  // Polygon coordinates
   }
   ```

2. **New Spatial Indexes**
   ```typescript
   // Add specialized spatial indexes
   schema.index({ serviceArea: '2dsphere' });
   schema.index({ contractorCoordinated: 1, serviceArea: 1 }); // Compound
   ```

### Integration Patterns

1. **Cross-Database Operations**
   ```typescript
   // Service layer pattern for dual database operations
   async updateContractorLocation(uuid: string, coordinates: [number, number]) {
     // Update MySQL entity
     await this.mysqlRepo.update(uuid, { longitude: coordinates[0], latitude: coordinates[1] });
     
     // Update MongoDB document
     await this.mongoModel.updateOne(
       { uuid },
       { contractorCoordinated: { type: 'Point', coordinates } }
     );
   }
   ```

2. **Spatial Query Patterns**
   ```typescript
   // Location-based search
   async findContractorsNearPoint(longitude: number, latitude: number, maxDistance: number) {
     return this.mongoModel.find({
       contractorCoordinated: {
         $near: {
           $geometry: { type: 'Point', coordinates: [longitude, latitude] },
           $maxDistance: maxDistance
         }
       }
     });
   }
   ```

### Performance Optimization

1. **Query Optimization**
   - Use appropriate spatial operators ($near, $geoWithin, $geoIntersects)
   - Limit result sets for performance
   - Consider pagination for large spatial queries

2. **Index Management**
   - Monitor index usage and performance
   - Consider compound indexes for complex queries
   - Regular index analysis and optimization

3. **Data Management**
   - Implement data archiving for historical documents
   - Consider sharding for large-scale deployments
   - Monitor document size and collection growth

## Security Considerations

### Data Protection
- Geographic data privacy considerations
- Access control for location information
- Audit trails for spatial data changes

### Validation Security
- Input validation for coordinate data
- Prevention of coordinate injection attacks
- Validation of GeoJSON structure integrity

### Cross-Database Security
- Secure UUID handling between databases
- Transaction security for dual database operations
- Consistent access control across MySQL and MongoDB

This documentation provides comprehensive guidance for understanding and extending the MongoDB schema implementation for the Contractors domain, focusing on geospatial capabilities and dual database integration patterns.