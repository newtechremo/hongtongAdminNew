# Message Gateway Constants Component Documentation

## Component Overview

The `src/handler/message-gate-way/constants` folder contains MongoDB projection filters and constants for the WebSocket message gateway system. This component is part of the **real-time communication** infrastructure within the HongTong construction site management system and provides optimized data filtering for emergency response and safety monitoring.

**Component Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Domain**: Real-time Communication & Emergency Response  
**Technology**: MongoDB Projections, WebSocket Gateway

## Technical Architecture

### Core Structure
```
src/handler/message-gate-way/constants/
└── escape-target-document.filter.ts    # MongoDB projection filters for escape target documents
```

**File Count**: 1 file  
**Primary Focus**: Emergency siren and escape target data filtering for real-time WebSocket communications

### Data Filtering Architecture

The component implements MongoDB projection patterns to optimize data transmission over WebSocket connections:

1. **Projection Filters**: Selective field inclusion/exclusion for different use cases
2. **Performance Optimization**: Reduced payload sizes for real-time communication
3. **Context-Specific Views**: Different filter sets for different WebSocket scenarios
4. **Security Filtering**: Controlled data exposure based on access patterns

## Dependencies

### Internal Dependencies
- `../../emergency-sirens/schemas/escape-target.schema` - Escape target document schema definition

### External Dependencies
- `mongoose` - MongoDB ODM (`ProjectionType`)

## Core Implementation Details

### 1. Escape Target Document Projection Filters

**Purpose**: Defines MongoDB projection filters for emergency escape target documents transmitted via WebSocket connections.

**File**: `escape-target-document.filter.ts`

#### Filter Definitions

##### `EscapeTargetDocumentPayloadDefaultFilter`
**Purpose**: Standard projection for detailed escape target information in WebSocket payloads.

**Included Fields**:
- **Identifiers**: `_id`, `contractorUUID`, `partnerCompanyUUID`, `tongPlaceUUID`, `userUUID`
- **Emergency Context**: `emergencySiren`, `isEscape`, `escapedAtLocal`
- **User Information**: `phone`, `userName`, `jobTitle`, `affiliatedCompany`
- **Permission Context**: `role`, `permissionProfileUUID`, `permissionProfileType`
- **Location Data**: `locationHistory`, `attendanceAtLocal`
- **Timestamps**: `createdAt`, `updatedAt`

**Use Case**: Comprehensive escape target data for emergency monitoring dashboards and detailed tracking interfaces.

##### `EscapeTargetDocumentListPayloadDefaultFilter`
**Purpose**: Optimized projection for list views and summary displays.

**Included Fields**:
- **Identifiers**: `_id`, `contractorUUID`, `partnerCompanyUUID`, `tongPlaceUUID`, `userUUID`
- **Emergency Context**: `emergencySiren`, `isEscape`
- **Basic User Info**: `phone`, `userName`, `jobTitle`, `affiliatedCompany`, `role`

**Excluded Fields**:
- `permissionProfileUUID`, `permissionProfileType` - Permission details not needed in lists
- `locationHistory`, `attendanceAtLocal` - Location data omitted for performance
- `escapedAtLocal` - Detailed escape timing not needed in overview
- `createdAt`, `updatedAt` - Timestamps omitted in list views

**Use Case**: Emergency escape target lists, overview screens, and bulk status displays where minimal data transfer is crucial.

##### `EscapeTargetDocumentPayloadIncludeLatestLocationFilter`
**Purpose**: Includes location data with only the most recent location history entry.

**Included Fields**:
- All fields from `EscapeTargetDocumentPayloadDefaultFilter`
- **Optimized Location**: `locationHistory: { $slice: -1 }` - Only latest location entry

**MongoDB Aggregation Feature**:
- Uses `$slice: -1` operator to include only the last element of the `locationHistory` array
- Maintains location context while minimizing data transfer
- Critical for real-time location tracking without historical overhead

**Use Case**: Real-time location monitoring where current position is needed but historical movement data is not required.

##### `EscapeTargetDocumentSirenGuardDefaultFilter`
**Purpose**: Specialized projection for siren guard/monitoring systems.

**Included Fields**:
- **Identifiers**: `_id`, `contractorUUID`, `partnerCompanyUUID`, `tongPlaceUUID`, `userUUID`
- **Emergency Context**: `emergencySiren`, `isEscape`, `escapedAtLocal`
- **User Information**: `phone`, `userName`, `jobTitle`, `affiliatedCompany`
- **Permission Context**: `role`, `permissionProfileUUID`, `permissionProfileType`
- **Attendance Status**: `attendanceAtLocal`

**Excluded Fields**:
- `locationHistory` - Location history not needed for guard systems
- `createdAt`, `updatedAt` - Timestamps omitted for guard interfaces

**Use Case**: Emergency response guard systems, security monitoring interfaces, and automated emergency response systems.

## Business Logic and Rules

### 1. Emergency Response Data Requirements
- **Real-time Performance**: Projections optimized to minimize WebSocket payload sizes
- **Context-Aware Filtering**: Different data requirements for different emergency response roles
- **Location Optimization**: Latest location data prioritized over historical tracking
- **Permission Awareness**: Permission context included for access control enforcement

### 2. Data Security and Privacy
- **Selective Exposure**: Only necessary fields included in each projection
- **Role-Based Filtering**: Permission profile information maintained for authorization
- **Personal Data Protection**: Phone numbers included only in contexts requiring direct contact
- **Audit Trail**: Timestamp fields selectively included based on monitoring requirements

### 3. Performance Optimization Rules
- **Payload Minimization**: Each filter removes unnecessary fields for specific use cases
- **Array Slicing**: Location history limited to most recent entry when historical data not needed
- **Selective Timestamps**: Creation/update times included only when temporal context is important
- **Network Efficiency**: Reduced data transfer for real-time emergency communications

### 4. Emergency Response Context
- **Escape Status Tracking**: `isEscape` and `escapedAtLocal` fields consistently included for emergency monitoring
- **Siren Integration**: `emergencySiren` field maintained across all filters for emergency context
- **User Identification**: Multiple UUID fields ensure proper user/organization association
- **Contact Information**: Phone numbers included for emergency communication requirements

## Integration Points

### 1. With Emergency Sirens Module
- **Schema Integration**: Directly uses `EscapeTargetDocument` type from emergency sirens schema
- **Data Consistency**: Projections align with emergency siren document structure
- **Emergency Workflows**: Supports emergency siren activation and escape tracking workflows

### 2. With Message Gateway Module
- **WebSocket Payloads**: Filters used to optimize WebSocket message payloads
- **Real-time Updates**: Enables efficient real-time emergency status updates
- **Event Broadcasting**: Supports selective data broadcasting to different client types

### 3. With MongoDB Operations
- **Query Optimization**: Projections improve query performance by reducing field selection
- **Index Utilization**: Selective field access can leverage MongoDB indexes more efficiently
- **Memory Usage**: Reduced memory footprint for large document collections

### 4. With Client Applications
- **Mobile Optimization**: Reduced payload sizes critical for mobile emergency response apps
- **Dashboard Efficiency**: Optimized data for real-time emergency monitoring dashboards
- **Role-Based Views**: Different projections support different user interface requirements

## Technical Specifications

### MongoDB Projection Patterns
- **Type Safety**: Uses `ProjectionType<EscapeTargetDocument>` for compile-time type checking
- **Field Selection**: Explicit `true` values for included fields (MongoDB projection syntax)
- **Array Operations**: Uses MongoDB `$slice` operator for array field optimization
- **Performance Focus**: All projections designed for minimal data transfer

### WebSocket Integration
- **Payload Optimization**: Reduces WebSocket message sizes for real-time performance
- **Selective Broadcasting**: Enables different data views for different client connections
- **Emergency Response**: Supports urgent data transmission during emergency scenarios
- **Network Efficiency**: Minimizes bandwidth usage for mobile and low-bandwidth connections

### Type Definitions
```typescript
// Type safety for MongoDB projections
ProjectionType<EscapeTargetDocument>

// Array slicing for location history
locationHistory: { $slice: -1 }  // Last element only

// Field inclusion pattern
fieldName: true  // Include field in projection
// Omitted fields are automatically excluded
```

### Performance Considerations
- **Query Speed**: Reduced field selection improves MongoDB query performance
- **Memory Usage**: Smaller documents reduce memory consumption in Node.js
- **Network Transfer**: Optimized for WebSocket real-time communication requirements
- **Client Processing**: Reduced client-side data processing overhead

## Reconstruction Guidelines

### 1. Adding New Projection Filters
```typescript
export const NewEscapeTargetDocumentFilter: ProjectionType<EscapeTargetDocument> = {
  // Required identifiers
  _id: true,
  contractorUUID: true,
  tongPlaceUUID: true,
  
  // Use case specific fields
  specificField: true,
  
  // Array operations if needed
  arrayField: { $slice: -5 },  // Last 5 elements
};
```

### 2. Modifying Existing Filters
- Consider impact on existing WebSocket clients
- Maintain backward compatibility for critical emergency systems
- Test performance implications of field additions/removals
- Update corresponding client-side interfaces

### 3. Adding Array Optimizations
```typescript
// Latest N elements
locationHistory: { $slice: -N }

// Skip and limit pattern
locationHistory: { $slice: [skipCount, limitCount] }

// First N elements
locationHistory: { $slice: N }
```

### 4. Security Considerations
- Review field exposure for sensitive information
- Ensure permission fields are included for authorization
- Consider data privacy implications of new fields
- Validate field access patterns match security requirements

### 5. Performance Optimization
- Monitor MongoDB query performance after changes
- Test WebSocket payload sizes with new projections
- Validate network transfer efficiency
- Consider client-side processing capabilities

---

This constants component provides critical data filtering capabilities for the message gateway system, enabling efficient real-time emergency response communications while maintaining security and performance standards. The projection filters are specifically designed to support emergency scenarios where fast, reliable data transmission can be life-critical.