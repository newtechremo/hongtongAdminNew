# HongTong API Entity Relationship Diagrams

## Core Entity Relationships

### 1. User-Centric Organizational Hierarchy

```mermaid
graph TB
    User[User<br/>- phone: string<br/>- isAdmin: boolean<br/>- adminRole: string]
    
    Profile[Profile<br/>- name: string<br/>- birthDay: Date<br/>- health data<br/>- emergency contacts]
    
    Contractor[Contractor<br/>- name: string<br/>- businessRegisterNumber<br/>- allowState<br/>- initializationState]
    
    PartnerCompany[PartnerCompany<br/>- name: string<br/>- businessRegisterNumber<br/>- allowState]
    
    TongPlace[TongPlace<br/>- name: string<br/>- state: TongPlaceState<br/>- constructionDates<br/>- coordinates]
    
    Team[Team<br/>- name: string<br/>- allowState<br/>- default: boolean]
    
    %% Core relationships
    User ||--|| Profile : "owns"
    User ||--|| Contractor : "owns"
    User ||--o{ PartnerCompany : "owns"
    User ||--o{ TongPlace : "owns"
    User ||--o{ Team : "owns"
    
    %% Business relationships
    Contractor ||--o{ TongPlace : "operates"
    Contractor ||--o{ PartnerCompany : "manages"
    TongPlace ||--o{ PartnerCompany : "collaborates"
```

### 2. Permission System Architecture

```mermaid
graph TB
    User[User]
    
    %% Permission Entities
    TongPlacePermission[TongPlacePermission<br/>- state: PERMISSION_STATE<br/>- role: TRole]
    ContractorPermission[ContractorPermission<br/>- state: PERMISSION_STATE<br/>- role: TRole]
    PartnerCompanyPermission[PartnerCompanyPermission<br/>- state: PERMISSION_STATE<br/>- role: TRole]
    TeamPermission[TeamPermission<br/>- state: PERMISSION_STATE<br/>- role: TRole]
    
    %% Permission Profiles
    TongPlaceProfile[TongPlacePermissionProfile<br/>- personal details<br/>- health profile<br/>- emergency contacts]
    ContractorProfile[ContractorPermissionProfile<br/>- personal details<br/>- health profile<br/>- emergency contacts]
    PartnerCompanyProfile[PartnerCompanyPermissionProfile<br/>- personal details<br/>- health profile<br/>- emergency contacts]
    TeamProfile[TeamPermissionProfile<br/>- personal details<br/>- health profile<br/>- emergency contacts]
    
    %% Organizations
    TongPlace[TongPlace]
    Contractor[Contractor]
    PartnerCompany[PartnerCompany]
    Team[Team]
    
    JobTitle[JobTitle<br/>- position: string<br/>- occupation: string<br/>- category: JOB_TITLE_CATEGORY]
    
    %% Permission relationships
    User ||--o{ TongPlacePermission : "has permissions"
    User ||--o{ ContractorPermission : "has permissions"
    User ||--o{ PartnerCompanyPermission : "has permissions"
    User ||--o{ TeamPermission : "has permissions"
    
    %% Profile relationships
    User ||--o{ TongPlaceProfile : "has profiles"
    User ||--o{ ContractorProfile : "has profiles"
    User ||--o{ PartnerCompanyProfile : "has profiles"
    User ||--o{ TeamProfile : "has profiles"
    
    %% Organization relationships
    TongPlace ||--o{ TongPlacePermission : "grants permissions"
    Contractor ||--o{ ContractorPermission : "grants permissions"
    PartnerCompany ||--o{ PartnerCompanyPermission : "grants permissions"
    Team ||--o{ TeamPermission : "grants permissions"
    
    %% Job title relationships
    JobTitle ||--o{ TongPlacePermission : "defines role"
    JobTitle ||--o{ ContractorPermission : "defines role"
    JobTitle ||--o{ PartnerCompanyPermission : "defines role"
    JobTitle ||--o{ TeamPermission : "defines role"
    
    %% Profile-organization relationships
    TongPlace ||--o{ TongPlaceProfile : "contains profiles"
    Contractor ||--o{ ContractorProfile : "contains profiles"
    PartnerCompany ||--o{ PartnerCompanyProfile : "contains profiles"
    Team ||--o{ TeamProfile : "contains profiles"
```

### 3. Attendance Tracking System

```mermaid
graph TB
    User[User]
    
    %% Attendance Entities
    TongPlaceAttendance[TongPlaceAttendance<br/>- attendanceDateLocal: Date<br/>- attendanceTime: timestamp<br/>- leaveWorkTime: timestamp<br/>- attendanceApproved: boolean<br/>- isFirstAttendance: boolean<br/>- affiliatedCompanyType]
    
    ContractorAttendance[ContractorAttendance<br/>- attendanceDateLocal: Date<br/>- attendanceTime: timestamp<br/>- leaveWorkTime: timestamp<br/>- attendanceApproved: boolean<br/>- isFirstAttendance: boolean]
    
    PartnerCompanyAttendance[PartnerCompanyAttendance<br/>- attendanceDateLocal: Date<br/>- attendanceTime: timestamp<br/>- leaveWorkTime: timestamp<br/>- attendanceApproved: boolean<br/>- isFirstAttendance: boolean]
    
    TeamAttendance[TeamAttendance<br/>- attendanceDateLocal: Date<br/>- attendanceTime: timestamp<br/>- leaveWorkTime: timestamp<br/>- attendanceApproved: boolean<br/>- isFirstAttendance: boolean]
    
    %% Info Entities
    TongPlaceAttendanceInfo[TongPlaceAttendanceInfo<br/>- firstAttendanceTime<br/>- lastAttendanceTime<br/>- attendanceApproved<br/>- isFirstAttendance]
    
    %% Count Entities
    TongPlaceAttendanceCount[TongPlaceAttendanceCount<br/>- targetDay: Date<br/>- counting: number<br/>- administratorCounting<br/>- commonMemberCounting<br/>- elderly*Counting<br/>- leaveWork*Counting<br/>- *AccidentCounting]
    
    %% Supporting Entities
    AttendanceAccident[AttendanceAccident<br/>- accidentType<br/>- accidentDescription<br/>- reportTime]
    
    JobTitle[JobTitle]
    Team[Team]
    
    %% Organizations
    TongPlace[TongPlace]
    Contractor[Contractor]
    PartnerCompany[PartnerCompany]
    
    %% User relationships
    User ||--o{ TongPlaceAttendance : "attends"
    User ||--o{ ContractorAttendance : "attends"
    User ||--o{ PartnerCompanyAttendance : "attends"
    User ||--o{ TeamAttendance : "attends"
    
    %% Organization relationships
    TongPlace ||--o{ TongPlaceAttendance : "tracks attendance"
    Contractor ||--o{ ContractorAttendance : "tracks attendance"
    PartnerCompany ||--o{ PartnerCompanyAttendance : "tracks attendance"
    Team ||--o{ TeamAttendance : "tracks attendance"
    
    %% Info relationships
    TongPlace ||--o{ TongPlaceAttendanceInfo : "summarizes"
    TongPlace ||--o{ TongPlaceAttendanceCount : "counts daily"
    
    %% Supporting relationships
    TongPlaceAttendance ||--|| AttendanceAccident : "may have accident"
    TongPlaceAttendance }o--|| JobTitle : "has job title"
    TongPlaceAttendance }o--|| Team : "belongs to team"
```

### 4. Document Management (MongoDB)

```mermaid
graph TB
    %% MySQL Entities (referenced in MongoDB)
    User[User - MySQL<br/>- phone<br/>- profile data]
    TongPlace[TongPlace - MySQL<br/>- construction site details]
    Contractor[Contractor - MySQL<br/>- company details]
    PartnerCompany[PartnerCompany - MySQL<br/>- partner details]
    
    %% MongoDB Document Schemas
    RiskAssessmentDoc[RiskAssessmentDocument<br/>- kind: discriminator<br/>- isSingleTongPlace<br/>- authorName<br/>- startedAt/endedAt<br/>- isApproved]
    
    SafetyEducationDoc[SafetyEducationSchema<br/>- educationCategory<br/>- educationDate<br/>- educationTimes[]<br/>- educationTarget<br/>- educationContent<br/>- isApproved]
    
    AnnouncementDoc[AnnouncementSchema<br/>- title<br/>- content<br/>- targetAudience<br/>- publishDate]
    
    %% Embedded Schemas
    ApprovalLine[ApprovalLine<br/>- approval workflow<br/>- multi-step process<br/>- role-based approval]
    
    ContractorSchema[ContractorSchema<br/>- uuid (reference)<br/>- name<br/>- coordinates (2dsphere)]
    
    TongPlaceSchema[TongPlaceSchema<br/>- uuid (reference)<br/>- name<br/>- location data]
    
    DefaultFile[DefaultFile<br/>- S3 URL<br/>- MIME type<br/>- file metadata]
    
    %% Document Discriminators
    FirstRiskAssessment[FirstRiskAssessmentDocument]
    OccasionalRiskAssessment[OccasionalRiskAssessmentDocument]
    RegularRiskAssessment[RegularRiskAssessmentDocument]
    TBMDocument[TBMDocumentSchema]
    WorkPlanDocument[WorkPlanForVehicleOperationsDocumentSchema]
    MeetingRecordDocument[RiskAssessmentMeetingRecordDocumentSchema]
    
    %% Cross-database relationships (UUID references)
    User -.-> RiskAssessmentDoc : "UUID reference"
    TongPlace -.-> RiskAssessmentDoc : "embedded snapshot"
    Contractor -.-> RiskAssessmentDoc : "embedded snapshot"
    PartnerCompany -.-> RiskAssessmentDoc : "embedded snapshot"
    
    User -.-> SafetyEducationDoc : "UUID reference"
    TongPlace -.-> SafetyEducationDoc : "embedded snapshot"
    Contractor -.-> SafetyEducationDoc : "embedded snapshot"
    
    %% Embedded relationships
    ApprovalLine --o RiskAssessmentDoc : "embedded"
    ApprovalLine --o SafetyEducationDoc : "embedded"
    ContractorSchema --o RiskAssessmentDoc : "embedded"
    TongPlaceSchema --o RiskAssessmentDoc : "embedded"
    DefaultFile --o SafetyEducationDoc : "attachments[]"
    
    %% Document inheritance
    RiskAssessmentDoc ||--|| FirstRiskAssessment : "discriminator"
    RiskAssessmentDoc ||--|| OccasionalRiskAssessment : "discriminator"
    RiskAssessmentDoc ||--|| RegularRiskAssessment : "discriminator"
    RiskAssessmentDoc ||--|| TBMDocument : "discriminator"
    RiskAssessmentDoc ||--|| WorkPlanDocument : "discriminator"
    RiskAssessmentDoc ||--|| MeetingRecordDocument : "discriminator"
```

## Role-Based Access Control (RBAC) Flow

```mermaid
flowchart TD
    A[User Login] --> B{Admin User?}
    B -->|Yes| C[Admin Dashboard]
    B -->|No| D[Check Permissions]
    
    D --> E{Has TongPlace Permission?}
    D --> F{Has Contractor Permission?}
    D --> G{Has Partner Permission?}
    D --> H{Has Team Permission?}
    
    E -->|OWNER/CO_OWNER| I[Full TongPlace Access]
    E -->|MANAGER| J[Limited TongPlace Access]
    E -->|COMMON_MEMBER| K[Basic TongPlace Access]
    
    F -->|OWNER| L[Full Contractor Access]
    F -->|MANAGER| M[Limited Contractor Access]
    F -->|COMMON_MEMBER| N[Basic Contractor Access]
    
    G -->|OWNER| O[Full Partner Access]
    G -->|MANAGER| P[Limited Partner Access]
    G -->|COMMON_MEMBER| Q[Basic Partner Access]
    
    H -->|Team Permissions| R[Team Access Based on Role]
    
    I --> S[Can Create/Modify/Delete]
    J --> T[Can View/Limited Modify]
    K --> U[Can View Own Data]
    L --> S
    M --> T
    N --> U
    O --> S
    P --> T
    Q --> U
    R --> V{Team Role Level}
    
    V -->|High| S
    V -->|Medium| T  
    V -->|Low| U
```

## Database Migration Architecture

```mermaid
graph TB
    A[Migration System] --> B[Resource-Specific DataSources]
    
    B --> C[job-title DataSource]
    B --> D[risk-category DataSource]
    B --> E[safety-education-meta-data DataSource]
    B --> F[subscribe-plan DataSource]
    B --> G[team DataSource]
    
    C --> H[Job Title Templates<br/>- Position hierarchy<br/>- Occupation categories<br/>- Default templates]
    
    D --> I[Risk Category Templates<br/>- Construction risk types<br/>- Safety categories<br/>- Compliance templates]
    
    E --> J[Safety Education Metadata<br/>- Education categories<br/>- Training requirements<br/>- Certification templates]
    
    F --> K[Subscription Plans<br/>- Service quotas<br/>- Feature sets<br/>- Billing templates]
    
    G --> L[Team Templates<br/>- Default team structures<br/>- Role hierarchies<br/>- Permission templates]
    
    %% Template Data Sources
    M[JSON Template Files] --> H
    M --> I
    M --> J
    M --> K
    M --> L
    
    %% Migration Commands
    N[yarn commands] --> O[jobTitle:saveLocal]
    N --> P[team:saveLocal]
    N --> Q[riskCategory:saveLocal]
    N --> R[subscribePlan:saveLocal]
    N --> S[safetyEducation:saveLocal]
    
    O --> C
    P --> G
    Q --> D
    R --> F
    S --> E
```

## Data Flow Architecture

```mermaid
sequenceDiagram
    participant App as Mobile App
    participant API as NestJS API
    participant MySQL as MySQL Database
    participant MongoDB as MongoDB
    participant S3 as AWS S3
    participant FCM as Firebase FCM
    
    Note over App,FCM: User Attendance Flow
    App->>API: Submit Attendance (GPS + Timestamp)
    API->>MySQL: Create TongPlaceAttendance
    API->>MySQL: Update AttendanceCount Statistics
    API->>FCM: Send Notification to Managers
    
    Note over App,FCM: Document Creation Flow
    App->>API: Create Risk Assessment Document
    API->>S3: Upload Attachments
    API->>MongoDB: Store Document with S3 URLs
    API->>MySQL: Update ApprovalLine Status
    API->>FCM: Notify Approval Chain
    
    Note over App,FCM: Permission Grant Flow
    App->>API: Request TongPlace Access
    API->>MySQL: Create Permission (REQUESTED state)
    API->>FCM: Notify TongPlace Owner
    API->>MySQL: Owner Approves (ALLOWED state)
    API->>MySQL: Create PermissionProfile
    API->>FCM: Notify User of Approval
    
    Note over App,FCM: Cross-Database Sync
    API->>MySQL: Update TongPlace Details
    API->>MongoDB: Update Embedded TongPlace Snapshots
    Note right of MongoDB: Eventually Consistent
```

This ERD documentation provides visual representations of the complex relationships within the HongTong API database architecture, complementing the comprehensive schema documentation.