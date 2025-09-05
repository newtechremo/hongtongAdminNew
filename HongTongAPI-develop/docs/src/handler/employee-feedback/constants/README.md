# Employee Feedback Constants

## Overview
This folder contains TypeORM select constants for the employee-feedback module, defining which fields should be selected in database queries. These constants ensure consistent data retrieval patterns across the application and optimize database performance by selecting only necessary fields.

## Technical Architecture

### File Structure
```
constants/
├── employee-feedback.default-select.ts    # Basic field selection constants
└── employee-feedback.relation-select.ts   # Relational field selection constants
```

## Core Implementation

### Default Select Constants (employee-feedback.default-select.ts)

#### Primary Constants
- **EmployeeFeedBackDefaultSelect**: Standard field selection for employee feedback queries
- **BeforeEmployeeFeedBackDefaultSelect**: Fields for "before" feedback references
- **AfterEmployeeFeedBackDefaultSelect**: Fields for "after" feedback references

#### Selected Fields
All constants include these core fields:
- `id`, `uuid` - Primary identifiers
- `isProcessing`, `isPublic` - Status flags
- `content`, `place`, `riskType` - Feedback content
- `permissionProfileUUID`, `permissionProfileType` - Permission metadata
- `authorUUID`, `tongPlaceUUID`, `contractorUUID`, `partnerCompanyUUID` - Entity references
- `beforeFeedBackUUID`, `afterFeedBackUUID` - Feedback chain references
- `images` - File attachments (uses FileDefaultSelect)
- `createdAt`, `updatedAt`, `deletedAt` - Audit timestamps

#### Specialized Selections
- **BeforeEmployeeFeedBackDefaultSelect**: Excludes `contractorUUID`, `partnerCompanyUUID`, `beforeFeedBackUUID`
- **AfterEmployeeFeedBackDefaultSelect**: Excludes `contractorUUID`, `partnerCompanyUUID`, `afterFeedBackUUID`

### Relation Select Constants (employee-feedback.relation-select.ts)

#### Primary Constants
- **EmployeeFeedBackAllRelationSelect**: Full relational data selection
- **EmployeeFeedBackAllRelationForDeleteSelect**: Reduced relational data for deletion operations

#### External Dependencies
```typescript
UserWithProfileWithOutPasswordSelect     // User data without password
TongPlaceDefaultSelect                   // TongPlace basic fields
ContractorDefaultSelect                  // Contractor basic fields
PartnerCompanyDefaultSelect              // PartnerCompany basic fields
FileDefaultSelect                        // File attachment fields
```

#### Relational Fields
- `author`: User profile information
- `tongPlace`: Workplace details
- `contractor`: Contractor information
- `partnerCompany`: Partner company details
- `beforeFeedBack`: Previous feedback in chain
- `afterFeedBack`: Next feedback in chain
- `images`: File attachments

## Dependencies

### Internal Dependencies
- `../entities/employee-feedback.entity` - EmployeeFeedback entity definition
- `../../files/constants/file.default-select` - File selection constants
- `../../users/constants/user.relation-select` - User selection constants
- `../../tong-places/constants/tong-place.default-select` - TongPlace selection constants
- `../../contractors/constants/contractor.default-select` - Contractor selection constants
- `../../partner-companies/constants/partner-company.default-select` - PartnerCompany selection constants

### External Dependencies
- `typeorm` - FindOptionsSelect type from TypeORM ORM

## Business Logic

### Feedback Chain Pattern
The employee feedback system implements a bidirectional chain pattern:
- Each feedback can reference a `beforeFeedBack` and `afterFeedBack`
- This creates a chronological sequence of feedback entries
- Specialized select constants optimize queries for chain navigation

### Permission-Based Access
- Permission metadata (`permissionProfileUUID`, `permissionProfileType`) enables access control
- Different entity types (contractor, partner company) have different permission contexts
- Author information is preserved for audit trails

### Multi-Entity Support
The system supports feedback from multiple entity types:
- **Contractors**: Individual workers
- **Partner Companies**: Corporate entities
- **TongPlaces**: Workplace-specific feedback

## Technical Specifications

### TypeORM Integration
- Uses `FindOptionsSelect<EmployeeFeedback>` for type-safe field selection
- Nested selections for related entities using imported constants
- Consistent field naming following project conventions

### Performance Optimization
- Selective field loading reduces query payload
- Specialized constants for different use cases (default, relations, delete)
- Avoids N+1 queries through proper relation selection

### Data Consistency
- Standardized field selection across all feedback queries
- Consistent audit trail with timestamps
- Proper soft delete support through `deletedAt` field

## Integration Points

### Service Layer Integration
These constants are used in:
- Employee feedback service methods
- Repository query operations
- Controller response formatting

### Related Modules
- **Files Module**: Image attachment handling
- **Users Module**: Author information
- **TongPlaces Module**: Workplace context
- **Contractors Module**: Individual worker context
- **Partner Companies Module**: Corporate entity context

## Reconstruction Guidelines

### Adding New Select Constants
1. Define new constant with proper TypeORM typing
2. Include necessary fields based on use case
3. Import required external select constants
4. Follow existing naming conventions
5. Update related service methods

### Modifying Existing Constants
1. Ensure backward compatibility
2. Test all dependent service methods
3. Update documentation
4. Consider performance implications
5. Validate with different entity types

### Best Practices
- Use descriptive names for specialized constants
- Import only necessary external constants
- Maintain consistent field ordering
- Document special field exclusions
- Test with actual database queries

## Security Considerations

### Data Exposure
- Sensitive fields are excluded from default selections
- Password fields are never included in user relations
- Permission checks are enforced at service layer

### Access Control
- Permission metadata enables fine-grained access control
- Author information supports audit requirements
- Entity-specific permissions through UUID references

---

*Part of the HongTong employee feedback management system, these constants ensure consistent and efficient database query patterns while maintaining proper security and performance characteristics.*