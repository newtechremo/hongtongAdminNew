# Multer Storage Service Constants Documentation

## Component Overview

**Location**: `./src/aws/multerStorageService/constants/`  
**Type**: Static Configuration Constants  
**Priority**: P0 (Critical Infrastructure)  
**Purpose**: S3 storage path prefix definitions for file organization

## Architecture Summary

### Core Structure
```
src/aws/multerStorageService/constants/
└── prefix-constant.ts  (9 lines)
```

This component defines standardized path prefixes for organizing uploaded files in AWS S3 storage, ensuring consistent file organization across all business domain file uploads.

## Technical Implementation

### Constants Definition
```typescript
export const CONTRACTOR_PREFIX = 'contractor';
export const PARTNER_COMPANY_PREFIX = 'partner-company';
export const TEAM_PREFIX = 'team';
export const TONG_PLACE_PREFIX = 'tong-place';
export const USER_PREFIX = 'user';
export const CREATE_TONG_PLACE_TRANSACTION_PREFIX = 'create-tong-place-transaction';
export const STATUS_PREFIX = 'status';
```

### Domain-Based Prefix Mapping
| Constant | Prefix Value | Business Domain | S3 Path Example |
|----------|-------------|-----------------|-----------------|
| `CONTRACTOR_PREFIX` | `'contractor'` | Individual workers | `contractor/{uuid}/file.jpg` |
| `PARTNER_COMPANY_PREFIX` | `'partner-company'` | Contractor companies | `partner-company/{uuid}/doc.pdf` |
| `TEAM_PREFIX` | `'team'` | Work teams | `team/{uuid}/roster.xlsx` |
| `TONG_PLACE_PREFIX` | `'tong-place'` | Construction sites | `tong-place/{uuid}/layout.png` |
| `USER_PREFIX` | `'user'` | System users | `user/{uuid}/avatar.jpg` |
| `CREATE_TONG_PLACE_TRANSACTION_PREFIX` | `'create-tong-place-transaction'` | Site creation workflow | `create-tong-place-transaction/{uuid}/contract.pdf` |
| `STATUS_PREFIX` | `'status'` | Status reports | `status/{uuid}/report.pdf` |

## Business Logic

### File Organization Strategy
- **Domain Segregation**: Each business entity has isolated storage paths
- **UUID-Based Structure**: Standard pattern `{prefix}/{entityUUID}/{filename}`
- **Type Safety**: Consistent prefix naming prevents path conflicts
- **Scalability**: Easy addition of new domain prefixes

### Storage Hierarchy
```
S3 Bucket Root/
├── contractor/
│   ├── {contractorUUID}/
│   │   ├── profile-image.jpg
│   │   ├── documents/
│   │   └── certificates/
├── partner-company/
│   ├── {companyUUID}/
│   │   ├── logo.png
│   │   ├── registration-docs/
│   │   └── contracts/
├── tong-place/
│   ├── {siteUUID}/
│   │   ├── site-photos/
│   │   ├── blueprints/
│   │   └── safety-documents/
├── team/
│   ├── {teamUUID}/
│   │   ├── roster.xlsx
│   │   └── assignments/
├── user/
│   ├── {userUUID}/
│   │   ├── avatar.jpg
│   │   └── personal-docs/
├── create-tong-place-transaction/
│   ├── {transactionUUID}/
│   │   ├── workflow-files/
│   │   └── approval-docs/
└── status/
    ├── {statusUUID}/
    │   ├── reports/
    │   └── analytics/
```

## Integration Points

### File Upload Services
- **AWS S3 Service**: Uses prefixes for bucket organization
- **Multer Configuration**: Path construction for file uploads
- **File Permission System**: Access control based on prefix domains

### Business Domain Integration
- **Contractor Management**: Profile images, documents, certificates
- **Partner Company Management**: Logos, registration documents, contracts
- **TongPlace Management**: Site photos, blueprints, safety documentation
- **Team Management**: Rosters, assignment documents
- **User Management**: Avatars, personal documents
- **Transaction Management**: Workflow files, approval documentation
- **Status Reporting**: Reports, analytics files

### Security & Access Control
```typescript
// Example usage in file upload service
const filePath = `${CONTRACTOR_PREFIX}/${contractorUUID}/${filename}`;
// Results in: "contractor/abc-123-def/document.pdf"
```

## Technical Specifications

### Constant Properties
- **Type**: `const string` exports
- **Immutability**: Constants cannot be reassigned
- **Naming Convention**: `{DOMAIN}_PREFIX` pattern
- **Export Type**: Named exports for selective importing

### Path Construction Pattern
```typescript
// Standard pattern across the application
const s3Key = `${PREFIX_CONSTANT}/${entityUUID}/${filename}`;
```

### Integration with Multer S3
```typescript
// Example multer configuration usage
multerS3({
  bucket: process.env.AWS_S3_BUCKET,
  key: (req, file, cb) => {
    const prefix = getAppropriatePrefix(req.params.entityType);
    const key = `${prefix}/${req.params.entityUUID}/${file.originalname}`;
    cb(null, key);
  }
})
```

## Business Domain Context

### Domain Alignment
Each prefix corresponds directly to core business entities in the 현장통 (HongTong) construction management system:

- **Individual Workers (Contractor)**: Personal files, certifications, work documentation
- **Companies (Partner Company)**: Corporate documentation, contracts, compliance files
- **Work Sites (TongPlace)**: Site-specific documentation, photos, blueprints
- **Work Groups (Team)**: Team-specific files, rosters, assignments
- **System Users (User)**: Personal profiles, avatars, user-specific documents
- **Site Creation (Transaction)**: Workflow documentation for new site setup
- **System Status**: Reports, logs, analytics files

### File Access Patterns
- **Entity-Scoped Access**: Files accessible only within entity context
- **Permission-Based Retrieval**: Access control based on user roles
- **Audit Trail**: File access tracking by entity type
- **Backup Strategy**: Domain-specific backup policies

## Security Considerations

### Access Control
- Path prefixes enable fine-grained S3 bucket policies
- Entity-based access control through prefix filtering
- Prevents cross-domain file access attempts

### Data Isolation
- Clear separation between business domain files
- Reduced risk of data leakage between entities
- Simplified compliance auditing

## Performance Characteristics

### S3 Operations
- **Efficient Listing**: Prefix-based S3 listing operations
- **Caching Strategy**: Cache invalidation by domain prefix
- **Transfer Optimization**: Domain-specific CDN configuration

### Scalability
- **Horizontal Scaling**: Easy addition of new domain prefixes
- **Storage Partitioning**: Natural file system partitioning
- **Query Performance**: Fast prefix-based searches

## Reconstruction Guidelines

### File Structure
```typescript
// prefix-constant.ts
export const DOMAIN_PREFIX = 'domain-name';
// Pattern: lowercase, hyphenated, descriptive
```

### Naming Convention
- **Format**: `{BUSINESS_DOMAIN}_PREFIX`
- **Value**: lowercase, hyphen-separated
- **Consistency**: Match entity naming from domain model

### Extension Guidelines
```typescript
// Adding new domain prefix
export const NEW_DOMAIN_PREFIX = 'new-domain';

// Usage in file upload service
const filePath = `${NEW_DOMAIN_PREFIX}/${entityUUID}/${filename}`;
```

### Integration Requirements
- Import constants in multer configuration
- Use in S3 service file path construction
- Reference in access control policies
- Document in API endpoint specifications

### Maintenance Considerations
- **Immutability**: Never change existing prefix values (breaks existing file paths)
- **Migration**: If prefix changes needed, implement file migration strategy
- **Documentation**: Update S3 bucket organization documentation
- **Testing**: Include prefix usage in file upload integration tests

This component provides the foundational organization structure for all file storage operations in the 현장통 system, ensuring consistent, secure, and maintainable file management across all business domains.