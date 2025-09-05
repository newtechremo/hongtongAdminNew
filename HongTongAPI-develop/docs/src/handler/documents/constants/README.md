# Documents Constants Module

## Overview

The `documents/constants` folder contains essential query filter and selection constants for the document management system within the HongTong construction site management platform. This component is classified as **P1 (Core Business)** functionality, providing critical data access patterns for the largest document management module in the system.

## Component Purpose

This constants module defines standardized query projections and field selections for various document types, ensuring consistent data retrieval patterns across the document management system. It supports both MySQL (TypeORM) and MongoDB (Mongoose) data access layers with type-safe query builders.

## Technical Architecture

### Dual Database Query Support

#### MySQL Query Selection
**File**: `document.default-select.ts`  
**Purpose**: TypeORM FindOptionsSelect for MySQL Document entity

```typescript
export const DocumentDefaultSelect: FindOptionsSelect<Document> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  type: true,
};
```

#### MongoDB Query Projections  
**File**: `risk-assessment-document.filter.ts`  
**Purpose**: Mongoose ProjectionType for various MongoDB document schemas

### Document Type Coverage

The constants support multiple specialized document types:

1. **Risk Assessment Documents** (`RiskAssessmentDocumentDocument`)
2. **TBM Documents** (`TBMDocument`) - Tool Box Meeting records
3. **Work Plan Documents** (`WorkPlanForVehicleOperationsDocument`)
4. **Meeting Records** (`RiskAssessmentMeetingRecordDocument`)

## Core Implementation Details

### MySQL Document Selection Pattern
**Location**: `document.default-select.ts:4`

```typescript
// Standard entity fields for MySQL queries
{
  id: true,           // Primary key
  uuid: true,         // UUID identifier
  createdAt: true,    // Creation timestamp
  updatedAt: true,    // Modification timestamp
  deletedAt: true,    // Soft deletion timestamp
  type: true,         // Document type discriminator
}
```

### MongoDB Projection Patterns

#### Risk Assessment Document Filters
**Default Filter** (`RiskAssessmentDocumentDefaultFilter`):
- **Usage**: Public API responses
- **Fields**: 25 fields including business data and metadata
- **Includes**: `jobTitle` field for user context

**Internal Filter** (`RiskAssessmentDocumentInternalFilter`):
- **Usage**: Internal system operations  
- **Fields**: 23 fields (excludes `jobTitle`)
- **Purpose**: Optimized for internal processing

#### TBM Document Filters  
**Default Filter** (`TBMDocumentDefaultFilter`):
- **Fields**: 33 fields including TBM-specific data
- **Specialized Fields**: 
  - `sourceRiskAssessmentDocumentId` - Source document reference
  - `workingDay` - Work schedule information
  - `aChaAccidents` - Accident prevention data
  - `taskDescription` - Work task details
  - `safetyMeasure` - Safety protocols
  - `riskFactor` - Identified risks
  - `riskLevelMode` - Risk assessment level
  - `tbmImages` - Associated images
  - `etcDescription` - Additional notes

**Internal Filter** (`TBMDocumentInternalFilter`):
- **Fields**: 25 fields optimized for internal operations
- **Differences**: Excludes `sourceRiskAssessmentDocumentId`, `taskDescription`, `safetyMeasure`, `riskFactor`, `riskLevelMode`
- **Includes**: `notes` field for internal tracking

#### Work Plan Document Filter
**Default Filter** (`WorkPlanDocumentDefaultFilter`):
- **Fields**: 36 fields for comprehensive work planning
- **Specialized Fields**:
  - `workingCategory` - Type of work
  - `workingName` - Work description
  - `workingPlace` - Location details
  - `workerCount` - Personnel count
  - `isSettled` - Settlement status
  - `operatingState` - Current operation status
  - `operators` - Equipment operators
  - `flaggers` - Safety flaggers
  - `preliminaryResearch` - Pre-work research
  - `machineEquipmentSpecifications` - Equipment details
  - `workplaceSafetyCheckList` - Safety checklists
  - `operatingPathAndMethod` - Operational procedures

#### Meeting Record Document Filter
**Default Filter** (`RiskAssessmentMeetingRecordDocumentDefaultFilter`):
- **Fields**: 21 fields for meeting documentation
- **Specialized Fields**:
  - `sourceRiskAssessmentDocumentId` - Source document reference
  - `meetingPlaceName` - Meeting location
  - `description` - Meeting description
  - `notes` - Meeting notes
  - `files` - Attached files
  - `meetingDay` - Meeting date

## Dependencies

### Internal Dependencies
- **Document Entity**: `../entities/document.entity` (MySQL)
- **MongoDB Schemas**:
  - `../schemas/risk-assessment-document.schema`
  - `../schemas/tbm-document.schema`
  - `../schemas/work-plan-for-vehicle-operation-document.schema`
  - `../schemas/risk-assessment-meeting-record.schema`

### External Dependencies
- **TypeORM**: `FindOptionsSelect` type for MySQL queries
- **Mongoose**: `ProjectionType` type for MongoDB projections

## Business Logic and Rules

### Data Access Patterns
1. **Selective Field Loading**: Only required fields are loaded to optimize performance
2. **Type Safety**: All projections are type-checked against schema definitions
3. **Consistent Metadata**: All filters include standard audit fields (createdAt, updatedAt, deletedAt)
4. **Business Context**: Public filters include user-relevant fields (authorName, jobTitle)

### Filter Differentiation Strategy
- **Default Filters**: For external API responses and user interfaces
- **Internal Filters**: For system processing and background operations
- **Specialized Filters**: Type-specific fields for document variants

### Field Selection Logic
**Common Fields** (present in all filters):
- `_id` - MongoDB document identifier
- `isSingleTongPlaceDocument` - Multi-site document flag
- `approvalLine` - Approval workflow reference
- `contractor` - Associated contractor
- `partnerCompany` - Associated partner company
- `tongPlace` - Associated construction site
- `kind` - Document kind/category
- `authorName` - Document author
- `isApproved` - Approval status
- Standard audit fields (createdAt, updatedAt, deletedAt)

## Integration Points

### Document Management System
- Provides query optimization for document retrieval
- Ensures consistent field selection across different document types
- Supports the largest module in the system (45 DTOs, 26 schemas)

### Database Layer Integration
- **MySQL Integration**: TypeORM entity field selection
- **MongoDB Integration**: Mongoose projection definitions
- **Performance Optimization**: Reduced data transfer and processing overhead

### API Layer Support
- Standard response formatting
- Consistent field availability for frontend applications
- Type-safe query building

## Technical Specifications

### Performance Characteristics
- **Reduced Network Transfer**: Only required fields transmitted
- **Memory Optimization**: Smaller object footprints in application memory
- **Query Performance**: Database query optimization through field limiting
- **Type Safety**: Compile-time validation of field selections

### Filter Complexity Analysis
| Filter Type | Field Count | Specialized Fields | Use Case |
|-------------|-------------|-------------------|----------|
| DocumentDefaultSelect | 6 | 1 (type) | MySQL basic queries |
| RiskAssessmentDefault | 25 | 8 | Public API responses |
| RiskAssessmentInternal | 23 | 6 | Internal processing |
| TBMDefault | 33 | 12 | TBM document APIs |
| TBMInternal | 25 | 7 | TBM processing |
| WorkPlanDefault | 36 | 15 | Work plan APIs |
| MeetingRecordDefault | 21 | 6 | Meeting record APIs |

## Usage Patterns

### MongoDB Query Usage
```typescript
// Risk Assessment Document retrieval
const documents = await riskAssessmentModel.find(
  { tongPlace: tongPlaceId },
  RiskAssessmentDocumentDefaultFilter
);

// TBM Document with internal fields
const tbmDocs = await tbmModel.find(
  { contractor: contractorId },
  TBMDocumentInternalFilter
);
```

### TypeORM Query Usage
```typescript
// MySQL Document entity selection
const documents = await documentRepository.find({
  select: DocumentDefaultSelect,
  where: { type: DocumentType.RISK_ASSESSMENT }
});
```

## Reconstruction Guidelines

### If Rebuilding This Component
1. **Maintain Type Safety**: Preserve TypeScript type definitions for all projections
2. **Field Consistency**: Ensure all filters include standard audit fields
3. **Performance Focus**: Keep field selections minimal but complete for use cases
4. **Documentation**: Maintain clear separation between default and internal filters
5. **Schema Alignment**: Keep projections synchronized with schema definitions

### Extension Patterns
```typescript
// Adding new document type filter
export const NewDocumentTypeFilter: ProjectionType<NewDocumentSchema> = {
  // Standard fields
  _id: true,
  isSingleTongPlaceDocument: true,
  approvalLine: true,
  contractor: true,
  partnerCompany: true,
  tongPlace: true,
  authorName: true,
  isApproved: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  
  // Type-specific fields
  specialField1: true,
  specialField2: true,
};
```

### Optimization Opportunities
1. **Dynamic Projection**: Implement field selection based on user permissions
2. **Caching**: Cache common projections for frequently accessed documents
3. **Aggregation**: Add aggregation-specific projections for reporting
4. **Validation**: Add runtime validation for projection consistency

## Security Considerations

### Data Access Control
- Internal filters exclude sensitive fields from public APIs
- Field-level security through selective projection
- Audit trail preservation in all projections

### Performance Security
- Prevention of over-fetching sensitive data
- Reduced attack surface through minimal field exposure
- Query performance protection against DoS

## Related Components

### Document Management Ecosystem
- `documents/entities` - Entity definitions
- `documents/schemas` - MongoDB schema definitions  
- `documents/dto` - API request/response objects (45 files)
- `documents/services` - Business logic implementation
- `documents/controllers` - API endpoint handlers

### Cross-Module Integration
- Integration with contractor, partner-company, and tong-place modules
- Support for approval workflow system
- File management system integration

---

*This documentation represents the P1 core business functionality for document query optimization in the HongTong construction management system. The constants provide essential performance optimization and type safety for the largest document management module, supporting over 45 DTOs and 26 MongoDB schemas.*