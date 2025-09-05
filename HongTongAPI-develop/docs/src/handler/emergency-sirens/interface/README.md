# Emergency Sirens Interface Documentation

## Component Overview

The `interface` component provides TypeScript type definitions and interfaces that standardize data structures and service method return types for the emergency sirens domain. These interfaces ensure type safety and define contracts for FCM messaging and emergency siren service aggregation operations.

**Location**: `./src/handler/emergency-sirens/interface/`  
**Type**: Type Definition Component  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Emergency Sirens (비상사이렌) - Safety Management

## Architecture

### Component Structure
```
interface/
├── emergency-siren-service-method-return-type.ts
└── receiveFCMMessageDataPayload.interface.ts
```

### Dependencies

#### Internal Dependencies
- `mongoose` - Types.ObjectId for MongoDB document IDs
- `../schemas/emergency-siren.schema` - EmergencySirenDocument type
- `../../../types/message-resource-type` - AllResourceType for FCM messaging

#### External Dependencies
- `mongoose` - MongoDB TypeScript types

## Core Implementation

### 1. Emergency Siren Service Return Types

**File**: `emergency-siren-service-method-return-type.ts`

#### Base Types

##### evacueeCountAggregationResultItemBaseType
```typescript
type evacueeCountAggregationResultItemBaseType = {
  totalTargetCount: number;    // 총 대상자 수
  evacueeCount: number;        // 대피완료자 수  
  NonEvacueeCount: number;     // 미대피자 수
};
```
- **Purpose**: Base statistics for evacuation progress tracking
- **Business Logic**: Provides quantitative metrics for emergency response effectiveness

##### evacueeCountAggregationResultItemType
```typescript
type evacueeCountAggregationResultItemType = 
  evacueeCountAggregationResultItemBaseType & {
    _id: Types.ObjectId;
  };
```
- **Purpose**: MongoDB aggregation result with document ID
- **Use Case**: Direct aggregation pipeline results from MongoDB

#### Service Method Return Types

##### findEmergencySirenDocumentsReturnType
```typescript
type findEmergencySirenDocumentsReturnType = EmergencySirenDocument & 
  Omit<evacueeCountAggregationResultItemType, '_id'>;
```
- **Purpose**: Emergency siren document enriched with evacuation statistics
- **Pattern**: Composition of document data with computed metrics
- **Usage**: Service methods returning enhanced siren documents

##### Organization-Specific Types
```typescript
type contractorEvacueeCountResultItemType = 
  evacueeCountAggregationResultItemBaseType & {
    contractorUUID: string;
  };

type partnerCompanyEvacueeCountResultItemType = 
  evacueeCountAggregationResultItemBaseType & {
    partnerCompanyUUID: string;
  };
```
- **Purpose**: Organization-scoped evacuation statistics
- **Business Context**: Separate tracking for contractors (시공사) vs partner companies (협력사)

##### Detail View Return Type
```typescript
type findOneEmergencySirenDocumentForDetailReturnType = {
  emergencySiren: EmergencySirenDocument;
  contractorAggregate?: Array<contractorEvacueeCountResultItemType>;
  partnerCompanyAggregate: Array<partnerCompanyEvacueeCountResultItemType>;
};
```
- **Purpose**: Comprehensive emergency siren details with organizational breakdown
- **Structure**: Main document + separate aggregates for each organization type
- **Optional Field**: `contractorAggregate` optional for partner-company-only scenarios

##### Enhanced Response Types
```typescript
type contractorEvacueeCountReformatItemType = 
  contractorEvacueeCountResultItemType & {
    name: string;
  };

type PartnerCompanyEvacueeCountReformatItemType = 
  partnerCompanyEvacueeCountResultItemType & {
    name: string;
  };
```
- **Purpose**: API response-ready types with human-readable organization names
- **Enhancement**: Adds organization name for frontend display

### 2. FCM Message Interface

**File**: `receiveFCMMessageDataPayload.interface.ts`

#### IReceiveFCMMessageDataPayload<T>
```typescript
interface IReceiveFCMMessageDataPayload<T> {
  isRemoFCM: boolean | string;
  receiverUUID?: string | Array<string>;
  resourceType: AllResourceType;
  data: T | Record<string, string> | string;
}
```

#### Field Specifications

##### isRemoFCM
- **Type**: `boolean | string`
- **Purpose**: Identifies messages from the Remo system
- **Usage**: `true` for RemoFcmDataBaseDto inherited messages
- **Serialization**: Handles JSON.stringify/parse round-trip scenarios

##### receiverUUID
- **Type**: `string | Array<string>` (optional)
- **Purpose**: Target user identification
- **Scope**: Individual users or user groups
- **Exclusions**: Not set for topic/broadcast messages

##### resourceType
- **Type**: `AllResourceType`
- **Purpose**: Categorizes message content by business domain
- **Examples**: 
  - Contractor initialization completion → Contractor resource
  - TongPlace permission modification → TongPlacePermission resource

##### data
- **Type**: `T | Record<string, string> | string`
- **Purpose**: Flexible message payload container
- **Validation**: DTO class validation before JSON serialization
- **Processing**: JSON.stringify/parse for wire transmission

## Business Logic Integration

### Emergency Response Workflow
1. **Evacuation Initiation**: Service methods use these types to aggregate real-time evacuation data
2. **Progress Tracking**: Statistics types enable monitoring of evacuation effectiveness
3. **Organization Management**: Separate tracking ensures accountability across contractors and partners
4. **Real-time Updates**: FCM interface supports push notifications to mobile devices

### Data Flow Patterns
```
MongoDB Aggregation → evacueeCountAggregationResultItemType
Service Processing → findEmergencySirenDocumentsReturnType  
API Response → Enhanced types with organization names
FCM Notification → IReceiveFCMMessageDataPayload<specific_payload>
```

## Integration Points

### Service Layer Integration
These interfaces are consumed by:
- `EmergencySirensService`: Main emergency siren business logic
- `EmergencySirenTargetUsersService`: Escape target management
- `FcmService`: Firebase Cloud Messaging operations

### MongoDB Aggregation Integration
- **Pipeline Results**: Types match MongoDB aggregation output structures
- **Performance**: Typed aggregations enable efficient evacuation statistics
- **Real-time**: Support for live aggregation during active emergencies

### Firebase Cloud Messaging Integration
- **Message Standardization**: IReceiveFCMMessageDataPayload ensures consistent message format
- **Type Safety**: Generic type parameter maintains payload type safety
- **Cross-platform**: Supports Android, iOS, and web push notifications

## Technical Specifications

### Type Safety Features
- **Generic Constraints**: FCM interface uses generic types for payload validation
- **Composition Patterns**: Uses TypeScript intersection types for data enrichment
- **Optional Fields**: Proper handling of conditional data (contractor vs partner company)

### MongoDB Compatibility
- **ObjectId Integration**: Direct use of `Types.ObjectId` from mongoose
- **Aggregation Alignment**: Types match MongoDB aggregation pipeline output
- **Document Enrichment**: Combines document data with computed statistics

### Serialization Considerations
- **JSON Round-trip**: FCM interface handles JSON.stringify/parse scenarios
- **Type Preservation**: Maintains type safety through serialization boundaries
- **Flexible Payloads**: Supports various data formats for different message types

## Usage Examples

### Service Method Implementation
```typescript
async findEmergencySiren(id: string): Promise<findEmergencySirenDocumentsReturnType> {
  const aggregationResult = await this.aggregateEvacuationStats(id);
  return {
    ...emergencySirenDocument,
    totalTargetCount: aggregationResult.totalTargetCount,
    evacueeCount: aggregationResult.evacueeCount,
    NonEvacueeCount: aggregationResult.NonEvacueeCount
  };
}
```

### FCM Message Creation
```typescript
const fcmMessage: IReceiveFCMMessageDataPayload<EmergencyAlert> = {
  isRemoFCM: true,
  receiverUUID: ["user-1", "user-2"],
  resourceType: AllResourceType.EMERGENCY_SIREN,
  data: {
    sirenId: "emergency-123",
    location: "Building A",
    severity: "HIGH"
  }
};
```

### Aggregation Result Processing
```typescript
const detailResult: findOneEmergencySirenDocumentForDetailReturnType = {
  emergencySiren: sirenDocument,
  contractorAggregate: [{
    contractorUUID: "contractor-123",
    totalTargetCount: 50,
    evacueeCount: 35,
    NonEvacueeCount: 15
  }],
  partnerCompanyAggregate: [{
    partnerCompanyUUID: "partner-456", 
    totalTargetCount: 20,
    evacueeCount: 18,
    NonEvacueeCount: 2
  }]
};
```

## Reconstruction Guidelines

### Dependencies Installation
```bash
npm install mongoose
npm install @types/mongoose
```

### Type Definition Structure
1. **Evacuation Statistics**: Start with base evacuation count types
2. **Organization Types**: Add contractor and partner company variants  
3. **Service Returns**: Compose document types with statistics
4. **FCM Interface**: Define flexible message payload interface

### Implementation Patterns
1. **Type Composition**: Use intersection types for data enrichment
2. **Generic Interfaces**: Leverage TypeScript generics for reusable types
3. **Optional Fields**: Handle conditional data with optional properties
4. **MongoDB Alignment**: Ensure types match aggregation pipeline outputs

### Testing Strategies
- **Type Coverage**: Ensure all service methods have proper return types
- **Serialization**: Test JSON round-trip for FCM messages
- **Aggregation**: Validate types match actual MongoDB aggregation results
- **Optional Fields**: Test scenarios with missing contractor/partner data

## Security Considerations

### Data Privacy
- **UUID-based**: All identification uses UUIDs rather than sensitive data
- **Organization Scoping**: Statistics limited to organization boundaries
- **Message Targeting**: FCM interface supports precise user targeting

### Type Safety
- **Compile-time Validation**: TypeScript prevents runtime type errors
- **Generic Constraints**: Template types ensure payload type safety
- **Interface Contracts**: Strict interfaces prevent malformed data

---

These interfaces form the foundation of type-safe emergency response operations, ensuring reliable data structures for critical safety functionality in construction site management.