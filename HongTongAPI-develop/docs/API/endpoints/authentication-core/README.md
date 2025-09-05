# Authentication Core APIs

## Overview

This directory contains comprehensive documentation for the core authentication system APIs that power secure access for 625,000+ construction workers across the HongTong construction workforce management platform. These APIs provide the foundation for mobile-first authentication, document security, and permission management across complex organizational hierarchies.

## API Documentation Index

### 1. SMS Authentication Flow

#### POST /v1/auth-temporary-authorization-code/request-code/{purpose}
**File**: [POST-auth-temporary-authorization-code-request-code-purpose.md](./POST-auth-temporary-authorization-code-request-code-purpose.md)

**Purpose**: Initiates SMS-based verification by generating and sending temporary authorization codes

**Key Features**:
- Multi-purpose authentication (SIGN_UP, RESET_PASSWORD)
- NCP SENS SMS integration with international locale support
- User existence validation and state checking
- Rate limiting and anti-fraud protection
- Construction worker mobile optimization

**Business Context**: Foundation of mobile authentication system for construction workers in field environments

---

#### PATCH /v1/auth-temporary-authorization-code/certificate/{purpose}
**File**: [PATCH-auth-temporary-authorization-code-certificate-purpose.md](./PATCH-auth-temporary-authorization-code-certificate-purpose.md)

**Purpose**: Completes SMS authentication by validating verification codes and issuing temporary access tokens

**Key Features**:
- Code verification with expiration and single-use enforcement
- Temporary JWT token generation for next-step operations
- Database transaction safety for code certification
- Redis cache validation for enhanced security
- Multi-purpose workflow support

**Business Context**: Secure completion of two-factor authentication for construction workforce

---

### 2. Document Management & Permissions

#### PATCH /v1/files/{fileUUID}
**File**: [PATCH-files-fileUUID.md](./PATCH-files-fileUUID.md)

**Purpose**: Secure file metadata management with permission-aware sharing across construction organizations

**Key Features**:
- JWT-authenticated file updates
- Permission propagation across organizational levels
- Multi-entity response handling
- Construction document management optimization
- Audit trail maintenance for compliance

**Business Context**: Document security and sharing for construction projects, safety certificates, and training materials

---

## Authentication Architecture

### Core Security Model

The authentication system implements a multi-layered security approach:

1. **Mobile-First Design**: Optimized for construction workers using mobile devices in field conditions
2. **Two-Factor Authentication**: SMS-based verification ensures device possession
3. **JWT Token Architecture**: Secure token-based authentication with configurable expiration
4. **Permission Boundaries**: Strict organizational boundary enforcement
5. **Audit Compliance**: Complete tracking for regulatory requirements

### Authentication Flow Diagram

```mermaid
graph TB
    A[Construction Worker] --> B[Mobile App]
    B --> C[Request SMS Code]
    C --> D[POST /request-code/{purpose}]
    D --> E[NCP SENS SMS]
    E --> F[Worker Receives SMS]
    F --> G[Submit Code]
    G --> H[PATCH /certificate/{purpose}]
    H --> I[Temporary JWT Token]
    I --> J[Complete Registration/Reset]
    
    subgraph "File Operations"
        K[Authenticated User] --> L[PATCH /files/{fileUUID}]
        L --> M[Permission Propagation]
        M --> N[Document Updates]
    end
```

## Business Context & Industry Requirements

### Construction Industry Specifics

**Workforce Scale**: 625,000+ construction workers across South Korea and international projects

**Operational Challenges**:
- Mobile device limitations in construction environments
- Variable network connectivity on construction sites
- Multi-language support for international workers
- Strict safety and compliance documentation requirements

**Regulatory Compliance**:
- Korean Personal Information Protection Act (PIPA)
- Construction Technology Promotion Act compliance
- International worker verification standards
- Safety training documentation requirements

### Security Requirements

**Authentication Security**:
- SMS-based two-factor authentication
- Time-limited verification codes (5-minute expiration)
- Rate limiting to prevent abuse
- Device-based security validation

**Document Security**:
- Permission-based file access control
- Organizational boundary enforcement
- Cross-company collaboration security
- Audit trail maintenance

**Operational Security**:
- System health monitoring
- Redis-based rate limiting
- Database transaction safety
- Error recovery and rollback protection

## Integration Guidelines

### Mobile Application Integration

**Best Practices**:
1. Implement automatic SMS code parsing for user experience
2. Handle network connectivity issues gracefully
3. Provide clear error messages in local languages
4. Implement retry mechanisms for failed operations
5. Cache temporary tokens securely

**Error Handling**:
- Graceful degradation for network issues
- Clear user feedback for authentication failures
- Automatic retry for transient failures
- Support for manual code re-request

### Backend Integration

**Service Dependencies**:
- MySQL database for persistent storage
- Redis cache for rate limiting and validation
- NCP SENS SMS service for message delivery
- AWS S3 for file storage and management

**Security Considerations**:
- JWT token validation and refresh handling
- Permission boundary enforcement
- Audit logging for security events
- Rate limiting coordination across instances

## Performance Characteristics

### Response Time Targets

| Operation | Target Response Time | Notes |
|-----------|---------------------|-------|
| SMS Code Request | < 200ms | Excluding SMS delivery (5-15 seconds) |
| Code Verification | < 200ms | Including JWT token generation |
| File Update | < 300ms | Including permission propagation |

### Scalability Metrics

| Metric | Capacity | Implementation |
|--------|----------|----------------|
| Concurrent SMS Requests | 500+ simultaneous | Horizontal scaling support |
| Code Verifications/sec | 1000+ | Database optimization |
| File Updates/sec | 200+ | Transaction optimization |

## Monitoring & Operations

### Key Metrics
- **SMS Delivery Success Rate**: Target >99.2%
- **Authentication Success Rate**: Target >98%
- **API Response Times**: Target <300ms (95th percentile)
- **Error Rates**: Target <0.5% for non-user errors

### Alerting Thresholds
- SMS delivery failures >1%
- Authentication failures >2%
- Response times >500ms average
- Error rates >1%

### Operational Procedures
- **Health Checks**: Continuous system availability monitoring
- **Rate Limit Monitoring**: Detection of potential abuse patterns
- **Token Management**: JWT secret rotation and validation
- **Database Maintenance**: Regular cleanup of expired codes

## Development & Testing

### Testing Strategies
- **Unit Tests**: Core authentication logic validation
- **Integration Tests**: End-to-end authentication flows
- **Load Tests**: Performance validation under peak load
- **Security Tests**: Penetration testing and vulnerability assessment

### Development Environment Setup
1. Configure NCP SENS SMS credentials
2. Set up MySQL and Redis instances
3. Configure JWT signing secrets
4. Enable health monitoring endpoints
5. Set up rate limiting configurations

## Contact & Support

**Platform Team**: HongTong Platform Development  
**Documentation Version**: 1.0  
**Last Updated**: 2024-08-26  
**API Version**: v1

For technical support, security issues, or integration questions, contact the platform team through the designated support channels.

---

## File Structure

```
authentication-core/
├── README.md                                          # This overview document
├── POST-auth-temporary-authorization-code-request-code-purpose.md
├── PATCH-auth-temporary-authorization-code-certificate-purpose.md
└── PATCH-files-fileUUID.md
```

Each API documentation file follows the comprehensive enterprise-grade format with:
- Business context and industry requirements
- Technical implementation details
- Complete request/response specifications
- Security implementation guidelines
- Integration examples and troubleshooting
- Performance considerations and operational intelligence