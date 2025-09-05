# HyeonJangTong System Navigator

**Project**: Construction Site Management API  
**Architecture**: NestJS + TypeScript + MySQL/MongoDB  
**Scale**: 447 files, 33 domains, 67 modules  

## 📊 Analysis Progress
| Metric | Count | Status |
|--------|-------|---------|
| Total Documents | 447 | - |
| Analyzed | 447 | 100% |
| Domains | 44 | Complete |
| Last Update | 2025-07-17 23:55 | - |

## 🗂️ Domain Overview

| ID | Domain Name | Files | Scope | Category | Detailed Documentation |
|----|-------------|-------|-------|----------|------------------------|
| D01 | Development Tools & Configuration | 4 | Development tooling and project management automation | Infrastructure | [docs/domains/DOMAIN_D01_DEVELOPMENT_TOOLS_CONFIGURATION.md](docs/domains/DOMAIN_D01_DEVELOPMENT_TOOLS_CONFIGURATION.md) |
| D02 | Infrastructure & Deployment | 18 | AWS deployment infrastructure and server configuration | Infrastructure | [docs/domains/DOMAIN_D02_INFRASTRUCTURE_DEPLOYMENT.md](docs/domains/DOMAIN_D02_INFRASTRUCTURE_DEPLOYMENT.md) |
| D03 | Project Management | 1 | Issue management and project workflows | Support | [docs/domains/DOMAIN_D03_PROJECT_MANAGEMENT.md](docs/domains/DOMAIN_D03_PROJECT_MANAGEMENT.md) |
| D04 | Mobile & Client Integration | 6 | Mobile application and client integration | Core | [docs/domains/DOMAIN_D04_MOBILE_CLIENT_INTEGRATION.md](docs/domains/DOMAIN_D04_MOBILE_CLIENT_INTEGRATION.md) |
| D05 | Core Application Infrastructure | 24 | Essential application infrastructure and services | Core | [docs/domains/DOMAIN_D05_CORE_APPLICATION_INFRASTRUCTURE.md](docs/domains/DOMAIN_D05_CORE_APPLICATION_INFRASTRUCTURE.md) |
| D06 | Foundation Framework | 10 | Application foundation framework and utilities | Core | [docs/domains/DOMAIN_D06_FOUNDATION_FRAMEWORK.md](docs/domains/DOMAIN_D06_FOUNDATION_FRAMEWORK.md) |
| D07 | Security & Error Handling | 14 | Security, authentication, authorization, error handling, and rate limiting | Core | [docs/domains/DOMAIN_D07_SECURITY_ERROR_HANDLING.md](docs/domains/DOMAIN_D07_SECURITY_ERROR_HANDLING.md) |
| D08 | Application Architecture | 2 | Application dependency injection and business domain management | Core | [docs/domains/DOMAIN_D08_APPLICATION_ARCHITECTURE.md](docs/domains/DOMAIN_D08_APPLICATION_ARCHITECTURE.md) |
| D09 | User Management & Administration | 24 | User management, admin functions, system analytics, legal consent management, and comprehensive profile management | Business | [docs/domains/DOMAIN_D09_USER_MANAGEMENT_ADMINISTRATION.md](docs/domains/DOMAIN_D09_USER_MANAGEMENT_ADMINISTRATION.md) |
| D10 | Communication & Notifications | 8 | Announcements, notifications, real-time communication systems, and system status management | Business | [docs/domains/DOMAIN_D10_COMMUNICATION_NOTIFICATIONS.md](docs/domains/DOMAIN_D10_COMMUNICATION_NOTIFICATIONS.md) |
| D11 | Approval Workflow Management | 14 | Document approval workflows and approval line management | Business | [docs/domains/DOMAIN_D11_APPROVAL_WORKFLOW_MANAGEMENT.md](docs/domains/DOMAIN_D11_APPROVAL_WORKFLOW_MANAGEMENT.md) |
| D12 | Resource Management & Quotas | 8 | System resource quota management, subscription plan support, and service-specific quota allocation | Operations | [docs/domains/DOMAIN_D12_RESOURCE_MANAGEMENT_QUOTAS.md](docs/domains/DOMAIN_D12_RESOURCE_MANAGEMENT_QUOTAS.md) |
| D13 | Safety & Incident Management | 7 | Site safety management and incident response system | Business | [docs/domains/DOMAIN_D13_SAFETY_INCIDENT_MANAGEMENT.md](docs/domains/DOMAIN_D13_SAFETY_INCIDENT_MANAGEMENT.md) |
| D14 | Attendance Analytics & Statistics | 3 | Attendance statistics aggregation, analysis, and reporting system | Business | [docs/domains/DOMAIN_D14_ATTENDANCE_ANALYTICS_STATISTICS.md](docs/domains/DOMAIN_D14_ATTENDANCE_ANALYTICS_STATISTICS.md) |
| D15 | Attendance Management Core | 3 | Core attendance management system and workflow coordination | Business | [docs/domains/DOMAIN_D15_ATTENDANCE_MANAGEMENT_CORE.md](docs/domains/DOMAIN_D15_ATTENDANCE_MANAGEMENT_CORE.md) |
| D16 | Business Partnership Management | 3 | Consortium and business partnership management | Business | [docs/domains/DOMAIN_D16_BUSINESS_PARTNERSHIP_MANAGEMENT.md](docs/domains/DOMAIN_D16_BUSINESS_PARTNERSHIP_MANAGEMENT.md) |
| D17 | Contractor-Specific Attendance Management | 13 | Individual contractor attendance statistics and information management | Business | [docs/domains/DOMAIN_D17_CONTRACTOR_SPECIFIC_ATTENDANCE_MANAGEMENT.md](docs/domains/DOMAIN_D17_CONTRACTOR_SPECIFIC_ATTENDANCE_MANAGEMENT.md) |
| D18 | Contractor Job Title Management | 5 | Contractor job title assignment and management system | Business | [docs/domains/DOMAIN_D18_CONTRACTOR_JOB_TITLE_MANAGEMENT.md](docs/domains/DOMAIN_D18_CONTRACTOR_JOB_TITLE_MANAGEMENT.md) |
| D19 | Contractor Permission Profiles Management | 6 | Comprehensive management of contractor-specific worker permission profiles | Business | [docs/domains/DOMAIN_D19_CONTRACTOR_PERMISSION_PROFILES_MANAGEMENT.md](docs/domains/DOMAIN_D19_CONTRACTOR_PERMISSION_PROFILES_MANAGEMENT.md) |
| D20 | Contractor Permission Management | 5 | Individual contractor worker permission and role management system | Business | [docs/domains/DOMAIN_D20_CONTRACTOR_PERMISSION_MANAGEMENT.md](docs/domains/DOMAIN_D20_CONTRACTOR_PERMISSION_MANAGEMENT.md) |
| D21 | Contractor Team Management | 5 | Contractor team organizational structure and relationship management system | Business | [docs/domains/DOMAIN_D21_CONTRACTOR_TEAM_MANAGEMENT.md](docs/domains/DOMAIN_D21_CONTRACTOR_TEAM_MANAGEMENT.md) |
| D22 | Partner Company Management | 37 | Partner company management system (MySQL + MongoDB dual DB, attendance management, permission system) | Business | [docs/domains/DOMAIN_D22_PARTNER_COMPANY_MANAGEMENT.md](docs/domains/DOMAIN_D22_PARTNER_COMPANY_MANAGEMENT.md) |
| D23 | Workplace Creation Workflow Management | 10 | TongPlace creation approval workflow, transaction management, and workplace approval system | Business | [docs/domains/DOMAIN_D23_WORKPLACE_CREATION_WORKFLOW_MANAGEMENT.md](docs/domains/DOMAIN_D23_WORKPLACE_CREATION_WORKFLOW_MANAGEMENT.md) |
| D24 | Document Management System | 9 | Construction site safety document management and approval workflow system | Business | [docs/domains/DOMAIN_D24_DOCUMENT_MANAGEMENT_SYSTEM.md](docs/domains/DOMAIN_D24_DOCUMENT_MANAGEMENT_SYSTEM.md) |
| D25 | Emergency Response Management | 10 | Construction site emergency response and evacuation management system | Business | [docs/domains/DOMAIN_D25_EMERGENCY_RESPONSE_MANAGEMENT.md](docs/domains/DOMAIN_D25_EMERGENCY_RESPONSE_MANAGEMENT.md) |
| D26 | Employee Feedback Management | 6 | Employee feedback collection and tracking system | Business | [docs/domains/DOMAIN_D26_EMPLOYEE_FEEDBACK_MANAGEMENT.md](docs/domains/DOMAIN_D26_EMPLOYEE_FEEDBACK_MANAGEMENT.md) |
| D27 | File Sharing for Contractor Permissions | 3 | Contractor permission profile-based file sharing system | Operations | [docs/domains/DOMAIN_D27_FILE_SHARING_CONTRACTOR_PERMISSIONS.md](docs/domains/DOMAIN_D27_FILE_SHARING_CONTRACTOR_PERMISSIONS.md) |
| D28 | File Sharing for Partner Company Permissions | 3 | Partner company permission profile-based file sharing system | Operations | [docs/domains/DOMAIN_D28_FILE_SHARING_PARTNER_COMPANY_PERMISSIONS.md](docs/domains/DOMAIN_D28_FILE_SHARING_PARTNER_COMPANY_PERMISSIONS.md) |
| D29 | File Sharing for TongPlace Permissions | 4 | TongPlace permission profile-based file sharing system | Operations | [docs/domains/DOMAIN_D29_FILE_SHARING_TONGPLACE_PERMISSIONS.md](docs/domains/DOMAIN_D29_FILE_SHARING_TONGPLACE_PERMISSIONS.md) |
| D30 | Job Title & Occupation Management | 9 | Construction industry job title/occupation integrated management system | Support | [docs/domains/DOMAIN_D30_JOB_TITLE_OCCUPATION_MANAGEMENT.md](docs/domains/DOMAIN_D30_JOB_TITLE_OCCUPATION_MANAGEMENT.md) |
| D31 | Real-time Communication & WebSocket Management | 14 | Real-time messaging, emergency response, location tracking WebSocket system | Core | [docs/domains/DOMAIN_D31_REALTIME_COMMUNICATION_WEBSOCKET_MANAGEMENT.md](docs/domains/DOMAIN_D31_REALTIME_COMMUNICATION_WEBSOCKET_MANAGEMENT.md) |
| D32 | Calendar & Holiday Management | 5 | National holiday management and Google Calendar integration system | Support | [docs/domains/DOMAIN_D32_CALENDAR_HOLIDAY_MANAGEMENT.md](docs/domains/DOMAIN_D32_CALENDAR_HOLIDAY_MANAGEMENT.md) |
| D33 | Organization Resource Quota Management | 4 | Organization resource quota management and subscription plan integration system | Operations | [docs/domains/DOMAIN_D33_ORGANIZATION_RESOURCE_QUOTA_MANAGEMENT.md](docs/domains/DOMAIN_D33_ORGANIZATION_RESOURCE_QUOTA_MANAGEMENT.md) |
| D34 | Payment Processing System | 61 | Comprehensive payment processing system with Toss Payments integration, subscription billing, and payment lifecycle management | Business | [docs/domains/DOMAIN_D34_PAYMENT_PROCESSING_SYSTEM.md](docs/domains/DOMAIN_D34_PAYMENT_PROCESSING_SYSTEM.md) |
| D35 | Permission Management System | 4 | Central permission orchestration system managing access control across all organizational entities | Core | [docs/domains/DOMAIN_D35_PERMISSION_MANAGEMENT_SYSTEM.md](docs/domains/DOMAIN_D35_PERMISSION_MANAGEMENT_SYSTEM.md) |
| D36 | Quota Template Management | 3 | Template-based quota configuration system for subscription plans and organization types | Operations | [docs/domains/DOMAIN_D36_QUOTA_TEMPLATE_MANAGEMENT.md](docs/domains/DOMAIN_D36_QUOTA_TEMPLATE_MANAGEMENT.md) |
| D37 | Referral Code Management | 6 | Business growth and marketing referral code system with generation, distribution, and tracking | Business | [docs/domains/DOMAIN_D37_REFERRAL_CODE_MANAGEMENT.md](docs/domains/DOMAIN_D37_REFERRAL_CODE_MANAGEMENT.md) |
| D38 | Risk Categories & Safety Management | 6 | Hierarchical risk assessment framework with 4-tier categorization system (Meta, Contractor, TongPlace levels) | Business | [docs/domains/DOMAIN_D38_RISK_CATEGORIES_SAFETY_MANAGEMENT.md](docs/domains/DOMAIN_D38_RISK_CATEGORIES_SAFETY_MANAGEMENT.md) |
| D39 | Safety Education Management | 10 | Comprehensive safety education system with multi-organizational support, template-based content, participation tracking, and compliance monitoring | Business | [docs/domains/DOMAIN_D39_SAFETY_EDUCATION_MANAGEMENT.md](docs/domains/DOMAIN_D39_SAFETY_EDUCATION_MANAGEMENT.md) |
| D40 | Background Job Processing System | 3 | Comprehensive background job processing system using BullMQ for async operations, payment processing, attendance management, FCM notifications, and queue monitoring | Core | [docs/domains/DOMAIN_D40_BACKGROUND_JOB_PROCESSING_SYSTEM.md](docs/domains/DOMAIN_D40_BACKGROUND_JOB_PROCESSING_SYSTEM.md) |
| D41 | Subscribe Plan Atomic Quota Management | 4 | Granular quota management for subscription plans with atomic quota definitions, relationship mappings, and subscription tier configurations | Operations | [docs/domains/DOMAIN_D41_SUBSCRIBE_PLAN_ATOMIC_QUOTA_MANAGEMENT.md](docs/domains/DOMAIN_D41_SUBSCRIBE_PLAN_ATOMIC_QUOTA_MANAGEMENT.md) |
| D42 | Subscription Plan Management | 8 | Comprehensive subscription plan management system with pricing, duration, quota integration, and payment processing support | Business | [docs/domains/DOMAIN_D42_SUBSCRIPTION_PLAN_MANAGEMENT.md](docs/domains/DOMAIN_D42_SUBSCRIPTION_PLAN_MANAGEMENT.md) |
| D43 | Comprehensive Attendance Management System | 34 | Multi-level attendance tracking and statistics including team-based attendance, TongPlace attendance counting, attendance information management, team performance analytics, and comprehensive permission profiles | Business | [docs/domains/DOMAIN_D43_COMPREHENSIVE_ATTENDANCE_MANAGEMENT_SYSTEM.md](docs/domains/DOMAIN_D43_COMPREHENSIVE_ATTENDANCE_MANAGEMENT_SYSTEM.md) |
| D44 | TongPlace Permission Profile Management | 13 | Comprehensive user profile management at TongPlace level with file handling, multi-organizational support, health and safety integration, and complex search capabilities | Business | [docs/domains/DOMAIN_D44_TONGPLACE_PERMISSION_PROFILE_MANAGEMENT.md](docs/domains/DOMAIN_D44_TONGPLACE_PERMISSION_PROFILE_MANAGEMENT.md) |


## Quick Domain Reference
**Core Domains**: Infrastructure (D01, D02), Application Core (D04, D05, D06, D07, D08), Real-time Communication (D31), Permission Management (D35), Background Job Processing (D40)  
**Business Domains**: User Management (D09), Communication (D10), Approval Workflows (D11), Safety & Incident (D13), Attendance (D14, D15, D17, D43), Contractor Management (D16, D18, D19, D20, D21), Partner Management (D22), Workplace Management (D23), Document Management (D24), Emergency Response (D25), Employee Feedback (D26), Payment Processing (D34), Referral Code Management (D37), Risk Categories & Safety Management (D38), Safety Education Management (D39), Subscription Plan Management (D42), TongPlace Permission Profile Management (D44)  
**Operations Domains**: Resource Management (D12), File Sharing (D27, D28, D29), Organization Quotas (D33), Quota Template Management (D36), Subscribe Plan Atomic Quota Management (D41)  
**Support Domains**: Project Management (D03), Job Title Management (D30), Calendar Management (D32)

## Navigation Notes
- Each domain has detailed specifications in individual documents with comprehensive component analysis
- File index below provides direct access to all project files with preserved cross-references
- Domain documents include business context, technical architecture, and development guidelines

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
| 263 | docs/src/handler/payment-method/README.md | Payment method management with Toss Payments integration | D34 | src/handler/payment-method/* | 264, 265, 266, 267, 268 |
| 264 | docs/src/handler/payment-method/constants/README.md | Payment method query optimization constants with security controls | D34 | src/handler/payment-method/constants/* | 263, 265 |
| 265 | docs/src/handler/payment-method/dto/README.md | Payment method DTOs with Toss Payments API compatibility | D34 | src/handler/payment-method/dto/* | 263, 264, 266 |
| 266 | docs/src/handler/payment-method/entities/README.md | Payment method entity with TongPlace association and billing key storage | D34 | src/handler/payment-method/entities/* | 265, 267 |
| 267 | docs/src/handler/payment-method/responses/README.md | Payment method API response structure with privacy controls | D34 | src/handler/payment-method/responses/* | 266, 268 |
| 268 | docs/src/handler/payments/README.md | Comprehensive payment processing system with subscription state machine | D34 | src/handler/payments/* | 267, 269, 270 |
| 269 | docs/src/handler/payments/constants/README.md | Payment processing constants with complete Toss Payments API integration | D34 | src/handler/payments/constants/* | 268, 270 |
| 270 | docs/src/handler/payments/dto/README.md | Payment processing DTOs with full Toss Payments API compatibility | D34 | src/handler/payments/dto/* | 268, 269 |
| 271 | docs/src/handler/payments/entities/README.md | Payment entity with subscription management and composite primary keys | D34 | src/handler/payments/entities/* | 270, 272 |
| 272 | docs/src/handler/payments/enum/README.md | Toss Payments integration enums with card management and status tracking | D34 | src/handler/payments/enum/* | 271, 273 |
| 273 | docs/src/handler/payments/infterface/README.md | Subscription plan handler interfaces with transaction support | D34 | src/handler/payments/infterface/* | 272, 274 |
| 274 | docs/src/handler/payments/responses/README.md | Payment API response structures with status tracking and relationships | D34 | src/handler/payments/responses/* | 273, 275 |
| 275 | docs/src/handler/permissions/README.md | Central permission orchestration service managing access control across all organizational entities | D35 | src/handler/permissions/* | 274, 276 |
| 276 | docs/src/handler/permissions/constants/README.md | Permission type definitions and constants for merged permission operations | D35 | src/handler/permissions/constants/* | 275, 277 |
| 277 | docs/src/handler/permissions/dto/README.md | Permission management DTOs with hierarchical structure and validation | D35 | src/handler/permissions/dto/* | 276, 278 |
| 278 | docs/src/handler/permissions/enum/README.md | Permission search enums for user type classification and filtering | D35 | src/handler/permissions/enum/* | 277, 279 |
| 279 | docs/src/handler/profiles/README.md | User profile management system with comprehensive personal information and health data | D09 | src/handler/profiles/* | 278, 280 |
| 280 | docs/src/handler/profiles/constants/README.md | Profile query optimization constants for TypeORM field selection | D09 | src/handler/profiles/constants/* | 279, 281 |
| 281 | docs/src/handler/profiles/dto/README.md | Profile management DTO system with comprehensive personal information validation | D09 | src/handler/profiles/dto/* | 280, 282 |
| 282 | docs/src/handler/profiles/entities/README.md | Profile entity and interface definitions with health data and emergency contact management | D09 | src/handler/profiles/entities/* | 281, 283 |
| 283 | docs/src/handler/profiles/enum/README.md | Profile-related enumerations for health information and emergency contact relationships | D09 | src/handler/profiles/enum/* | 282, 284 |
| 284 | docs/src/handler/profiles/responses/README.md | Profile API response structures with comprehensive user information | D09 | src/handler/profiles/responses/* | 283, 285 |
| 285 | docs/src/handler/profiles/utils/README.md | Profile utility functions for file handling and parameter validation | D09 | src/handler/profiles/utils/* | 284, 286 |
| 286 | docs/src/handler/quota-templates/README.md | Template-based quota configuration system for subscription plans and organization types | D36 | src/handler/quota-templates/* | 285, 287 |
| 287 | docs/src/handler/quota-templates/dto/README.md | Quota template DTOs for creating and managing quota configuration templates | D36 | src/handler/quota-templates/dto/* | 286, 288 |
| 288 | docs/src/handler/quota-templates/entities/README.md | Quota template entity definition for blueprint-based quota management | D36 | src/handler/quota-templates/entities/* | 287, 289 |
| 289 | docs/src/handler/referral-codes/README.md | Referral code management system for business growth and marketing campaigns | D37 | src/handler/referral-codes/* | 288, 290 |
| 290 | docs/src/handler/referral-codes/constants/README.md | Referral code validation constraints and TypeORM select optimization patterns | D37 | src/handler/referral-codes/constants/* | 289, 291 |
| 291 | docs/src/handler/referral-codes/dto/README.md | Referral code DTO system with comprehensive validation and service integration | D37 | src/handler/referral-codes/dto/* | 290, 292 |
| 292 | docs/src/handler/referral-codes/entities/README.md | Referral code database entities with registration tracking and ownership model | D37 | src/handler/referral-codes/entities/* | 291, 293 |
| 293 | docs/src/handler/referral-codes/enum/README.md | Time offset enumeration for referral code expiration management | D37 | src/handler/referral-codes/enum/* | 292, 294 |
| 294 | docs/src/handler/referral-codes/responses/README.md | Referral code API response DTOs with relationship data and operation results | D37 | src/handler/referral-codes/responses/* | 293, 295 |
| 295 | docs/src/handler/risk-categories/README.md | Core risk categories module with hierarchical 4-tier safety management system | D38 | src/handler/risk-categories/* | 294, 296 |
| 296 | docs/src/handler/risk-categories/constants/README.md | TypeORM query selection constants for risk category entities with performance optimization | D38 | src/handler/risk-categories/constants/* | 295, 297 |
| 297 | docs/src/handler/risk-categories/dto/README.md | Risk categories DTO system for default category creation and validation | D38 | src/handler/risk-categories/dto/* | 296, 298 |
| 298 | docs/src/handler/risk-categories/entities/README.md | Risk categories database entities with hierarchical structure and multi-context support | D38 | src/handler/risk-categories/entities/* | 297, 299 |
| 299 | docs/src/handler/risk-categories/migrations/README.md | Risk categories database migration with Excel template processing and data seeding | D38 | src/handler/risk-categories/migrations/* | 298, 300 |
| 300 | docs/src/handler/risk-categories/schemas/README.md | MongoDB schemas for risk categories with discriminator patterns and assessment types | D38 | src/handler/risk-categories/schemas/* | 299, 301 |
| 301 | docs/src/handler/risk-categories/templates/README.md | Excel template processing system for importing risk assessment hierarchies | D38 | src/handler/risk-categories/templates/* | 300, 302 |
| 302 | docs/src/handler/safety-educations/README.md | Comprehensive safety education management system with multi-organizational support and compliance tracking | D39 | src/handler/safety-educations/* | 303-310 |
| 303 | docs/src/handler/safety-educations/constants/README.md | Safety education query configuration constants for MySQL and MongoDB projections | D39 | src/handler/safety-educations/constants/* | 302, 304 |
| 304 | docs/src/handler/safety-educations/dto/README.md | Safety education DTO system with comprehensive validation and file management | D39 | src/handler/safety-educations/dto/* | 302, 303, 305 |
| 305 | docs/src/handler/safety-educations/entities/README.md | Safety education metadata entity for template and configuration management | D39 | src/handler/safety-educations/entities/* | 304, 306 |
| 306 | docs/src/handler/safety-educations/enum/README.md | Safety education category and method enumerations with Korean descriptions | D39 | src/handler/safety-educations/enum/* | 305, 307 |
| 307 | docs/src/handler/safety-educations/migrations/README.md | Safety education metadata migration system with Excel template processing | D39 | src/handler/safety-educations/migrations/* | 306, 308 |
| 308 | docs/src/handler/safety-educations/responses/README.md | Safety education API response structures with bilingual documentation | D39 | src/handler/safety-educations/responses/* | 307, 309 |
| 309 | docs/src/handler/safety-educations/schemas/README.md | MongoDB schemas for safety education documents and participation tracking | D39 | src/handler/safety-educations/schemas/* | 308, 310 |
| 310 | docs/src/handler/safety-educations/templates/README.md | Excel template and parsing system for safety education content management | D39 | src/handler/safety-educations/templates/* | 309, 311 |
| 311 | docs/src/handler/scehdule-queue/README.md | Comprehensive background job processing system with BullMQ, payment processing, attendance management, FCM notifications, and queue monitoring | D40 | src/handler/scehdule-queue/* | 312, 313 |
| 312 | docs/src/handler/scehdule-queue/dto/README.md | DTOs for scheduled queue operations and FCM notifications (initialization state and system leave alarms) | D40 | src/handler/scehdule-queue/dto/* | 311, 313 |
| 313 | docs/src/handler/scehdule-queue/utils/README.md | Queue job options generator utilities for TongPlace and Contractor initialization processes | D40 | src/handler/scehdule-queue/utils/* | 311, 312 |
| 314 | docs/src/handler/service-quota/README.md | Service-specific quota allocation system (Storage, UserRegister, SendSMS) with subscription plan integration | D12 | src/handler/service-quota/* | 315, 316, 317 |
| 315 | docs/src/handler/service-quota/dto/README.md | Service quota creation DTOs with type validation and atomic quota configurations | D12 | src/handler/service-quota/dto/* | 314, 316 |
| 316 | docs/src/handler/service-quota/entities/README.md | Service quota database entities with hierarchical organization quota relationships | D12 | src/handler/service-quota/entities/* | 314, 315, 317 |
| 317 | docs/src/handler/service-quota/enums/README.md | Service quota type enumeration definitions (Storage, UserRegister, SendSMS) | D12 | src/handler/service-quota/enums/* | 314, 316 |
| 318 | docs/src/handler/status/README.md | System health status and announcements management with hierarchical status tracking | D10 | src/handler/status/* | 319, 320 |
| 319 | docs/src/handler/status/constants/README.md | Status entity TypeORM field selection constants for query optimization | D10 | src/handler/status/constants/* | 318, 320 |
| 320 | docs/src/handler/status/dto/README.md | Status management DTOs for creation, updates, querying, and deletion operations | D10 | src/handler/status/dto/* | 318, 319 |
| 321 | docs/src/handler/status/entities/README.md | Status entity with system health tracking, maintenance announcements, and hierarchical status management | D10 | src/handler/status/entities/* | 320, 322 |
| 322 | docs/src/handler/status/enums/README.md | Health status enumeration with operational states and transition validation | D10 | src/handler/status/enums/* | 321, 323 |
| 323 | docs/src/handler/status/response/README.md | Status API response structures with hierarchical relationships and pagination support | D10 | src/handler/status/response/* | 322, 324 |
| 324 | docs/src/handler/subscribe-plan-atomic-quota/README.md | Subscribe plan atomic quota management with granular resource limits and subscription tier configurations | D41 | src/handler/subscribe-plan-atomic-quota/* | 323, 325-327 |
| 325 | docs/src/handler/subscribe-plan-atomic-quota/dto/README.md | Subscribe plan atomic quota DTOs with creation, query, and deletion operations | D41 | src/handler/subscribe-plan-atomic-quota/dto/* | 324, 326 |
| 326 | docs/src/handler/subscribe-plan-atomic-quota/entities/README.md | Subscribe plan atomic quota entity with subscription type mapping and quota relationships | D41 | src/handler/subscribe-plan-atomic-quota/entities/* | 325, 327 |
| 327 | docs/src/handler/subscribe-plan-atomic-quota/enums/README.md | Atomic quota type enumeration with resource limit definitions | D41 | src/handler/subscribe-plan-atomic-quota/enums/* | 326, 328 |
| 328 | docs/src/handler/subscribe-plans/README.md | Subscription plan management system with pricing, duration, quota integration, and payment processing | D42 | src/handler/subscribe-plans/* | 327, 329-330 |
| 329 | docs/src/handler/subscribe-plans/constants/README.md | Subscription plan query optimization constants with default field selection | D42 | src/handler/subscribe-plans/constants/* | 328, 330 |
| 330 | docs/src/handler/subscribe-plans/dto/README.md | Subscription plan DTOs with creation, query, and update operations | D42 | src/handler/subscribe-plans/dto/* | 329, 331 |
| 331 | docs/src/handler/subscribe-plans/entities/README.md | Subscription plan entity definition with pricing, duration, quota integration, and payment processing relationships | D42 | src/handler/subscribe-plans/entities/* | 330, 332 |
| 332 | docs/src/handler/subscribe-plans/enums/README.md | Subscription type and duration enumerations with business logic definitions | D42 | src/handler/subscribe-plans/enums/* | 331, 333 |
| 333 | docs/src/handler/subscribe-plans/migrations/README.md | Database migration for subscription system initialization with quota setup | D42 | src/handler/subscribe-plans/migrations/* | 332, 334 |
| 334 | docs/src/handler/subscribe-plans/responses/README.md | API response type definitions for subscription plan endpoints | D42 | src/handler/subscribe-plans/responses/* | 333, 335 |
| 335 | docs/src/handler/subscribe-plans/utils/README.md | Utilities for subscription plan management including search and quota DTO factory | D42 | src/handler/subscribe-plans/utils/* | 334, 336 |
| 336 | docs/src/handler/team-attendance-counts/README.md | Team-level attendance statistics management system (skeleton implementation) | D43 | src/handler/team-attendance-counts/* | 335, 337 |
| 337 | docs/src/handler/team-attendance-counts/constants/README.md | Query optimization constants for team attendance count entities | D43 | src/handler/team-attendance-counts/constants/* | 336, 338 |
| 338 | docs/src/handler/team-attendance-counts/dto/README.md | Data transfer objects for team attendance counting operations (skeleton) | D43 | src/handler/team-attendance-counts/dto/* | 337, 339 |
| 339 | docs/src/handler/team-attendance-counts/entities/README.md | Team attendance count entity with composite primary key and hierarchical relationships | D43 | src/handler/team-attendance-counts/entities/* | 338, 340 |
| 340 | docs/src/handler/team-attendances/README.md | Individual team attendance records management system (skeleton implementation) | D43 | src/handler/team-attendances/* | 339, 341 |
| 341 | docs/src/handler/team-attendances/constants/README.md | Team attendance TypeORM query optimization constants with selective field loading | D43 | src/handler/team-attendances/constants/* | 340, 342 |
| 342 | docs/src/handler/team-attendances/dto/README.md | Team attendance DTO definitions (placeholder implementation with NestJS patterns) | D43 | src/handler/team-attendances/dto/* | 341, 343 |
| 343 | docs/src/handler/team-attendances/entities/README.md | TeamAttendance entity with composite primary key (userUUID, teamUUID, tongPlaceUUID) | D43 | src/handler/team-attendances/entities/* | 342, 344 |
| 344 | docs/src/handler/team-permission-profiles/README.md | Team permission profiles for comprehensive user profile management within team contexts | D43 | src/handler/team-permission-profiles/* | 343, 345 |
| 345 | docs/src/handler/team-permission-profiles/constants/README.md | Team permission profile query optimization constants with comprehensive field selection | D43 | src/handler/team-permission-profiles/constants/* | 344, 346 |
| 346 | docs/src/handler/team-permission-profiles/entities/README.md | TeamPermissionProfile entity with composite key (userUUID, teamUUID) extending HongTongPermissionProfileEntity | D43 | src/handler/team-permission-profiles/entities/* | 345, 347 |
| 347 | docs/src/handler/team-permission-profiles/responses/README.md | Team permission profile API response DTOs with user and team relationship data | D43 | src/handler/team-permission-profiles/responses/* | 346, 348 |
| 348 | docs/src/handler/team-permissions/README.md | Core team permission management with role-based access control and attendance integration | D43 | src/handler/team-permissions/* | 347, 349 |
| 349 | docs/src/handler/team-permissions/constants/README.md | Team permission query optimization constants with token-based authentication support | D43 | src/handler/team-permissions/constants/* | 348, 350 |
| 350 | docs/src/handler/team-permissions/dto/README.md | Team permission upsert DTO with attendance aggregation control and user profile updates | D43 | src/handler/team-permissions/dto/* | 349, 351 |
| 351 | docs/src/handler/team-permissions/entities/README.md | Team permission entity with composite primary key and role-based access control | D43 | src/handler/team-permissions/entities/* | 350, 352 |
| 352 | docs/src/handler/teams/README.md | Core team management module with team creation, assignment, templates, and search functionality | D43 | src/handler/teams/* | 351, 353-358 |
| 353 | docs/src/handler/teams/constants/README.md | Team management constants including size constraints and default query selections | D43 | src/handler/teams/constants/* | 352, 354 |
| 354 | docs/src/handler/teams/dto/README.md | Team management DTOs with comprehensive validation and API documentation | D43 | src/handler/teams/dto/* | 352, 353, 355 |
| 355 | docs/src/handler/teams/entities/README.md | Team entity with comprehensive business information, geolocation, and relationship support | D43 | src/handler/teams/entities/* | 354, 356 |
| 356 | docs/src/handler/teams/migrations/README.md | Team template data migration with Korean construction industry standard team structures | D43 | src/handler/teams/migrations/* | 355, 357 |
| 357 | docs/src/handler/teams/responses/README.md | Team API response DTOs with search, update, and context-specific response structures | D43 | src/handler/teams/responses/* | 356, 358 |
| 358 | docs/src/handler/teams/utils/README.md | Team search query builder with keyword filtering and entity relationship support | D43 | src/handler/teams/utils/* | 357, 359 |
| 359 | docs/src/handler/throttlers/README.md | Multi-tier rate limiting system with Redis-backed storage and intelligent skip conditions | D07 | src/handler/throttlers/* | 358, 360 |
| 360 | docs/src/handler/tong-place-approve/README.md | Digital workplace approval system with role-based authorization and audit trail | D23 | src/handler/tong-place-approve/* | 359, 361 |
| 361 | docs/src/handler/tong-place-approve/constants/README.md | TongPlace approval constants including memo length constraints and query optimization selectors | D23 | src/handler/tong-place-approve/constants/* | 360, 362 |
| 362 | docs/src/handler/tong-place-approve/dto/README.md | TongPlace approval DTOs with validation rules and API documentation | D23 | src/handler/tong-place-approve/dto/* | 361, 363 |
| 363 | docs/src/handler/tong-place-approve/entities/README.md | TongPlace approval entity with audit trail and relationship management | D23 | src/handler/tong-place-approve/entities/* | 362, 364 |
| 364 | docs/src/handler/tong-place-approve/responses/README.md | TongPlace approval response types with relationship data and wrapper patterns | D23 | src/handler/tong-place-approve/responses/* | 363, 365 |
| 365 | docs/src/handler/tong-place-attendance-counts/README.md | TongPlace attendance statistics management with multi-dimensional counting and real-time aggregation | D43 | src/handler/tong-place-attendance-counts/* | 364, 366 |
| 366 | docs/src/handler/tong-place-attendance-counts/constants/README.md | TongPlace attendance count query optimization constants with performance selectors | D43 | src/handler/tong-place-attendance-counts/constants/* | 365, 367 |
| 367 | docs/src/handler/tong-place-attendance-counts/entities/README.md | TongPlace attendance count entity with composite primary key and inheritance structure | D43 | src/handler/tong-place-attendance-counts/entities/* | 366, 368 |
| 368 | docs/src/handler/tong-place-attendance-infos/README.md | TongPlace attendance information management with organizational context and filtering capabilities | D43 | src/handler/tong-place-attendance-infos/* | 367, 369 |
| 369 | docs/src/handler/tong-place-attendance-infos/constants/README.md | TongPlace attendance info query constants with relational data selections | D43 | src/handler/tong-place-attendance-infos/constants/* | 368, 370 |
| 370 | docs/src/handler/tong-place-attendance-infos/entities/README.md | TongPlace attendance info entity with composite primary key and company affiliation management | D43 | src/handler/tong-place-attendance-infos/entities/* | 369, 371 |
| 371 | docs/src/handler/tong-place-attendance-infos/enum/README.md | Company type classification enums for attendance tracking with dual-language support | D43 | src/handler/tong-place-attendance-infos/enum/* | 370, 372 |
| 372 | docs/src/handler/tong-place-attendance-infos/responses/README.md | TongPlace attendance info API response structures with aggregation and user context | D43 | src/handler/tong-place-attendance-infos/responses/* | 371, 373 |
| 373 | docs/src/handler/tong-place-attendance-infos/types/README.md | Type extensions for attendance info with computed fields and aggregation support | D43 | src/handler/tong-place-attendance-infos/types/* | 372, 374 |
| 374 | docs/src/handler/tong-place-attendance-infos/utils/README.md | TypeORM query condition builder for complex attendance info searches | D43 | src/handler/tong-place-attendance-infos/utils/* | 373, 375 |
| 375 | docs/src/handler/tong-place-attendances/README.md | Core TongPlace attendance management with multi-company support and permission system | D43 | src/handler/tong-place-attendances/* | 374, 376-380 |
| 376 | docs/src/handler/tong-place-attendances/constants/README.md | TypeORM field selection constants for attendance records with relationship optimization | D43 | src/handler/tong-place-attendances/constants/* | 375, 377 |
| 377 | docs/src/handler/tong-place-attendances/dto/README.md | User registration and attendance status DTOs with batch processing support | D43 | src/handler/tong-place-attendances/dto/* | 376, 378 |
| 378 | docs/src/handler/tong-place-attendances/entities/README.md | Core TongPlace attendance entity with multi-company relationships and safety integration | D43 | src/handler/tong-place-attendances/entities/* | 377, 379 |
| 379 | docs/src/handler/tong-place-attendances/responses/README.md | Comprehensive attendance response DTOs with statistics and multi-company reporting | D43 | src/handler/tong-place-attendances/responses/* | 378, 380 |
| 380 | docs/src/handler/tong-place-attendances/types/README.md | TypeScript type definitions for attendance aggregation and count results | D43 | src/handler/tong-place-attendances/types/* | 379, 381 |
| 381 | docs/src/handler/tong-place-job-titles/dto/README.md | TongPlace job title management DTOs with keyword search and validation | D18 | src/handler/tong-place-job-titles/dto/* | 380, 382, 383 |
| 382 | docs/src/handler/tong-place-job-titles/entities/README.md | TongPlace job title entity with JobTitle and TongPlace relationship management | D18 | src/handler/tong-place-job-titles/entities/* | 381, 383 |
| 383 | docs/src/handler/tong-place-job-titles/utils/README.md | Search query builder for TongPlace job titles with keyword filtering | D18 | src/handler/tong-place-job-titles/utils/* | 381, 382, 384 |
| 384 | docs/src/handler/tong-place-permission-profiles/README.md | Comprehensive user profile management at TongPlace level with file handling, multi-organizational support, and complex search capabilities | D44 | src/handler/tong-place-permission-profiles/* | 383, 385-388 |
| 385 | docs/src/handler/tong-place-permission-profiles/constants/README.md | TypeORM query selection constants for TongPlace permission profiles with relationship optimization | D44 | src/handler/tong-place-permission-profiles/constants/* | 384, 386 |
| 386 | docs/src/handler/tong-place-permission-profiles/entities/README.md | TongPlace permission profile entity with composite key and comprehensive profile data | D44 | src/handler/tong-place-permission-profiles/entities/* | 385, 387 |
| 387 | docs/src/handler/tong-place-permission-profiles/responses/README.md | API response DTOs for TongPlace permission profiles with file integration and attendance tracking | D44 | src/handler/tong-place-permission-profiles/responses/* | 386, 388 |
| 388 | docs/src/handler/tong-place-permission-profiles/utils/README.md | Search condition builders and file creation utilities for TongPlace permission profiles | D44 | src/handler/tong-place-permission-profiles/utils/* | 387, 389 |
| 389 | docs/src/handler/tong-place-permissions/README.md | Core TongPlace permission management with role-based access control and multi-level authorization | D44 | src/handler/tong-place-permissions/* | 388, 390 |
| 390 | docs/src/handler/tong-place-permissions/constants/README.md | TongPlace permission query optimization constants with token-based authentication support | D44 | src/handler/tong-place-permissions/constants/* | 389, 391 |
| 391 | docs/src/handler/tong-place-permission-profiles/utils/README.md | Search condition builders and file creation utilities for TongPlace permission profiles | D44 | src/handler/tong-place-permission-profiles/utils/* | 390, 392 |
| 392 | docs/src/handler/tong-place-permissions/README.md | Core TongPlace permission management with role-based access control and multi-level authorization | D44 | src/handler/tong-place-permissions/* | 391, 393-396 |
| 393 | docs/src/handler/tong-place-permissions/constants/README.md | TongPlace permission query optimization constants with performance selectors for authentication | D44 | src/handler/tong-place-permissions/constants/* | 392, 394 |
| 394 | docs/src/handler/tong-place-permissions/dto/README.md | TongPlace permission management DTOs with role assignment and attendance aggregation control | D44 | src/handler/tong-place-permissions/dto/* | 393, 395 |
| 395 | docs/src/handler/tong-place-permissions/entities/README.md | TongPlace permission entity with composite primary key and comprehensive relationship management | D44 | src/handler/tong-place-permissions/entities/* | 394, 396 |
| 396 | docs/src/handler/tong-place-permissions/responses/README.md | TongPlace permission API response structures with token refresh and complex operation support | D44 | src/handler/tong-place-permissions/responses/* | 395, 397 |
| 397 | docs/src/handler/tong-place-teams/README.md | TongPlace team management module with team-workplace association and counting functionality | D43 | src/handler/tong-place-teams/* | 396, 398-401 |
| 398 | docs/src/handler/tong-place-teams/constants/README.md | TongPlace team query optimization constants with TypeORM select configuration | D43 | src/handler/tong-place-teams/constants/* | 397, 399 |
| 399 | docs/src/handler/tong-place-teams/dto/README.md | TongPlace team association DTOs with creation and assignment operations | D43 | src/handler/tong-place-teams/dto/* | 398, 400 |
| 400 | docs/src/handler/tong-place-teams/entities/README.md | TongPlace team entity with one-to-one team relationship and cascade operations | D43 | src/handler/tong-place-teams/entities/* | 399, 401 |
| 401 | docs/src/handler/tong-place-teams/responses/README.md | TongPlace team API response structures with TongPlace relationship data and Swagger documentation | D43 | src/handler/tong-place-teams/responses/* | 400, 402 |
| 402 | docs/src/handler/tong-places/README.md | Core TongPlace (construction site) management domain with comprehensive workplace lifecycle management, dual database architecture, and complex business workflows | D23 | src/handler/tong-places/* | 401, 403-409 |
| 403 | docs/src/handler/tong-places/constants/README.md | TongPlace TypeORM query selection constants with performance optimization and relationship management | D23 | src/handler/tong-places/constants/* | 402, 404 |
| 404 | docs/src/handler/tong-places/dto/README.md | Comprehensive TongPlace DTOs with 12 specialized data transfer objects for creation, modification, search, and state management | D23 | src/handler/tong-places/dto/* | 403, 405 |
| 405 | docs/src/handler/tong-places/entities/README.md | Core TongPlace entity with comprehensive construction site data model, state management, and extensive relationship mapping | D23 | src/handler/tong-places/entities/* | 404, 406 |
| 406 | docs/src/handler/tong-places/enum/README.md | TongPlace enumeration types for business rule enforcement including contractor types, industry classifications, operational states, and timezone management | D23 | src/handler/tong-places/enum/* | 405, 407 |
| 407 | docs/src/handler/tong-places/responses/README.md | Comprehensive TongPlace API response structures with state management, payment integration, and complex relationship handling | D23 | src/handler/tong-places/responses/* | 406, 408 |
| 408 | docs/src/handler/tong-places/schemas/README.md | MongoDB schema for TongPlace geospatial data with 2dsphere indexing and dual database synchronization | D23 | src/handler/tong-places/schemas/* | 407, 409 |
| 409 | docs/src/handler/tong-places/utils/README.md | TongPlace utility functions for business validation and dynamic query construction with search optimization | D23 | src/handler/tong-places/utils/* | 408, 410 |
| 410 | docs/src/handler/translates/README.md | AI-powered multilingual translation service with OpenAI GPT-4 integration supporting 10 languages for construction site safety management | D10 | src/handler/translates/* | 409, 411 |
| 411 | docs/src/handler/translates/constants/README.md | Internationalization constants for GPT-based safety translation with 10-language support and role-based AI prompt generation | D10 | src/handler/translates/constants/* | 410, 412 |
| 412 | docs/src/handler/users/README.md | Comprehensive user management hub with progressive registration, JWT authentication, multi-device support, and role-based access control | D01 | src/handler/users/* | 411, 413-417 |
| 413 | docs/src/handler/users/constants/README.md | TypeORM field selection configurations and error state enumerations for optimized user entity queries | D01 | src/handler/users/constants/* | 412, 414 |
| 414 | docs/src/handler/users/dto/README.md | User management DTOs with comprehensive validation, multi-device token support, and progressive registration flow | D01 | src/handler/users/dto/* | 413, 415 |
| 415 | docs/src/handler/users/entities/README.md | Core user entity with extensive relationships, multi-device FCM tokens, and comprehensive business entity associations | D01 | src/handler/users/entities/* | 414, 416 |
| 416 | docs/src/handler/users/enum/README.md | User state machine enumerations with progressive registration states, role hierarchies, and platform connection types | D01 | src/handler/users/enum/* | 415, 417 |
| 417 | docs/src/handler/users/responses/README.md | User authentication and permission response structures with JWT tokens, AWS Cognito integration, and complex permission aggregation | D01 | src/handler/users/responses/* | 416, 418 |
| 418 | docs/src/i18n/README.md | Multi-language internationalization system with Korean/English support for SMS, email, and push notification templates | D05 | src/i18n/* | 417, 419 |
| 419 | docs/src/interceptors/README.md | Request/response processing interceptors for timeout management and automatic JWT token refresh with API-specific timeout rules | D04 | src/interceptors/* | 418, 420 |
| 420 | docs/src/logger/README.md | Centralized logging service with MySQL persistence, environment-based log levels, and structured logging with metadata support | D04 | src/logger/* | 419, 421 |
| 421 | docs/src/main.ts.md | Application bootstrap and server initialization with WebSocket support, global middleware configuration, and security setup | D05 | src/main.ts | 420, 422 |
| 422 | docs/src/middleware/README.md | HTTP request/response processing middleware for request logging and server health status checking | D06 | src/middleware/* | 421, 423 |
| 423 | docs/src/mongo-database/README.md | MongoDB integration with dynamic schema loading, discriminator pattern support, and dual database architecture | D05 | src/mongo-database/* | 422, 424 |
| 424 | docs/src/mongo-database/utils/README.md | MongoDB utility functions and helpers for schema management and data validation | D05 | src/mongo-database/utils/* | 423, 425 |
| 425 | docs/src/mongo-database/utils/validators/README.md | MongoDB schema property validation utilities for data integrity and cross-database references | D05 | src/mongo-database/utils/validators/* | 424, 426 |
| 426 | docs/src/redis/README.md | Redis caching and session management with WebSocket scaling and rate limiting support | D05 | src/redis/* | 425, 427 |
| 427 | docs/src/settings/README.md | Configuration constants and quota management for subscription plans and system-wide settings | D12 | src/settings/* | 426, 428-431 |
| 428 | docs/src/settings/excel-pdf-quota/README.md | Excel and PDF quota configuration for subscription plans with file processing limits | D12 | src/settings/excel-pdf-quota/* | 427, 429 |
| 429 | docs/src/settings/sms-quota/README.md | SMS quota configuration for subscription plans with national and global SMS limits | D12 | src/settings/sms-quota/* | 428, 430 |
| 430 | docs/src/settings/storage-quota/README.md | Storage quota configuration for subscription plans with file count, size, and download limits | D12 | src/settings/storage-quota/* | 429, 431 |
| 431 | docs/.claude/README.md | Claude Code AI development assistant configuration with permissions and security settings | D02 | .claude/* | 432, 433 |
| 432 | docs/.ebextensions/README.md | AWS Elastic Beanstalk deployment configuration for timezone, load balancer, and Yarn package manager setup | D02 | .ebextensions/* | 431, 433 |
| 433 | docs/.github/ISSUE_TEMPLATE/README.md | GitHub issue templates for standardized bug reports, feature requests, documentation, and QC management | D02 | .github/ISSUE_TEMPLATE/* | 432, 434 |
| 434 | docs/.github/README.md | GitHub repository configuration with CI/CD workflows, issue templates, and branch management automation | D02 | .github/* | 433, 435 |
| 435 | docs/.github/workflows/README.md | GitHub Actions CI/CD workflows for code quality, testing, branch management, and Notion integration | D02 | .github/workflows/* | 434, 436 |
| 436 | docs/.platform/README.md | AWS Elastic Beanstalk platform configuration for nginx, deployment hooks, and system optimization | D02 | .platform/* | 435, 437 |
| 437 | docs/.platform/hooks/README.md | AWS Elastic Beanstalk deployment hooks infrastructure for prebuild and predeploy automation | D02 | .platform/hooks/* | 436, 438 |
| 438 | docs/.platform/hooks/prebuild/README.md | AWS Elastic Beanstalk prebuild hooks for package manager setup and system preparation | D02 | .platform/hooks/prebuild/* | 437, 439 |
| 439 | docs/.platform/hooks/predeploy/README.md | AWS Elastic Beanstalk predeploy hooks for dependency installation and native library setup | D02 | .platform/hooks/predeploy/* | 438, 440 |
| 440 | docs/.platform/nginx/README.md | Nginx web server configuration for AWS Elastic Beanstalk with optimized settings for API performance | D02 | .platform/nginx/* | 439, 441 |
| 441 | docs/.platform/nginx/conf.d/README.md | Nginx configuration fragments for request size limits and timeout settings | D02 | .platform/nginx/conf.d/* | 440, 442 |
| 442 | docs/analysis_progress.md | Documentation analysis progress tracking with system architecture findings | D01 | analysis_progress.md | 441, 443 |
| 443 | docs/client/.well-known/README.md | Mobile deep linking configuration for iOS Universal Links and Android App Links | D04 | client/.well-known/* | 442, 444 |
| 444 | docs/client/README.md | Client static files for payment processing, legal documents, and API documentation | D04 | client/* | 443, 445 |
| 445 | docs/client/images/README.md | Static image assets for documentation and user state flow visualization | D04 | client/images/* | 444, 446 |
| 446 | docs/src/README.md | Complete source code documentation with comprehensive system architecture overview | D05 | src/* | 445, 447 |
| 447 | docs/test/README.md | End-to-end testing infrastructure with dual database setup and specialized test utilities | D06 | test/* | 446, 431 |

## 🎉 Analysis Complete

All 447 documents have been successfully analyzed and documented. The system now has complete documentation coverage with 44 domains representing the full scope of the HongTong construction site management system.

## 🔍 Verification Issues
*No critical issues identified during the analysis*

## 📈 Domain Evolution Record
*Analysis completed in progressive batches with stable domain structure maintained*