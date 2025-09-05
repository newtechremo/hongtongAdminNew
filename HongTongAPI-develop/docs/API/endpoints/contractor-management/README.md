# Contractor Management APIs

This directory contains comprehensive documentation for the contractor management domain APIs in the HongTong construction site management system.

## Overview

The contractor management APIs provide functionality for managing construction contractors, including basic information retrieval, profile updates, file uploads, associated construction sites, and permission management.

## API Endpoints

### Core Contractor Management

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| GET | `/v1/contractors/infos` | Basic contractor information retrieval | ✅ Documented |
| PATCH | `/v1/contractors/update-infos` | Contractor profile updates | ✅ Documented |

### File Management

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| POST | `/v1/contractors/logo-img/:contractorUUID` | Logo image upload | ✅ Documented |

### Associated Resources

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| GET | `/v1/contractors/search-tong-place/:contractorUUID` | Associated TongPlaces | ✅ Documented |

### Permission Management

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| GET | `/v1/contractors/owner-and-co-owner/:contractorUUID` | Permission management | ✅ Documented |

## Documentation Files

1. **[GET-contractors-infos.md](./GET-contractors-infos.md)**
   - Basic contractor information retrieval
   - Query by UUID, business registration number, or name
   - Role-based access control

2. **[POST-contractors-logo-img-contractorUUID.md](./POST-contractors-logo-img-contractorUUID.md)**
   - Logo image upload functionality
   - AWS S3 integration with CloudFront CDN
   - Multipart form data handling

3. **[PATCH-contractors-update-infos.md](./PATCH-contractors-update-infos.md)**
   - Contractor profile information updates
   - Field validation and business rules
   - Approval state requirements

4. **[GET-contractors-search-tong-place-contractorUUID.md](./GET-contractors-search-tong-place-contractorUUID.md)**
   - Associated TongPlaces (construction sites) retrieval
   - Advanced filtering and sorting options
   - Owner information integration

5. **[GET-contractors-owner-and-co-owner-contractorUUID.md](./GET-contractors-owner-and-co-owner-contractorUUID.md)**
   - Administrative permission management
   - Owner, co-owner, and manager role listings
   - Paginated access to permission data

## Common Features

### Authentication & Authorization
All contractor management APIs implement:
- **JWT Authentication**: Bearer token required for all endpoints
- **Role-Based Access Control**: Permissions validated against user roles
- **Health Status Checks**: System availability validation
- **Rate Limiting**: Throttling protection against excessive requests

### Supported User Roles
- **OWNER**: Primary contractor owner with full access
- **CO_OWNER**: Co-owners with high-level administrative access
- **MANAGER**: Managers with administrative permissions
- **VIEWER**: Read-only access (limited endpoints)

### Data Validation
- **UUID Validation**: All UUIDs must be valid v4 format
- **Input Sanitization**: Comprehensive field validation
- **Business Rule Enforcement**: Approval states and constraints
- **Error Handling**: Detailed error responses with appropriate HTTP status codes

## Technical Architecture

### Core Components
- **Controller**: `ContractorsController` - API endpoint handling
- **Service**: `ContractorsService` - Business logic implementation
- **Entities**: `Contractor` - Database entity definition
- **DTOs**: Request/response data transfer objects
- **Guards**: Authentication and authorization middleware

### Database Integration
- **Primary Storage**: MySQL for relational contractor data
- **Document Storage**: MongoDB for complex operations
- **File Storage**: AWS S3 for logo and document images
- **Transaction Management**: ACID-compliant operations

### External Integrations
- **AWS S3**: Public bucket for logo images with CloudFront CDN
- **AWS Cognito**: Identity and access management for private files
- **File Processing**: Multipart upload handling via MulterService

## Error Handling

### Standard HTTP Status Codes
- **200 OK**: Successful operations
- **400 Bad Request**: Invalid request data or business rule violations
- **401 Unauthorized**: Missing or invalid authentication
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **409 Conflict**: Resource conflicts or constraint violations
- **429 Too Many Requests**: Rate limiting enforcement
- **500 Internal Server Error**: System errors

### Common Error Scenarios
- **Approval Required**: Updates blocked for non-approved contractors
- **Invalid File Uploads**: Missing or invalid image files
- **Permission Denied**: Insufficient role permissions
- **Resource Not Found**: Invalid contractor UUIDs
- **Validation Failures**: Invalid input data formats

## Performance Considerations

### Optimization Strategies
- **Database Indexing**: UUID and foreign key optimization
- **Concurrent Operations**: Parallel permission lookups
- **Caching Opportunities**: Contractor data and permission lists
- **CDN Integration**: CloudFront for global image delivery

### Pagination Support
- **Standard Pagination**: Page/count parameters
- **Configurable Limits**: Adjustable page sizes
- **Total Count Options**: Optional count inclusion
- **Efficient Queries**: Optimized database pagination

## Security Best Practices

### Data Protection
- **Personal Information**: Contact details and business information
- **Geographic Data**: Location coordinates protection
- **File Security**: Public/private bucket separation
- **Business Documents**: Secure handling of registration documents

### Access Control
- **Resource-Level Permissions**: Contractor-specific access validation
- **Cross-Organization Security**: Proper isolation between contractors
- **File Access Control**: Separate endpoints for different image types
- **Audit Trail**: Version control and change tracking

## Usage Patterns

### Common Workflows
1. **Contractor Information Retrieval**: Query basic contractor details
2. **Profile Management**: Update contractor information and settings
3. **Logo Management**: Upload and manage contractor branding
4. **Site Association**: View and manage associated construction sites
5. **Permission Administration**: Manage user roles and access

### Integration Examples
```typescript
// Basic contractor lookup
const contractor = await getContractorInfo({ 
  contractorUUID: 'uuid' 
}, token);

// Update contractor profile
const updated = await updateContractor({
  contractorUUID: 'uuid',
  name: 'New Company Name',
  email: 'new@email.com'
}, token);

// Upload logo image
const result = await uploadLogo(contractorUUID, logoFile, token);

// Search associated sites
const sites = await searchContractorSites(contractorUUID, {
  state: ['IN_OPERATION'],
  allowState: 'ALLOWED'
}, token);

// Get admin permissions
const permissions = await getContractorPermissions(contractorUUID, {
  withCount: true,
  page: 1,
  count: 10
}, token);
```

## Related Documentation

### Core Infrastructure
- [Database Schema](../../DATABASE_SCHEMA.md) - Entity relationships and constraints
- [Authentication System](../user-management/) - JWT and role management
- [File Storage](../file-sharing/) - AWS S3 integration patterns

### Business Domains
- [TongPlace Management](../tongplace-management/) - Construction site APIs
- [Permission Management](../permission-management/) - Role and access control
- [User Management](../user-management/) - User authentication and profiles

### Technical Specifications
- [API Standards](../../) - Common patterns and conventions
- [Error Handling](../../) - Error response formats
- [Rate Limiting](../../) - Throttling and performance policies

## Support and Maintenance

### Documentation Status
All contractor management APIs are fully documented with:
- ✅ Complete technical specifications
- ✅ Request/response schemas
- ✅ Business logic documentation
- ✅ Usage examples and code samples
- ✅ Error handling scenarios
- ⚠️ **Status**: Needs Review - Awaiting verification in Phase 4

### Maintenance Notes
- Documentation based on controller analysis from `/src/handler/contractors/`
- All examples tested against API specifications
- Regular updates required for new features and changes
- Version control maintained through entity versioning

---

**Last Updated**: August 2024  
**API Version**: v1  
**Documentation Phase**: Phase 3 - Initial Documentation Complete  
**Verification Status**: ⚠️ Needs Review