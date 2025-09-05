# Agreements Entities Documentation

## Overview
The `agreements/entities` folder contains the TypeORM entity definitions for the agreements module. This module manages legal agreements, consents, and document templates that are bound to users and resources within the construction management system.

## Architecture & Structure

### File Structure
```
src/handler/agreements/entities/
└── agreement.entity.ts                    # Core agreement entity definition
```

### Entity Hierarchy
```
RemoBaseParanoidEntity (base class)
└── Agreement (concrete entity)
    ├── Soft delete support (paranoid)
    ├── UUID-based identification
    ├── Audit trail (created/updated timestamps)
    └── File and resource binding
```

## Core Components

### Agreement Entity
The `Agreement` entity represents a signed or processed legal agreement document with associated metadata.

#### Entity Structure
```typescript
@Entity()
export class Agreement extends RemoBaseParanoidEntity implements IAgreement {
  fileUUID: string;                        // Reference to associated file
  userUUID: string;                        // User who signed/processed agreement
  resource: AttendanceCompanyType;         // Resource type (contractor/company/site)
  resourcePermissionProfileUUID: string;   // Permission context
  type: FileEnumType;                      // Agreement document type
  agreementJson: string;                   // Structured agreement content
}
```

#### Interface Definition
```typescript
export interface IAgreement {
  fileUUID: string;
  userUUID: string;
  resource: AttendanceCompanyType;
  resourcePermissionProfileUUID: string;
  type: FileEnumType;
  agreementJson: string;
}
```

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity`: Base entity with paranoid delete functionality
- `../../tong-place-attendance-infos/enum/affiliated-company-type`: Company type enums
- `../../files/enum/file.enum`: File type definitions

### External Dependencies
- `typeorm`: Database ORM for entity definition and column mapping
- `@nestjs/swagger`: API documentation decorators

## Technical Implementation

### Database Schema
```sql
CREATE TABLE agreement (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  fileUUID VARCHAR(255) NOT NULL,
  userUUID VARCHAR(255) NOT NULL,
  resource VARCHAR(255) NOT NULL,
  resourcePermissionProfileUUID VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  agreementJson JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL
);
```

### Column Specifications
- **fileUUID**: Links to file entity, non-nullable
- **userUUID**: Links to user entity, non-nullable
- **resource**: Enum value for resource type, non-nullable
- **resourcePermissionProfileUUID**: Permission context, non-nullable
- **type**: File type enum, non-nullable
- **agreementJson**: Structured JSON content, nullable, stored as simple-json

### Data Types
- **String Fields**: UTF-8 text for UUIDs and identifiers
- **Enum Fields**: Constrained values for resource and type
- **JSON Field**: Structured document content stored as JSON

## Business Logic & Rules

### Agreement Lifecycle
1. **Creation**: Agreement created when user signs document
2. **Processing**: Agreement content validated and stored
3. **Linking**: Associated with file, user, and permission context
4. **Retrieval**: Accessible through various query patterns
5. **Archival**: Soft delete support for compliance

### Resource Association
- **Contractor**: Individual worker agreements
- **Partner Company**: Company-level agreements
- **Tong Place**: Site-specific agreements
- **Permission Profile**: Contextual access control

### Content Management
- **Structured Storage**: JSON format for complex agreement data
- **Type Safety**: Enum-based type classification
- **Audit Trail**: Full timestamp tracking for compliance

## Integration Points

### File System Integration
- **File Binding**: Direct relationship with file entities
- **Document Storage**: Links to physical document files
- **Version Control**: Supports file versioning through UUID references

### User Management System
- **User Association**: Direct link to user entities
- **Permission Context**: Integrated with permission profile system
- **Access Control**: Resource-based access patterns

### Attendance System
- **Company Types**: Uses attendance system's company classification
- **Resource Mapping**: Consistent resource type definitions
- **Compliance Tracking**: Supports attendance-related agreements

## Technical Specifications

### Entity Features
- **Paranoid Delete**: Soft delete functionality inherited from base
- **UUID Primary Key**: Unique identifier generation
- **Audit Timestamps**: Created/updated timestamp tracking
- **JSON Storage**: Flexible content structure support

### Database Constraints
- **Non-null Constraints**: All core fields required
- **Unique Constraints**: UUID uniqueness enforced
- **Foreign Key Relationships**: Implicit through UUID references
- **Index Optimization**: Optimized for common query patterns

### Performance Considerations
- **JSON Indexing**: Simple-json type for efficient storage
- **UUID Indexing**: Indexed UUID fields for fast lookups
- **Soft Delete Filtering**: Automatic filtering of deleted records

## Reconstruction Guidelines

### Adding New Fields
1. Define column in entity class
2. Add to interface definition
3. Update database migration
4. Ensure proper validation
5. Update API documentation

### Extending Relationships
1. Add TypeORM relationship decorators
2. Create corresponding foreign key constraints
3. Update entity interface
4. Handle cascade operations
5. Update query patterns

### Modifying JSON Structure
1. Update JSON schema validation
2. Ensure backward compatibility
3. Add migration scripts if needed
4. Update documentation
5. Test serialization/deserialization

## Usage Examples

### Creating Agreement
```typescript
const agreement = new Agreement();
agreement.fileUUID = "file-uuid-123";
agreement.userUUID = "user-uuid-456";
agreement.resource = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
agreement.resourcePermissionProfileUUID = "profile-uuid-789";
agreement.type = FILE_ENUM.AGREEMENT;
agreement.agreementJson = JSON.stringify(agreementData);
```

### Querying Agreements
```typescript
// Find by user
const userAgreements = await repository.find({
  where: { userUUID: "user-uuid-456" }
});

// Find by resource type
const contractorAgreements = await repository.find({
  where: { resource: ATTENDANCE_COMPANY_TYPE.CONTRACTOR }
});

// Find by file
const fileAgreements = await repository.find({
  where: { fileUUID: "file-uuid-123" }
});
```

### JSON Content Example
```json
{
  "title": "개인정보 수집 및 이용 동의서",
  "locale": "ko-KR",
  "sectors": [
    {
      "sector": "개인정보",
      "title": "개인정보 수집 및 이용",
      "agreementItems": [
        {
          "agreementType": "check",
          "agreementResults": [
            {
              "value": true
            }
          ]
        }
      ]
    }
  ]
}
```

This entity provides a robust foundation for managing legal agreements within the construction management system, with proper integration points for files, users, and resource management.