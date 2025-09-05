# DTO Types Module

## Overview
The `src/types/dto/` module provides TypeScript type definitions for Data Transfer Objects (DTOs) used throughout the HongTong construction site management system. This module serves as a centralized location for specialized DTO types that are shared across multiple modules but don't fit within individual handler modules.

## Priority Classification
**Priority Level: P3** - Configuration and utility code that supports DTO type definitions and data transfer operations.

## Technical Architecture

### File Structure
```
src/types/dto/
└── document/                   # Document-related DTO types
    ├── construction-type.ts    # Construction type hierarchical definitions
    └── risk-assessment-document.ts # Risk assessment document DTO types
```

### Module Organization

#### 1. Document DTO Types (`document/`)
Specialized types for document management and risk assessment:
- **Construction Type System**: Hierarchical risk categorization
- **Risk Assessment Documents**: MongoDB document modification types

## Dependencies

### Internal Dependencies
- None - Pure TypeScript type definitions

### External Dependencies
- None - Uses only built-in TypeScript types

## Integration Points

### Usage Context
This module provides shared DTO types for:
- Document management services
- Risk assessment systems
- Safety education modules
- MongoDB schema validation
- API request/response type checking

### Consumer Modules
Based on the HongTong architecture, potential consumers include:
- `src/handler/documents/` - Document management business logic
- `src/handler/risk-categories/` - Risk category management
- `src/handler/safety-educations/` - Safety education document handling
- Various service modules requiring shared DTO types

## Technical Specifications

### Type Safety Features
- **Centralized Type Definitions**: Shared types to ensure consistency
- **Hierarchical Structures**: Complex nested type definitions
- **Optional Properties**: Flexible data handling
- **Type Composition**: Combining base types with specific extensions

### Design Patterns
- **Modular Organization**: Types organized by domain (document, etc.)
- **Type Reusability**: Shared types across multiple modules
- **Extension Pattern**: Base types extended for specific use cases

## Business Logic

### Document Management Support
The DTO types support HongTong's document management by providing:

1. **Risk Assessment**: Structured types for construction safety documentation
2. **Type Safety**: Compile-time validation for document operations
3. **Data Consistency**: Standardized data structures across modules
4. **MongoDB Integration**: Optimized types for document database operations

### Key Features
- **Specialized Document Types**: Focused on construction and safety domains
- **Hierarchical Data Support**: Complex nested structures for risk categorization
- **Database Integration**: MongoDB-optimized type definitions
- **Cross-Module Consistency**: Shared types ensure uniform data handling

## Domain Context

### HongTong Integration
This module supports the HongTong construction site management system's data transfer operations:

- **TongPlace**: Construction site (현장) document management
- **Risk Assessment**: Risk evaluation documentation (위험성평가)
- **Safety Education**: Safety training documentation (안전교육)
- **Document Management**: General document handling (문서 관리)

### Domain Terminology
- **DTO**: Data Transfer Object - API request/response structures
- **Document**: Construction and safety documentation (문서)
- **Risk Category**: Risk classification system (위험 카테고리)
- **Construction Type**: Work type categorization
- **MongoDB Document**: NoSQL document structure

## Reconstruction Guidelines

### Adding New DTO Categories
```typescript
// Create new category directory structure
src/types/dto/
├── document/           # Existing document types
├── attendance/         # New attendance-related DTO types
│   ├── time-tracking.ts
│   └── approval-workflow.ts
└── payment/           # New payment-related DTO types
    ├── subscription.ts
    └── billing.ts
```

### Creating New DTO Types
```typescript
// Example: Adding attendance DTO types
export type AttendanceTimeTrackingBaseDtoType = {
  _id?: string;
  createdAt?: Date;
  updatedAt?: Date;
  contractorUUID: string;
  tongPlaceUUID: string;
};

export type AttendanceCheckInDtoType = {
  checkInTime: Date;
  location: {
    latitude: number;
    longitude: number;
  };
  notes?: string;
} & AttendanceTimeTrackingBaseDtoType;

export type AttendanceCheckOutDtoType = {
  checkOutTime: Date;
  workSummary: string;
  safetyIncidents: boolean;
} & AttendanceTimeTrackingBaseDtoType;
```

### Best Practices
1. **Domain Separation**: Organize types by business domain
2. **Naming Conventions**: Use descriptive names with `DtoType` suffix
3. **Type Composition**: Extend base types for specific use cases
4. **Documentation**: Include JSDoc comments for complex types

### Usage Example
```typescript
import { 
  RiskMajorCategoryRecordType,
  ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType 
} from '../types/dto/document/';

// Service method using shared DTO types
class DocumentService {
  async createRiskAssessment(
    data: ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType
  ): Promise<RiskAssessmentDocument> {
    // Implementation using shared types
    return await this.documentRepository.create(data);
  }
}
```

## Integration with Handler Modules

### Data Flow
```
API Request → DTO Validation → Service Logic → Database Operations
```

### Related Modules
- `src/handler/documents/` - Document CRUD operations
- `src/handler/risk-categories/` - Risk category management
- `src/handler/safety-educations/` - Safety education integration
- `src/base/` - Base DTO classes and utilities
- `src/validation-pipe/` - DTO validation pipeline

## Maintenance Notes

### Version Compatibility
- Pure TypeScript types - no runtime dependencies
- Compatible with TypeScript 4.9.4+
- Aligned with NestJS v9.2.1 DTO patterns

### Future Enhancements
- Add runtime validation schemas (class-validator integration)
- Implement DTO transformation utilities
- Support for GraphQL schema generation
- Integration with OpenAPI/Swagger documentation

### Expansion Guidelines
When adding new DTO categories:
1. Create appropriate subdirectories by domain
2. Follow existing naming conventions
3. Document type relationships and usage
4. Update this README with new category information

---

*This documentation covers the shared DTO type system used throughout the HongTong project. For specific DTO implementations, refer to individual handler modules that contain domain-specific DTOs.*