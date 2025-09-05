# 📚 Navigator Document Suite
**Overview**: [SYSTEM_NAVIGATOR_OVERVIEW.md](SYSTEM_NAVIGATOR_OVERVIEW.md) - System structure and domain organization  
**Index**: [SYSTEM_NAVIGATOR_INDEX.md](SYSTEM_NAVIGATOR_INDEX.md) - Complete file documentation index  
**Last Sync**: 2025-07-19 | **Status**: ✅ Synchronized

> ⚠️ **Important**: These documents are interconnected. When updating one, always review and sync the other.

# HyeonJangTong System Navigator - Overview

**Project**: Construction Site Management API  
**Architecture**: NestJS + TypeScript + MySQL/MongoDB  
**Scale**: 447 files, 44 domains, 67 modules  

## 📊 Analysis Progress
| Metric | Count | Status |
|--------|-------|---------|
| Total Documents | 447 | - |
| Analyzed | 447 | 100% |
| Domains | 44 | Complete |
| Last Update | 2025-07-19 | - |

## 🗂️ Domain Overview

| ID | Domain Name | Files | Scope | Category | Detailed Documentation |
|----|-------------|-------|-------|----------|------------------------|
| D01 | Development Tools & Configuration | 4 | Development tooling and project management automation | Infrastructure | [DOMAIN_D01](docs/domains/DOMAIN_D01_*.md) |
| D02 | Infrastructure & Deployment | 18 | AWS deployment infrastructure and server configuration | Infrastructure | [DOMAIN_D02](docs/domains/DOMAIN_D02_*.md) |
| D03 | Project Management | 1 | Issue management and project workflows | Support | [DOMAIN_D03](docs/domains/DOMAIN_D03_*.md) |
| D04 | Mobile & Client Integration | 6 | Mobile application and client integration | Core | [DOMAIN_D04](docs/domains/DOMAIN_D04_*.md) |
| D05 | Core Application Infrastructure | 24 | Essential application infrastructure and services | Core | [DOMAIN_D05](docs/domains/DOMAIN_D05_*.md) |
| D06 | Foundation Framework | 10 | Application foundation framework and utilities | Core | [DOMAIN_D06](docs/domains/DOMAIN_D06_*.md) |
| D07 | Security & Error Handling | 14 | Security, authentication, authorization, error handling, and rate limiting | Core | [DOMAIN_D07](docs/domains/DOMAIN_D07_*.md) |
| D08 | Application Architecture | 2 | Application dependency injection and business domain management | Core | [DOMAIN_D08](docs/domains/DOMAIN_D08_*.md) |
| D09 | User Management & Administration | 24 | User management, admin functions, system analytics, legal consent management, and comprehensive profile management | Business | [DOMAIN_D09](docs/domains/DOMAIN_D09_*.md) |
| D10 | Communication & Notifications | 8 | Announcements, notifications, real-time communication systems, and system status management | Business | [DOMAIN_D10](docs/domains/DOMAIN_D10_*.md) |
| D11 | Approval Workflow Management | 14 | Document approval workflows and approval line management | Business | [DOMAIN_D11](docs/domains/DOMAIN_D11_*.md) |
| D12 | Resource Management & Quotas | 8 | System resource quota management, subscription plan support, and service-specific quota allocation | Operations | [DOMAIN_D12](docs/domains/DOMAIN_D12_*.md) |
| D13 | Safety & Incident Management | 7 | Site safety management and incident response system | Business | [DOMAIN_D13](docs/domains/DOMAIN_D13_*.md) |
| D14 | Attendance Analytics & Statistics | 3 | Attendance statistics aggregation, analysis, and reporting system | Business | [DOMAIN_D14](docs/domains/DOMAIN_D14_*.md) |
| D15 | Attendance Management Core | 3 | Core attendance management system and workflow coordination | Business | [DOMAIN_D15](docs/domains/DOMAIN_D15_*.md) |
| D16 | Business Partnership Management | 3 | Consortium and business partnership management | Business | [DOMAIN_D16](docs/domains/DOMAIN_D16_*.md) |
| D17 | Contractor-Specific Attendance Management | 13 | Individual contractor attendance statistics and information management | Business | [DOMAIN_D17](docs/domains/DOMAIN_D17_*.md) |
| D18 | Contractor Job Title Management | 5 | Contractor job title assignment and management system | Business | [DOMAIN_D18](docs/domains/DOMAIN_D18_*.md) |
| D19 | Contractor Permission Profiles Management | 6 | Comprehensive management of contractor-specific worker permission profiles | Business | [DOMAIN_D19](docs/domains/DOMAIN_D19_*.md) |
| D20 | Contractor Permission Management | 5 | Individual contractor worker permission and role management system | Business | [DOMAIN_D20](docs/domains/DOMAIN_D20_*.md) |
| D21 | Contractor Team Management | 5 | Contractor team organizational structure and relationship management system | Business | [DOMAIN_D21](docs/domains/DOMAIN_D21_*.md) |
| D22 | Partner Company Management | 37 | Partner company management system (MySQL + MongoDB dual DB, attendance management, permission system) | Business | [DOMAIN_D22](docs/domains/DOMAIN_D22_*.md) |
| D23 | Workplace Creation Workflow Management | 10 | TongPlace creation approval workflow, transaction management, and workplace approval system | Business | [DOMAIN_D23](docs/domains/DOMAIN_D23_*.md) |
| D24 | Document Management System | 9 | Construction site safety document management and approval workflow system | Business | [DOMAIN_D24](docs/domains/DOMAIN_D24_*.md) |
| D25 | Emergency Response Management | 10 | Construction site emergency response and evacuation management system | Business | [DOMAIN_D25](docs/domains/DOMAIN_D25_*.md) |
| D26 | Employee Feedback Management | 6 | Employee feedback collection and tracking system | Business | [DOMAIN_D26](docs/domains/DOMAIN_D26_*.md) |
| D27 | File Sharing for Contractor Permissions | 3 | Contractor permission profile-based file sharing system | Operations | [DOMAIN_D27](docs/domains/DOMAIN_D27_*.md) |
| D28 | File Sharing for Partner Company Permissions | 3 | Partner company permission profile-based file sharing system | Operations | [DOMAIN_D28](docs/domains/DOMAIN_D28_*.md) |
| D29 | File Sharing for TongPlace Permissions | 4 | TongPlace permission profile-based file sharing system | Operations | [DOMAIN_D29](docs/domains/DOMAIN_D29_*.md) |
| D30 | Job Title & Occupation Management | 9 | Construction industry job title/occupation integrated management system | Support | [DOMAIN_D30](docs/domains/DOMAIN_D30_*.md) |
| D31 | Real-time Communication & WebSocket Management | 14 | Real-time messaging, emergency response, location tracking WebSocket system | Core | [DOMAIN_D31](docs/domains/DOMAIN_D31_*.md) |
| D32 | Calendar & Holiday Management | 5 | National holiday management and Google Calendar integration system | Support | [DOMAIN_D32](docs/domains/DOMAIN_D32_*.md) |
| D33 | Organization Resource Quota Management | 4 | Organization resource quota management and subscription plan integration system | Operations | [DOMAIN_D33](docs/domains/DOMAIN_D33_*.md) |
| D34 | Payment Processing System | 61 | Comprehensive payment processing system with Toss Payments integration, subscription billing, and payment lifecycle management | Business | [DOMAIN_D34](docs/domains/DOMAIN_D34_*.md) |
| D35 | Permission Management System | 4 | Central permission orchestration system managing access control across all organizational entities | Core | [DOMAIN_D35](docs/domains/DOMAIN_D35_*.md) |
| D36 | Quota Template Management | 3 | Template-based quota configuration system for subscription plans and organization types | Operations | [DOMAIN_D36](docs/domains/DOMAIN_D36_*.md) |
| D37 | Referral Code Management | 6 | Business growth and marketing referral code system with generation, distribution, and tracking | Business | [DOMAIN_D37](docs/domains/DOMAIN_D37_*.md) |
| D38 | Risk Categories & Safety Management | 6 | Hierarchical risk assessment framework with 4-tier categorization system (Meta, Contractor, TongPlace levels) | Business | [DOMAIN_D38](docs/domains/DOMAIN_D38_*.md) |
| D39 | Safety Education Management | 10 | Comprehensive safety education system with multi-organizational support, template-based content, participation tracking, and compliance monitoring | Business | [DOMAIN_D39](docs/domains/DOMAIN_D39_*.md) |
| D40 | Background Job Processing System | 3 | Comprehensive background job processing system using BullMQ for async operations, payment processing, attendance management, FCM notifications, and queue monitoring | Core | [DOMAIN_D40](docs/domains/DOMAIN_D40_*.md) |
| D41 | Subscribe Plan Atomic Quota Management | 4 | Granular quota management for subscription plans with atomic quota definitions, relationship mappings, and subscription tier configurations | Operations | [DOMAIN_D41](docs/domains/DOMAIN_D41_*.md) |
| D42 | Subscription Plan Management | 8 | Comprehensive subscription plan management system with pricing, duration, quota integration, and payment processing support | Business | [DOMAIN_D42](docs/domains/DOMAIN_D42_*.md) |
| D43 | Comprehensive Attendance Management System | 34 | Multi-level attendance tracking and statistics including team-based attendance, TongPlace attendance counting, attendance information management, team performance analytics, and comprehensive permission profiles | Business | [DOMAIN_D43](docs/domains/DOMAIN_D43_*.md) |
| D44 | TongPlace Permission Profile Management | 13 | Comprehensive user profile management at TongPlace level with file handling, multi-organizational support, health and safety integration, and complex search capabilities | Business | [DOMAIN_D44](docs/domains/DOMAIN_D44_*.md) |

## Quick Domain Reference
**Core Domains**: Infrastructure (D01, D02), Application Core (D04, D05, D06, D07, D08), Real-time Communication (D31), Permission Management (D35), Background Job Processing (D40)  
**Business Domains**: User Management (D09), Communication (D10), Approval Workflows (D11), Safety & Incident (D13), Attendance (D14, D15, D17, D43), Contractor Management (D16, D18, D19, D20, D21), Partner Management (D22), Workplace Management (D23), Document Management (D24), Emergency Response (D25), Employee Feedback (D26), Payment Processing (D34), Referral Code Management (D37), Risk Categories & Safety Management (D38), Safety Education Management (D39), Subscription Plan Management (D42), TongPlace Permission Profile Management (D44)  
**Operations Domains**: Resource Management (D12), File Sharing (D27, D28, D29), Organization Quotas (D33), Quota Template Management (D36), Subscribe Plan Atomic Quota Management (D41)  
**Support Domains**: Project Management (D03), Job Title Management (D30), Calendar Management (D32)

## Navigation Notes
- Each domain has detailed specifications in individual documents with comprehensive component analysis
- File index provides direct access to all project files with preserved cross-references
- Domain documents include business context, technical architecture, and development guidelines

## 🔗 Quick Navigation Links
- **Complete File Index**: → See [SYSTEM_NAVIGATOR_INDEX.md](SYSTEM_NAVIGATOR_INDEX.md) for detailed file listings (447 entries)
- **Domain Documents**: All domains have dedicated documentation in `docs/domains/` directory
- **Cross-References**: File relationships and dependencies preserved in index

## 🤖 AI Update Instructions
When modifying this document:
1. **Always check the companion document** [SYSTEM_NAVIGATOR_INDEX.md](SYSTEM_NAVIGATOR_INDEX.md) for related changes
2. **Update cross-references** if domain/file counts change  
3. **Sync timestamps** in both documents (Last Sync field)
4. **Verify consistency** between overview statistics and index contents
5. **Update related domain mappings** in both files

**Companion Document**: [SYSTEM_NAVIGATOR_INDEX.md](SYSTEM_NAVIGATOR_INDEX.md) - Always review when making changes

## 📊 Statistics Validation
- **Total Files**: 447 (must match index entries)
- **Total Domains**: 44 (D01-D44)
- **File Distribution**: Infrastructure (22), Core (78), Business (287), Operations (22), Support (15)
- **Documentation Coverage**: 100% analyzed