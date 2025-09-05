# D05: Core Application Infrastructure - Detailed Specifications

## Domain Overview
- **ID**: D05
- **Name**: Core Application Infrastructure
- **Responsibility**: Essential application infrastructure, AWS services integration, and centralized file management
- **Component Count**: 24 systems/modules/files
- **Category**: Core
- **Integration Points**: AWS services (S3, SES, Cognito), file management, email templates, database connections

## Component Systems Analysis

### Complete Source Code Structure
**Purpose**: Foundational application architecture providing the core NestJS framework and module organization
**Technical Scope**: NestJS application bootstrap, module configuration, and dependency injection framework
**Key Features**:
- NestJS application main module with comprehensive service registration
- Dependency injection container configuration for all business domains
- Application lifecycle management and graceful shutdown procedures
- Cross-cutting concern integration (logging, monitoring, exception handling)
- Module federation and domain-specific service orchestration

**Business Logic**:
- Centralizes application configuration and service coordination
- Provides consistent service layer architecture across all business domains
- Ensures proper resource management and application lifecycle handling
- Enables modular development with clear separation of concerns

**Technical Implementation**:
- TypeScript-based NestJS framework with decorators and metadata
- Module-based architecture with lazy loading capabilities
- Environment-specific configuration management
- Health check and monitoring endpoint integration

### WebSocket Scaling Adapter
**Purpose**: Redis-based WebSocket scaling solution for real-time communication across multiple server instances
**Technical Scope**: Horizontal scaling of WebSocket connections using Redis adapter for multi-instance deployment
**Key Features**:
- Redis adapter configuration for Socket.IO horizontal scaling
- Multi-instance WebSocket connection management and message broadcasting
- Real-time event distribution across server cluster instances
- Connection persistence and failover handling for high availability
- WebSocket namespace and room management across distributed architecture

**Business Logic**:
- Enables real-time communication for emergency response and safety management
- Supports large-scale construction site management with multiple concurrent users
- Provides reliable message delivery for critical safety notifications
- Ensures consistent user experience across load-balanced server instances

**Technical Implementation**:
- Redis Pub/Sub integration for message distribution
- Socket.IO Redis adapter configuration and optimization
- Connection state management and synchronization
- Performance monitoring and scaling metrics

### AWS Services Integration (S3, SES, Cognito)
**Purpose**: Comprehensive AWS cloud services integration for file storage, email communication, and user authentication
**Technical Scope**: Multi-service AWS integration providing cloud-native infrastructure capabilities
**Key Features**:
- S3 bucket management for file storage with organized domain-specific prefixes
- SES email service integration for transactional and notification emails
- Cognito user pool integration for authentication and user management
- CloudFront CDN integration for optimized file delivery and caching
- AWS SDK integration with proper credential management and security

**Business Logic**:
- Provides scalable and reliable cloud infrastructure for construction management
- Enables secure file sharing and document management for construction sites
- Facilitates automated email communication for alerts and notifications
- Supports enterprise-grade user authentication and access control

**Technical Implementation**:
- AWS SDK v3 integration with TypeScript support
- Credential management using IAM roles and environment variables
- Error handling and retry logic for AWS service calls
- Performance optimization and cost management strategies

### Centralized File Management System (17 File Types)
**Purpose**: Comprehensive file management system supporting 17 different file types for construction document management
**Technical Scope**: Complete file lifecycle management from upload to deletion with metadata and permission control
**Key Features**:
- 17 specialized file type categories for construction industry documents
- File metadata management including thumbnails, descriptions, and classifications
- Multi-permission profile sharing system for contractors, partners, and sites
- File validation, virus scanning, and security compliance
- Automatic thumbnail generation and image optimization
- File quota management and usage tracking per organization

**Business Logic**:
- Centralizes all construction-related document management in one system
- Provides secure file sharing with granular permission controls
- Enables efficient document organization and retrieval for construction projects
- Supports compliance requirements for construction documentation

**Technical Implementation**:
- TypeORM entities for file metadata and relationship management
- Multer integration for file upload handling
- S3 integration for scalable file storage
- Image processing pipeline for thumbnail generation

### File Upload/Management System (S3/CloudFront Integration)
**Purpose**: High-performance file upload and delivery system with CDN optimization and security controls
**Technical Scope**: End-to-end file processing pipeline from upload validation to CDN delivery
**Key Features**:
- Multi-part upload support for large construction documents and media files
- Automatic file type validation and security scanning
- CloudFront CDN integration for global file delivery optimization
- Pre-signed URL generation for secure and temporary file access
- File versioning and backup management for document revision control
- Bandwidth optimization and cost management for file delivery

**Business Logic**:
- Ensures fast and reliable file access for construction site teams globally
- Provides secure file sharing with time-limited access controls
- Optimizes costs through intelligent caching and delivery strategies
- Supports regulatory compliance for document retention and access

**Technical Implementation**:
- Stream-based file processing for memory efficiency
- CDN cache management and invalidation strategies
- Security headers and access control implementation
- File processing queue for background operations

### Multi-Permission Profile File Sharing System
**Purpose**: Granular permission-based file sharing system supporting contractor, partner company, and site-specific access
**Technical Scope**: Complex permission matrix management for secure document sharing across organizational boundaries
**Key Features**:
- Three-tier permission system (Contractor, Partner Company, TongPlace permissions)
- Junction table relationships for many-to-many file sharing permissions
- Role-based access control with inheritance and override capabilities
- Audit logging for file access and permission changes
- Bulk permission management and organization-wide policy enforcement
- Integration with user authentication and authorization systems

**Business Logic**:
- Enables secure collaboration between different construction organizations
- Provides compliance with data sharing and privacy requirements
- Supports complex construction project hierarchies and relationships
- Ensures appropriate access control for sensitive construction documents

**Technical Implementation**:
- Composite primary key junction tables for permission relationships
- TypeORM cascade operations for permission inheritance
- Permission evaluation algorithms for complex access scenarios
- Performance optimization for large-scale permission queries

### Email Template System
**Purpose**: Dynamic email template generation and management system for automated construction industry communications
**Technical Scope**: Template-based email generation with localization and personalization capabilities
**Key Features**:
- HTML email template engine with dynamic content injection
- Multi-language support with Korean localization for construction industry
- Template versioning and A/B testing capabilities for communication optimization
- Automated email workflows for attendance alerts, emergency notifications, and approvals
- Email delivery tracking and analytics for communication effectiveness
- Integration with SES for reliable email delivery and bounce handling

**Business Logic**:
- Automates critical construction site communications and notifications
- Ensures consistent branding and messaging across all email communications
- Supports regulatory compliance for construction industry notifications
- Enables efficient communication scaling for large construction organizations

**Technical Implementation**:
- Handlebars template engine for dynamic content generation
- Database-driven template storage and versioning
- Queue-based email processing for high-volume scenarios
- Email tracking and analytics integration

### Database Connection Management
**Purpose**: Dual database architecture management supporting both MySQL and MongoDB with connection pooling and optimization
**Technical Scope**: Multi-database connection management with transaction coordination and performance optimization
**Key Features**:
- MySQL connection pooling with TypeORM for relational data management
- MongoDB connection management with Mongoose for document storage
- Cross-database transaction coordination for data consistency
- Connection health monitoring and automatic reconnection handling
- Database-specific query optimization and performance tuning
- Migration management and database schema versioning

**Business Logic**:
- Provides robust data persistence layer for construction management operations
- Ensures data consistency across complex construction workflows
- Supports high-performance queries for large-scale construction data
- Enables flexible data modeling for varied construction industry requirements

**Technical Implementation**:
- TypeORM configuration with optimized connection pooling
- Mongoose schema management with validation and indexing
- Database transaction management and rollback capabilities
- Performance monitoring and query optimization tools

### File Metadata and Thumbnail Management
**Purpose**: Automated file processing system for metadata extraction and thumbnail generation
**Technical Scope**: Comprehensive file analysis and preview generation for construction documents and media
**Key Features**:
- Automatic metadata extraction from various file formats (PDF, images, Office documents)
- Thumbnail and preview generation for visual file identification
- File content indexing for search and discovery capabilities
- Image optimization and compression for web delivery
- Document text extraction for search functionality
- File format conversion and standardization tools

**Business Logic**:
- Enhances user experience through visual file previews and search capabilities
- Optimizes storage usage through intelligent compression and optimization
- Enables efficient file organization and discovery in large construction projects
- Supports accessibility requirements for construction document management

**Technical Implementation**:
- Image processing libraries for thumbnail generation
- PDF processing for document preview and text extraction
- Background job processing for resource-intensive operations
- Caching strategies for processed file artifacts

### Construction Safety Document Type System
**Purpose**: Specialized document classification system for construction industry safety and compliance requirements
**Technical Scope**: Comprehensive document taxonomy and classification for construction safety management
**Key Features**:
- 17 specialized document types covering all construction safety categories
- Document classification automation based on content and metadata
- Compliance tracking for regulatory construction safety requirements
- Document lifecycle management with retention and archival policies
- Integration with approval workflows for safety-critical documents
- Audit trail management for safety compliance reporting

**Business Logic**:
- Ensures compliance with construction industry safety regulations
- Provides systematic organization of safety-critical documentation
- Supports regulatory reporting and audit requirements
- Enables proactive safety management through document tracking

**Technical Implementation**:
- Enum-based document type system with validation rules
- Document classification algorithms and machine learning integration
- Integration with approval workflow systems
- Compliance reporting and audit trail generation

### File Validation and Quota Management
**Purpose**: Comprehensive file validation and organizational quota management system
**Technical Scope**: Multi-level validation and resource management for file operations across organizations
**Key Features**:
- File type validation and security scanning for malware prevention
- Organization-specific storage quota management and enforcement
- File size limits and format restrictions based on user roles and organization types
- Usage tracking and reporting for resource management and billing
- Automated cleanup and archival policies for storage optimization
- Integration with subscription management for quota allocation

**Business Logic**:
- Ensures system security and stability through comprehensive file validation
- Provides cost-effective resource management for construction organizations
- Supports subscription-based business models with transparent resource usage
- Enables predictable scaling and capacity planning for file storage

**Technical Implementation**:
- Multi-layer validation pipeline with security scanning
- Real-time quota tracking and enforcement mechanisms
- Background processing for usage analytics and reporting
- Integration with billing and subscription management systems

### Standardized API Responses
**Purpose**: Consistent API response structure and error handling across all application endpoints
**Technical Scope**: Unified response format with comprehensive error handling and validation messaging
**Key Features**:
- Standardized success and error response formats for API consistency
- Comprehensive error code taxonomy for construction industry specific errors
- Localized error messages with Korean language support
- Request/response logging and tracing for debugging and monitoring
- API versioning support and backward compatibility management
- Swagger/OpenAPI documentation generation for API consumers

**Business Logic**:
- Provides consistent developer experience for API integration
- Enables effective error handling and debugging for construction applications
- Supports internationalization for Korean construction market
- Facilitates API evolution and maintenance with version management

**Technical Implementation**:
- NestJS interceptor-based response transformation
- Custom exception classes with structured error information
- Middleware for request/response logging and monitoring
- Automated API documentation generation and validation

## Architecture Deep Dive
**Data Management**: Multi-database architecture with MySQL and MongoDB, file storage in S3, caching with Redis
**API Design**: RESTful API design with consistent response patterns, GraphQL considerations for complex queries
**Security Considerations**: AWS IAM integration, file scanning, permission-based access control, audit logging
**Performance Characteristics**: Horizontal scaling with Redis, CDN optimization, connection pooling, background processing

## Business Context
**Core Workflows**: File management, email communication, user authentication, data persistence, real-time communication
**Stakeholder Impact**: All application users, system administrators, construction site managers, regulatory compliance teams
**Business Rules**: File size and type restrictions, permission inheritance, quota enforcement, security policies
**Compliance Requirements**: Data protection regulations, construction industry standards, audit trail requirements

## Technical Dependencies
**Internal Dependencies**: All other domain modules depend on this infrastructure
**External Dependencies**: AWS services, Redis, database systems, email delivery services
**Infrastructure Requirements**: AWS account with proper IAM roles, database servers, Redis cluster, CDN configuration

## Development Guidelines
**Extension Points**: New file types, additional AWS services, enhanced email templates, database scaling
**Common Patterns**: Dependency injection, repository pattern, factory pattern, observer pattern for events
**Testing Strategy**: Unit testing for core services, integration testing for AWS services, performance testing for scaling
**Maintenance Considerations**: AWS service updates, database maintenance, security patching, performance optimization

## Detailed File Index (Domain-Specific)

*This section is automatically synchronized with the SYSTEM_NAVIGATOR.md file to ensure consistency across the documentation system.*

| ID | Path | Description | Domain | Source | Related |
|----|------|-------------|---------|---------|---------|
| 016 | docs/src/README.md | Core source code overall structure | D05 | src/* | 017-020 |
| 017 | docs/src/adapters/README.md | Redis WebSocket scaling adapter | D05 | src/adapters/* | 016, 018 |
| 018 | docs/src/aws/README.md | AWS services integration (S3, SES, Cognito) | D05 | src/aws/* | 016, 019, 020 |
| 019 | docs/src/aws/dto/README.md | AWS services DTO definitions | D05 | src/aws/dto/* | 018, 020 |
| 020 | docs/src/aws/email-templates/README.md | Email template generation system | D05 | src/aws/email-templates/* | 018, 019 |
| 021 | docs/src/aws/multerStorageService/README.md | AWS S3 file upload/management core service | D05 | src/aws/multerStorageService/* | 022, 023, 024 |
| 022 | docs/src/aws/multerStorageService/constants/README.md | S3 file organization domain prefix constants | D05 | src/aws/multerStorageService/constants/* | 021, 023 |
| 023 | docs/src/aws/multerStorageService/dto/README.md | File operation DTO definitions (upload/copy/delete) | D05 | src/aws/multerStorageService/dto/* | 021, 022 |
| 024 | docs/src/aws/responses/README.md | AWS SES email transmission response types | D05 | src/aws/responses/* | 018, 019, 020 |
| 030 | docs/src/database/README.md | MySQL database connection and configuration | D05 | src/database/* | 029 |
| 185 | docs/src/handler/files/README.md | Centralized file management system (17 types, S3/CloudFront integration) | D05 | src/handler/files/* | 186-190 |
| 186 | docs/src/handler/files/constants/README.md | File entity TypeORM query optimization selection constants | D05 | src/handler/files/constants/* | 185, 187 |
| 187 | docs/src/handler/files/dto/README.md | File management DTO system (creation, lookup, modification, permission sharing) | D05 | src/handler/files/dto/* | 185, 186, 188 |
| 188 | docs/src/handler/files/entities/README.md | File entity and interface (multi-permission sharing, special purpose) | D05 | src/handler/files/entities/* | 185, 187, 189 |
| 189 | docs/src/handler/files/enum/README.md | File type enum system (17 types, construction document classification) | D05 | src/handler/files/enum/* | 185, 188, 190 |
| 190 | docs/src/handler/files/responses/README.md | File API response structure (basic, MongoDB, emergency siren specialized) | D05 | src/handler/files/responses/* | 185, 189 |
| 191 | docs/src/handler/files/schemas/README.md | MongoDB file schema (metadata, S3/CloudFront URLs) | D05 | src/handler/files/schemas/* | 185, 192 |
| 192 | docs/src/handler/files/utils/README.md | TongPlace permission profile file validation utility | D05 | src/handler/files/utils/* | 191, 193 |
| 418 | docs/src/i18n/README.md | Multi-language internationalization system with Korean/English support for SMS, email, and push notification templates | D05 | src/i18n/* | 417, 419 |
| 421 | docs/src/main.ts.md | Application bootstrap and server initialization with WebSocket support, global middleware configuration, and security setup | D05 | src/main.ts | 420, 422 |
| 423 | docs/src/mongo-database/README.md | MongoDB integration with dynamic schema loading, discriminator pattern support, and dual database architecture | D05 | src/mongo-database/* | 422, 424 |
| 424 | docs/src/mongo-database/utils/README.md | MongoDB utility functions and helpers for schema management and data validation | D05 | src/mongo-database/utils/* | 423, 425 |
| 425 | docs/src/mongo-database/utils/validators/README.md | MongoDB schema property validation utilities for data integrity and cross-database references | D05 | src/mongo-database/utils/validators/* | 424, 426 |
| 426 | docs/src/redis/README.md | Redis caching and session management with WebSocket scaling and rate limiting support | D05 | src/redis/* | 425, 427 |
| 446 | docs/src/README.md | Complete source code documentation with comprehensive system architecture overview | D05 | src/* | 445, 447 |

**File Count**: 25 files assigned to D05 domain

## File References
**Associated Files**: src/*, src/adapters/*, src/aws/*, src/database/*, file management modules
**Source Paths**: src/aws/, src/handler/files/, src/database/, src/adapters/
**Documentation Links**: docs/src/README.md, docs/src/aws/README.md, docs/src/handler/files/README.md