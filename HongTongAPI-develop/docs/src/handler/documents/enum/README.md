# Documents Enum Documentation

## Overview

The documents enum module provides comprehensive type definitions and enumeration values for the document management system. This P1 priority module is essential for type safety, API documentation, and business logic consistency across the documents domain.

## Architecture

### Module Structure
```
src/handler/documents/enum/
├── document-type.enum.ts      # Document type classifications and work plan enums
└── confirm-list-type.enum.ts  # Confirmation status enumerations
```

### Design Patterns
- **Multi-Purpose Enums**: Single files containing related enum groups
- **Swagger Integration**: Separate display enums for API documentation
- **Type Safety**: TypeScript type definitions for all enum values
- **Internationalization**: Korean language mappings for user interfaces

## Core Components

### 1. Document Type Enum (`document-type.enum.ts`)

#### Document Type Classification

**Primary Document Types**
```typescript
export enum DOCUMENT_TYPE_ENUM {
  FIRST_TIME = 'FIRST_TIME',     // 최초 - Initial assessments
  REGULAR_TERM = 'REGULAR_TERM', // 정기 - Regular/periodic assessments
  OCCASIONAL = 'OCCASIONAL',     // 수시 - Occasional/ad-hoc assessments
  ALL_TIME = 'ALL_TIME',         // 상시 - Continuous/ongoing assessments
}
```

**Business Context**:
- **FIRST_TIME**: Initial risk assessments for new projects/sites
- **REGULAR_TERM**: Scheduled periodic assessments as per regulations
- **OCCASIONAL**: Event-driven assessments (incidents, changes, etc.)
- **ALL_TIME**: Continuous monitoring and assessment processes

**API Documentation Enum**
```typescript
export enum DOCUMENT_TYPE_SWAGGER {
  FIRST_TIME = '최초',
  REGULAR_TERM = '정기', 
  OCCASIONAL = '수시',
  ALL_TIME = '상시',
}
```

#### API Path Mapping
```typescript
export enum DOCUMENT_API_PATH_ENUM {
  'FIRST-RISK-ASSESSMENT' = 'first-risk-assessment',
  'REGULAR-RISK-ASSESSMENT' = 'regular-risk-assessment',
  'OCCASIONAL-RISK-ASSESSMENT' = 'occasional-risk-assessment',
  'ALL-TIME-RISK-ASSESSMENT' = 'all-time-risk-assessment',
}
```

**Purpose**: Maps document types to RESTful API endpoints for consistent routing.

#### Work Plan Actor Categories

**Actor Classification**
```typescript
export enum WORK_PLAN_ACTOR_CATEGORY_ENUM {
  'OPERATOR' = 'OPERATOR',    // 운전원 - Equipment operators
  'FLAGGER' = 'FLAGGER',      // 유도자(신호수) - Traffic controllers/flaggers
}
```

**Business Context**:
- **OPERATOR**: Personnel operating construction equipment and machinery
- **FLAGGER**: Safety personnel directing traffic and providing signals

#### Work Plan Working Categories

**Equipment-Based Classification System**

The system defines 12 major categories of construction equipment and their associated work plans:

```typescript
export enum WORK_PLAN_WORKING_CATEGORY_ENUM {
  GENERAL = 1,
  DUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT = 2,
  CARGO_TRUCK_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT = 3,
  EXCAVATOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING = 4,
  AERIAL_WORK_PLATFORM_VEHICLE_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT = 5,
  AERIAL_WORK_PLATFORM_SCISSOR_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT = 6,
  MOBILE_CRANE_OPERATION_PLAN_HEAVY_LOAD_HANDLING = 7,
  CONCRETE_PUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT = 8,
  PILE_DRIVER_AND_EXTRACTOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_ASSEMBLY_DISASSEMBLY_RELOCATION = 9,
  FORKLIFT_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT = 10,
  LOADER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING = 11,
  ROLLER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT = 12,
}
```

**Korean Language Mappings**
```typescript
export const WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER = {
  1: '일반',
  2: '덤프트럭 작업계획서  -차량계 건설기계-',
  3: '화물자동차 등 트럭 작업계획서  -차량계 하역운반기계-',
  4: '굴삭기 작업계획서  -차량계 건설기계 /중량물 취급작업-',
  5: '고소작업대(차량형) 작업계획서  -차량계 하역운반기계-',
  6: '고소작업대(시저형) 작업계획서  -차량계 하역운반기계-',
  7: '이동식 크레인 작업계획서  -중량물 취급작업-',
  8: '콘크리트 펌프카 작업계획서  -차량계 건설기계-',
  9: '항타기/항발기 작업계획서  -차량계 건설 기계/ 조립 해재 변경 또는 이동-',
  10: '지게차 작업계획서  -차량계 하역운반기계-',
  11: '로더 작업계획서  -차량계 건설기계 /중량물 취급작업-',
  12: '롤러 작업계획서  -차량계 건설기계-',
} as const;
```

**Equipment Categories Breakdown**:
1. **General**: Standard operations not requiring specialized equipment
2. **Vehicle-Based Construction Equipment**: Heavy machinery for site preparation
3. **Loading and Transport Equipment**: Material handling and transportation
4. **Heavy Load Handling**: Specialized lifting and moving equipment
5. **Assembly/Disassembly Operations**: Complex installation procedures

### 2. Confirmation List Type Enum (`confirm-list-type.enum.ts`)

#### Confirmation Status Classification
```typescript
export enum CONFIRM_LIST_TYPE {
  CONFIRMED = 'CONFIRMED',        // 확인됨 - Document confirmed by user
  UN_CONFIRMED = 'UN_CONFIRMED',  // 미확인 - Document not yet confirmed
}
```

**Business Context**:
- **CONFIRMED**: User has reviewed and acknowledged the document
- **UN_CONFIRMED**: Document awaiting user review and confirmation
- **Use Cases**: Safety document acknowledgment, training completion, policy acceptance

## Technical Specifications

### Type Safety Implementation

**Strong Typing**
```typescript
export type DocumentTypeEnumType = keyof typeof DOCUMENT_TYPE_ENUM;
export type WorkPlanActorCategoryType = keyof typeof WORK_PLAN_ACTOR_CATEGORY_ENUM;
export type WorkPlanWorkingCategoryType = keyof typeof WORK_PLAN_WORKING_CATEGORY_ENUM_DEFAULT_SWAGGER;
export type ConfirmListType = keyof typeof CONFIRM_LIST_TYPE;
```

**Benefits**:
- Compile-time type checking
- IDE autocomplete support
- Runtime validation compatibility
- API contract enforcement

### Constants and Immutability

**Immutable Reference Objects**
```typescript
export const WORK_PLAN_WORKING_CATEGORY_ENUM_DEFAULT_SWAGGER = {
  1: 'GENERAL',
  2: 'DUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT',
  // ... additional mappings
} as const;
```

**Design Rationale**:
- Prevents accidental modification
- Enables reverse lookup operations
- Supports dynamic UI generation
- Facilitates testing and validation

## Integration Points

### Database Integration
- **Entity Relationships**: Used in Document entity type field
- **Query Filtering**: Enables type-based document queries
- **Indexing Strategy**: Supports efficient filtering by document type
- **Data Validation**: Enforces referential integrity

### API Integration
- **Swagger Documentation**: Automatic API documentation generation
- **Request Validation**: Validates incoming API parameters
- **Response Formatting**: Consistent response type definitions
- **Route Generation**: Dynamic route creation based on enum values

### Business Logic Integration
- **Workflow Routing**: Documents processed differently by type
- **Permission Checks**: Access control based on document categories
- **Notification Systems**: Alert routing by document importance
- **Reporting**: Aggregation and analysis by document type

## Business Rules

### Document Type Rules
1. **Mutual Exclusivity**: Each document has exactly one type
2. **Workflow Determination**: Type determines approval process
3. **Access Control**: Different types require different permissions
4. **Retention Policies**: Type-specific document lifecycle management

### Work Plan Category Rules
1. **Equipment Mapping**: Each category maps to specific equipment types
2. **Safety Requirements**: Different categories have unique safety protocols
3. **Operator Qualifications**: Category determines required certifications
4. **Risk Assessment**: Category-specific risk evaluation procedures

### Confirmation Rules
1. **Binary State**: Documents are either confirmed or unconfirmed
2. **User Tracking**: Confirmation status tracked per user per document
3. **Workflow Gates**: Confirmation may be required for process progression
4. **Audit Requirements**: Confirmation events logged for compliance

## Usage Patterns

### Document Type Usage
```typescript
// Create type-safe document
const createDocument = (type: DocumentTypeEnumType) => {
  return new Document({ type });
};

// Type-safe filtering
const getFirstTimeDocuments = () => {
  return documents.filter(doc => doc.type === DOCUMENT_TYPE_ENUM.FIRST_TIME);
};

// API path generation
const generateApiPath = (type: DocumentTypeEnumType) => {
  return `/api/documents/${DOCUMENT_API_PATH_ENUM[type]}`;
};
```

### Work Plan Category Usage
```typescript
// Category validation
const isValidCategory = (categoryId: number): boolean => {
  return categoryId in WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER;
};

// UI display text
const getCategoryDisplayName = (categoryId: number): string => {
  return WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[categoryId];
};

// Type-safe category handling
const processWorkPlan = (category: WorkPlanWorkingCategoryType) => {
  // Type-safe operations
};
```

### Confirmation Status Usage
```typescript
// Status tracking
interface DocumentConfirmation {
  documentId: string;
  userId: string;
  status: ConfirmListType;
  confirmedAt?: Date;
}

// Status filtering
const getUnconfirmedDocuments = (confirmations: DocumentConfirmation[]) => {
  return confirmations.filter(c => c.status === CONFIRM_LIST_TYPE.UN_CONFIRMED);
};
```

## Error Handling

### Validation Errors
- **Invalid Enum Values**: Runtime validation catches invalid assignments
- **Type Mismatches**: Compile-time type checking prevents errors
- **Missing Mappings**: Defensive programming for incomplete mappings

### Common Issues
1. **Enum Value Updates**: Ensure all related enums are updated together
2. **API Contract Changes**: Breaking changes require versioning strategy
3. **Localization Issues**: Missing translations for new enum values
4. **Database Migration**: Enum changes may require data migration

## Performance Considerations

### Memory Usage
- **Enum Efficiency**: Enums compiled to efficient JavaScript objects
- **Constant Objects**: Immutable objects optimize memory usage
- **Type Definitions**: Zero runtime overhead for TypeScript types

### Query Performance
- **Index Strategy**: Enum fields should be indexed for performance
- **Filtering Efficiency**: Enum-based filtering highly optimized
- **Caching**: Enum values suitable for aggressive caching

## Security Considerations

### Input Validation
- **Enum Validation**: Strict validation prevents injection attacks
- **Type Safety**: Compile-time checks reduce runtime vulnerabilities
- **API Security**: Enum validation in request/response pipelines

### Data Integrity
- **Referential Integrity**: Enum constraints prevent invalid data states
- **Audit Trail**: Enum changes tracked in system logs
- **Version Control**: Enum definitions under strict version control

## Monitoring and Observability

### Key Metrics
- **Enum Usage Distribution**: Track usage patterns across enum values
- **Validation Failures**: Monitor invalid enum value attempts
- **Performance Impact**: Measure enum-based query performance
- **API Contract Compliance**: Track API usage by enum values

### Logging Integration
- **Enum Value Changes**: Log all enum-related operations
- **Validation Events**: Log validation successes and failures
- **Performance Metrics**: Track enum-based operation timing
- **Error Tracking**: Monitor enum-related exceptions

## Reconstruction Guidelines

### Setup Dependencies
1. Configure TypeScript strict mode for type safety
2. Set up enum validation middleware
3. Configure Swagger integration for documentation
4. Implement internationalization framework

### Enum Creation Process
1. Define core enum values with descriptive names
2. Create companion display enums for UI localization
3. Generate TypeScript type definitions
4. Create immutable mapping objects where needed
5. Add comprehensive validation functions

### Integration Steps
1. Import enums in entity definitions
2. Configure API validation middleware
3. Set up Swagger documentation generation
4. Implement client-side type validation
5. Add enum-based testing coverage

### Testing Strategy
1. **Unit Tests**: Test enum value validity and type safety
2. **Integration Tests**: Verify enum usage in API endpoints
3. **Contract Tests**: Ensure API contract compliance
4. **Localization Tests**: Verify all enum values have translations

## Future Considerations

### Extensibility
- **New Document Types**: Framework for adding new document categories
- **Equipment Categories**: Expandable work plan classification system
- **Localization**: Multi-language support for enum display values
- **Dynamic Enums**: Runtime-configurable enum values for flexibility

### Compliance Enhancement
- **Regulatory Alignment**: Enum values aligned with safety regulations
- **Audit Requirements**: Enhanced tracking of enum-based decisions
- **Standardization**: Alignment with industry standard classifications
- **Versioning**: Backward-compatible enum evolution strategies

### Performance Optimization
- **Caching Strategies**: Aggressive caching of enum-based lookups
- **Database Optimization**: Enum-aware query optimization
- **API Efficiency**: Minimized payload sizes for enum transfers
- **Client Optimization**: Efficient client-side enum handling

---

**Note**: These enums form the foundation of type safety and business logic consistency across the documents domain. Changes should be carefully coordinated across all dependent systems and require thorough testing.