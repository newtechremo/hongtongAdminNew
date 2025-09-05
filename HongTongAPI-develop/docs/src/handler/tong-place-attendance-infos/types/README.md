# TongPlace Attendance Infos Types Documentation

## Overview

The `types` folder within the `tong-place-attendance-infos` module contains TypeScript type definitions that extend and enhance the core attendance information entities with additional computed properties and aggregated data. This component provides type-safe interfaces for complex data operations while maintaining separation between entity definitions and business logic types.

## Component Purpose

This component defines specialized type definitions that combine core attendance information with calculated fields, aggregated data, and business-specific extensions. It enables type-safe operations on enhanced attendance data structures without modifying the underlying entity definitions, supporting clean separation of concerns between data persistence and business logic.

## Technical Architecture

### File Structure
```
types/
└── aggregate-type.ts - Extended attendance info types with computed fields
```

### Implementation Pattern
The types follow the established 현장통 pattern of:
- **Intersection Types**: Combining base entities with additional properties using `&` operator
- **Type Composition**: Building complex types from simpler components
- **Immutable Extensions**: Adding properties without modifying source entities
- **Domain-Specific Naming**: Clear, business-meaningful type names

## Core Implementation Details

### TongPlaceAttendanceInfoWithAttendanceCountType

**Location**: `aggregate-type.ts:3-4`

```typescript
export type TongPlaceAttendanceInfoWithAttendanceCountType =
  TongPlaceAttendanceInfo & { attendanceCount: number };
```

**Purpose**: Extends the base `TongPlaceAttendanceInfo` entity with an aggregated attendance count field.

**Composition**:
- **Base**: `TongPlaceAttendanceInfo` entity from `../entities/tong-place-attendance-info.entity`
- **Extension**: `{ attendanceCount: number }` - computed field representing the total number of attendance records

**Use Cases**:
- **Analytics and Reporting**: Displaying attendance statistics alongside individual records
- **Performance Dashboards**: Showing attendance frequency metrics
- **Filtering and Sorting**: Supporting count-based query operations
- **API Responses**: Enriching basic attendance data with aggregated information

## Business Logic and Rules

### Attendance Count Calculation
The `attendanceCount` field represents:
- **Total Records**: Number of attendance entries for a specific user/period combination
- **Aggregated Data**: Computed value that doesn't exist in the base entity
- **Context-Dependent**: Count may vary based on date ranges, filters, or business rules
- **Performance Metric**: Key indicator for attendance frequency analysis

### Type Safety Benefits
This intersection type ensures:
- **Compile-Time Validation**: TypeScript catches missing or incorrect properties
- **IntelliSense Support**: IDE autocompletion for both base and extended properties
- **Refactoring Safety**: Changes to base entity automatically propagate to intersection type
- **Documentation**: Type definition serves as explicit contract for enhanced data structures

### Business Context
The attendance count aggregation supports several business scenarios:
- **Monthly Reports**: Counting attendance days per employee per month
- **Performance Reviews**: Tracking attendance consistency over time
- **Compliance Monitoring**: Ensuring minimum attendance requirements
- **Resource Planning**: Understanding workforce availability patterns

## Dependencies

### Internal Dependencies
- **Entity Import**: `TongPlaceAttendanceInfo` from `../entities/tong-place-attendance-info.entity`
- **Base Entity Structure**: Inherits all properties and relationships from the core entity
- **Type System**: Leverages TypeScript's structural typing system

### External Dependencies
- **TypeScript**: For intersection type syntax and type checking
- **TypeORM**: Indirectly through the base entity definition

## Integration Points

### Service Layer Integration
This type is commonly used in:
- **Service Methods**: Return types for methods that compute attendance counts
- **Data Processing**: Intermediate types during aggregation operations
- **Business Logic**: Type-safe handling of enhanced attendance data

### API Layer Integration
- **Response DTOs**: Used internally before mapping to response classes
- **Controller Logic**: Type safety for request processing
- **Data Transformation**: Safe conversion between entity and response formats

### Database Query Integration
- **Query Results**: Typing results from JOIN queries with COUNT operations
- **Aggregation Pipelines**: MongoDB aggregation result typing
- **Complex Queries**: Multi-table operations that combine entities with computed fields

## Technical Specifications

### Type Definition Pattern
```typescript
// Pattern: BaseEntity & ExtensionObject
export type EnhancedType = BaseEntity & { additionalField: Type };
```

**Benefits**:
- **Non-Destructive**: Doesn't modify the original entity
- **Composable**: Can be further extended with additional intersections
- **Maintainable**: Changes to base entity automatically apply
- **Explicit**: Clear indication of what fields are computed vs. persisted

### TypeScript Features Utilized
- **Intersection Types**: `&` operator for type composition
- **Structural Typing**: Properties from both types are merged
- **Type Inference**: TypeScript automatically infers the combined structure
- **Compile-Time Checking**: Ensures all required properties are present

### Memory and Performance Considerations
- **Zero Runtime Cost**: Types are erased during compilation
- **No Inheritance Overhead**: Intersection types don't create prototype chains
- **Type Checking Only**: No impact on runtime performance
- **Build-Time Validation**: Catches errors during development

## Reconstruction Guidelines

### Adding New Aggregate Types
1. **Identify Base Entity**: Determine which entity needs enhancement
2. **Define Extension Properties**: Specify additional fields with clear types
3. **Create Intersection Type**: Use `&` operator to combine types
4. **Document Business Logic**: Explain how additional fields are computed
5. **Update Service Methods**: Use new type in relevant service operations

### Extending Existing Types
1. **Create New Intersection**: Build upon existing aggregate types
2. **Maintain Backward Compatibility**: Don't modify existing type definitions
3. **Follow Naming Conventions**: Use descriptive names ending in `Type`
4. **Add Documentation**: Update README with new type usage

### Best Practices
- **Single Responsibility**: Each type should have a clear, focused purpose
- **Composability**: Design types to be easily combinable with others
- **Naming Clarity**: Use business-meaningful names that describe the extension
- **Documentation**: Include usage examples and business context

### Common Patterns
```typescript
// Pattern 1: Adding computed fields
export type EntityWithComputedField = BaseEntity & { computedValue: number };

// Pattern 2: Adding metadata
export type EntityWithMetadata = BaseEntity & { metadata: MetadataType };

// Pattern 3: Multiple extensions
export type EnhancedEntity = BaseEntity & ComputedFields & Metadata;
```

### Testing Recommendations
- **Type Tests**: Verify type definitions compile correctly
- **Integration Tests**: Test services using these types
- **Property Tests**: Ensure all expected properties are accessible
- **Compatibility Tests**: Verify interaction with base entity types

## Domain Context

### Business Domain
Essential part of the **Attendance Management** domain, specifically supporting:
- **Data Aggregation**: Enhanced attendance analysis capabilities
- **Performance Metrics**: Employee and organizational attendance statistics
- **Reporting Systems**: Complex report generation with computed fields
- **Analytics**: Business intelligence and data visualization

### System Architecture Alignment
- **Priority**: P1 (Core Business Functionality)
- **Pattern**: Follows type definition patterns from PATTERNS.md
- **Design**: Supports clean architecture separation of concerns
- **Scalability**: Enables addition of new computed fields without entity modification

### Related Components
- **Entities**: Base attendance information entity
- **Responses**: May use these types internally before mapping to response classes
- **Services**: Primary consumers of these enhanced types
- **Controllers**: Indirect usage through service method return types

### Future Extensibility
The current simple intersection type can be extended to support:
- **Multiple Aggregations**: Adding more computed fields
- **Complex Calculations**: Performance ratings, trends, predictions
- **Metadata Enhancement**: User permissions, preferences, settings
- **Cross-Entity Relationships**: Joining with other domain data

## Usage Examples

### Service Method Return Type
```typescript
async getAttendanceInfoWithCounts(
  tongPlaceUUID: string, 
  period: DateRange
): Promise<TongPlaceAttendanceInfoWithAttendanceCountType[]> {
  // Implementation that joins attendance info with count aggregation
}
```

### Data Processing
```typescript
function processAttendanceData(
  records: TongPlaceAttendanceInfoWithAttendanceCountType[]
): AttendanceReport {
  return records.map(record => ({
    user: record.userUUID,
    firstAttendance: record.firstAttendanceTime,
    totalDays: record.attendanceCount, // Type-safe access to computed field
    // ... other processing
  }));
}
```

---

*This types component provides type-safe extensions to the attendance information entity, enabling enhanced data operations while maintaining clean separation between persistence and business logic layers in the 현장통 construction management platform.*