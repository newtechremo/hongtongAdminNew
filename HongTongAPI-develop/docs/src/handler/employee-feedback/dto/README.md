# Employee Feedback DTOs

## Overview
This folder contains Data Transfer Objects (DTOs) for the employee-feedback module, providing type-safe interfaces for API requests and responses. These DTOs implement comprehensive validation, documentation, and business logic for employee feedback operations including creation, updates, queries, and deletions.

## Technical Architecture

### File Structure
```
dto/
├── create-employee-feedback.dto.ts    # Creation DTOs with validation
├── delete-employee-feedback.dto.ts    # Deletion parameter DTOs
├── find-employee-feedback.dto.ts      # Query and pagination DTOs
└── update-employee-feedback.dto.ts    # Update and toggle DTOs
```

## Core Implementation

### Creation DTOs (create-employee-feedback.dto.ts)

#### CreateEmployeeFeedbackBodyDto
Core request body for creating employee feedback with comprehensive validation:

**Key Fields:**
- `isProcessing`: Boolean flag indicating "before" (true) or "after" (false) processing state
- `content`: Feedback content with length validation (EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
- `place`: Location information with same length constraints
- `riskType`: Risk categorization using RiskTypeEnum (0-10 values)
- `permissionProfileUUID`: Permission profile identifier
- `permissionProfileType`: Profile type (Contractor/PartnerCompany/TongPlace)
- `contractorUUID`, `partnerCompanyUUID`: Optional entity references
- `beforeFeedBackUUID`: Links to previous feedback in chain
- `images`: File attachments (limited by EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT)

**Validation Features:**
- UUID v4 validation for all identifier fields
- Length constraints for text fields
- Array size validation for images
- Enum validation for risk types and permission profiles
- Custom transformation for boolean values

#### CreateEmployeeFeedBackParamDto
Path parameters for feedback creation endpoint:
- `tongPlaceUUID`: Target workplace identifier

#### CreateEmployeeFeedbackDto
Extended DTO combining body and additional service-level fields:
- Inherits from CreateEmployeeFeedbackBodyDto
- Adds `authorUUID` and `tongPlaceUUID` fields
- Includes constructor for object initialization

#### CreateAfterEmployeeFeedbackDto
Specialized DTO for "after" feedback creation:
- Requires `beforeFeedBackUUID` (mandatory link to previous feedback)
- Enforces risk type requirement for after-feedback
- Validates feedback chain continuity

### Query DTOs (find-employee-feedback.dto.ts)

#### FindEmployeeFeedbackParamDto
Path parameters for feedback queries:
- `tongPlaceUUID`: Workplace context for filtering

#### FindEmployeeFeedbackQueryDto
Query parameters extending PageNation:
- Inherits pagination controls (page, count)
- Uses system defaults (DEFAULT_PAGE_NO, DEFAULT_PAGE_ITEM_COUNT)

#### FindEmployeeFeedbackDto
Complete query DTO with user context:
- `userUUID`: Requesting user identifier
- `isPublic`: Privacy filter (true = exclude private, false = include all)
- Pagination controls with defaults

#### FindEmployeeFeedBackByTongPlaceDto
Simplified workplace-based query:
- `tongPlaceUUID`: Single workplace filter

#### FindOneForDetailEmployeeFeedbackDto
Individual feedback detail query:
- Extends base parameter DTO
- Adds `userUUID` for access control

### Update DTOs (update-employee-feedback.dto.ts)

#### ToggleEmployeeFeedBackPublicStateParamsDto
Path parameters for privacy toggle operations:
- `tongPlaceUUID`: Workplace context
- `employeeFeedBackUUID`: Target feedback identifier

#### UpdateEmployeeFeedBackInformationBodyBaseDto
Base update request body with common fields:
- Optional `isProcessing` state update
- Content and place updates with validation
- Image management (add/remove operations)
- `removeImageFileUUIDList`: Specific image deletion

#### UpdateBeforeEmployeeFeedBackInformationBodyDto
Update DTO for "before" feedback:
- Inherits base update fields
- No risk type modification (not applicable for before-feedback)

#### UpdateAfterEmployeeFeedBackInformationBodyDto
Update DTO for "after" feedback:
- Includes risk type updates
- Full validation for after-feedback specific fields

### Deletion DTOs (delete-employee-feedback.dto.ts)

#### DeleteEmployeeFeedbackParamsDto
Path parameters for deletion:
- Extends toggle parameters (reuses same structure)

#### DeleteEmployeeFeedbackDto
Complete deletion context:
- `tongPlaceUUID`: Workplace context
- `employeeFeedBackUUID`: Target feedback identifier

## Dependencies

### Internal Dependencies
- `../enum/risk-type.enum` - Risk type definitions and validation
- `../../documents/schemas/review-item.schema` - Permission profile types
- `../../../base/pageNation` - Pagination utilities
- `../../../constants/VarcharConstants` - Length constraints
- `../../../utils/MarkDownUtils` - Documentation formatting
- `../../../utils/EnumUtil` - Enum processing utilities

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `class-validator` - Validation decorators
- `class-transformer` - Data transformation utilities

## Business Logic

### Feedback Processing Chain
The system implements a sophisticated before/after feedback workflow:

1. **Before Feedback**: Initial feedback submission
   - `isProcessing: true`
   - No `beforeFeedBackUUID` reference
   - Risk type optional

2. **After Feedback**: Follow-up response
   - `isProcessing: false`
   - Required `beforeFeedBackUUID` linking to original
   - Risk type mandatory for proper categorization

3. **Chain Integrity**: Bidirectional linking
   - Before feedback updated with `afterFeedBackUUID`
   - After feedback references `beforeFeedBackUUID`
   - Creates chronological audit trail

### Permission System Integration
Multi-level permission validation:
- **Permission Profile Types**: Contractor/PartnerCompany/TongPlace
- **Profile UUID**: Links to specific permission profile
- **Entity Context**: Optional contractor/partner company references
- **Workplace Context**: All feedback tied to specific TongPlace

### Risk Management
Comprehensive risk categorization:
- **RiskTypeEnum**: 0-10 risk levels with specific meanings
- **Swagger Documentation**: Auto-generated tables for risk descriptions
- **Validation**: Strict enum validation with transformation
- **Required for After**: Risk assessment mandatory for resolution feedback

## Technical Specifications

### Validation Strategy
- **UUID Validation**: All identifiers use UUID v4 format
- **Length Constraints**: Text fields limited by system constants
- **Array Limits**: Image attachments capped at system-defined maximum
- **Enum Validation**: Risk types and permission profiles strictly validated
- **Optional Fields**: Proper handling of nullable vs required fields

### API Documentation
- **Swagger Integration**: Full OpenAPI specification generation
- **Dynamic Tables**: Risk type documentation generated from enums
- **Markdown Support**: Line breaks and formatting in descriptions
- **File Upload**: Proper multipart form data handling for images

### Constructor Pattern
All DTOs implement initialization constructors:
- Parameter validation during object creation
- Conditional field assignment based on input
- Inheritance chain properly maintained
- Default value handling for optional fields

## Integration Points

### Controller Layer
These DTOs are used in:
- Employee feedback controller endpoints
- Request body validation
- Response formatting
- Parameter extraction

### Service Layer
Service methods utilize DTOs for:
- Database query construction
- Business logic validation
- Data transformation
- Response preparation

### Related Modules
- **Files Module**: Image attachment handling
- **Documents Module**: Permission profile integration
- **Risk Categories Module**: Risk type definitions
- **Users Module**: Author and permission validation

## Reconstruction Guidelines

### Adding New DTOs
1. Follow existing naming conventions
2. Implement proper validation decorators
3. Add comprehensive API documentation
4. Include constructor for initialization
5. Test with actual API endpoints

### Modifying Existing DTOs
1. Maintain backward compatibility
2. Update validation rules appropriately
3. Revise API documentation
4. Test all dependent endpoints
5. Consider impact on frontend clients

### Best Practices
- Use consistent field naming across DTOs
- Implement proper validation hierarchies
- Document business logic in descriptions
- Handle optional fields appropriately
- Validate UUIDs and enum values strictly

## Security Considerations

### Input Validation
- All user inputs validated at DTO level
- Length constraints prevent DoS attacks
- UUID validation prevents injection
- Enum validation ensures data integrity

### Access Control
- User UUID required for all operations
- Permission profile validation enforced
- Workplace context always required
- Entity ownership verification supported

### Data Integrity
- Feedback chain validation prevents orphaned records
- Risk type requirements ensure proper categorization
- Image limits prevent storage abuse
- Required fields enforce data completeness

## Performance Considerations

### Validation Efficiency
- Decorator-based validation minimizes runtime overhead
- Enum validation uses efficient lookup tables
- Array validation with size limits prevents memory issues
- Optional field handling optimizes processing

### Database Query Optimization
- DTOs designed to match database entity structure
- Pagination support prevents large result sets
- Filtering parameters reduce query complexity
- Relation loading controlled through separate DTOs

---

*Part of the HongTong employee feedback management system, these DTOs provide a comprehensive API interface that ensures data integrity, security, and proper business logic enforcement while maintaining excellent developer experience through clear documentation and validation.*