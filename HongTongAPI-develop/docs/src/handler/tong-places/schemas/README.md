# TongPlace Schemas Component Documentation

## Overview

The `tong-places/schemas` directory contains MongoDB schema definitions for the TongPlace domain. This is a **P1 priority component** representing core business functionality for construction site (현장) management in the document database. The component provides the MongoDB data model that complements the MySQL TongPlace entity, specifically handling geospatial data and document-oriented features.

## Technical Architecture

### Component Structure

```
src/handler/tong-places/schemas/
└── tongPlace.schema.ts    # MongoDB schema for TongPlace geospatial data
```

### Dependencies

#### Internal Dependencies
- `../../../base/remoBaseSchema` - Base MongoDB schema inheritance
- `../../../mongo-database/mongodb.module` - MongoDB configuration types
- `../../../mongo-database/utils/validators/` - Schema validation utilities

#### External Dependencies
- `mongoose` - MongoDB ODM (v8.2.1)
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### 1. Schema Definition

#### TongPlaceSchema Class
```typescript
export class TongPlaceSchema extends RemoBaseSchema {
  uuid: string;                    // Unique identifier linking to MySQL entity
  name: string;                    // Construction site name
  tongPlaceCoordinated: any;       // GeoJSON Point coordinates [longitude, latitude]
  createdAt: Date;                 // Creation timestamp
  updatedAt: Date;                 // Last modification timestamp
  deletedAt?: Date;                // Soft deletion timestamp
}
```

#### Document Type Definition
```typescript
export type TongPlaceDocument = HydratedDocument<TongPlaceSchema>;
```

### 2. Geospatial Data Model

#### GeoJSON Point Structure
```typescript
tongPlaceCoordinated: {
  type: { type: String, enum: ['Point'] },
  coordinates: {
    type: [Number],
    required: false,
  },
}
```

**Coordinate Format**: `[longitude, latitude]` pair following GeoJSON standard
- **Longitude**: East-West position (-180 to 180)
- **Latitude**: North-South position (-90 to 90)
- **Example**: `[127.1234567, 37.1234567]` for Seoul area

#### 2dsphere Index
```typescript
schema.index({ tongPlaceCoordinated: '2dsphere' });
```

**Index Benefits**:
- Efficient geospatial queries (nearby sites, distance calculations)
- Support for MongoDB's geospatial operators ($near, $geoWithin, etc.)
- Spherical calculations for accurate distance measurements

### 3. Schema Configuration

#### Collection Settings
```typescript
const options = {
  collection: 'tongplaces',           // Collection name (lowercase + 's')
  autoCreate: true,                   // Automatically create collection
  autoIndex: true,                    // Automatically create indexes
  timestamps: {
    createdAt: 'createdAt',          // Auto-managed creation timestamp
    updatedAt: 'updatedAt',          // Auto-managed update timestamp
  },
};
```

#### Validation Rules
- **UUID Validation**: Uses `uuidValidator` for UUID format compliance
- **Required Fields**: `uuid` and `name` are mandatory
- **Optional Fields**: `coordinates` can be null for sites without location data
- **Soft Deletion**: `deletedAt` field for logical deletion

### 4. Static Methods

#### Model Injection
```typescript
static getModelInjectName = (): string => `${this.name}.model`;
```
Returns: `"TongPlaceSchema.model"` for NestJS dependency injection

#### Collection Naming
```typescript
static getCollectionName = () => TongPlaceSchema.name.toLowerCase() + 's';
```
Returns: `"tongplaces"` following MongoDB collection naming convention

#### Schema Factory
```typescript
static getSchema = (): RemoBaseGetSchemaReturnType => {
  // Returns complete schema definition with options
}
```

## Business Logic and Rules

### 1. Data Synchronization
- **UUID Linkage**: Links MongoDB documents to MySQL entities via `uuid` field
- **Name Consistency**: Site names synchronized between databases
- **State Management**: Deletion state tracked in both databases

### 2. Geospatial Features
- **Location Storage**: Precise coordinate storage for mapping and proximity searches
- **Optional Coordinates**: Sites can exist without location data during initial setup
- **Coordinate Validation**: Ensures valid latitude/longitude ranges

### 3. Document Lifecycle
- **Auto-timestamps**: Creation and modification times automatically managed
- **Soft Deletion**: Logical deletion preserves historical data
- **Index Maintenance**: Geospatial indexes automatically maintained

## Integration Points

### 1. Dual Database Architecture
- **MySQL Entity**: Relational data, business logic, transactions
- **MongoDB Schema**: Geospatial data, document features, flexible storage
- **Synchronization**: UUID-based linking ensures data consistency

### 2. Geospatial Services
- **Location Queries**: Find nearby construction sites
- **Distance Calculations**: Measure distances between sites
- **Area Searches**: Find sites within geographic boundaries
- **Mapping Integration**: Support for map-based interfaces

### 3. Search and Analytics
- **Text Search**: Site name-based searches combined with location
- **Aggregation Pipelines**: Complex geospatial analytics
- **Reporting**: Location-based reporting and statistics

## Technical Specifications

### 1. MongoDB Configuration
- **Version**: MongoDB 8.0+ with Mongoose 8.2.1
- **Index Type**: 2dsphere for spherical geospatial queries
- **Connection**: Shared connection pool with other MongoDB schemas
- **Collection**: `tongplaces` in the main database

### 2. Coordinate System
- **Standard**: WGS84 (EPSG:4326) coordinate reference system
- **Format**: GeoJSON Point specification
- **Precision**: Double precision floating point numbers
- **Validation**: Coordinate range validation (-180 ≤ lng ≤ 180, -90 ≤ lat ≤ 90)

### 3. Performance Optimization
- **Indexing**: 2dsphere index for geospatial performance
- **Query Optimization**: Efficient coordinate-based searches
- **Connection Pooling**: Shared MongoDB connection management
- **Schema Validation**: Built-in validation for data integrity

### 4. Data Types and Constraints

#### Field Specifications
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `uuid` | String | Yes | UUID v4 format | Links to MySQL entity |
| `name` | String | Yes | Non-empty | Construction site name |
| `tongPlaceCoordinated` | GeoJSON Point | No | Valid coordinates | Location data |
| `createdAt` | Date | Auto | Timestamp | Document creation time |
| `updatedAt` | Date | Auto | Timestamp | Last modification time |
| `deletedAt` | Date | No | Timestamp | Soft deletion marker |

## Error Handling

### 1. Validation Errors
- **UUID Format**: Invalid UUID format rejection
- **Coordinate Range**: Out-of-range coordinate validation
- **Required Fields**: Missing required field detection

### 2. Geospatial Errors
- **Invalid GeoJSON**: Malformed coordinate structure
- **Index Errors**: Geospatial index creation failures
- **Query Errors**: Invalid geospatial query parameters

### 3. Data Consistency
- **Duplicate UUIDs**: Prevention of duplicate document creation
- **Sync Failures**: Handling MongoDB-MySQL synchronization issues

## Query Patterns

### 1. Geospatial Queries

#### Find Nearby Sites
```typescript
// Find sites within 1000 meters of a point
const nearbySites = await tongPlaceModel.find({
  tongPlaceCoordinated: {
    $near: {
      $geometry: { type: 'Point', coordinates: [longitude, latitude] },
      $maxDistance: 1000
    }
  }
});
```

#### Area-based Search
```typescript
// Find sites within a polygon area
const sitesInArea = await tongPlaceModel.find({
  tongPlaceCoordinated: {
    $geoWithin: {
      $geometry: {
        type: 'Polygon',
        coordinates: [polygonCoordinates]
      }
    }
  }
});
```

### 2. Standard Queries

#### By UUID
```typescript
const site = await tongPlaceModel.findOne({ uuid: siteUUID });
```

#### By Name Pattern
```typescript
const sites = await tongPlaceModel.find({
  name: { $regex: searchPattern, $options: 'i' }
});
```

### 3. Aggregation Pipelines

#### Distance Calculation
```typescript
const sitesWithDistance = await tongPlaceModel.aggregate([
  {
    $geoNear: {
      near: { type: 'Point', coordinates: [longitude, latitude] },
      distanceField: 'distance',
      spherical: true
    }
  }
]);
```

## Reconstruction Guidelines

### 1. Schema Extensions
1. **Add New Fields**: Extend schema definition with new document properties
2. **Update Validation**: Add appropriate validation rules for new fields
3. **Index Management**: Create indexes for query performance
4. **Migration Scripts**: Handle existing document updates

### 2. Geospatial Enhancements
1. **Additional Geometry Types**: Support for polygons, lines, multi-points
2. **Enhanced Indexing**: Compound indexes combining geospatial and other fields
3. **Custom Validation**: Advanced coordinate validation rules
4. **Performance Optimization**: Query optimization for specific use cases

### 3. Integration Improvements
1. **Real-time Sync**: Implement change streams for real-time synchronization
2. **Conflict Resolution**: Handle synchronization conflicts gracefully
3. **Event-driven Updates**: Trigger-based updates from MySQL changes
4. **Batch Operations**: Efficient bulk operations for large datasets

### 4. Data Analytics
1. **Aggregation Pipelines**: Complex geospatial analytics
2. **Reporting Schemas**: Derived data for reporting purposes
3. **Time-series Data**: Historical location tracking
4. **Statistical Analysis**: Location-based business intelligence

## Performance Considerations

### 1. Index Strategy
- **Primary Index**: 2dsphere on `tongPlaceCoordinated`
- **Secondary Indexes**: Consider compound indexes for common query patterns
- **Index Maintenance**: Monitor index performance and rebuild as needed

### 2. Query Optimization
- **Coordinate Precision**: Balance precision with performance
- **Result Limiting**: Use appropriate limits for geospatial queries
- **Projection**: Select only required fields in queries
- **Aggregation Efficiency**: Optimize pipeline stages for performance

### 3. Memory Management
- **Connection Pooling**: Efficient connection management
- **Document Size**: Keep documents lightweight for performance
- **Caching Strategy**: Cache frequently accessed geospatial data

## Future Enhancement Opportunities

### 1. Advanced Geospatial Features
- **Area Calculations**: Site boundary and area management
- **Route Planning**: Optimal routing between sites
- **Geofencing**: Location-based alerts and notifications
- **Heat Maps**: Construction activity visualization

### 2. Real-time Capabilities
- **Live Tracking**: Real-time location updates
- **Change Streams**: MongoDB change stream integration
- **Event Processing**: Location-based event handling
- **WebSocket Integration**: Real-time geospatial updates

### 3. Analytics and Reporting
- **Spatial Analytics**: Advanced geospatial analysis
- **Business Intelligence**: Location-based insights
- **Performance Metrics**: Site performance by location
- **Predictive Analytics**: Location-based predictions

---

This comprehensive documentation covers all aspects of the TongPlace schemas component, providing detailed implementation guidance for MongoDB-based geospatial data management in the construction site domain.