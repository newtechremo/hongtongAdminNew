# Consortiums DTO Documentation

## Component Overview
**Path**: `./src/handler/consortiums/dto`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

This folder contains Data Transfer Object (DTO) definitions for the consortiums module, which manages consortium (공동수급체) entities in the HongTong construction site management system.

## Purpose and Context

The consortiums DTO layer provides the data structures for API communication related to consortium management. A consortium in the construction industry context represents a joint venture or partnership between multiple companies working together on construction projects.

## Technical Architecture

### File Structure
```
src/handler/consortiums/dto/
├── create-consortium.dto.ts    # Creation request structure
└── update-consortium.dto.ts    # Update request structure
```

### Dependencies
- **Internal**: None (both DTOs are currently empty/minimal)
- **External**: 
  - `@nestjs/swagger`: For `PartialType` utility in update DTO

## Core Implementation

### CreateConsortiumDto
Currently a placeholder empty class:

```typescript
export class CreateConsortiumDto {}
```

**Current State**: Empty implementation suggesting:
- Feature is planned but not yet implemented
- Minimal viable product (MVP) placeholder
- Future expansion anticipated

### UpdateConsortiumDto
Extends CreateConsortiumDto with partial type pattern:

```typescript
export class UpdateConsortiumDto extends PartialType(CreateConsortiumDto) {}
```

**Pattern Analysis**:
- Uses NestJS `PartialType` utility for automatic partial type generation
- Follows standard REST API pattern (PATCH operations)
- Inherits from CreateConsortiumDto for consistency

## Business Logic and Rules

### Consortium Domain Context
Based on the domain terminology:
- **컨소시엄 (Consortium)**: Joint venture between companies
- **공동수급체**: Korean term for consortium in construction context

### Expected Future Implementation
Given the system patterns, the DTOs would likely include:

```typescript
// Anticipated CreateConsortiumDto structure
export class CreateConsortiumDto {
  name: string;                    // Consortium name
  description?: string;            // Optional description
  leadCompanyUUID: string;         // Primary company identifier
  partnerCompanyUUIDs: string[];   // Partner company identifiers
  contractValue?: number;          // Contract value
  startDate: Date;                 // Project start date
  endDate?: Date;                  // Project end date
  projectDescription?: string;     // Project details
}
```

## Integration Points

### Database Integration
- Would integrate with ConsortiumEntity (in ../entities/)
- Likely uses MySQL storage following system patterns

### API Layer
- Used by ConsortiumController for request validation
- Supports OpenAPI/Swagger documentation

### Service Layer
- Consumed by ConsortiumService for business logic
- Transformed to entity objects for database operations

## Technical Specifications

### Validation Pattern
Currently no validation implemented, but would follow system patterns:

```typescript
// Expected validation decorators
@ApiProperty({
  description: 'Consortium name',
  required: true,
  nullable: false,
})
@IsString()
@Length(1, 100)
name: string;
```

### Transformation Pattern
Would follow system patterns for data transformation:

```typescript
// Expected transformation decorators
@Transform(({ value }) => value.trim())
@IsString()
description?: string;
```

## Reconstruction Guidelines

### When Implementing DTOs
1. **Add validation decorators** following system patterns
2. **Include API documentation** with Korean descriptions
3. **Follow naming conventions** from terms dictionary
4. **Add transformation logic** for data cleaning
5. **Include optional fields** for flexible updates

### Validation Requirements
```typescript
// Standard validation pattern
@ApiProperty({
  description: '컨소시엄 이름',
  required: true,
  nullable: false,
})
@IsString()
@Length(1, 100)
name: string;

@ApiProperty({
  description: '주관사 UUID',
  required: true,
  nullable: false,
})
@IsUUID(4)
@IsString()
leadCompanyUUID: string;
```

### Update DTO Enhancement
```typescript
// Enhanced update DTO with validation
export class UpdateConsortiumDto extends PartialType(CreateConsortiumDto) {
  @ApiProperty({
    description: '컨소시엄 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  consortiumUUID: string;
}
```

## Usage Guidelines

### In Controllers
```typescript
@Post()
@ApiOperation({
  summary: '컨소시엄 생성 API',
  description: '새로운 컨소시엄을 생성합니다.',
})
async createConsortium(@Body() createConsortiumDto: CreateConsortiumDto) {
  return this.consortiumService.create(createConsortiumDto);
}
```

### In Services
```typescript
async create(createConsortiumDto: CreateConsortiumDto): Promise<Consortium> {
  // Transform DTO to entity
  const consortium = this.consortiumRepository.create(createConsortiumDto);
  return this.consortiumRepository.save(consortium);
}
```

## Related Components

### Within consortiums module
- **consortiums.controller.ts**: Uses DTOs for API endpoints
- **consortiums.service.ts**: Processes DTO data
- **../entities/**: Entity definitions for database mapping

### Cross-module dependencies
- **partner-companies module**: Partner company management
- **tong-places module**: Project site associations
- **users module**: User access to consortium data

## Domain Knowledge

### Terms Used
- **컨소시엄 (Consortium)**: Joint venture entity
- **공동수급체**: Construction industry consortium
- **주관사**: Lead company in consortium
- **협력사**: Partner companies in consortium

### Business Context
Consortiums in construction:
- Multiple companies working together
- Shared responsibilities and resources
- Joint bidding for large projects
- Risk and profit sharing agreements

## Development Status

### Current State
- **Placeholder implementation**: Empty DTOs ready for expansion
- **Standard patterns**: Follows NestJS DTO conventions
- **Future-ready**: Structure prepared for implementation

### Next Steps
1. Define consortium data model requirements
2. Add validation decorators and API documentation
3. Implement business logic in service layer
4. Add comprehensive testing
5. Integrate with related modules

## Testing Requirements

### When Implementing
```typescript
// DTO validation tests
describe('CreateConsortiumDto', () => {
  it('should validate required fields', () => {
    // Test validation logic
  });
  
  it('should accept valid consortium data', () => {
    // Test successful validation
  });
});
```

### Integration Testing
- API endpoint validation
- Database entity mapping
- Service layer integration
- Cross-module dependencies

## Maintenance Notes

### Code Quality
- Follow system validation patterns
- Maintain consistent API documentation
- Use Korean descriptions for user-facing content
- Implement proper error handling

### Performance Considerations
- Use efficient validation decorators
- Consider caching for frequently accessed data
- Optimize database queries in service layer
- Handle concurrent consortium operations

---

✅ **Created documentation**: `./docs/src/handler/consortiums/dto/README.md`