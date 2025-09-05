# Employee Feedback Enum Module

## Overview
The employee feedback enum module provides standardized enumeration types for risk categorization in employee feedback systems. This P2 supporting module defines risk types that can be reported through the employee feedback mechanism, supporting the safety management functionality within the 현장통 system.

## Technical Architecture

### Module Structure
```
src/handler/employee-feedback/enum/
└── risk-type.enum.ts          # Risk type enumeration definitions
```

### Core Components

#### RiskTypeEnum
Primary enumeration for risk types with numeric values:
- **ENTANGLEMENT** (0): 협착 - Entanglement hazards
- **FALLING** (1): 추락 - Falling hazards  
- **DROPPING** (2): 낙하 - Dropping object hazards
- **TOPPING** (3): 전도 - Overturning/toppling hazards
- **COLLISION** (4): 충돌 - Collision hazards
- **STABBING** (5): 찔림 - Stabbing/piercing hazards
- **CUTTING** (6): 베임 - Cutting hazards
- **COLLAPSE** (7): 붕괴 - Structural collapse hazards
- **ELECTRIC_SHOCK** (8): 감전 - Electric shock hazards
- **FIRE** (9): 화재 - Fire hazards
- **OTHERS** (10): 기타 - Other miscellaneous hazards

#### RiskTypeNumberKeyEnum
Korean language mapping object providing human-readable labels:
```typescript
const RiskTypeNumberKeyEnum = {
  0: '협착',
  1: '추락',
  2: '낙하',
  3: '전도',
  4: '충돌',
  5: '찔림',
  6: '베임',
  7: '붕괴',
  8: '감전',
  9: '화재',
  10: '기타',
} as const;
```

#### RiskTypeForSwaggerEnum
Swagger API documentation enumeration using Korean labels for API documentation purposes.

#### RiskType
Type alias for risk type keys: `keyof typeof RiskTypeNumberKeyEnum`

## Dependencies

### Internal Dependencies
- Part of the `employee-feedback` domain module
- Integrated with employee feedback reporting system
- Used by safety management components

### External Dependencies
- No external library dependencies
- Uses TypeScript's native enum and const assertion features

## Core Implementation Details

### Risk Type Mapping Strategy
The module implements a three-tier mapping system:
1. **Numeric enum** (`RiskTypeEnum`): For database storage and internal processing
2. **Korean mapping** (`RiskTypeNumberKeyEnum`): For user interface display
3. **Swagger enum** (`RiskTypeForSwaggerEnum`): For API documentation

### Data Flow Pattern
```
User Input (Korean) → RiskTypeForSwaggerEnum → RiskTypeEnum → Database Storage
Database Retrieval → RiskTypeEnum → RiskTypeNumberKeyEnum → User Display
```

## Business Logic and Rules

### Risk Classification System
The risk types are categorized based on common construction site hazards:
- **Physical Impact**: Falling, Dropping, Collision, Topping
- **Sharp Objects**: Stabbing, Cutting
- **Structural**: Collapse, Entanglement
- **Environmental**: Electric Shock, Fire
- **Catch-All**: Others

### Safety Compliance
Risk types align with Korean industrial safety regulations and construction industry standards, supporting compliance with workplace safety reporting requirements.

## Integration Points

### Employee Feedback System
- Used in employee feedback DTOs for risk type selection
- Integrated with feedback submission and processing workflows
- Supports multilingual feedback collection (Korean primary language)

### Safety Management
- Connected to safety education modules
- Integrated with risk assessment workflows
- Supports accident reporting and analysis

### Reporting and Analytics
- Enables risk categorization in safety reports
- Supports trend analysis of reported hazards
- Facilitates safety metric calculations

## Technical Specifications

### TypeScript Implementation
- Uses TypeScript numeric enums for type safety
- Implements const assertions for immutable mappings
- Provides comprehensive type definitions

### Localization Support
- Primary language: Korean (한국어)
- Enum values designed for Korean construction industry terminology
- Supports future internationalization expansion

### API Integration
- Swagger-compatible enumeration definitions
- JSON serialization support
- REST API parameter validation support

## Usage Examples

### In DTO Definitions
```typescript
// Risk type selection in feedback DTO
export class CreateEmployeeFeedbackDto {
  @ApiProperty({
    enum: RiskTypeForSwaggerEnum,
    description: '위험 유형'
  })
  riskType: RiskTypeEnum;
}
```

### In Service Logic
```typescript
// Risk type processing
const riskLabel = RiskTypeNumberKeyEnum[feedback.riskType];
const riskCategory = RiskTypeEnum[feedback.riskType];
```

## Reconstruction Guidelines

### Adding New Risk Types
1. Add new entry to `RiskTypeEnum`
2. Update `RiskTypeNumberKeyEnum` with Korean translation
3. Update `RiskTypeForSwaggerEnum` with Korean label
4. Update any dependent interfaces and DTOs
5. Update validation rules and API documentation

### Modification Considerations
- Maintain backward compatibility for existing feedback data
- Ensure Korean translations are accurate and industry-appropriate
- Update related safety management components
- Verify API documentation remains current

### Testing Requirements
- Unit tests for enum value consistency
- Integration tests with employee feedback workflows
- Validation tests for API parameter acceptance
- Localization tests for Korean language support

## System Context

### Domain Placement
- **Domain**: Employee Feedback (P2 supporting functionality)
- **Subdomain**: Risk Management/Safety Reporting
- **Integration Level**: Cross-module enumeration used by multiple safety components

### Priority Classification
- **P2 Priority**: Supporting functionality for employee feedback system
- **Business Impact**: Medium - supports safety reporting and compliance
- **Technical Complexity**: Low - straightforward enumeration definitions

### Compliance and Standards
- Aligned with Korean industrial safety regulations
- Supports construction industry safety standards
- Enables regulatory reporting requirements

---
*This documentation provides comprehensive analysis of the employee feedback enum module, focusing on risk type categorization for safety management within the 현장통 construction site management system.*