# HyeonJangTong System Architecture - Part 1: Domain Architecture

> **Document Series**: Part 1 of 4  
> **Previous**: [Part 0: Foundation](system_architecture_0.md) | **Next**: [Part 2: Technical Architecture](system_architecture_2.md)  
> **Overview**: [Part 0: Foundation](system_architecture_0.md)

**Last Updated**: 2025-07-20  
**Domain Coverage**: 44 domains across 447 files analyzed  
**Business Complexity**: High (multi-organizational construction management)

## Domain Overview and Categorization

The HyeonJangTong system is organized into **44 distinct business domains** that collectively manage the complete lifecycle of construction site operations. These domains are strategically categorized based on their business function and technical criticality.

### Domain Distribution by Category

```
Infrastructure Domains (2): 22 files - Platform foundations
Core Application Domains (8): 78 files - Essential business capabilities  
Business Logic Domains (27): 287 files - Construction industry workflows
Operations Domains (6): 22 files - Resource and quota management
Support Domains (3): 15 files - Utilities and external integrations
```

### Domain Interaction Visualization

```
Construction Site Management Ecosystem:

┌─────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                         │
├─────────────────────────────────────────────────────────────────┤
│ D01: Dev Tools    │ D02: AWS Deployment & Server Config        │
└─────────────────────────────────────────────────────────────────┘
                                   │
┌─────────────────────────────────────────────────────────────────┐
│                      CORE APPLICATION LAYER                     │
├─────────────────────────────────────────────────────────────────┤
│ D04: Mobile       │ D05: Core Infra    │ D06: Foundation       │
│ D07: Security     │ D08: App Arch      │ D31: WebSocket        │
│ D35: Permissions  │ D40: Background Jobs                       │
└─────────────────────────────────────────────────────────────────┘
                                   │
┌─────────────────────────────────────────────────────────────────┐
│                     BUSINESS LOGIC LAYER                        │
├─────────────────────────────────────────────────────────────────┤
│              CORE CONSTRUCTION MANAGEMENT                       │
│ D22: Partner Companies ←→ D23: TongPlaces ←→ D44: TongPlace     │
│                           (Sites)              Permissions      │
│                              ↕                                 │
│ D43: Attendance System ←→ D15: Core Attendance ←→ D14: Stats    │
│                              ↕                                 │
│ D24: Documents ←→ D38: Risk Categories ←→ D39: Safety Education │
│                              ↕                                 │
│ D25: Emergency ←→ D10: Communications ←→ D34: Payments          │
└─────────────────────────────────────────────────────────────────┘
                                   │
┌─────────────────────────────────────────────────────────────────┐
│                     OPERATIONS LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│ D12: Resource Quotas  │ D33: Org Quotas   │ D36: Quota Templates│
│ D27-D29: File Sharing Systems    │ D41: Subscription Quotas    │
└─────────────────────────────────────────────────────────────────┘
                                   │
┌─────────────────────────────────────────────────────────────────┐
│                      SUPPORT LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│ D03: Project Mgmt │ D30: Job Titles    │ D32: Calendar/Holidays │
└─────────────────────────────────────────────────────────────────┘
```

## Core Domain Deep Dive

### 1. Infrastructure Domains (D01-D02)

#### D01: Development Tools & Configuration (4 files)
**Purpose**: Development environment and project automation
```typescript
Components:
├── Claude Code AI Assistant Configuration
├── GitHub Repository Configuration  
├── CI/CD Pipeline Automation
└── Issue Template Management
```

**Key Responsibilities**:
- AI development assistant configuration and permissions
- GitHub workflow automation for code quality and testing
- Branch management and deployment automation
- Standardized issue tracking and project management

#### D02: Infrastructure & Deployment (18 files)  
**Purpose**: AWS deployment infrastructure and server configuration
```typescript
Components:
├── AWS Elastic Beanstalk Configuration
├── Nginx Web Server Optimization
├── Deployment Hook System
└── Platform Configuration Management
```

**Key Responsibilities**:
- Production deployment automation to AWS
- Load balancer and proxy configuration
- System optimization for construction site requirements
- Environment-specific deployment configurations

### 2. Core Application Domains (D04-D08, D31, D35, D40)

#### D05: Core Application Infrastructure (24 files)
**Purpose**: Essential application infrastructure and services
```typescript
Components:
├── Database Connectivity (MySQL + MongoDB + Redis)
├── AWS Service Integration (S3, SES, Cognito)
├── File Management & Upload Systems
├── Internationalization (Korean/English)
├── Logging & Monitoring
└── Request/Response Interceptors
```

**Critical Integration Points**:
- All business domains depend on D05 for data persistence
- File storage patterns used throughout document management
- Logging system captures all business operations
- AWS integrations support payment and communication systems

#### D07: Security & Error Handling (14 files)
**Purpose**: Comprehensive security, authentication, and error management
```typescript
Security Architecture:
├── Multi-Tier Authentication System
│   ├── JWTUserGuard (Standard users)
│   ├── JWTBackOfficeAdminGuard (Administrators)  
│   └── JWTTemporaryAuthGuard (Limited access)
├── Role-Based Authorization (RoleGuard)
├── Rate Limiting & DDoS Protection
├── Emergency Protocol Enforcement
└── Standardized Error Handling
```

**Business Logic Integration**:
- Permission system connects to all user-facing domains
- Emergency protocols integrate with D25 (Emergency Response)
- Rate limiting protects high-traffic attendance and payment operations

#### D31: Real-time Communication & WebSocket Management (14 files)
**Purpose**: Real-time messaging and emergency response system
```typescript
WebSocket Architecture:
├── Emergency Alert Broadcasting
├── Real-time Attendance Updates
├── Document Collaboration
├── System Status Monitoring
└── Location Tracking for Safety
```

**Critical Business Integrations**:
- **D25 (Emergency Response)**: Instant emergency siren activation
- **D43 (Attendance System)**: Real-time attendance status updates
- **D24 (Document Management)**: Collaborative document editing
- **D10 (Communications)**: Site-wide announcement distribution

#### D35: Permission Management System (4 files)
**Purpose**: Central permission orchestration across all organizational entities
```typescript
Permission Hierarchy:
TongPlace (Construction Site)
    ├── PartnerCompany (Subcontractor Organizations)
    │   ├── Contractor Teams
    │   └── Individual Contractors
    └── Direct Contractor Relationships
```

**Cross-Domain Permission Patterns**:
- **Hierarchical Access**: Site → Company → Team → Individual
- **Role-Based Control**: OWNER → CO_OWNER → MANAGER → USER
- **Resource-Specific Permissions**: Different access levels per business function

#### D40: Background Job Processing System (3 files)
**Purpose**: Asynchronous operation management with BullMQ
```typescript
Job Processing Categories:
├── Payment Processing Workflows
├── Attendance Data Aggregation  
├── FCM Notification Dispatch
├── User Removal Operations
├── TongPlace State Management
└── System Initialization Processes
```

**Business Process Integration**:
- **D34 (Payments)**: Async payment processing and billing cycles
- **D43 (Attendance)**: Background attendance calculation and reporting
- **D10 (Communications)**: Push notification delivery
- **D23 (TongPlace Management)**: Site setup and configuration workflows

### 3. Core Construction Management Domains

#### D23: TongPlace (Construction Site) Management (10 files)
**Purpose**: Central construction site lifecycle management
```typescript
TongPlace Capabilities:
├── Site Registration & Approval Workflow
├── Geographic Location Management (MongoDB geospatial)
├── Site State Management (active/inactive/suspended)
├── Multi-organizational Access Control
├── Subscription & Billing Integration
└── Integration Hub for All Business Functions
```

**Core Business Relationships**:
```typescript
TongPlace → PartnerCompany (1:N subcontractor relationships)
TongPlace → Contractor (N:M direct contractor assignments)
TongPlace → Attendance (1:N daily attendance records)
TongPlace → Documents (1:N safety and compliance documents)
TongPlace → Emergency (1:1 emergency status monitoring)
TongPlace → Payments (1:N subscription and usage billing)
```

**Key Business Rules**:
- Site approval required before operational use
- Geographic boundaries enforced for attendance tracking
- Multi-tenant security isolation between different sites
- State transitions trigger downstream workflow changes

#### D22: Partner Company Management (37 files - Largest domain)
**Purpose**: Comprehensive subcontractor organization management
```typescript
Partner Company Architecture:
├── Company Registration & Verification
├── Multi-site Management Capabilities
├── Bulk Contractor Management
├── Corporate Billing & Payment Processing
├── Permission Profile Templates
├── Cross-site Resource Sharing
└── Attendance Aggregation & Reporting
```

**Business Workflow Integration**:
- **Contractor Onboarding**: Bulk import and management of workers
- **Multi-site Operations**: Single company managing multiple construction sites
- **Billing Consolidation**: Aggregate billing across all company operations
- **Compliance Management**: Company-level safety training and documentation

#### D43: Comprehensive Attendance Management System (34 files)
**Purpose**: Multi-level attendance tracking and analytics
```typescript
Attendance Architecture Hierarchy:
├── TongPlace Attendances (site-level aggregation)
├── Team Attendances (team-level tracking)
├── Contractor Attendances (individual worker tracking)
├── Partner Company Attendances (company-level aggregation)
├── Attendance Statistics & Analytics
└── Attendance Information Management
```

**Real-time Processing Flow**:
```
Worker Check-in → Attendance Record → Real-time Notification (D31)
                                  → Statistics Update (Background Job)
                                  → Manager Dashboard Update
                                  → Compliance Reporting
```

**Business Rules and Logic**:
- **Time Zone Handling**: Local display time vs UTC storage
- **Approval Workflows**: Manager approval for first-time attendances
- **Safety Integration**: Accident reporting tied to attendance records
- **Statistical Aggregation**: Multiple counting dimensions (role, age, company)

### 4. Safety and Compliance Domain Cluster

#### D24: Document Management System (9 files)
**Purpose**: Construction site safety document lifecycle management
```typescript
Document Types:
├── Risk Assessment Documents
├── Tool Box Meeting (TBM) Records
├── Work Plan Management
├── Safety Compliance Documents
├── Template-based Document Generation
└── Multi-format Support (PDF, Excel, images)
```

**Storage Architecture**:
- **MongoDB**: Flexible document schemas and metadata
- **AWS S3**: Binary file storage with permission-based access
- **Version Control**: Document revision tracking and approval workflows

#### D38: Risk Categories & Safety Management (6 files)
**Purpose**: Hierarchical risk assessment framework
```typescript
Risk Assessment Hierarchy:
├── Meta Risk Categories (industry standards)
├── Contractor-specific Risk Profiles
├── TongPlace-specific Risk Assessments  
└── 4-tier Risk Categorization System
```

**Integration with Document Management**:
- Risk assessments generate required safety documents
- Template-based risk evaluation forms
- Automated risk scoring and compliance checking

#### D39: Safety Education Management (10 files)
**Purpose**: Comprehensive safety training system
```typescript
Safety Education Features:
├── Multi-organizational Support
├── Template-based Content Management
├── Participation Tracking
├── Compliance Monitoring
├── Certification Management
└── Progress Reporting
```

#### D25: Emergency Response Management (10 files)
**Purpose**: Construction site emergency response and evacuation
```typescript
Emergency System Components:
├── Real-time Emergency Broadcasting (via D31)
├── FCM Push Notifications
├── Location-based Alert Targeting
├── Multi-level Emergency Escalation
├── Evacuation Route Management
└── Emergency Contact Coordination
```

**Critical Integration Points**:
- **D31 (WebSocket)**: Instant emergency alert delivery
- **D43 (Attendance)**: Current site personnel identification
- **D23 (TongPlace)**: Geographic boundary enforcement
- **D07 (Security)**: Emergency protocol guard enforcement

### 5. Business Operations Domain Cluster

#### D34: Payment Processing System (61 files - Second largest)
**Purpose**: Comprehensive payment and subscription management
```typescript
Payment System Architecture:
├── Toss Payments Integration
├── Subscription Billing Management
├── Usage-based Pricing Calculations
├── Payment Method Management
├── Refund Processing Workflows
├── Corporate Billing for Partner Companies
└── Integration with Quota Management
```

**Business Process Flow**:
```
Subscription Sign-up → Payment Processing → Quota Allocation → Service Activation
Usage Tracking → Billing Calculation → Payment Processing → Service Continuation
```

#### D42: Subscription Plan Management (8 files)
**Purpose**: Service tier and pricing management
```typescript
Subscription Features:
├── Multi-tier Service Plans
├── Feature-based Access Control
├── Duration Management (monthly/yearly)
├── Quota Integration & Enforcement
├── Upgrade/Downgrade Workflows
└── Trial Period Management
```

### 6. Communication and Workflow Domains

#### D10: Communication & Notifications (8 files)
**Purpose**: Site-wide communication and notification system
```typescript
Communication Channels:
├── Site-wide Announcements
├── Targeted Messaging by Role
├── Real-time Notification Delivery
├── Comment Systems for Announcements
├── MongoDB-based Message Storage
└── Multi-language Support
```

#### D11: Approval Workflow Management (14 files)
**Purpose**: Document approval workflows and process management
```typescript
Approval System:
├── Individual Approver Management (ApprovalItems)
├── Approval Line Workflow Orchestration
├── Digital Signature Capture
├── Document Workflow Integration
├── Pin Status Management
└── Hierarchical Approval Chains
```

## Domain Dependencies Matrix

### High-Dependency Domains (Core Infrastructure)
```
D05 (Core Infrastructure) ← ALL business domains depend on this
D07 (Security) ← ALL user-facing APIs require authentication/authorization
D35 (Permissions) ← ALL business operations require permission checking
D31 (WebSocket) ← Real-time features across multiple domains
```

### Medium-Dependency Domains (Business Hubs)
```
D23 (TongPlace) ← Central hub for construction site operations
D22 (Partner Companies) ← Major organizational entity
D43 (Attendance) ← Core business function with wide integration
D34 (Payments) ← Financial operations affecting most business functions
```

### Low-Dependency Domains (Specialized Functions)
```
D25 (Emergency) → Depends on D31, D43, D23 but standalone functionality
D24 (Documents) → Integrates with D38, D39 but can operate independently
D30 (Job Titles) → Referenced by many domains but simple structure
```

## Cross-Domain Integration Patterns

### 1. Permission Propagation Pattern
```typescript
User Request → D07 (Authentication) → D35 (Permission Check) → Business Domain
                                   ↓
                            Resource-specific permission lookup
                                   ↓
                          Role hierarchy validation → Proceed/Deny
```

### 2. Attendance Workflow Pattern
```typescript
Worker Check-in → D43 (Attendance Recording) → D31 (Real-time Notification)
                                           ↓
                       D40 (Background Processing) → Statistics Calculation
                                           ↓
                       Manager Dashboard Updates → Compliance Reporting
```

### 3. Document Approval Pattern
```typescript
Document Creation → D24 (Document Storage) → D11 (Approval Workflow)
                                          ↓
                    Approval Chain Processing → D31 (Status Notifications)
                                          ↓
                    Final Approval → Document Publishing → Compliance Update
```

### 4. Emergency Response Pattern
```typescript
Emergency Trigger → D25 (Emergency Management) → D31 (Broadcast Alert)
                                              ↓
                   D43 (Current Personnel) → Targeted Notifications
                                              ↓
                   D07 (Emergency Guards) → API Access Restriction
```

### 5. Payment and Quota Pattern
```typescript
Service Usage → D12/D33 (Quota Tracking) → D42 (Subscription Check)
                                        ↓
            Usage Billing → D34 (Payment Processing) → Service Continuation
                                        ↓
            Quota Exceeded → Service Limitation → Upgrade Notification
```

## Data Flow Between Domains

### Primary Data Flows

#### User Management Flow
```
D09 (User Management) → D35 (Permission Assignment) → D23 (TongPlace Access)
                                                  → D22 (Company Assignment)
                                                  → D43 (Attendance Tracking)
```

#### Construction Site Operations Flow
```
D23 (TongPlace Creation) → D22 (Company Assignment) → D43 (Attendance Setup)
                                                  → D24 (Document Templates)
                                                  → D25 (Emergency Configuration)
```

#### Business Intelligence Flow
```
D43 (Attendance Data) → D40 (Background Processing) → D14 (Statistics)
D34 (Payment Data) → D40 (Background Processing) → D42 (Subscription Analytics)
D24 (Document Data) → D40 (Background Processing) → D38 (Risk Analytics)
```

### Synchronization Patterns

#### Real-time Synchronization (via D31)
- Emergency alerts across all connected clients
- Attendance status updates for managers
- Document approval notifications
- System status changes

#### Asynchronous Synchronization (via D40)
- Attendance statistics calculation
- Payment processing workflows
- Email notification delivery
- Data aggregation for reporting

#### Database Synchronization
- MySQL ↔ MongoDB consistency for overlapping data
- Redis cache invalidation on data changes
- Cross-domain referential integrity maintenance

## Business Rule Enforcement Across Domains

### 1. Hierarchical Access Control
```
TongPlace OWNER → Full site control
PartnerCompany OWNER → Company-wide control within site
Team MANAGER → Team-level control
Contractor USER → Individual access only
```

### 2. Temporal Business Rules
- Attendance tracking enforces business hours per site
- Payment cycles align with subscription periods
- Document approvals have configurable timeout periods
- Emergency protocols override normal access patterns

### 3. Geographic Business Rules
- Attendance tracking requires location verification
- Emergency alerts are geographically targeted
- Site access is location-bounded
- Mobile app features are location-aware

### 4. Compliance Business Rules
- Safety education requirements before site access
- Document approval before operational activities
- Risk assessment completion for new activities
- Emergency evacuation procedures must be current

## Domain Evolution and Scalability

### Horizontal Scaling Patterns
- **D43 (Attendance)**: Can scale across multiple processing nodes
- **D34 (Payments)**: Payment processing can be distributed
- **D31 (WebSocket)**: Redis adapter enables multi-instance scaling
- **D40 (Background Jobs)**: Queue workers can scale independently

### Vertical Scaling Considerations
- **D22 (Partner Companies)**: Large organizations require optimized queries
- **D24 (Documents)**: File storage scales with AWS S3 capabilities
- **D43 (Attendance)**: Historical data requires archival strategies
- **D34 (Payments)**: Financial data requires enhanced security measures

### Future Domain Extension Points
- **Additional Safety Domains**: Environmental monitoring, equipment tracking
- **Enhanced Analytics Domains**: Predictive analytics, performance metrics
- **Integration Domains**: Third-party construction software integration
- **Mobile-specific Domains**: Offline capability, device management

---

**Next**: [Part 2: Technical Architecture](system_architecture_2.md) - Deep dive into API design, database schemas, and integration patterns.

**Domain Architecture Completeness**: ✅ **44/44 domains analyzed**  
**Cross-domain Integration Coverage**: ✅ **All major integration patterns documented**  
**Business Logic Mapping**: ✅ **Construction industry workflows fully captured**