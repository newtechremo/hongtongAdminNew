# Contractor Permission Profiles Types

## Component Overview

**Path**: `./src/handler/contractor-permission-profiles/types`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Module**: Contractor Permission Management  

This folder contains TypeScript type definitions for the contractor permission profiles module, specifically defining data structures for age-based demographic analysis and reporting within the construction site management system.

## Purpose

The types module defines structured data formats for:
- **Demographic Analysis**: Age-based categorization of contractor populations
- **Statistical Reporting**: Standardized data structures for workforce analytics
- **Permission Profile Categorization**: Age-related grouping for permission management

## Technical Architecture

### File Structure
```
types/
└── age-type.ts                # Age demographic type definitions
```

### Core Type Definitions

#### Age Demographics Type (`countAgeType`)
**File**: `age-type.ts`  
**Purpose**: Defines age-based demographic categorization structure

```typescript
export type countAgeType = {
  teenager: number;      // Under 20 years old
  twenties: number;      // 20-29 years old  
  thirties: number;      // 30-39 years old
  forties: number;       // 40-49 years old
  fifties: number;       // 50-59 years old
  overSixties: number;   // 60+ years old
};
```

**Key Characteristics**:
- **Comprehensive Coverage**: Covers all working age ranges in construction industry
- **Statistical Format**: Numeric counters for demographic analysis
- **Industry-Specific**: Tailored for construction workforce age distribution
- **Reporting Ready**: Direct integration with dashboard and analytics systems

## Dependencies

### Internal Dependencies
- **Base Types**: Inherits from HongTong system type patterns
- **Permission System**: Used by contractor permission profile entities
- **Statistics Module**: Integrates with attendance and workforce analytics

### External Dependencies
- **TypeScript**: Core language for type safety
- **No Runtime Dependencies**: Pure type definitions only

## Core Implementation Details

### Age Range Definitions
The type system follows standard demographic age brackets commonly used in:
- **Labor Statistics**: Aligns with Korean labor force demographic categories
- **Insurance Classification**: Matches age-based risk categories
- **Construction Industry Standards**: Follows industry workforce segmentation

### Usage Patterns

#### Statistical Analysis
```typescript
const contractorAgeDistribution: countAgeType = {
  teenager: 5,
  twenties: 25,
  thirties: 40,
  forties: 30,
  fifties: 15,
  overSixties: 8
};
```

#### Demographic Reporting
```typescript
function calculateAgeDistribution(contractors: Contractor[]): countAgeType {
  // Implementation would categorize contractors by age
  // Returns structured demographic data
}
```

## Business Logic and Rules

### Age Categorization Standards
1. **Teenager (10-19)**: Rare in construction, special permits required
2. **Twenties (20-29)**: Entry-level workforce, high turnover
3. **Thirties (30-39)**: Skilled workers, stable employment
4. **Forties (40-49)**: Experienced workers, leadership roles
5. **Fifties (50-59)**: Senior specialists, safety mentors
6. **Over Sixties (60+)**: Advisory roles, limited physical work

### Business Rules
- **Legal Compliance**: Age verification for work authorization
- **Safety Protocols**: Age-specific safety training requirements
- **Insurance Calculation**: Age-based premium calculations
- **Workforce Planning**: Demographic balance for project efficiency

## Integration Points

### With Other Components

#### Permission Profiles Module
```typescript
// Used in contractor permission profile statistics
class ContractorPermissionProfileService {
  getAgeDistribution(contractorUUID: string): Promise<countAgeType> {
    // Returns age demographics for contractor organization
  }
}
```

#### Attendance System
```typescript
// Integration with attendance analytics
interface AttendanceAgeAnalytics {
  ageDistribution: countAgeType;
  productivityByAge: Record<keyof countAgeType, number>;
}
```

#### Reporting Dashboard
```typescript
// Used in management dashboards
interface WorkforceReport {
  totalWorkers: number;
  ageBreakdown: countAgeType;
  safetyMetricsByAge: Record<keyof countAgeType, SafetyMetrics>;
}
```

## Technical Specifications

### Type Safety Features
- **Strict Typing**: All age categories must be numeric
- **Complete Coverage**: No age ranges omitted from categorization
- **Consistent Naming**: camelCase following project conventions
- **Extensible Design**: Easy to add new demographic categories

### Performance Considerations
- **Zero Runtime Cost**: Pure TypeScript types compile away
- **Memory Efficient**: Simple numeric properties only
- **Fast Serialization**: JSON-serializable structure for API responses

### Data Validation
```typescript
// Example validation implementation
function validateAgeCount(ageData: countAgeType): boolean {
  return Object.values(ageData).every(count => 
    typeof count === 'number' && count >= 0
  );
}
```

## Reconstruction Guidelines

### Adding New Age Categories
1. **Extend Type Definition**:
   ```typescript
   export type countAgeType = {
     // existing categories...
     newCategory: number;
   };
   ```

2. **Update Business Logic**: Modify all functions using this type
3. **Database Migration**: Update related database schemas
4. **Documentation**: Update age range descriptions

### Alternative Demographic Types
Consider creating specialized demographic types for:
- **Experience-Based**: Years of construction experience
- **Skill-Based**: Certification and skill level groupings
- **Role-Based**: Management vs. operational worker categories

### Integration with Analytics
```typescript
// Future enhancement possibilities
export type DetailedDemographics = {
  age: countAgeType;
  experience: ExperienceDistributionType;
  certification: CertificationLevelType;
  safetyRecord: SafetyScoreDistributionType;
};
```

## Development Notes

### Architecture Alignment
- **P1 Priority**: Critical for workforce management functionality
- **Domain Placement**: Part of contractor permission management domain
- **Pattern Compliance**: Follows TypeScript type definition patterns from PATTERNS.md
- **Term Consistency**: Uses "contractor" terminology as defined in TERMS.md

### Future Enhancements
1. **Internationalization**: Support for different regional age categorizations
2. **Dynamic Categories**: Configurable age ranges per construction site
3. **Historical Tracking**: Versioned demographic data over time
4. **Predictive Analytics**: Age-based workforce planning algorithms

### Testing Considerations
```typescript
// Type testing examples
describe('countAgeType', () => {
  it('should accept valid age distribution', () => {
    const validAges: countAgeType = {
      teenager: 0,
      twenties: 10,
      thirties: 15,
      forties: 12,
      fifties: 8,
      overSixties: 3
    };
    expect(validateAgeCount(validAges)).toBe(true);
  });
});
```

## Summary

The contractor permission profiles types module provides essential data structures for demographic analysis within the construction workforce management system. The `countAgeType` is a foundational type that enables age-based categorization, statistical reporting, and workforce analytics. Its simple yet comprehensive design supports the broader permission management system while maintaining flexibility for future enhancements and integrations.

This type system is critical for compliance, safety management, and operational efficiency in construction site workforce management, making it a P1 priority component in the overall system architecture.