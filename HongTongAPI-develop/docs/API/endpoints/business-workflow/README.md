# Business Transaction Workflow APIs - Batch 10 Documentation

This directory contains comprehensive documentation for the **HyeonJangTong Business Transaction Management System APIs** - a critical set of endpoints that orchestrate complex multi-step workflows for construction site creation, approval processes, and business transaction coordination.

## Overview

The Business Transaction Workflow APIs enable sophisticated approval processes that span multiple organizational roles and complex business logic. These APIs manage the complete lifecycle of construction site creation requests, from initial submission through approval workflows to final site creation and initialization.

## API Endpoints

### 🏢 Back-Office Administrative APIs

#### [GET /v1/create-tong-places-transaction/back-office/search](./GET-back-office-search-create-tong-places-transactions.md)
**Back-Office Transaction Search and Management**
- **Purpose**: Comprehensive transaction search for back-office administrators
- **Authorization**: Back-office administrators only
- **Features**: Cross-organizational visibility, advanced filtering, profile enrichment
- **Use Cases**: Administrative oversight, compliance monitoring, approval queue management

#### [PATCH /v1/create-tong-places-transaction/back-office/tong-places/allow-states](./PATCH-back-office-approve-tong-places-allow-states.md)
**Back-Office Approval State Management**
- **Purpose**: Administrative approval/denial of construction site creation requests
- **Authorization**: Back-office administrators only
- **Business Impact**: Triggers contractor approval, site creation, permission assignment
- **Complex Workflows**: Multi-role permissions, referral codes, background job scheduling

### 🏗️ Contractor Organization APIs

#### [GET /v1/create-tong-places-transaction/contractor/search](./GET-contractor-search-create-tong-places-transactions.md)
**Contractor Organization Transaction Search**
- **Purpose**: Organization-scoped transaction search for contractor members
- **Authorization**: Contractor OWNER, CO_OWNER, MANAGER roles
- **Features**: Role-based filtering, contractor-scoped access, profile enrichment
- **Security**: Cross-organizational protection, role hierarchy enforcement

#### [PATCH /v1/create-tong-places-transaction/contractor/tong-places/allow-states](./PATCH-contractor-approve-tong-places-allow-states.md)
**Contractor Approval State Management**
- **Purpose**: Internal contractor approval for construction site creation
- **Authorization**: Contractor OWNER, CO_OWNER, MANAGER roles
- **Workflows**: Existing contractor site expansion, multi-role permission orchestration
- **Integration**: AWS file management, referral codes, construction timeline jobs

### 👤 User Personal APIs

#### [GET /v1/create-tong-places-transaction/user/search](./GET-user-search-create-tong-places-transactions.md)
**Personal Transaction History Search**
- **Purpose**: Individual user transaction history access
- **Authorization**: Standard user authentication (personal scope)
- **Features**: Complete personal history, contractor context, cross-organizational visibility
- **Privacy**: User-scoped access only, appropriate data filtering

### 🔐 Security and File Access APIs

#### [GET /v1/create-tong-places-transaction/back-office/access-tokens/cognito](./GET-back-office-access-tokens-cognito.md)
**AWS Cognito Access Token Generation**
- **Purpose**: Secure file access tokens for transaction document review
- **Authorization**: Back-office administrators only
- **AWS Integration**: Cognito Identity Pool, S3 private bucket access
- **Security**: Time-limited tokens (15 min), resource-scoped access

## Architecture Overview

### Business Process Flow
```mermaid
graph TD
    A[User Submits Construction Site Request] --> B[Transaction Created]
    B --> C{Contractor Exists?}
    C -->|New| D[Back-Office Review Required]
    C -->|Existing| E[Contractor Internal Review]
    D --> F[Back-Office Approval/Denial]
    E --> G[Contractor Approval/Denial]
    F -->|Approved| H[Create Construction Site]
    G -->|Approved| H
    H --> I[Assign Multi-Role Permissions]
    I --> J[Initialize Background Jobs]
    J --> K[Construction Site Active]
```

### Authorization Architecture
```mermaid
graph LR
    A[Back-Office Admin] --> B[Cross-Organizational Access]
    C[Contractor OWNER] --> D[Organization-Scoped Access]
    E[Contractor CO_OWNER] --> D
    F[Contractor MANAGER] --> D
    G[Regular User] --> H[Personal-Scoped Access]
    
    B --> I[All Transactions]
    D --> J[Contractor Transactions]
    H --> K[Personal Transactions]
```

## Key Features

### Complex Business Logic
- **Multi-Step Approval Workflows**: Contractor and back-office approval processes
- **Role-Based Permission Assignment**: Automatic OWNER, CO_OWNER role management
- **Construction Site Initialization**: Background job orchestration for new sites
- **Referral Code Processing**: Automatic referral program integration

### Advanced Security
- **Role-Based Access Control**: Sophisticated permission hierarchies
- **AWS Integration**: Secure file access with Cognito Identity Pools
- **Audit Trails**: Comprehensive logging for compliance and monitoring
- **Data Isolation**: Strong boundaries between organizational data

### Performance Optimization
- **Parallel Processing**: Concurrent profile loading and permission creation
- **Database Optimization**: Strategic indexing and query optimization
- **Caching Strategies**: Redis-based caching for frequently accessed data
- **Background Job Management**: Queue-based processing for long-running tasks

### Integration Points
- **AWS Services**: S3 file storage, Cognito authentication, CloudWatch monitoring
- **Background Queues**: BullMQ for initialization and state management jobs
- **External APIs**: Payment processing, notification systems
- **Database Systems**: MySQL primary, MongoDB documents, Redis caching

## Business Domain Context

### Construction Industry Compliance
- **Business Registration Validation**: Official document verification processes
- **Regulatory Approval Workflows**: Multi-level approval requirements
- **Safety and Compliance Documentation**: Risk assessment and safety education integration
- **Financial Transaction Management**: Payment processing and billing integration

### Multi-Tenant Architecture
- **Contractor Organizations**: Independent contractor company management
- **Partner Company Integration**: Subcontractor and partner relationship management
- **Construction Site Management**: Individual site lifecycle and state management
- **User Role Management**: Complex role hierarchies across organizational boundaries

## Data Model Overview

### Core Entities
- **CreateTongPlacesTransactionEntity**: Transaction lifecycle management
- **Contractor**: Contractor organization data and relationships
- **TongPlace**: Construction site information and state
- **User**: User profiles and authentication data
- **Permissions**: Role-based access control across organizations

### State Management
```typescript
enum PERMISSION_STATE {
  REQUESTED = 'REQUESTED',   // Initial submission state
  ALLOWED = 'ALLOWED',       // Approved state
  DISALLOWED = 'DISALLOWED'  // Denied state
}
```

## Usage Patterns

### Administrative Workflow
1. **Search Transactions**: Use back-office search to find pending approvals
2. **Review Documents**: Generate Cognito tokens for secure file access
3. **Make Approval Decision**: Approve or deny with comprehensive workflow execution
4. **Monitor Results**: Track construction site creation and initialization

### Contractor Workflow
1. **Monitor Requests**: Search for organization-specific transaction requests
2. **Review Internal Requests**: Evaluate construction site expansion requests
3. **Approve Internally**: Execute contractor-level approval workflows
4. **Track Progress**: Monitor construction site creation progress

### User Workflow
1. **Submit Requests**: Create construction site creation transactions
2. **Track Status**: Monitor personal transaction history and approval status
3. **Review Outcomes**: Access complete historical transaction data

## Security Considerations

### Authentication Requirements
- **Back-Office APIs**: `JWTBackOfficeAdminGuard` with administrative privileges
- **Contractor APIs**: `JWTUserGuard` + `RoleGuard` with contractor role validation
- **User APIs**: `JWTUserGuard` with personal scope enforcement

### Data Protection
- **User Data Isolation**: Strict personal data access controls
- **Organizational Boundaries**: Cross-contractor data protection
- **File Security**: AWS Cognito-based secure file access
- **Audit Compliance**: Comprehensive logging for regulatory requirements

### AWS Integration Security
- **Cognito Identity Pools**: Developer identity integration
- **S3 Access Control**: Resource-scoped file access permissions
- **Time-Limited Tokens**: 15-minute token expiration for security
- **IAM Role Management**: Least-privilege AWS permission assignment

## Error Handling Standards

### HTTP Status Codes
- **200 OK**: Successful operations
- **400 Bad Request**: Parameter validation failures
- **401 Unauthorized**: Authentication token issues
- **403 Forbidden**: Insufficient permissions or role access
- **500 Internal Server Error**: Business logic or system failures
- **503 Service Unavailable**: Temporary service disruptions

### Error Recovery
- **Database Transactions**: Automatic rollback on failures
- **Background Job Management**: Retry logic with exponential backoff
- **AWS Service Integration**: Circuit breaker patterns for external services
- **Graceful Degradation**: Partial success handling where appropriate

## Performance Benchmarks

### Response Time Targets
- **Search Operations**: < 500ms for typical queries
- **Approval Operations**: < 2s for complex workflow execution
- **File Token Generation**: < 500ms for AWS Cognito operations
- **Profile Enrichment**: < 100ms additional per unique profile

### Scalability Features
- **Database Optimization**: Strategic indexing for high-performance queries
- **Connection Pooling**: Efficient database connection management
- **Caching Layers**: Redis-based caching for frequently accessed data
- **Background Processing**: Queue-based processing for non-blocking operations

## Monitoring and Observability

### Logging Standards
- **Structured Logging**: JSON-formatted logs with consistent schemas
- **Correlation IDs**: Request tracking across service boundaries
- **Performance Metrics**: Response time and throughput monitoring
- **Business Metrics**: Transaction approval rates and workflow success

### Health Checks
- **Service Health**: `HealthStatusCheckGuard` integration
- **Database Connectivity**: Connection pool health monitoring
- **AWS Service Status**: External service dependency monitoring
- **Queue Health**: Background job queue status tracking

---

## Getting Started

### Prerequisites
- Valid JWT token with appropriate role permissions
- Access to HyeonJangTong API infrastructure
- Understanding of construction industry workflows
- AWS credentials for file access operations (admin only)

### Common Integration Patterns
1. **Administrative Dashboard Integration**: Back-office search and approval workflows
2. **Contractor Portal Integration**: Organization-scoped transaction management
3. **Mobile Application Integration**: User personal transaction history
4. **Document Management Integration**: AWS Cognito file access tokens

### API Testing
Use the provided examples in each API documentation file to test endpoints with appropriate authentication tokens and request parameters.

---

**Documentation Batch**: Batch 10 - Business Transaction Management  
**Last Updated**: January 2024  
**API Version**: v1  
**Coverage**: 6 Critical Priority APIs  
**Documentation Version**: 1.0.0