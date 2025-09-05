# D22: Partner Company Management - Detailed Specifications

## Domain Overview
- **ID**: D22
- **Name**: Partner Company Management
- **Responsibility**: Partner company management system with dual database architecture (MySQL + MongoDB), comprehensive lifecycle management, and multi-domain integration
- **Component Count**: 37 systems/modules/files
- **Category**: Core Business
- **Integration Points**: Contractor Management, Attendance Management (D15), File Management (D05), Geographic Services, Permission Management (D20)

## Component Systems Analysis

### Dual Database Architecture System
**Purpose**: Advanced dual database system combining MySQL transactions with MongoDB geospatial capabilities for comprehensive partner company data management
**Technical Scope**: Sophisticated dual database integration with MySQL for structured data and MongoDB for geospatial and flexible document storage
**Key Features**:
- Dual database architecture with MySQL transactions for structured partner company data and MongoDB for geospatial coordinate storage
- High-precision geographic coordinate storage with 2dsphere indexing for advanced location-based queries and analytics
- Cross-database transaction coordination ensuring data consistency between MySQL and MongoDB systems
- Database-specific optimization with tailored query patterns and performance tuning for each database type
- Seamless data synchronization between databases with automated consistency validation and conflict resolution

**Business Logic**:
- Provides comprehensive partner company data management with both structured business data and flexible geospatial information
- Enables advanced location-based partner company discovery and analysis with high-precision coordinate tracking
- Supports complex business scenarios requiring both transactional integrity and flexible document storage capabilities
- Facilitates geographic partner company analytics and location-based business intelligence for strategic planning

**Technical Implementation**:
- MySQL-MongoDB synchronization with automated data consistency validation and cross-database transaction management
- Geospatial indexing with 2dsphere indexes for efficient location-based queries and proximity analysis
- Database abstraction layer providing unified interface while leveraging database-specific capabilities
- Performance optimization with database-specific query patterns and caching strategies

### Partner Company Lifecycle Management
**Purpose**: Comprehensive partner company lifecycle management from registration through operational phases with workflow integration
**Technical Scope**: Complete lifecycle orchestration with state management, workflow integration, and automated progression tracking
**Key Features**:
- Partner company lifecycle management with registration→approval→initialization→operation workflow progression
- State management with comprehensive status tracking and automated workflow progression validation
- Approval workflow integration with multi-stage approval processes and stakeholder coordination
- Automated initialization procedures with comprehensive setup and configuration management
- Operational phase management with ongoing monitoring and maintenance capabilities

**Business Logic**:
- Ensures proper partner company onboarding with comprehensive validation and approval processes
- Manages partner company progression through various operational phases with appropriate controls and validation
- Provides framework for partner company relationship management and ongoing business coordination
- Supports regulatory compliance with proper documentation and approval tracking throughout lifecycle

**Technical Implementation**:
- State machine implementation with workflow orchestration and automated progression management
- Approval workflow integration with comprehensive stakeholder coordination and decision tracking
- Automated setup processes with configuration management and validation capabilities
- Lifecycle monitoring with progress tracking and automated milestone verification

### Attendance Management Integration System
**Purpose**: Comprehensive attendance management system integration with statistics aggregation and role-based tracking
**Technical Scope**: Advanced attendance system with multi-tier statistics and comprehensive worker tracking capabilities
**Key Features**:
- Attendance management system with attendance records, info, and statistics aggregation across multiple organizational levels
- Role-based attendance tracking with manager and worker differentiation and specialized analytics
- Real-time attendance statistics with automated aggregation and performance monitoring
- Cross-organizational attendance coordination with partner company and contractor integration
- Comprehensive attendance reporting with multi-dimensional analytics and business intelligence

**Business Logic**:
- Provides comprehensive workforce management capabilities for partner companies with detailed attendance tracking
- Enables performance monitoring and analysis across different organizational roles and responsibilities
- Supports compliance requirements with detailed attendance documentation and regulatory reporting
- Facilitates resource planning and workforce optimization with comprehensive attendance analytics

**Technical Implementation**:
- Multi-tier attendance architecture with hierarchical data organization and efficient aggregation algorithms
- Real-time statistics processing with automated aggregation and performance optimization
- Role-based data segmentation with specialized analytics and reporting capabilities
- Cross-organizational integration with seamless data sharing and coordination mechanisms

### File Management and S3 Integration
**Purpose**: Comprehensive file management system with AWS S3 integration for partner company documents and media
**Technical Scope**: Advanced file management with cloud storage integration and comprehensive document lifecycle management
**Key Features**:
- File management with logo, business registration certificate storage and comprehensive document organization
- S3 integration with secure file storage, access control, and automated backup capabilities
- Document lifecycle management with version control, archival, and automated cleanup procedures
- File access control with permission-based document sharing and security validation
- Multimedia support with image processing, thumbnail generation, and optimized delivery

**Business Logic**:
- Provides secure document storage and management for partner company business documents and media
- Ensures regulatory compliance with proper document retention and access control policies
- Supports business operations with efficient file sharing and collaborative document management
- Facilitates brand management with logo storage and multimedia asset organization

**Technical Implementation**:
- AWS S3 integration with secure file upload, storage, and retrieval capabilities
- File metadata management with comprehensive indexing and search capabilities
- Permission-based access control with fine-grained document sharing and security validation
- Automated file processing with image optimization and thumbnail generation

### Multi-Domain Integration System
**Purpose**: Comprehensive multi-domain integration supporting permissions, attendance, and risk management coordination
**Technical Scope**: Advanced cross-domain integration with unified data management and comprehensive system coordination
**Key Features**:
- Multi-domain integration with permissions, attendance, and risk management systems coordination
- Unified data management with cross-domain synchronization and consistency validation
- Permission system integration with role-based access control and comprehensive authorization management
- Risk management integration with safety monitoring and compliance tracking capabilities
- Cross-system workflow coordination with automated process management and stakeholder communication

**Business Logic**:
- Provides unified partner company management with comprehensive cross-domain coordination and integration
- Enables holistic business management with integrated permissions, attendance, and risk management capabilities
- Supports complex business scenarios requiring coordination across multiple business domains and systems
- Facilitates comprehensive compliance management with integrated monitoring and reporting across domains

**Technical Implementation**:
- Cross-domain API integration with unified data models and consistent interface patterns
- Event-driven architecture with real-time cross-domain synchronization and coordination capabilities
- Unified permission management with cross-domain authorization and access control validation
- Comprehensive workflow orchestration with multi-domain process coordination and automation

## Architecture Deep Dive
**Data Management**: Dual database optimization, geospatial indexing, cross-domain data synchronization, comprehensive file management
**API Design**: RESTful partner company APIs, geospatial query interfaces, file management endpoints, multi-domain integration APIs
**Security Considerations**: Dual database security, file access control, permission integration, cross-domain authorization, audit logging
**Performance Characteristics**: Geospatial query optimization, dual database performance, efficient file management, scalable multi-domain coordination

## Business Context
**Core Workflows**: Partner company registration, lifecycle management, attendance tracking, file management, multi-domain coordination
**Stakeholder Impact**: Partner company administrators, business development teams, compliance managers, operations staff, executive leadership
**Business Rules**: Registration requirements, lifecycle progression policies, attendance tracking standards, file management protocols
**Compliance Requirements**: Business registration compliance, document retention policies, attendance regulations, cross-domain audit trails

## Technical Dependencies
**Internal Dependencies**: Contractor Management, Attendance Management (D15), File Management (D05), Permission Management (D20), Risk Management
**External Dependencies**: AWS S3, geospatial services, mapping APIs, business registration services, compliance platforms
**Infrastructure Requirements**: Dual database support, geospatial processing, cloud storage, multi-domain integration, workflow orchestration

## Development Guidelines
**Extension Points**: Additional database integrations, enhanced geospatial features, custom workflow steps, advanced analytics modules
**Common Patterns**: Dual database coordination, geospatial data management, lifecycle orchestration, multi-domain integration
**Testing Strategy**: Dual database testing, geospatial functionality testing, lifecycle workflow testing, multi-domain integration validation
**Maintenance Considerations**: Database synchronization monitoring, geospatial index maintenance, lifecycle optimization, cross-domain coordination updates

## Detailed File Index (Domain-Specific)

This section provides comprehensive file indexing synchronized with SYSTEM_NAVIGATOR.md for all files assigned to this domain.

| ID | Path | Description | Domain | Source | Related |
|----|------|-------------|---------|---------|---------|
| 138 | docs/src/handler/contractors/README.md | Individual contractor core management (dual DB, lifecycle, geospatial) | D22 | src/handler/contractors/* | 137, 139-140 |
| 139 | docs/src/handler/contractors/constants/README.md | Contractor entity selective field loading pattern (performance optimization) | D22 | src/handler/contractors/constants/* | 138, 140 |
| 140 | docs/src/handler/contractors/dto/README.md | Contractor DTO system (creation, validation, file upload, search) | D22 | src/handler/contractors/dto/* | 138, 139 |
| 141 | docs/src/handler/contractors/entities/README.md | Contractor entity definition and relationship mapping (14 relationships, geospatial data) | D22 | src/handler/contractors/entities/* | 140, 142 |
| 142 | docs/src/handler/contractors/responses/README.md | Contractor API response structure (admin/user specific, permission integration) | D22 | src/handler/contractors/responses/* | 141, 143 |
| 143 | docs/src/handler/contractors/schemas/README.md | Contractor MongoDB schema (geospatial data, 2dsphere index) | D22 | src/handler/contractors/schemas/* | 142, 144 |
| 144 | docs/src/handler/contractors/utils/README.md | Contractor search condition builder pattern (keyword, permission status) | D22 | src/handler/contractors/utils/* | 143, 145 |
| 225 | docs/src/handler/partner-companies/README.md | Partner company core management module (dual DB, file management, TongPlace integration) | D22 | src/handler/partner-companies/* | 224, 226-230 |
| 226 | docs/src/handler/partner-companies/constants/README.md | Partner company TypeORM selection constants (basic/relationship field optimization) | D22 | src/handler/partner-companies/constants/* | 225, 227 |
| 227 | docs/src/handler/partner-companies/dto/README.md | Partner company DTO system (creation, update, search, dual DB support) | D22 | src/handler/partner-companies/dto/* | 225, 226, 228 |
| 228 | docs/src/handler/partner-companies/entities/README.md | Partner company entity (geospatial data, relationship mapping, file storage) | D22 | src/handler/partner-companies/entities/* | 225, 227, 229 |
| 229 | docs/src/handler/partner-companies/responses/README.md | Partner company API response structure (permission management, search, update responses) | D22 | src/handler/partner-companies/responses/* | 225, 228, 230 |
| 230 | docs/src/handler/partner-companies/schemas/README.md | Partner company MongoDB schema (geospatial indexing, 2dsphere) | D22 | src/handler/partner-companies/schemas/* | 225, 229 |
| 231 | docs/src/handler/partner-companies/utils/README.md | Partner company search query builder (Builder pattern, TypeORM condition composition) | D22 | src/handler/partner-companies/utils/* | 225, 232 |
| 232 | docs/src/handler/partner-company-attendance-counts/README.md | Partner company attendance statistics aggregation management (daily aggregation, role classification, timezone support) | D22 | src/handler/partner-company-attendance-counts/* | 231, 233-237 |
| 233 | docs/src/handler/partner-company-attendance-counts/constants/README.md | Partner company attendance statistics TypeORM field selection constants | D22 | src/handler/partner-company-attendance-counts/constants/* | 232, 234 |
| 234 | docs/src/handler/partner-company-attendance-counts/entities/README.md | Partner company attendance statistics entity (composite key, aggregation data, timezone support) | D22 | src/handler/partner-company-attendance-counts/entities/* | 232, 233, 235 |
| 235 | docs/src/handler/partner-company-attendance-infos/README.md | Partner company attendance info management (P1 module, approval workflow, role management) | D22 | src/handler/partner-company-attendance-infos/* | 232, 236-240 |
| 236 | docs/src/handler/partner-company-attendance-infos/constants/README.md | Partner company attendance info TypeORM selection constants (basic/relationship included) | D22 | src/handler/partner-company-attendance-infos/constants/* | 235, 237 |
| 237 | docs/src/handler/partner-company-attendance-infos/entities/README.md | Partner company attendance info entity (composite key, relationship definition, approval workflow) | D22 | src/handler/partner-company-attendance-infos/entities/* | 235, 236, 238 |
| 238 | docs/src/handler/partner-company-attendances/README.md | Partner company attendance record management (P1 large module, 25 methods, composite approval system) | D22 | src/handler/partner-company-attendances/* | 235, 239-240 |
| 239 | docs/src/handler/partner-company-attendances/constants/README.md | Partner company attendance record TypeORM selection constants (multi-tier relationship support) | D22 | src/handler/partner-company-attendances/constants/* | 238, 240 |
| 240 | docs/src/handler/partner-company-attendances/entities/README.md | Partner company attendance record entity (composite key, complex relationship structure) | D22 | src/handler/partner-company-attendances/entities/* | 238, 239 |
| 241 | docs/src/handler/partner-company-attendances/responses/README.md | Partner company attendance API response structures with timezone support and relationship data | D22 | src/handler/partner-company-attendances/responses/* | 240, 242 |
| 242 | docs/src/handler/partner-company-attendances/utils/README.md | Partner company attendance search query builder with Builder pattern for filtering | D22 | src/handler/partner-company-attendances/utils/* | 241, 243 |
| 243 | docs/src/handler/partner-company-join-to-tong-place/README.md | Many-to-many relationship management between partner companies and construction sites | D22 | src/handler/partner-company-join-to-tong-place/* | 242, 244-246 |
| 244 | docs/src/handler/partner-company-join-to-tong-place/constants/README.md | TypeORM field selection constants for company-to-site join relationship queries | D22 | src/handler/partner-company-join-to-tong-place/constants/* | 243, 245 |
| 245 | docs/src/handler/partner-company-join-to-tong-place/dto/README.md | API DTOs for managing company-to-site relationships with validation and pagination | D22 | src/handler/partner-company-join-to-tong-place/dto/* | 243, 244, 246 |
| 246 | docs/src/handler/partner-company-join-to-tong-place/entities/README.md | Junction table entity with composite primary key design for company-site relationships | D22 | src/handler/partner-company-join-to-tong-place/entities/* | 243, 245, 247 |
| 247 | docs/src/handler/partner-company-permission-profiles/README.md | Comprehensive permission profile system with data merging and file sharing automation | D22 | src/handler/partner-company-permission-profiles/* | 246, 248-250 |
| 248 | docs/src/handler/partner-company-permission-profiles/constants/README.md | Query optimization constants with emergency-specific selectors for permission profiles | D22 | src/handler/partner-company-permission-profiles/constants/* | 247, 249 |
| 249 | docs/src/handler/partner-company-permission-profiles/entities/README.md | Complex entity inheriting from HongTongPermissionProfileEntity with health and safety data | D22 | src/handler/partner-company-permission-profiles/entities/* | 247, 248, 250 |
| 250 | docs/src/handler/partner-company-permission-profiles/responses/README.md | API response types for permission profile data with relationship integration | D22 | src/handler/partner-company-permission-profiles/responses/* | 247, 249 |
| 251 | docs/src/handler/partner-company-permission-profiles/utils/README.md | Partner company permission profile search condition builder utility | D22 | src/handler/partner-company-permission-profiles/utils/* | 247, 250 |
| 252 | docs/src/handler/partner-company-permissions/README.md | Individual partner company worker permission and role management system | D22 | src/handler/partner-company-permissions/* | 251, 253-257 |
| 253 | docs/src/handler/partner-company-permissions/constants/README.md | Partner company permission query optimization SELECT constants | D22 | src/handler/partner-company-permissions/constants/* | 252, 254 |
| 254 | docs/src/handler/partner-company-permissions/dto/README.md | Partner company permission management DTO (find, manage, upsert) | D22 | src/handler/partner-company-permissions/dto/* | 252, 253, 255 |
| 255 | docs/src/handler/partner-company-permissions/entities/README.md | Partner company permission entity and composite primary key structure | D22 | src/handler/partner-company-permissions/entities/* | 254, 256 |
| 256 | docs/src/handler/partner-company-permissions/responses/README.md | Partner company permission API response structure | D22 | src/handler/partner-company-permissions/responses/* | 255, 257 |
| 257 | docs/src/handler/partner-company-permissions/utils/README.md | Partner company permission search condition builder pattern | D22 | src/handler/partner-company-permissions/utils/* | 256, 258 |
| 258 | docs/src/handler/partner-company-teams/README.md | Partner company team management core module | D22 | src/handler/partner-company-teams/* | 257, 259-260 |
| 259 | docs/src/handler/partner-company-teams/constants/README.md | Partner company team TypeORM selection constants | D22 | src/handler/partner-company-teams/constants/* | 258, 260 |
| 260 | docs/src/handler/partner-company-teams/dto/README.md | Partner company team creation and relationship DTO | D22 | src/handler/partner-company-teams/dto/* | 258, 259 |
| 261 | docs/src/handler/partner-company-teams/entities/README.md | Partner company team entity and relationship mapping | D22 | src/handler/partner-company-teams/entities/* | 260, 262 |
| 262 | docs/src/handler/partner-company-teams/responses/README.md | Partner company team API response types | D22 | src/handler/partner-company-teams/responses/* | 261, 263 |

**File Count**: 45 files assigned to D22 domain

## File References

**Source Paths**:
- /src/handler/contractors/* (Individual contractor management)
- /src/handler/partner-companies/* (Core partner company management)
- /src/handler/partner-company-attendance-* (Attendance integration)
- /src/handler/partner-company-join-to-tong-place/* (Company-site relationships)
- /src/handler/partner-company-permission-profiles/* (Permission management)

**Documentation Links**:
- docs/src/handler/contractors/README.md
- docs/src/handler/partner-companies/README.md
- docs/src/handler/partner-company-attendances/README.md
- docs/src/handler/partner-company-join-to-tong-place/README.md
- docs/src/handler/partner-company-permission-profiles/README.md