# HyeonJangTong System Navigator

**Project**: Construction Site Management API  
**Architecture**: NestJS + TypeScript + MySQL/MongoDB  
**Scale**: 447 files, 33 domains, 67 modules  

## 📊 Analysis Progress
| Metric | Count | Status |
|--------|-------|---------|
| Total Documents | 447 | - |
| Analyzed | 240 | 53.7% |
| Domains | 33 | Expanding |
| Last Update | 2025-07-16 12:07 | - |

## 🗂️ Domain Architecture (Sequential Order)

### D01: Development Tools & Configuration
**Scope**: Development tooling and project management automation  
**Files**: 3  
**Components**:
- Claude Code configuration (.claude)
- GitHub setup (Issue Templates, Workflows)
- Development process automation

### D02: Infrastructure & Deployment
**Scope**: AWS deployment infrastructure and server configuration  
**Files**: 7  
**Components**:
- AWS Elastic Beanstalk configuration (.ebextensions, .platform)
- Nginx configuration and optimization
- Deployment process automation

### D03: Project Management
**Scope**: Issue management and project workflows  
**Files**: 1  
**Components**:
- GitHub Issue Templates
- Project tracking systems

### D04: Mobile & Client Integration
**Scope**: Mobile application and client integration  
**Files**: 3  
**Components**:
- Mobile deep linking (.well-known)
- Static client file management
- Payment process integration

### D05: Core Application Infrastructure
**Scope**: Essential application infrastructure and services  
**Files**: 23  
**Components**:
- Complete source code structure
- WebSocket scaling adapter
- AWS services integration (S3, SES, Cognito)
- Centralized file management system (17 file types)
- File upload/management system (S3/CloudFront integration)
- Multi-permission profile file sharing system
- Email template system
- Database connection management
- File metadata and thumbnail management
- Construction safety document type system
- File validation and quota management
- Standardized API responses

### D06: Foundation Framework
**Scope**: Application foundation framework and utilities  
**Files**: 9  
**Components**:
- TypeORM entity base classes
- API response standardization
- System constants management
- Bootstrap utilities
- Documentation tools
- Custom decorators
- System enum definitions
- Database connection management

### D07: Security & Error Handling
**Scope**: Security, authentication, authorization, and error handling  
**Files**: 13  
**Components**:
- JWT-based authentication system
- Role-based access control (RBAC)
- HTTP exception handling
- WebSocket exception filters
- Document-specific custom exceptions
- Comprehensive security guard system
- SMS-based temporary authorization code system
- Two-factor authentication (phone/email)
- Naver Cloud SENS SMS integration
- Code generation and validation workflows
- Redis-based code caching
- Multilingual SMS template support
- User registration and password reset authentication

### D08: Application Architecture
**Scope**: Application dependency injection and business domain management  
**Files**: 2  
**Components**:
- Centralized provider management
- 67 business domain coordination
- MySQL and MongoDB dual database support
- Cross-domain service integration

### D09: User Management & Administration
**Scope**: User management, admin functions, system analytics, and legal consent management  
**Files**: 17  
**Components**:
- Admin profile management (creation, modification, lookup)
- Back-office management functions (analytics, construction type management)
- Google Analytics integration and user activity analysis
- Contractor business registration management
- Excel-based bulk data processing
- Digital consent and legal document management
- Multilingual template system (currently Korean)
- Excel-based consent template processing system
- User onboarding consent link management
- SMS-based new user invitation system
- Short URL generation and tracking
- Bulk user registration support
- Message transmission status tracking

### D10: Communication & Notifications
**Scope**: Announcements, notifications, and real-time communication systems  
**Files**: 5  
**Components**:
- Multi-organization announcement system
- Role-based message targeting
- File attachment and comment system
- FCM push notification integration
- MongoDB-based real-time messaging

### D11: Approval Workflow Management
**Scope**: Document approval workflows and approval line management  
**Files**: 14  
**Components**:
- Approval line creation and management (risk assessment, TBM, safety training, work plans)
- Approval item (individual approver) management system
- Sequential approval processes and status management
- Digital signature and pin status management
- Dual database (MySQL + MongoDB) support
- Role-based approval permissions and worker representative system
- Category-specific approver limits (TBM/safety training: 3, risk assessment/work plans: 7)
- Korean localization and business rule validation

### D12: Resource Management & Quotas
**Scope**: System resource quota management and subscription plan support  
**Files**: 4  
**Components**:
- Atomic quota definitions (users, SMS, storage, Excel/PDF)
- Flexible unit system (TB/GB/MB/KB/B, COUNT, LENGTH)
- Subscription plan-based resource limit configuration
- Multi-resource type support and usage restrictions

### D13: Safety & Incident Management
**Scope**: Site safety management and incident response system  
**Files**: 7  
**Components**:
- Commute accident occurrence and response management
- Multi-tier responder system (contractors/partners/sites)
- Complete lifecycle management from incident to resolution
- Real-time incident response and attendance record integration
- Comprehensive incident database entity and relationship modeling
- Multilingual support and API documentation
- Complex conditional query builder system

### D14: Attendance Analytics & Statistics
**Scope**: Attendance statistics aggregation, analysis, and reporting system  
**Files**: 3  
**Components**:
- Multi-organization (contractors/partners/sites) statistics integration
- Role-based attendance analysis (managers/general staff)
- Elderly tracking and safety metrics
- Period-based aggregation and performance analysis
- Real-time attendance count updates

### D15: Attendance Management Core
**Scope**: Core attendance management system and workflow coordination  
**Files**: 3  
**Components**:
- Multi-entity attendance system integration coordination
- Complex approval workflow management
- Permission-based attendance processing
- First attendance detection and management
- Cross-entity attendance data coordination
- Attendance approval process enums (new/existing attendance)
- Attendance note classification (safe departure/accident departure/system departure/action completed)
- User type-based attendance search filtering
- Bilingual support (business logic/UI display)
- Safety management and incident response integration

### D16: Business Partnership Management
**Scope**: Consortium and business partnership management  
**Files**: 3  
**Components**:
- Consortium (joint venture) entity management
- Inter-contractor cooperation relationship definition
- Composite primary key-based partnership identification
- Permission status-based approval workflows
- Site-specific access permission management
- Bidirectional contractor relationships (request/accept)
- Placeholder implementation structure (future expansion)
- Complete TypeORM entity definition
- Data transfer object placeholders

### D17: Contractor-Specific Attendance Management
**Scope**: Individual contractor attendance statistics and information management  
**Files**: 13  
**Components**:
- Daily attendance statistics aggregation by contractor
- Role/age/incident-based detailed statistics
- Composite primary key-based statistics record management
- Timezone normalization and UTC conversion
- Real-time statistics increment/update logic
- Attendance info approval status management
- First-time attendee tracking system
- Elderly safety management statistics
- Performance-optimized field selectors
- Transaction-based data consistency
- Complex multi-tier attendance system (contractor-partner-site)
- FCM push notifications and document integration
- Real-time keyword search and filtering

### D18: Contractor Job Title Management
**Scope**: Contractor job title assignment and management system  
**Files**: 5  
**Components**:
- Many-to-many contractor-job title relationship management
- Job title-based permission control and authentication
- Keyword search-based job title lookup
- Job title assignment history tracking
- Paginated job title lists
- Promise-based lazy loading
- Cascade deletion for data integrity
- UUID-based secure identifiers
- Builder pattern-based search condition composition
- TypeORM LIKE operator keyword search

### D19: Contractor Permission Profiles Management
**Scope**: Comprehensive management of contractor-specific worker permission profiles  
**Files**: 6  
**Components**:
- User-contractor composite permission profile management
- Comprehensive management of personal info, health info, emergency contacts
- Demographic analysis (age group, gender statistics)
- File sharing permission profile integration
- Emergency response-optimized queries
- TypeORM selective field loading optimization
- Composite primary key-based entity design
- API response type safety

### D20: Contractor Permission Management
**Scope**: Individual contractor worker permission and role management system  
**Files**: 5  
**Components**:
- Individual contractor worker permission creation, modification, deletion
- Role-based access control (OWNER/CO_OWNER/MANAGER/USER)
- Permission status management (REQUESTED/ALLOWED/DISALLOWED)
- Attendance statistics inclusion/exclusion control (Viewer role)
- Permission limit policy (max 2 permissions/user)
- Owner permission transfer logic
- Real-time attendance record role updates
- Team and job title assignment management
- Composite primary key-based permission entity structure
- Authentication token refresh and profile sync responses

### D21: Contractor Team Management
**Scope**: Contractor team organizational structure and relationship management system  
**Files**: 5  
**Components**:
- Contractor-team many-to-one relationship management
- Team ownership and membership structure
- Cascade deletion for data integrity
- Transaction-based team creation and connection
- Promise-based lazy loading optimization
- TypeORM selective field loading
- Integrated team creation and contractor connection workflows

### D22: Partner Company Management
**Scope**: Partner company management system (MySQL + MongoDB dual DB, attendance management, permission system)  
**Files**: 17  
**Components**:
- Dual database architecture (MySQL transactions + MongoDB geospatial)
- Partner company lifecycle management (registration→approval→initialization→operation)
- High-precision geographic coordinate storage and 2dsphere indexing
- Attendance management system (attendance records, info, statistics aggregation)
- Composite approval workflows (25 methods, document integration, FCM notifications)
- Role-based permission management and team integration
- Promise-based lazy loading for complex relationship optimization
- File management (logo, business registration certificate) and S3 integration
- Keyword search and advanced filtering system (Builder pattern)
- Multi-domain integration (permissions, attendance, risk management)
- Comprehensive API response structure and admin/user differentiation
- MongoDB geospatial schema and 2dsphere indexing
- Builder pattern-based search condition composition utilities

### D23: Workplace Creation Workflow Management
**Scope**: TongPlace creation approval workflow and transaction management  
**Files**: 5  
**Components**:
- Complete TongPlace creation request and approval process management
- Deferred Execution pattern implementation
- Approval state machine (REQUESTED → ALLOWED/DISALLOWED)
- Parameter serialization/deserialization system (instanceToPlain/plainToInstance)
- Composite approval workflows (contractor/admin approval)
- Complete audit trail and accountability tracking
- File management and AWS S3 integration
- Background job queue integration (BullMQ)
- Permission system and initialization process integration
- TypeORM transaction management and status-based sorting

### D24: Document Management System
**Scope**: Construction site safety document management and approval workflow system  
**Files**: 9  
**Components**:
- Construction safety regulation compliance document management (risk assessment, TBM, work plans, meeting minutes)
- Dual database architecture (MySQL + MongoDB)
- Comprehensive approval workflows and confirmation tracking system
- 45 DTO files with large-scale API interfaces
- 26 MongoDB schemas with complex document structure
- Excel template-based work plan generation system
- Multi-organization support (contractors/partners/sites) document management
- FCM push notifications and real-time document status updates
- File upload/management and AWS S3 integration
- Geospatial data support and timezone-based document processing
- Hierarchical risk classification system (major→medium→risk factors→countermeasures)
- Document confirmation tracking and mandatory reading system
- Digital signature and approval line management

### D25: Emergency Response Management
**Scope**: Construction site emergency response and evacuation management system  
**Files**: 10  
**Components**:
- Emergency alarm broadcast and evacuation management system
- Real-time location tracking and evacuation status monitoring
- Multi-platform push notifications (Android/iOS/Web FCM)
- WebSocket-based real-time communication and status broadcast
- Geospatial data management (WGS84, MongoDB 2dsphere index)
- Attendance system-integrated automatic evacuation target generation
- Timezone-based emergency activation control (weekday/all-day modes)
- National holiday and holiday verification for activation restrictions
- Organization-based evacuation statistics aggregation (by contractor/partner)
- AWS S3-based emergency plan image management
- Composite authentication system (JWT + emergency guards)
- Batch processing optimization (1000-unit evacuation list generation)
- MySQL and MongoDB dual database architecture
- Cursor-based pagination for efficient large-scale evacuee list management
- TypeScript interfaces for type safety and FCM message standardization
- Swagger API documentation and multilingual support (Korean/English)
- Geospatial coordinate transformation system (WGS84 SRID 4326)
- Real-time aggregation and statistics processing
- MongoDB Discriminator pattern for FCM transaction management

### D26: Employee Feedback Management
**Scope**: Employee feedback collection and tracking system  
**Files**: 6  
**Components**:
- Feedback lifecycle management (pre/post submission processing status)
- Risk assessment and classification system (11 risk types)
- Image attachment and AWS S3 integration
- Permission-based access control (role-based hierarchy)
- Public/private visibility control
- Self-referencing feedback chains (previous/subsequent feedback connections)
- Multi-entity support (by contractor/partner/site)
- TypeORM selective field loading optimization
- Cascade deletion processing and soft deletion
- Comprehensive REST API endpoints (15+)
- Transaction-based data consistency
- Safety management domain continuous improvement process support
- Comprehensive DTO system (create, update, query, delete)
- Pre/post processing workflows and validation logic
- Risk type multilingual support (Korean construction industry terms)
- Composite entity relationships (Self-referencing OneToOne, ManyToOne)
- Korean construction industry safety regulation compliance risk classification system

### D27: File Sharing for Contractor Permissions
**Scope**: Contractor permission profile-based file sharing system  
**Files**: 3  
**Components**:
- File-contractor permission profile many-to-many relationship management
- Composite primary key-based Junction table (fileUUID, contractorPermissionProfileUUID)
- HongTongFileShareEntity inheritance structure
- CASCADE deletion for referential integrity
- Transaction-supported CRUD operations
- TypeORM selective field loading optimization
- Data filtering logic (contractor-only data processing)
- Audit trail support (creator, timestamps, soft deletion)
- Performance-optimized query selection constants

### D28: File Sharing for Partner Company Permissions
**Scope**: Partner company permission profile-based file sharing system  
**Files**: 3  
**Components**:
- File-partner company permission profile many-to-many relationship management
- Composite primary key-based Junction table (fileUUID, partnerCompanyPermissionProfileUUID)
- HongTongFileShareEntity inheritance structure
- CASCADE deletion for referential integrity
- Transaction-supported CRUD operations
- TypeORM selective field loading optimization
- Data filtering logic (partnerCompany-only data processing)
- Audit trail support (creator, timestamps, soft deletion)
- Performance-optimized query selection constants

### D29: File Sharing for TongPlace Permissions
**Scope**: TongPlace permission profile-based file sharing system  
**Files**: 4  
**Components**:
- File-TongPlace permission profile many-to-many relationship management
- Composite primary key-based Junction table (fileUUID, tongPlacePermissionProfileUUID)
- HongTongFileShareEntity inheritance structure
- CASCADE deletion for referential integrity
- Transaction-supported CRUD operations
- TypeORM selective field loading optimization
- Site-specific file sharing permission control
- Integration with construction site document management system
- Performance-optimized query selection constants
- API response structure (basic/PK included versions)

### D30: Job Title & Occupation Management
**Scope**: Construction industry job title/occupation integrated management system  
**Files**: 9  
**Components**:
- 4-category classification (job titles, architectural occupations, civil engineering occupations, plant occupations)
- Basic template system (automatic assignment for new organization creation)
- Excel template-based bulk job title data processing (v1.0)
- Contractor/site-specific job title creation context tracking
- MongoDB schema and MySQL entity dual database support
- TypeORM optimized field selection constants (performance optimization)
- Korean construction industry terminology and localization support
- Integration with permission system for role-based access control
- Integration with safety training and attendance systems
- Unicode NFC normalization support (Korean text processing)
- Soft deletion pattern (audit trail support)
- Automatic API documentation generation (GFM table included)
- Business rule validation utilities (creator type, category-specific field validation)

### D31: Real-time Communication & WebSocket Management
**Scope**: Real-time messaging, emergency response, location tracking WebSocket system  
**Files**: 14  
**Components**:
- Comprehensive WebSocket gateway (NestJS + Socket.IO)
- 3-tier authentication system (none/login/permission/attendance scope)
- Multi-namespace support (/messages, /tong-places, /tong-places/approved-attendances)
- Namespace-based routing and access control system
- Standardized WebSocket path management (/v1, /messages)
- Real-time emergency alert and evacuation management system
- Real-time location tracking and user location synchronization
- Attendance approval workflow real-time notifications
- MongoDB projection optimization (payload size minimization)
- Structured Action DTO pattern (unidirectional/bidirectional communication)
- WebSocket connection lifecycle management
- Event-driven architecture (send/receive/lifecycle events)
- Redis adapter for horizontal scaling
- Type-safe event definition system
- User-socket mapping and multi-device support
- Real-time message routing and targeting
- Platform-specific room management (web/android/ios)
- Secure acknowledgment processing system
- AsyncAPI documentation integration and gateway-specific document separation
- Response standardization and transaction-based duplication prevention

### D32: Calendar & Holiday Management
**Scope**: National holiday management and Google Calendar integration system  
**Files**: 5  
**Components**:
- Google Calendar API integration and holiday data synchronization
- Multi-country support and timezone-aware holiday management
- ISO standard country codes and timezone processing
- Composite primary key-based holiday data model (date+country+name)
- Automated cron job-based data synchronization
- UTC and local timezone dual storage structure
- Batch processing and transaction-based bulk data upsert
- TypeORM optimized query selector system
- Comprehensive DTO validation (country code, date, timezone)
- Swagger-based API documentation (Korean descriptions included)
- Google Calendar metadata management
- Integration support with attendance management and scheduling systems

### D33: Organization Resource Quota Management
**Scope**: Organization resource quota management and subscription plan integration system  
**Files**: 4  
**Components**:
- Organization-specific resource type quota definitions (Contractor, PartnerCompany, TongPlace)
- Subscription plan and service quota connection management
- Resource limit setting and tracking structure
- TypeORM entity-based quota data model
- Sub-service quota relationship management
- Subscription-based resource limit system
- Quota template and policy management
- Usage tracking and limit enforcement-based structure

## 📝 Detailed File Index

### ✅ Analyzed Documents
| ID | Path | Description | Domain | Source | Related |
|----|------|-------------|---------|---------|---------|
| 001 | docs/.claude/README.md | Claude Code CLI configuration and permission management | D01 | .claude/settings.local.json | 002, 003 |
| 002 | docs/.ebextensions/README.md | AWS Elastic Beanstalk deployment configuration | D02 | .ebextensions/*.config | 006, 007 |
| 003 | docs/.github/ISSUE_TEMPLATE/README.md | GitHub issue template management | D03 | .github/ISSUE_TEMPLATE/*.md | 004, 005 |
| 004 | docs/.github/README.md | GitHub repository configuration overview | D01 | .github/workflows/*.yml | 003, 005 |
| 005 | docs/.github/workflows/README.md | CI/CD pipeline and automation | D01 | .github/workflows/*.yml | 004 |
| 006 | docs/.platform/README.md | AWS Platform configuration overview | D02 | .platform/**/* | 002, 007-010 |
| 007 | docs/.platform/hooks/README.md | Deployment hook system | D02 | .platform/hooks/**/*.sh | 006, 008, 009 |
| 008 | docs/.platform/hooks/prebuild/README.md | Pre-build environment setup | D02 | .platform/hooks/prebuild/00-yarn.sh | 007, 009 |
| 009 | docs/.platform/hooks/predeploy/README.md | Pre-deployment dependency installation | D02 | .platform/hooks/predeploy/00-yarn.sh | 007, 008 |
| 010 | docs/.platform/nginx/README.md | Nginx web server configuration | D02 | .platform/nginx/conf.d/*.conf | 006, 007 |
| 011 | docs/.platform/nginx/conf.d/README.md | Detailed Nginx configuration files | D02 | .platform/nginx/conf.d/proxy.conf | 010 |
| 012 | docs/analysis_progress.md | Overall system analysis progress | D01 | - | All docs |
| 013 | docs/client/.well-known/README.md | Mobile deep linking configuration | D04 | client/.well-known/* | 014, 015 |
| 014 | docs/client/README.md | Client static file management | D04 | client/* | 013, 015 |
| 015 | docs/client/images/README.md | Client image assets | D04 | client/images/* | 013, 014 |
| 016 | docs/src/README.md | Core source code overall structure | D05 | src/* | 017-020 |
| 017 | docs/src/adapters/README.md | Redis WebSocket scaling adapter | D05 | src/adapters/* | 016, 018 |
| 018 | docs/src/aws/README.md | AWS services integration (S3, SES, Cognito) | D05 | src/aws/* | 016, 019, 020 |
| 019 | docs/src/aws/dto/README.md | AWS services DTO definitions | D05 | src/aws/dto/* | 018, 020 |
| 020 | docs/src/aws/email-templates/README.md | Email template generation system | D05 | src/aws/email-templates/* | 018, 019 |
| 021 | docs/src/aws/multerStorageService/README.md | AWS S3 file upload/management core service | D05 | src/aws/multerStorageService/* | 022, 023, 024 |
| 022 | docs/src/aws/multerStorageService/constants/README.md | S3 file organization domain prefix constants | D05 | src/aws/multerStorageService/constants/* | 021, 023 |
| 023 | docs/src/aws/multerStorageService/dto/README.md | File operation DTO definitions (upload/copy/delete) | D05 | src/aws/multerStorageService/dto/* | 021, 022 |
| 024 | docs/src/aws/responses/README.md | AWS SES email transmission response types | D05 | src/aws/responses/* | 018, 019, 020 |
| 025 | docs/src/base/README.md | TypeORM entity hierarchy and foundation interfaces | D06 | src/base/* | 026, 027 |
| 026 | docs/src/baseResponse/README.md | Standardized API error response DTO | D06 | src/baseResponse/* | 025 |
| 027 | docs/src/bootUtils/README.md | Application bootstrap utilities | D06 | src/bootUtils/* | 028 |
| 028 | docs/src/bootUtils/docs/README.md | API documentation and mapping utilities | D06 | src/bootUtils/docs/* | 027 |
| 029 | docs/src/constants/README.md | Application-wide constant definitions | D06 | src/constants/* | 025, 030 |
| 030 | docs/src/database/README.md | MySQL database connection and configuration | D05 | src/database/* | 029 |
| 031 | docs/src/decorators/README.md | NestJS custom decorator system | D06 | src/decorators/* | 032, 033 |
| 032 | docs/src/enums/README.md | System-wide enum definitions | D06 | src/enums/* | 031, 033 |
| 033 | docs/src/exceptionFilters/README.md | WebSocket exception filters | D07 | src/exceptionFilters/* | 034, 035 |
| 034 | docs/src/exceptions/README.md | Custom exception classes | D07 | src/exceptions/* | 033, 035 |
| 035 | docs/src/exceptions/documents/README.md | Document-related special exception handling | D07 | src/exceptions/documents/* | 034, 036 |
| 036 | docs/src/exceptions/http/README.md | HTTP rate limiting exception handling | D07 | src/exceptions/http/* | 035, 037 |
| 037 | docs/src/group-providers/README.md | Centralized dependency injection management | D08 | src/group-providers/* | 038, 039 |
| 038 | docs/src/guard/README.md | Comprehensive security guard system | D07 | src/guard/* | 037, 039 |
| 039 | docs/src/guard/dto/README.md | Role-based permission validation DTO | D07 | src/guard/dto/* | 038, 040 |
| 040 | docs/src/handler/README.md | Core business logic layer | D08 | src/handler/* | 037, 039 |
| 041 | docs/src/handler/admin-profiles/README.md | Admin profile management system (Root Admin, Sales Manager) | D09 | src/handler/admin-profiles/* | 042-045 |
| 042 | docs/src/handler/admin-profiles/constants/README.md | Admin profile query field selection constants | D09 | src/handler/admin-profiles/constants/* | 041, 043 |
| 043 | docs/src/handler/admin-profiles/dto/README.md | Admin profile creation/modification DTO and validation | D09 | src/handler/admin-profiles/dto/* | 041, 042, 044 |
| 044 | docs/src/handler/admin-profiles/entities/README.md | Admin profile entity and interface definitions | D09 | src/handler/admin-profiles/entities/* | 041, 043, 045 |
| 045 | docs/src/handler/admin-profiles/responses/README.md | Admin profile API response type definitions | D09 | src/handler/admin-profiles/responses/* | 041, 044 |
| 046 | docs/src/handler/admins/README.md | Back-office management system (analytics, contractor management, construction types) | D09 | src/handler/admins/* | 047-049 |
| 047 | docs/src/handler/admins/dto/README.md | Admin operation DTO (analytics, contractor management, Excel upload) | D09 | src/handler/admins/dto/* | 046, 048 |
| 048 | docs/src/handler/admins/response/README.md | Admin analytics and construction type management response types | D09 | src/handler/admins/response/* | 046, 047, 049 |
| 049 | docs/src/handler/admins/templates/README.md | Construction type risk category Excel templates | D09 | src/handler/admins/templates/* | 046, 048 |
| 050 | docs/src/handler/agreements/README.md | Digital consent and legal document management system | D09 | src/handler/agreements/* | 041, 046 |
| 051 | docs/src/handler/agreements/constants/README.md | Agreement entity default field selection constants | D09 | src/handler/agreements/constants/* | 050, 052 |
| 052 | docs/src/handler/agreements/dto/README.md | Agreement DTO system (templates, sections, results) | D09 | src/handler/agreements/dto/* | 050, 051, 053 |
| 053 | docs/src/handler/agreements/entities/README.md | Agreement entities and JSON storage structure | D09 | src/handler/agreements/entities/* | 050, 052, 054 |
| 054 | docs/src/handler/agreements/responses/README.md | Agreement API response type definitions | D09 | src/handler/agreements/responses/* | 050, 053, 055 |
| 055 | docs/src/handler/agreements/templates/README.md | Excel-based consent template processing engine | D09 | src/handler/agreements/templates/* | 050, 054 |
| 056 | docs/src/handler/announcements/README.md | Construction site announcement and notification management system | D10 | src/handler/announcements/* | 057-060 |
| 057 | docs/src/handler/announcements/dto/README.md | Announcement DTO (creation, search, targeting, comments) | D10 | src/handler/announcements/dto/* | 056, 058 |
| 058 | docs/src/handler/announcements/enum/README.md | Announcement type and target audience enums | D10 | src/handler/announcements/enum/* | 056, 057, 059 |
| 059 | docs/src/handler/announcements/responses/README.md | Announcement API response structure (comments, search) | D10 | src/handler/announcements/responses/* | 056, 058, 060 |
| 060 | docs/src/handler/announcements/schemas/README.md | MongoDB announcement schema (comment system) | D10 | src/handler/announcements/schemas/* | 056, 059 |
| 061 | docs/src/handler/approval-items/README.md | Approval item management (individual approver system) | D11 | src/handler/approval-items/* | 062-066, 067-070 |
| 062 | docs/src/handler/approval-items/constants/README.md | Approval item query selection constants | D11 | src/handler/approval-items/constants/* | 061, 063 |
| 063 | docs/src/handler/approval-items/dto/README.md | Approval item DTO (creation, lookup, documents) | D11 | src/handler/approval-items/dto/* | 061, 062, 064 |
| 064 | docs/src/handler/approval-items/entities/README.md | Approval item entity and interface | D11 | src/handler/approval-items/entities/* | 061, 063, 065 |
| 065 | docs/src/handler/approval-items/responses/README.md | Approval item API response types | D11 | src/handler/approval-items/responses/* | 061, 064, 066 |
| 066 | docs/src/handler/approval-items/schemas/README.md | MongoDB approval item schema (digital signature) | D11 | src/handler/approval-items/schemas/* | 061, 065 |
| 067 | docs/src/handler/approval-lines/README.md | Approval line management (approval workflow central orchestrator) | D11 | src/handler/approval-lines/* | 061-066, 068-070 |
| 068 | docs/src/handler/approval-lines/constants/README.md | Approval line query optimization constants | D11 | src/handler/approval-lines/constants/* | 067, 069 |
| 069 | docs/src/handler/approval-lines/dto/README.md | Approval line DTO (creation, search, pin status) | D11 | src/handler/approval-lines/dto/* | 067, 068, 070 |
| 070 | docs/src/handler/approval-lines/entities/README.md | Approval line entity and database schema | D11 | src/handler/approval-lines/entities/* | 067, 069 |
| 071 | docs/src/handler/approval-lines/enum/README.md | Approval line category enum and Korean localization | D11 | src/handler/approval-lines/enum/* | 067, 072 |
| 072 | docs/src/handler/approval-lines/responses/README.md | Approval line API response types and search responses | D11 | src/handler/approval-lines/responses/* | 071, 073 |
| 073 | docs/src/handler/approval-lines/schemas/README.md | MongoDB approval line schema (dual DB support) | D11 | src/handler/approval-lines/schemas/* | 072, 074 |
| 074 | docs/src/handler/approval-lines/utils/README.md | Approval line creation validation utilities | D11 | src/handler/approval-lines/utils/* | 073, 075 |
| 075 | docs/src/handler/atomic-quota/README.md | Atomic quota management system (resource limits) | D12 | src/handler/atomic-quota/* | 076-078 |
| 076 | docs/src/handler/atomic-quota/dto/README.md | Atomic quota DTO (creation/deletion) | D12 | src/handler/atomic-quota/dto/* | 075, 077 |
| 077 | docs/src/handler/atomic-quota/entities/README.md | Atomic quota entity and database schema | D12 | src/handler/atomic-quota/entities/* | 076, 078 |
| 078 | docs/src/handler/atomic-quota/enums/README.md | Resource quota type and unit enums | D12 | src/handler/atomic-quota/enums/* | 077, 079 |
| 079 | docs/src/handler/attendance-accidents/README.md | Site accident management and response system | D13 | src/handler/attendance-accidents/* | 080 |
| 080 | docs/src/handler/attendance-accidents/constants/README.md | Attendance accident query selection constants and performance optimization | D13 | src/handler/attendance-accidents/constants/* | 079 |
| 081 | docs/src/handler/attendance-accidents/dto/README.md | Attendance accident DTO system (creation, modification, response workflow) | D13 | src/handler/attendance-accidents/dto/* | 082, 083, 084, 085 |
| 082 | docs/src/handler/attendance-accidents/entities/README.md | Attendance accident entity and database modeling | D13 | src/handler/attendance-accidents/entities/* | 081, 083 |
| 083 | docs/src/handler/attendance-accidents/enum/README.md | Accident responder type enum and multilingual support | D13 | src/handler/attendance-accidents/enum/* | 081, 082, 084 |
| 084 | docs/src/handler/attendance-accidents/responses/README.md | Accident API response structure and permission profile integration | D13 | src/handler/attendance-accidents/responses/* | 081, 083, 085 |
| 085 | docs/src/handler/attendance-accidents/utils/README.md | Accident query condition builder and complex filtering system | D13 | src/handler/attendance-accidents/utils/* | 081, 084 |
| 086 | docs/src/handler/attendance-counts/README.md | Attendance statistics central orchestrator and multi-organization aggregation | D14 | src/handler/attendance-counts/* | 087, 088 |
| 087 | docs/src/handler/attendance-counts/dto/README.md | Attendance statistics DTO (creation, lookup, update, aggregation) | D14 | src/handler/attendance-counts/dto/* | 086, 088 |
| 088 | docs/src/handler/attendance-counts/responses/README.md | Attendance statistics API response and pagination support | D14 | src/handler/attendance-counts/responses/* | 086, 087, 089, 090 |
| 089 | docs/src/handler/attendances/README.md | Attendance system central coordinator and multi-entity workflow | D15 | src/handler/attendances/* | 090 |
| 090 | docs/src/handler/attendances/dto/README.md | Attendance management DTO system (creation, lookup, approval, role management) | D15 | src/handler/attendances/dto/* | 089 |
| 091 | docs/src/handler/attendances/enum/README.md | Attendance workflow status and classification enum system | D15 | src/handler/attendances/enum/* | 089, 090 |
| 092 | docs/src/handler/auth-temporary-authorization-code/README.md | SMS-based temporary authorization code management system | D07 | src/handler/auth-temporary-authorization-code/* | 093-098 |
| 093 | docs/src/handler/auth-temporary-authorization-code/dto/README.md | Temporary authorization code DTO system (SMS/email authentication) | D07 | src/handler/auth-temporary-authorization-code/dto/* | 092, 094 |
| 094 | docs/src/handler/auth-temporary-authorization-code/entities/README.md | Temporary authorization code entity and database schema | D07 | src/handler/auth-temporary-authorization-code/entities/* | 092, 093, 095 |
| 095 | docs/src/handler/auth-temporary-authorization-code/enum/README.md | Authentication purpose enum (registration/password reset) | D07 | src/handler/auth-temporary-authorization-code/enum/* | 094, 096 |
| 096 | docs/src/handler/auth-temporary-authorization-code/interfaces/README.md | Temporary auth service interface and SMS integration types | D07 | src/handler/auth-temporary-authorization-code/interfaces/* | 095, 097 |
| 097 | docs/src/handler/auth-temporary-authorization-code/responses/README.md | Temporary auth API response type definitions | D07 | src/handler/auth-temporary-authorization-code/responses/* | 096, 098 |
| 098 | docs/src/handler/auth-temporary-authorization-code/types/README.md | Naver SENS SMS API type definition system | D07 | src/handler/auth-temporary-authorization-code/types/* | 097 |
| 099 | docs/src/handler/consent-links/README.md | User onboarding consent link management system | D09 | src/handler/consent-links/* | 100 |
| 100 | docs/src/handler/consent-links/dto/README.md | Consent link DTO (bulk creation, status tracking) | D09 | src/handler/consent-links/dto/* | 099 |
| 101 | docs/src/handler/consent-links/entities/README.md | Consent link entity and database structure | D09 | src/handler/consent-links/entities/* | 099, 100, 102 |
| 102 | docs/src/handler/consent-links/enum/README.md | Consent link status enum and localization | D09 | src/handler/consent-links/enum/* | 101 |
| 103 | docs/src/handler/consortiums/README.md | Consortium management module (contractor cooperation system) | D16 | src/handler/consortiums/* | 104, 105 |
| 104 | docs/src/handler/consortiums/dto/README.md | Consortium data transfer objects (placeholder) | D16 | src/handler/consortiums/dto/* | 103, 105 |
| 105 | docs/src/handler/consortiums/entities/README.md | Consortium entity and composite primary key structure | D16 | src/handler/consortiums/entities/* | 103, 104 |
| 106 | docs/src/handler/contractor-attendance-counts/README.md | Contractor-specific attendance statistics management system | D17 | src/handler/contractor-attendance-counts/* | 107, 108 |
| 107 | docs/src/handler/contractor-attendance-counts/constants/README.md | Contractor attendance statistics field selectors | D17 | src/handler/contractor-attendance-counts/constants/* | 106, 108 |
| 108 | docs/src/handler/contractor-attendance-counts/entities/README.md | Contractor attendance statistics entity and aggregation structure | D17 | src/handler/contractor-attendance-counts/entities/* | 106, 107, 109 |
| 109 | docs/src/handler/contractor-attendance-infos/README.md | Contractor attendance info management and approval system | D17 | src/handler/contractor-attendance-infos/* | 108, 110 |
| 110 | docs/src/handler/contractor-attendance-infos/constants/README.md | Contractor attendance info performance optimization selectors | D17 | src/handler/contractor-attendance-infos/constants/* | 109 |
| 111 | docs/src/handler/contractor-attendance-infos/entities/README.md | Contractor attendance info entity and composite primary key structure | D17 | src/handler/contractor-attendance-infos/entities/* | 109, 110, 112 |
| 112 | docs/src/handler/contractor-attendances/README.md | Contractor attendance management core module (multi-tier approval system) | D17 | src/handler/contractor-attendances/* | 111, 113-116 |
| 113 | docs/src/handler/contractor-attendances/constants/README.md | Contractor attendance TypeORM field selection configuration | D17 | src/handler/contractor-attendances/constants/* | 112, 114 |
| 114 | docs/src/handler/contractor-attendances/entities/README.md | Contractor attendance entity and composite primary key definition | D17 | src/handler/contractor-attendances/entities/* | 112, 113, 115 |
| 115 | docs/src/handler/contractor-attendances/responses/README.md | Contractor attendance API response type definitions | D17 | src/handler/contractor-attendances/responses/* | 114, 116 |
| 116 | docs/src/handler/contractor-attendances/utils/README.md | Contractor attendance search condition builder pattern | D17 | src/handler/contractor-attendances/utils/* | 115, 117 |
| 117 | docs/src/handler/contractor-job-titles/README.md | Contractor job title management and many-to-many relationship processing | D18 | src/handler/contractor-job-titles/* | 116, 118-120 |
| 118 | docs/src/handler/contractor-job-titles/constants/README.md | Contractor job title TypeORM field selection constants | D18 | src/handler/contractor-job-titles/constants/* | 117, 119 |
| 119 | docs/src/handler/contractor-job-titles/dto/README.md | Contractor job title API DTO and pagination | D18 | src/handler/contractor-job-titles/dto/* | 117, 118, 120 |
| 120 | docs/src/handler/contractor-job-titles/entities/README.md | Contractor job title entity and relationship mapping | D18 | src/handler/contractor-job-titles/entities/* | 117, 119 |
| 121 | docs/src/handler/contractor-job-titles/utils/README.md | Contractor job title search condition builder pattern and keyword search | D18 | src/handler/contractor-job-titles/utils/* | 116, 117 |
| 122 | docs/src/handler/contractor-permission-profiles/README.md | Contractor permission profile comprehensive management module (user-contractor composite entity) | D19 | src/handler/contractor-permission-profiles/* | 123-127 |
| 123 | docs/src/handler/contractor-permission-profiles/constants/README.md | Contractor permission profile TypeORM selection optimization constants | D19 | src/handler/contractor-permission-profiles/constants/* | 122, 124 |
| 124 | docs/src/handler/contractor-permission-profiles/entities/README.md | Contractor permission profile entity and composite primary key structure | D19 | src/handler/contractor-permission-profiles/entities/* | 122, 123, 125 |
| 125 | docs/src/handler/contractor-permission-profiles/responses/README.md | Contractor permission profile API response type definitions | D19 | src/handler/contractor-permission-profiles/responses/* | 124, 126 |
| 126 | docs/src/handler/contractor-permission-profiles/types/README.md | Age group demographic analysis type definitions (teenager~overSixties) | D19 | src/handler/contractor-permission-profiles/types/* | 125, 127 |
| 127 | docs/src/handler/contractor-permission-profiles/utils/README.md | Contractor permission profile search condition builder utility | D19 | src/handler/contractor-permission-profiles/utils/* | 126, 128 |
| 128 | docs/src/handler/contractor-permissions/README.md | Contractor worker individual permission management module (RBAC and role control) | D20 | src/handler/contractor-permissions/* | 127, 129, 130 |
| 129 | docs/src/handler/contractor-permissions/constants/README.md | Contractor permission query optimization SELECT constant collection | D20 | src/handler/contractor-permissions/constants/* | 128, 130 |
| 130 | docs/src/handler/contractor-permissions/dto/README.md | Contractor permission management DTO (find, manage, upsert) | D20 | src/handler/contractor-permissions/dto/* | 128, 129 |
| 131 | docs/src/handler/contractor-permissions/entities/README.md | Contractor permission entity and composite primary key structure (user-contractor relationship) | D20 | src/handler/contractor-permissions/entities/* | 130, 132 |
| 132 | docs/src/handler/contractor-permissions/responses/README.md | Contractor permission API response structure (token refresh, profile sync) | D20 | src/handler/contractor-permissions/responses/* | 131, 133 |
| 133 | docs/src/handler/contractor-teams/README.md | Contractor team management core module (many-to-one relationship, team ownership) | D21 | src/handler/contractor-teams/* | 132, 134-137 |
| 134 | docs/src/handler/contractor-teams/constants/README.md | Contractor team TypeORM selective field loading optimization constants | D21 | src/handler/contractor-teams/constants/* | 133, 135 |
| 135 | docs/src/handler/contractor-teams/dto/README.md | Contractor team creation and connection DTO (inheritance pattern, validation) | D21 | src/handler/contractor-teams/dto/* | 133, 134, 136 |
| 136 | docs/src/handler/contractor-teams/entities/README.md | Contractor team entity and relationship mapping (one-to-one, many-to-one) | D21 | src/handler/contractor-teams/entities/* | 135, 137 |
| 137 | docs/src/handler/contractor-teams/responses/README.md | Contractor team API response types (BaseTeamResponse extension) | D21 | src/handler/contractor-teams/responses/* | 136, 138 |
| 138 | docs/src/handler/contractors/README.md | Individual contractor core management (dual DB, lifecycle, geospatial) | D22 | src/handler/contractors/* | 137, 139-140 |
| 139 | docs/src/handler/contractors/constants/README.md | Contractor entity selective field loading pattern (performance optimization) | D22 | src/handler/contractors/constants/* | 138, 140 |
| 140 | docs/src/handler/contractors/dto/README.md | Contractor DTO system (creation, validation, file upload, search) | D22 | src/handler/contractors/dto/* | 138, 139 |
| 141 | docs/src/handler/contractors/entities/README.md | Contractor entity definition and relationship mapping (14 relationships, geospatial data) | D22 | src/handler/contractors/entities/* | 140, 142 |
| 142 | docs/src/handler/contractors/responses/README.md | Contractor API response structure (admin/user specific, permission integration) | D22 | src/handler/contractors/responses/* | 141, 143 |
| 143 | docs/src/handler/contractors/schemas/README.md | Contractor MongoDB schema (geospatial data, 2dsphere index) | D22 | src/handler/contractors/schemas/* | 142, 144 |
| 144 | docs/src/handler/contractors/utils/README.md | Contractor search condition builder pattern (keyword, permission status) | D22 | src/handler/contractors/utils/* | 143, 145 |
| 145 | docs/src/handler/create-tong-places-transaction/README.md | TongPlace creation approval workflow complete system | D23 | src/handler/create-tong-places-transaction/* | 146-149 |
| 146 | docs/src/handler/create-tong-places-transaction/constants/README.md | TongPlace creation transaction default selection field configuration | D23 | src/handler/create-tong-places-transaction/constants/* | 145, 147 |
| 147 | docs/src/handler/create-tong-places-transaction/dto/README.md | Transaction DTO (creation, search, approval, status change) | D23 | src/handler/create-tong-places-transaction/dto/* | 145, 146, 148 |
| 148 | docs/src/handler/create-tong-places-transaction/entities/README.md | Transaction entity (approval workflow, audit trail) | D23 | src/handler/create-tong-places-transaction/entities/* | 147, 149 |
| 149 | docs/src/handler/create-tong-places-transaction/responses/README.md | Transaction response structure (admin/user specific differentiation) | D23 | src/handler/create-tong-places-transaction/responses/* | 148, 150 |
| 150 | docs/src/handler/create-tong-places-transaction/utils/README.md | Transaction search builder and status sorting utility | D23 | src/handler/create-tong-places-transaction/utils/* | 149 |
| 151 | docs/src/handler/documents/README.md | Core document management system (risk assessment, TBM, work plans, approval workflows) | D24 | src/handler/documents/* | 152-159 |
| 152 | docs/src/handler/documents/constants/README.md | Document query optimization constants (MySQL/MongoDB projection) | D24 | src/handler/documents/constants/* | 151, 153 |
| 153 | docs/src/handler/documents/dto/README.md | Large-scale document DTO system (45 files, 5000+ line validation) | D24 | src/handler/documents/dto/* | 151, 152, 154 |
| 154 | docs/src/handler/documents/entities/README.md | Document entity and interface definitions (TypeORM) | D24 | src/handler/documents/entities/* | 153, 155 |
| 155 | docs/src/handler/documents/enum/README.md | Document type and work plan classification enum system | D24 | src/handler/documents/enum/* | 154, 156 |
| 156 | docs/src/handler/documents/responses/README.md | Document API response structure (14 files, polymorphism support) | D24 | src/handler/documents/responses/* | 155, 157 |
| 157 | docs/src/handler/documents/schemas/README.md | MongoDB document schema (26 files, discriminator pattern) | D24 | src/handler/documents/schemas/* | 156, 158 |
| 158 | docs/src/handler/documents/templates/README.md | Excel template processing engine (work plan guide) | D24 | src/handler/documents/templates/* | 157, 159 |
| 159 | docs/src/handler/documents/utils/README.md | Document processing utilities (template parsing, query builder, file validation) | D24 | src/handler/documents/utils/* | 158, 160 |
| 160 | docs/src/handler/emergency-sirens/README.md | Emergency response system (alerts, evacuation, real-time tracking, FCM notifications) | D25 | src/handler/emergency-sirens/* | 151, 161-169 |
| 161 | docs/src/handler/emergency-sirens/constants/README.md | Emergency siren query optimization constants (MySQL/MongoDB projection) | D25 | src/handler/emergency-sirens/constants/* | 160, 162 |
| 162 | docs/src/handler/emergency-sirens/dto/README.md | Emergency siren DTO system (creation, FCM, evacuee tracking, platform-specific notifications) | D25 | src/handler/emergency-sirens/dto/* | 161, 163 |
| 163 | docs/src/handler/emergency-sirens/entities/README.md | Emergency siren TypeORM entity (configuration, FCM transactions, geospatial data) | D25 | src/handler/emergency-sirens/entities/* | 162, 164 |
| 164 | docs/src/handler/emergency-sirens/enum/README.md | Emergency siren enums (status, configuration mode, FCM configuration, multilingual support) | D25 | src/handler/emergency-sirens/enum/* | 163, 165 |
| 165 | docs/src/handler/emergency-sirens/filter-query-generators/README.md | MongoDB evacuee cursor pagination filter query generator | D25 | src/handler/emergency-sirens/filter-query-generators/* | 164, 166 |
| 166 | docs/src/handler/emergency-sirens/interface/README.md | TypeScript interfaces (FCM messages, evacuation statistics aggregation types) | D25 | src/handler/emergency-sirens/interface/* | 165, 167 |
| 167 | docs/src/handler/emergency-sirens/responses/README.md | Emergency siren API response structure (REST/WebSocket, optimized view-specific responses) | D25 | src/handler/emergency-sirens/responses/* | 166, 168 |
| 168 | docs/src/handler/emergency-sirens/schemas/README.md | MongoDB schema (emergency sirens, evacuees, FCM transactions, geospatial indexing) | D25 | src/handler/emergency-sirens/schemas/* | 167, 169 |
| 169 | docs/src/handler/employee-feedback/README.md | Employee feedback management module (lifecycle, risk assessment, permission control, file attachment) | D26 | src/handler/employee-feedback/* | 168, 170 |
| 170 | docs/src/handler/employee-feedback/constants/README.md | Employee feedback TypeORM selection constants (basic/relationship field optimization) | D26 | src/handler/employee-feedback/constants/* | 169 |
| 171 | docs/src/handler/employee-feedback/dto/README.md | Employee feedback DTO system (creation, update, query, delete, pre/post processing) | D26 | src/handler/employee-feedback/dto/* | 169, 170, 172 |
| 172 | docs/src/handler/employee-feedback/entities/README.md | Employee feedback entity (self-referencing, risk classification, composite relationships) | D26 | src/handler/employee-feedback/entities/* | 171, 173 |
| 173 | docs/src/handler/employee-feedback/enum/README.md | Risk type enum (Korean construction industry terms, 0-10 classification) | D26 | src/handler/employee-feedback/enum/* | 172, 174 |
| 174 | docs/src/handler/employee-feedback/responses/README.md | Employee feedback API response structure (polymorphism, permission profile integration) | D26 | src/handler/employee-feedback/responses/* | 173, 175 |
| 175 | docs/src/handler/file-share-contractor-permission-profiles/README.md | Contractor permission profile file sharing Junction table module | D27 | src/handler/file-share-contractor-permission-profiles/* | 174, 176-177 |
| 176 | docs/src/handler/file-share-contractor-permission-profiles/constants/README.md | Contractor file sharing TypeORM selection constants (basic/PK included) | D27 | src/handler/file-share-contractor-permission-profiles/constants/* | 175, 177 |
| 177 | docs/src/handler/file-share-contractor-permission-profiles/entities/README.md | Contractor file sharing entity (composite primary key, CASCADE deletion) | D27 | src/handler/file-share-contractor-permission-profiles/entities/* | 175, 176, 178 |
| 178 | docs/src/handler/file-share-partner-company-permission-profiles/README.md | Partner company permission profile file sharing Junction table module | D28 | src/handler/file-share-partner-company-permission-profiles/* | 177, 179-180 |
| 179 | docs/src/handler/file-share-partner-company-permission-profiles/constants/README.md | Partner company file sharing TypeORM selection constants (basic/PK included) | D28 | src/handler/file-share-partner-company-permission-profiles/constants/* | 178, 180 |
| 180 | docs/src/handler/file-share-partner-company-permission-profiles/entities/README.md | Partner company file sharing entity (composite primary key, CASCADE deletion) | D28 | src/handler/file-share-partner-company-permission-profiles/entities/* | 178, 179 |
| 181 | docs/src/handler/file-share-tong-place-permission-profiles/README.md | TongPlace permission profile file sharing Junction table module | D29 | src/handler/file-share-tong-place-permission-profiles/* | 182-184, 185 |
| 182 | docs/src/handler/file-share-tong-place-permission-profiles/constants/README.md | TongPlace file sharing TypeORM selection constants (basic/PK included) | D29 | src/handler/file-share-tong-place-permission-profiles/constants/* | 181, 183 |
| 183 | docs/src/handler/file-share-tong-place-permission-profiles/entities/README.md | TongPlace file sharing entity (composite primary key, CASCADE deletion) | D29 | src/handler/file-share-tong-place-permission-profiles/entities/* | 181, 182, 184 |
| 184 | docs/src/handler/file-share-tong-place-permission-profiles/responses/README.md | TongPlace file sharing API response structure (basic/PK included versions) | D29 | src/handler/file-share-tong-place-permission-profiles/responses/* | 181, 183, 185 |
| 185 | docs/src/handler/files/README.md | Centralized file management system (17 types, S3/CloudFront integration) | D05 | src/handler/files/* | 186-190 |
| 186 | docs/src/handler/files/constants/README.md | File entity TypeORM query optimization selection constants | D05 | src/handler/files/constants/* | 185, 187 |
| 187 | docs/src/handler/files/dto/README.md | File management DTO system (creation, lookup, modification, permission sharing) | D05 | src/handler/files/dto/* | 185, 186, 188 |
| 188 | docs/src/handler/files/entities/README.md | File entity and interface (multi-permission sharing, special purpose) | D05 | src/handler/files/entities/* | 185, 187, 189 |
| 189 | docs/src/handler/files/enum/README.md | File type enum system (17 types, construction document classification) | D05 | src/handler/files/enum/* | 185, 188, 190 |
| 190 | docs/src/handler/files/responses/README.md | File API response structure (basic, MongoDB, emergency siren specialized) | D05 | src/handler/files/responses/* | 185, 189 |
| 191 | docs/src/handler/files/schemas/README.md | MongoDB file schema (metadata, S3/CloudFront URLs) | D05 | src/handler/files/schemas/* | 185, 192 |
| 192 | docs/src/handler/files/utils/README.md | TongPlace permission profile file validation utility | D05 | src/handler/files/utils/* | 191, 193 |
| 193 | docs/src/handler/job-titles/README.md | Construction industry job title/occupation integrated management module (4 categories, basic templates) | D30 | src/handler/job-titles/* | 194-200 |
| 194 | docs/src/handler/job-titles/constants/README.md | Job title entity TypeORM selection constants (performance optimization) | D30 | src/handler/job-titles/constants/* | 193, 195 |
| 195 | docs/src/handler/job-titles/dto/README.md | Job title management DTO (creation, lookup, modification, category validation) | D30 | src/handler/job-titles/dto/* | 193, 194, 196 |
| 196 | docs/src/handler/job-titles/entities/README.md | Job title entity and interface (4 categories, soft deletion) | D30 | src/handler/job-titles/entities/* | 195, 197 |
| 197 | docs/src/handler/job-titles/enum/README.md | Job title category and creation context enum | D30 | src/handler/job-titles/enum/* | 196, 198 |
| 198 | docs/src/handler/job-titles/migrations/README.md | Job title data initialization migration (Excel template processing) | D30 | src/handler/job-titles/migrations/* | 197, 199 |
| 199 | docs/src/handler/job-titles/responses/README.md | Job title API response structure (search, pagination) | D30 | src/handler/job-titles/responses/* | 198, 200 |
| 200 | docs/src/handler/job-titles/templates/README.md | Excel template processing (job title data parsing, Korean normalization) | D30 | src/handler/job-titles/templates/* | 199, 201 |
| 201 | docs/src/handler/job-titles/utils/README.md | Job title creation parameter validation utility (business rule validation) | D30 | src/handler/job-titles/utils/* | 200, 202 |
| 202 | docs/src/handler/message-gate-way/README.md | Comprehensive WebSocket gateway system (real-time messaging, emergency response) | D31 | src/handler/message-gate-way/* | 201, 203-210 |
| 203 | docs/src/handler/message-gate-way/constants/README.md | MongoDB projection filters (evacuation target documents, WebSocket optimization) | D31 | src/handler/message-gate-way/constants/* | 202, 204 |
| 204 | docs/src/handler/message-gate-way/dto/README.md | WebSocket DTO system (message structure, token refresh) | D31 | src/handler/message-gate-way/dto/* | 202, 203, 205 |
| 205 | docs/src/handler/message-gate-way/dto/actions/README.md | Action DTO pattern (unidirectional/bidirectional communication, emergency/location/attendance actions) | D31 | src/handler/message-gate-way/dto/actions/* | 204, 206 |
| 206 | docs/src/handler/message-gate-way/events/README.md | WebSocket event management system (lifecycle, send/receive events) | D31 | src/handler/message-gate-way/events/* | 205, 207-209 |
| 207 | docs/src/handler/message-gate-way/events/life-cycles/README.md | WebSocket connection lifecycle events (connect/disconnect notifications) | D31 | src/handler/message-gate-way/events/life-cycles/* | 206, 208 |
| 208 | docs/src/handler/message-gate-way/events/receive/README.md | Client→Server event definitions (location, messages, type safety) | D31 | src/handler/message-gate-way/events/receive/* | 206, 207, 209 |
| 209 | docs/src/handler/message-gate-way/events/send/README.md | Server→Client event definitions (notifications, emergency alerts, attendance status) | D31 | src/handler/message-gate-way/events/send/* | 206, 208, 210 |
| 210 | docs/src/handler/message-gate-way/interface/README.md | WebSocket gateway interface (lifecycle, socket utilities) | D31 | src/handler/message-gate-way/interface/* | 209 |
| 211 | docs/src/handler/message-gate-way/namespaces/README.md | WebSocket namespace routing configuration (/guest, /tong-places, /approved-attendances) | D31 | src/handler/message-gate-way/namespaces/* | 212, 213 |
| 212 | docs/src/handler/message-gate-way/paths/README.md | WebSocket path configuration (/v1, /messages) and version management | D31 | src/handler/message-gate-way/paths/* | 211, 213 |
| 213 | docs/src/handler/message-gate-way/responses/README.md | WebSocket standard response structure (success response, transaction UUID) | D31 | src/handler/message-gate-way/responses/* | 211, 212, 214 |
| 214 | docs/src/handler/message-gate-way/utils/README.md | WebSocket utilities (acknowledgment, platform-specific room creation) | D31 | src/handler/message-gate-way/utils/* | 213, 215 |
| 215 | docs/src/handler/message-gate-way/utils/async-api/README.md | AsyncAPI documentation utility (gateway-specific channel path generation) | D31 | src/handler/message-gate-way/utils/async-api/* | 214 |
| 216 | docs/src/handler/national-holidays/README.md | National holiday management module (Google Calendar API integration) | D32 | src/handler/national-holidays/* | 217-220 |
| 217 | docs/src/handler/national-holidays/constants/README.md | Holiday TypeORM query optimization selector (basic/list view) | D32 | src/handler/national-holidays/constants/* | 216, 218 |
| 218 | docs/src/handler/national-holidays/dto/README.md | Holiday DTO (creation, lookup, timezone processing, Google Calendar integration) | D32 | src/handler/national-holidays/dto/* | 216, 217, 219 |
| 219 | docs/src/handler/national-holidays/entities/README.md | Holiday entity (composite primary key, timezone processing, soft deletion) | D32 | src/handler/national-holidays/entities/* | 216, 218, 220 |
| 220 | docs/src/handler/national-holidays/responses/README.md | Holiday API response structure (Google Calendar, metadata, CRUD) | D32 | src/handler/national-holidays/responses/* | 216, 219 |
| 221 | docs/src/handler/organization-quota/README.md | Organization resource quota management module (subscription plan integration, resource limits) | D33 | src/handler/organization-quota/* | 222-224 |
| 222 | docs/src/handler/organization-quota/dto/README.md | Organization quota DTO (creation, PickType pattern, atomic quota connection) | D33 | src/handler/organization-quota/dto/* | 221, 223 |
| 223 | docs/src/handler/organization-quota/entities/README.md | Organization quota entity (subscription-service quota relationship, resource types) | D33 | src/handler/organization-quota/entities/* | 221, 222, 224 |
| 224 | docs/src/handler/organization-quota/enums/README.md | Organization resource type enum (Contractor, PartnerCompany, TongPlace) | D33 | src/handler/organization-quota/enums/* | 223, 225 |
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

## 📋 Pending Analysis
**Remaining**: 207 documents  
**Reference**: See `document_inventory.txt` for complete list

## 🔍 Verification Issues
*Section reserved for discovered documentation issues*

## 📈 Domain Evolution Record
*Section reserved for domain structure change history*