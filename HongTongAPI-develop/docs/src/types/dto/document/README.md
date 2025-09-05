# Document DTO Types Module

## Overview
The `src/types/dto/document/` module provides specialized TypeScript type definitions for document-related Data Transfer Objects (DTOs) in the HongTong construction site management system. This module focuses on risk assessment documents and construction type definitions, supporting the safety management and documentation workflows.

## Priority Classification
**Priority Level: P3** - Configuration and utility code that supports document type definitions and risk assessment data structures.

## Technical Architecture

### File Structure
```
src/types/dto/document/
├── construction-type.ts        # Construction type hierarchical definitions
└── risk-assessment-document.ts # Risk assessment document DTO types
```

### Core Type Systems

#### 1. Construction Type System (construction-type.ts)
Defines a hierarchical structure for construction risk categorization:

```typescript
export type RiskCounterMeasureType = string;
export type RiskFactorCategoryRecordType = Record<string, RiskCounterMeasureType>;
export type RiskSubCategoryRecordType = Record<string, RiskFactorCategoryRecordType>;
export type RiskMajorCategoryRecordType = Record<string, RiskSubCategoryRecordType>;
```

**Hierarchy Structure:**
```
RiskMajorCategory
├── RiskSubCategory
    ├── RiskFactorCategory
        └── RiskCounterMeasure (string)
```

#### 2. Risk Assessment Document Types (risk-assessment-document.ts)
Supports MongoDB document modification operations:

```typescript
export type ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType = {
  _id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

export type ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType = {
  uuid?: string;
  text: string;
} & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType;
```

## Dependencies

### Internal Dependencies
- None - Pure TypeScript type definitions

### External Dependencies
- None - Uses only built-in TypeScript types

## Integration Points

### Usage Context
These types are used by:
- Document management services (`src/handler/documents/`)
- Risk assessment systems (`src/handler/risk-categories/`)
- Safety education modules (`src/handler/safety-educations/`)
- MongoDB schema validation

### Consumer Modules
Based on the architecture, potential consumers include:
- `src/handler/documents/documents.service.ts` - Document management business logic
- `src/handler/risk-categories/` - Risk category management
- `src/handler/safety-educations/` - Safety education document handling
- MongoDB schema definitions

## Technical Specifications

### Type Safety Features
- **Nested Record Types**: Type-safe hierarchical data structures
- **Optional Properties**: Flexible MongoDB document handling
- **String Constraints**: Specific typing for risk counter-measures
- **Intersection Types**: Combining base document properties with specific fields

### Design Patterns
- **Hierarchical Mapping**: Nested Record types for complex categorization
- **Base Type Extension**: Common MongoDB document properties
- **Composition**: Combining base types with specific functionality

## Business Logic

### Risk Assessment System
The construction type system supports HongTong's safety management by:

1. **Risk Categorization**: Three-level hierarchy for comprehensive risk assessment
   - **Major Category**: High-level risk classification
   - **Sub Category**: Specific risk types within major categories
   - **Factor Category**: Detailed risk factors with corresponding counter-measures

2. **Document Management**: MongoDB-based document handling for:
   - Risk assessment forms
   - Construction type definitions
   - Safety documentation

### Key Features
- **Hierarchical Risk Structure**: Supports complex risk categorization
- **MongoDB Integration**: Optimized for document database operations
- **Type Safety**: Ensures consistent data structures across the system
- **Flexibility**: Optional properties support various document states

## Domain Context

### HongTong Safety Management
This module supports the HongTong construction site management system's safety and risk assessment features:

- **TongPlace Safety**: Construction site (현장) risk assessment
- **Risk Categories**: Comprehensive risk categorization (위험 카테고리)
- **Safety Education**: Safety education documentation (안전교육)
- **Document Management**: Document handling and validation (문서 관리)

### Domain Terminology
- **RiskMajorCategory**: Major risk classification (주요 위험)
- **RiskSubCategory**: Detailed risk types (세부 위험)
- **RiskFactorCategory**: Risk factors (위험 요인)
- **CounterMeasure**: Risk mitigation measures (대책)
- **Construction Type**: Construction work type categorization

## Reconstruction Guidelines

### Adding New Risk Categories
```typescript
// Extend the hierarchy with new category types
export type RiskSeverityLevelType = 'low' | 'medium' | 'high' | 'critical';

export type EnhancedRiskCounterMeasureType = {
  measure: string;
  severity: RiskSeverityLevelType;
  priority: number;
};

export type EnhancedRiskFactorCategoryRecordType = Record<
  string,
  EnhancedRiskCounterMeasureType
>;
```

### Extending Document Types
```typescript
// Add new document base types for different document categories
export type SafetyDocumentBaseDtoPropsType = {
  _id?: string;
  createdAt?: Date;
  updatedAt?: Date;
  documentType: 'SAFETY_PLAN' | 'RISK_ASSESSMENT' | 'INCIDENT_REPORT';
  approvalStatus: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED';
};

export type SafetyPlanDocumentDtoPropsType = {
  uuid?: string;
  title: string;
  content: string;
  riskCategories: RiskMajorCategoryRecordType;
} & SafetyDocumentBaseDtoPropsType;
```

### Usage Example
```typescript
import { 
  RiskMajorCategoryRecordType,
  ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType 
} from './document/';

// Define risk assessment structure
const riskAssessment: RiskMajorCategoryRecordType = {
  "구조물 작업": {
    "고소작업": {
      "추락위험": "안전벨트 착용 및 안전난간 설치"
    }
  },
  "중장비 작업": {
    "크레인 작업": {
      "전복위험": "지반 상태 점검 및 아우트리거 설치"
    }
  }
};

// Modify construction type item
const constructionTypeItem: ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType = {
  uuid: "construction-type-uuid-123",
  text: "철근 콘크리트 구조물 시공",
  createdAt: new Date(),
  updatedAt: new Date()
};
```

### Best Practices
1. **Hierarchical Consistency**: Maintain consistent naming across risk categories
2. **Type Safety**: Use TypeScript's type system for validation
3. **MongoDB Optimization**: Design types for efficient document operations
4. **Extensibility**: Plan for future risk category additions

## Integration with Risk Categories Module

### Data Flow
```
Document Input → DTO Validation → MongoDB Storage → Risk Assessment Processing
```

### Related Modules
- `src/handler/risk-categories/` - Risk category management
- `src/handler/documents/` - Document CRUD operations
- `src/handler/safety-educations/` - Safety education integration
- `src/mongo-database/` - MongoDB connection and operations

## Maintenance Notes

### Version Compatibility
- Pure TypeScript types - no runtime dependencies
- Compatible with TypeScript 4.9.4+
- MongoDB document structure compatible with Mongoose 8.2.1

### Future Enhancements
- Add validation schemas for runtime type checking
- Implement risk scoring algorithms
- Support for localized risk categories
- Integration with external safety standards

---

*This documentation covers the document DTO type system used for risk assessment and safety management in the HongTong project. For implementation details, refer to the document management and risk category modules.*