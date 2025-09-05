# Quota Management API Documentation

## Overview
The Quota Management system provides foundational resource management capabilities for the HyeonJangTong construction site management platform. This system enables fair usage policies, subscription tiers, and resource allocation control across multi-tenant organizations.

## Core Concepts

### Quota Templates
Quota templates serve as blueprints that define resource limits and service allocations for different subscription plans and organization types. They establish the foundation for multi-tenant resource management by creating reusable configuration patterns.

### Resource Management Hierarchy
```
Organization Type (Contractor/PartnerCompany/TongPlace)
└── Service Category (Storage/UserRegister/SendSMS)
    └── Subscription Plan (FREE/BASIC/PRO/etc.)
        └── Resource Type (StorageSizeQuota/UserRegisterLengthQuota/etc.)
            └── Atomic Quota Type (SizeQuota/LengthQuota/etc.)
```

### Key Components

#### Organization Types
- **Contractor**: Individual contractor organizations
- **PartnerCompany**: Partner company organizations  
- **TongPlace**: Construction site/workplace organizations

#### Service Categories
- **Storage**: File storage and management services
- **UserRegister**: User registration and management services
- **SendSMS**: SMS notification services

#### Resource Quota Types
- **User Quotas**: Registration limits, SMS quotas
- **Storage Quotas**: File storage capacity and count limits
- **Excel/PDF Quotas**: Document processing limits
- **Download Quotas**: File download operation limits
- **API Call Quotas**: Service call frequency limits

#### Subscription Plans
- **PROMOTION**: Special promotional plans with discounted pricing
- **FREE**: Free tier with basic features for trial purposes
- **BASIC**: Standard plan for small to medium organizations
- **PRO**: Advanced plan with premium features for large organizations
- **PAY-AS-YOU-GO**: Usage-based pricing model

## API Endpoints

### Template Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/v1/quota-templates` | [Create quota template](./POST-quota-templates.md) |
| `GET` | `/v1/quota-templates` | [List all quota templates](./GET-quota-templates.md) |
| `GET` | `/v1/quota-templates/{id}` | [Get quota template by ID](./GET-quota-templates-id.md) |
| `PATCH` | `/v1/quota-templates/{id}` | [Update quota template](./PATCH-quota-templates-id.md) |
| `DELETE` | `/v1/quota-templates/{id}` | [Delete quota template](./DELETE-quota-templates-id.md) |

## Authentication & Authorization
All quota template management endpoints require:
- **Authentication**: JWT Back Office Admin Authentication
- **Authorization**: `JWTBackOfficeAdminGuard`
- **Access Level**: Back office administrator privileges

Only back office administrators can manage quota templates to ensure system integrity and prevent unauthorized modifications to critical resource allocation policies.

## Business Logic & Use Cases

### Template Creation and Management
1. **Resource Planning**: Define quota structures for different service levels
2. **Subscription Tiering**: Create templates that support various subscription plans
3. **Organization Onboarding**: Provide quota configurations for new organizations
4. **Capacity Management**: Set resource limits to ensure fair usage across tenants

### Template Lifecycle Management
1. **Creation**: Establish new quota templates for emerging requirements
2. **Updates**: Modify existing templates while maintaining organization quota relationships
3. **Migration**: Move organizations between templates during plan changes
4. **Deletion**: Remove obsolete templates with appropriate data handling strategies

### Integration Points
- **Subscription Management**: Templates drive subscription plan capabilities
- **Organization Quotas**: Runtime quota enforcement uses template definitions
- **Billing Integration**: Usage-based billing references template configurations
- **Resource Enforcement**: Template limits control actual resource usage

## Data Model Relationships

### Core Entities
```
QuotaTemplate
├── id (Primary Key)
├── uuid (Unique Identifier)
├── type (Resource Quota Type)
├── organization (Organization Type)
├── serviceCategory (Service Category)
├── subscribePlan (Subscription Plan)
├── atomicQuotaType (Atomic Quota Type)
├── createdAt (Creation Timestamp)
├── updatedAt (Last Update Timestamp)
└── deletedAt (Soft Deletion Timestamp)
```

### Related Systems
- **OrganizationQuota**: Runtime quota instances derived from templates
- **SubscribePlan**: Associated subscription plan configurations
- **AtomicQuota**: Individual quota value definitions
- **Usage Tracking**: Enforcement and monitoring systems

## Error Handling Patterns

### Common Error Scenarios
- **400 Bad Request**: Invalid input parameters or enum values
- **401 Unauthorized**: Missing or invalid admin authentication
- **403 Forbidden**: Insufficient administrative privileges
- **404 Not Found**: Template does not exist or has been deleted
- **409 Conflict**: Duplicate template configurations or active dependencies
- **422 Unprocessable Entity**: Business rule violations or incompatible operations
- **500 Internal Server Error**: System-level failures during operations

### Business Rule Validations
- Unique combinations of template configuration fields
- Compatibility checks for template updates and migrations
- Active organization quota dependency validation
- Subscription plan compatibility verification

## Performance Considerations

### Optimization Strategies
- **Caching**: Frequently accessed templates cached in Redis
- **Indexing**: Database indexes on lookup fields for fast queries
- **Pagination**: Large template lists paginated for optimal performance
- **Background Processing**: Heavy operations processed asynchronously

### Scalability Factors
- Multi-tenant architecture supports large organization counts
- Efficient template resolution for high-volume quota enforcement
- Minimal database impact for runtime quota checks
- Batch operations for bulk template management

## Security & Compliance

### Access Control
- Administrative authentication required for all operations
- Role-based access control for different admin privilege levels
- Audit logging for all template management activities
- Session validation and timeout enforcement

### Data Protection
- Template configurations considered business-sensitive information
- Secure transmission through HTTPS encryption
- Controlled access to template management capabilities
- Compliance with data governance policies

### Audit and Compliance
- Complete audit trail for all template lifecycle events
- Regulatory compliance reporting for quota policy changes
- Data retention policies for template history
- Administrative action tracking for compliance reviews

## Best Practices

### Template Design
1. **Consistency**: Use consistent naming conventions across templates
2. **Granularity**: Create specific templates for different use cases
3. **Compatibility**: Design templates for easy migration between plans
4. **Documentation**: Maintain clear descriptions of template purposes

### Operational Management
1. **Testing**: Validate template changes in staging environments
2. **Migration Planning**: Plan organization migrations carefully
3. **Monitoring**: Track template usage and organization impact
4. **Backup**: Maintain backups of critical template configurations

### Development Integration
1. **Environment Parity**: Ensure consistent templates across environments
2. **Version Control**: Track template configuration changes
3. **Automation**: Automate template deployment and validation
4. **Testing**: Include quota template tests in application test suites

## Related Documentation
- [Organization Quota Management](../resource-management/) - Runtime quota enforcement
- [Subscription Plan Management](../subscribe-plans/) - Plan configuration and billing
- [User Management](../user-management/) - User registration and access control
- [Payment Processing](../payment-processing/) - Billing and subscription management

## Support and Troubleshooting

### Common Issues
1. **Template Creation Failures**: Check for duplicate configurations
2. **Update Conflicts**: Verify template compatibility and dependencies
3. **Deletion Blocked**: Review active organization quotas and migration options
4. **Performance Issues**: Monitor template cache hit rates and database performance

### Debugging Tools
- Template dependency analysis endpoints
- Organization quota relationship queries
- Usage statistics for impact assessment
- Audit logs for operational troubleshooting

For additional support, refer to the comprehensive API documentation for each endpoint and the related system integration guides.