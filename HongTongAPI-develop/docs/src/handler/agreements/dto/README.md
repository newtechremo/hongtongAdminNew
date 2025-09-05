# Agreements DTO Documentation

## Overview
The `agreements/dto` folder contains Data Transfer Objects (DTOs) for the agreements module, which manages legal agreements, consents, and document templates in the construction management system. This module handles complex structured documents with multiple sections and different types of agreement items.

## Architecture & Structure

### File Structure
```
src/handler/agreements/dto/
├── agreement-sector-item-result.dto.ts    # Result value DTOs with type validation
├── agreement-sector-item.dto.ts           # Agreement item types (select/check/input)
├── agreement-sector.dto.ts                # Document section containers
├── agreement-template.dto.ts              # Template structure and creation
├── create-agreement.dto.ts                # Agreement creation with file binding
└── find-agreement.dto.ts                  # Query parameters for agreements
```

### Core Components

#### 1. Agreement Template System
- **Purpose**: Manages structured document templates with internationalization support
- **Key Classes**:
  - `AgreementTemplate`: Main template class implementing `IAgreementTemplateAction`
  - `CreateAgreementTemplateDto`: Template creation parameters
  - `AgreementTemplateBase`: Abstract base class for template structure

#### 2. Agreement Sector Structure
- **Purpose**: Organizes agreement content into logical sections
- **Key Classes**:
  - `AgreementSector`: Container for individual document sections
  - Includes sector title, content, and agreement items list

#### 3. Agreement Item Types
- **Purpose**: Defines different types of agreement interactions
- **Types**:
  - `AgreementCheckSectorItem`: Multi-select checkbox items
  - `AgreementSelectSectorItem`: Single-select dropdown items
  - `AgreementInputSectorItem`: User input fields

#### 4. Result Value System
- **Purpose**: Handles typed results from agreement interactions
- **Classes**:
  - `AgreementSectorItemResult`: Base result container
  - `AgreementSectorNumberItemResult`: Numeric results
  - `AgreementSectorStringItemResult`: Text results
  - `AgreementSectorBooleanItemResult`: Boolean results

## Dependencies

### Internal Dependencies
- `../../tong-place-attendance-infos/enum/affiliated-company-type`: Company type enums
- `../../files/enum/file.enum`: File type definitions
- `../../../utils/validators/localeValidator`: Locale validation utilities
- `../../../utils/MarkDownUtils`: Markdown table generation
- `../../../utils/EnumUtil`: Enum processing utilities

### External Dependencies
- `@nestjs/swagger`: API documentation decorators
- `class-validator`: DTO validation decorators
- `validator`: Phone number locale validation
- `lodash`: Utility functions for type checking

## Technical Implementation

### Type Safety & Validation
```typescript
// Custom validator for polymorphic result values
@ValidatorConstraint({ name: 'valueValidator', async: true })
export class ValueValidator implements ValidatorConstraintInterface {
  validate(payload: any, args: ValidationArguments) {
    if (payload instanceof AgreementSectorNumberItemResult) {
      return isNumber(payload.value);
    }
    // ... other type checks
  }
}
```

### Agreement Type Definitions
```typescript
export const AgreementEnum = {
  select: 'select',      // Single selection
  check: 'check',        // Multiple selection
  input: 'input',        // User input
} as const;
```

### Template Pattern Implementation
```typescript
export class AgreementTemplate extends AgreementTemplateBase 
  implements IAgreementTemplateAction {
  
  addSector(sector: AgreementSector): AgreementSector[] {
    this.sectors.push(sector);
    return this.sectors;
  }
  
  getSectors(): AgreementSector[] {
    return this.sectors;
  }
}
```

## Business Logic & Rules

### Agreement Structure
1. **Template Level**: Contains title, locale, and sectors
2. **Sector Level**: Groups related agreement items by topic
3. **Item Level**: Individual agreement elements with specific types
4. **Result Level**: Typed responses from user interactions

### Validation Rules
- **Locale Validation**: Uses mobile phone locale standards
- **Type Safety**: Polymorphic validation for result values
- **Required Fields**: All core fields are mandatory
- **Nested Validation**: Cascading validation through structure hierarchy

### Document Flow
1. Create template with title and locale
2. Add sectors for different agreement topics
3. Define agreement items within sectors
4. Collect typed results from user interactions
5. Bind results to files and user permissions

## Integration Points

### File System Integration
- Links agreements to file entities via `fileUUID`
- Supports different file types through `FILE_ENUM`
- Connects to file management system for document storage

### User & Permission System
- Associates agreements with specific users (`userUUID`)
- Links to permission profiles (`resourcePermissionProfileUUID`)
- Supports different resource types (contractors, companies, etc.)

### Attendance System
- Uses attendance company types for resource classification
- Integrates with attendance tracking for compliance

## API Documentation Features

### Swagger Integration
- Comprehensive API documentation with `@ApiProperty` decorators
- Markdown table generation for enum explanations
- Type-safe response documentation
- Validation rule documentation

### Internationalization
- Locale-based template support
- Phone number locale validation
- Multi-language agreement support

## Technical Specifications

### Data Types
- **String**: Text content, UUIDs, identifiers
- **Number**: Numeric agreement results
- **Boolean**: Yes/No agreement responses
- **Enum**: Agreement types, company types, file types
- **Array**: Collections of sectors and items

### Validation Constraints
- UUID format validation for identifiers
- Enum value validation for type safety
- Locale format validation for internationalization
- Custom polymorphic validation for result types

## Reconstruction Guidelines

### Adding New Agreement Types
1. Extend `AgreementEnum` with new type
2. Create corresponding sector item class
3. Add validation logic to `ValueValidator`
4. Update result type classes as needed

### Extending Template Structure
1. Modify `AgreementTemplateBase` for new fields
2. Update `CreateAgreementTemplateDto` accordingly
3. Ensure validation rules are maintained
4. Update API documentation

### Adding New Result Types
1. Create new result class extending `AgreementSectorItemResult`
2. Add validation logic to `ValueValidator`
3. Update type checking in result processing
4. Ensure proper API documentation

## Usage Examples

### Creating Agreement Template
```typescript
const template = new AgreementTemplate({
  title: "개인정보 수집 및 이용 동의서",
  locale: "ko-KR"
});

const sector = new AgreementSector();
sector.sector = "개인정보";
sector.title = "개인정보 수집 및 이용";

template.addSector(sector);
```

### Creating Agreement
```typescript
const agreement = new CreateAgreementDto({
  fileUUID: "file-uuid",
  userUUID: "user-uuid",
  resource: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
  resourcePermissionProfileUUID: "profile-uuid",
  type: FILE_ENUM.AGREEMENT,
  agreementJson: templateObject
});
```

This DTO system provides a flexible, type-safe foundation for managing complex legal documents and agreements within the construction management platform.