# Safety Education Enums Module Documentation

## Overview

The `safety-educations/enum` module defines critical enumeration types for the Safety Education system within the 현장통 (HongTong) platform. This module provides type-safe categorization and method definitions for safety education documentation and management, supporting the Korean construction industry's safety compliance requirements.

## Technical Architecture

### Module Structure
```
src/handler/safety-educations/enum/
├── safety-education-category.enum.ts    # Education category definitions
└── safety-education-method.enum.ts      # Education method types
```

### Dependencies
- **Internal**: None (foundational enum module)
- **External**: None (pure TypeScript enums)
- **Purpose**: Provides type-safe constants for safety education classification

## Core Implementation Details

### 1. Safety Education Categories (`safety-education-category.enum.ts`)

#### Type Definitions
```typescript
export type SafetyEducationCategoryType = keyof typeof SAFETY_EDUCATION_CATEGORY;
export type SafetyEducationResourceKeyType = 'safetyeducationschemas';
```

#### Primary Categories Enum
```typescript
export enum SAFETY_EDUCATION_CATEGORY {
  'DEFAULT' = 'DEFAULT',                     // 신규채용/작업변경/보충교육
  'SPECIAL_EDUCATION' = 'SPECIAL_EDUCATION', // 특별 교육  
  'REGULAR_EDUCATION' = 'REGULAR_EDUCATION', // 정기 교육
  'ADMINISTRATOR_EDUCATION' = 'ADMINISTRATOR_EDUCATION', // 관리감독자 교육
  'ETC' = 'ETC',                            // 기타 (직접입력)
}
```

#### Swagger Documentation Enum
```typescript
export enum SAFETY_EDUCATION_CATEGORY_SWAGGER {
  'DEFAULT' = '신규채용/작업변경/보충교육',
  'SPECIAL_EDUCATION' = '특별 교육',
  'REGULAR_EDUCATION' = '정기 교육',
  'ADMINISTRATOR_EDUCATION' = '관리감독자 교육',
  'ETC' = '기타 (직접입력)',
}
```

**Business Logic**:
- **DEFAULT**: New employee orientation, job change training, supplementary education
- **SPECIAL_EDUCATION**: Specialized safety training for high-risk operations
- **REGULAR_EDUCATION**: Periodic mandatory safety education
- **ADMINISTRATOR_EDUCATION**: Supervisor and manager safety training
- **ETC**: Custom category with direct input capability

### 2. Safety Education Methods (`safety-education-method.enum.ts`)

#### Type Definition
```typescript
export type SafetyEducationMethodType = keyof typeof SAFETY_EDUCATION_METHOD;
```

#### Education Methods Enum
```typescript
export enum SAFETY_EDUCATION_METHOD {
  'LECTURE' = 'LECTURE',      // 강의방식
  'HANDS-ON' = 'HANDS-ON',    // 실습방식
}
```

#### Swagger Documentation Enum
```typescript
export enum SAFETY_EDUCATION_METHOD_SWAGGER {
  'LECTURE' = '강의방식',     // Lecture-based method
  'HANDS-ON' = '실습방식',    // Hands-on practical method
}
```

**Business Logic**:
- **LECTURE**: Traditional classroom-style safety education
- **HANDS-ON**: Practical, field-based safety training with demonstrations

## Business Logic and Rules

### Category Assignment Rules
1. **DEFAULT**: Mandatory for new hires, job transitions, and skill updates
2. **SPECIAL_EDUCATION**: Required for hazardous operations (scaffolding, confined spaces, etc.)
3. **REGULAR_EDUCATION**: Quarterly or annual compliance training
4. **ADMINISTRATOR_EDUCATION**: Leadership-specific safety management training
5. **ETC**: Flexible category for custom educational content

### Method Selection Criteria
- **LECTURE**: Appropriate for theoretical knowledge, policies, regulations
- **HANDS-ON**: Required for equipment operation, emergency procedures, PPE usage

### Compliance Integration
- Categories align with Korean Occupational Safety and Health Act requirements
- Methods support different learning styles and regulatory mandates
- Type safety ensures consistent categorization across the system

## Integration Points

### 1. Document System Integration
- **File**: `src/handler/documents/` - Safety education documents reference these enums
- **Usage**: Document categorization and filtering
- **Impact**: Ensures consistent safety education record keeping

### 2. API Response Integration
- **Files**: `src/handler/safety-educations/responses/*.ts`
- **Usage**: Type-safe API responses with Korean descriptions
- **Impact**: Clear client-side category and method display

### 3. Database Schema Integration
- **Target**: MongoDB safety education schemas
- **Usage**: Document field validation and indexing
- **Impact**: Consistent data storage and retrieval

### 4. Frontend Integration
- **Purpose**: Dropdown menus, filtering, reporting
- **Benefit**: Bilingual support (enum keys + Korean descriptions)
- **UX**: Improved user experience with localized content

## Technical Specifications

### Enum Design Pattern
```typescript
// Standard pattern used throughout the module
export enum CATEGORY_NAME {
  'KEY' = 'VALUE',  // English constant
}

export enum CATEGORY_NAME_SWAGGER {
  'KEY' = '한글 설명',  // Korean description for API docs
}

export type CategoryType = keyof typeof CATEGORY_NAME;
```

### Type Safety Features
- **Compile-time validation**: TypeScript ensures only valid enum values
- **Autocomplete support**: IDEs provide intelligent code completion
- **Refactoring safety**: Changes propagate throughout the codebase
- **Runtime validation**: Can be used with class-validator decorators

### Swagger Integration
- Separate enum for Korean descriptions maintains API documentation clarity
- Supports GFM table generation for comprehensive API docs
- Enables bilingual API documentation (English keys + Korean descriptions)

## Reconstruction Guidelines

### Adding New Categories
1. **Update Primary Enum**: Add new category to `SAFETY_EDUCATION_CATEGORY`
2. **Update Swagger Enum**: Add Korean description to `SAFETY_EDUCATION_CATEGORY_SWAGGER`
3. **Update Migration**: Modify safety education metadata if needed
4. **Update Documentation**: Update this README with new category details
5. **Test Integration**: Verify API responses and database storage

### Adding New Methods
1. **Update Method Enum**: Add to `SAFETY_EDUCATION_METHOD`
2. **Update Swagger Enum**: Add Korean description to `SAFETY_EDUCATION_METHOD_SWAGGER`
3. **Update Validation**: Ensure method-category compatibility rules
4. **Update UI**: Frontend components should handle new methods
5. **Test Coverage**: Add unit tests for new method handling

### Maintenance Considerations
- **Backward Compatibility**: Avoid changing existing enum values
- **Database Migration**: Changes may require data migration scripts
- **API Versioning**: Consider API versioning for breaking changes
- **Documentation Sync**: Keep Korean descriptions current and accurate

### Testing Strategy
```typescript
// Example enum validation test
describe('Safety Education Enums', () => {
  it('should have matching keys in category enums', () => {
    const categoryKeys = Object.keys(SAFETY_EDUCATION_CATEGORY);
    const swaggerKeys = Object.keys(SAFETY_EDUCATION_CATEGORY_SWAGGER);
    expect(categoryKeys).toEqual(swaggerKeys);
  });
});
```

## Performance Considerations

### Memory Usage
- Enums are compile-time constants with minimal runtime overhead
- Tree-shaking eliminates unused enum values in production builds
- TypeScript generates efficient JavaScript enum implementations

### Database Indexing
- Enum values should be indexed in MongoDB for fast filtering
- Category-based queries benefit from compound indexes
- Method-based aggregations use these values for grouping

### Caching Strategy
- Enum values are static and safe for aggressive caching
- Frontend can cache category/method mappings indefinitely
- API responses benefit from enum-based response caching

## Security Considerations

### Input Validation
- All enum usage should include runtime validation
- API endpoints must validate enum values against allowed types
- Database writes should enforce enum constraints

### Access Control
- Category-based permissions may restrict education management
- Method selection might require specific user roles
- Audit logging should track enum value changes

---

**File Location**: `./src/handler/safety-educations/enum/`  
**Module Type**: Core Business Logic (P1 Priority)  
**Dependencies**: None (foundational)  
**Integration**: Documents, API Responses, Database Schemas  
**Maintenance**: High importance for safety compliance