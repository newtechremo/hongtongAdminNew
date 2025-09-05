# System Architecture Analysis - Part 1: Domain Architecture

> **Document Series**: Part 1 of TBD  
> **Previous**: [system_architecture_0.md](system_architecture_0.md) | **Next**: [system_architecture_2.md](system_architecture_2.md)  
> **Overview**: [system_architecture_0.md](system_architecture_0.md)  
> **Last Updated**: 2025-07-20  
> **Analysis Coverage**: 40% of total files analyzed (180/447 files)

## Domain Architecture Overview

HyeonJangTong implements a sophisticated domain-driven architecture with clear separation between business concerns. The system orchestrates complex construction site management workflows through interconnected business domains, each with specialized responsibilities and well-defined boundaries.

### Business Domain Hierarchy

```
HyeonJangTong Construction Management Platform
├── Core Identity Domain (Users, Authentication, Permissions)
├── Organizational Domain (Contractors, Partner Companies, TongPlaces)
├── Workforce Domain (Attendances, Teams, Job Titles)
├── Safety Domain (Documents, Risk Categories, Emergency Response)
├── Operations Domain (Payments, Subscriptions, Quotas)
└── Communication Domain (Announcements, Notifications, Messaging)
```

## Pattern 17: Central Permission Orchestration Pattern

The permission system serves as the central orchestrator for role-based access control across all business domains:

```typescript
// permissions.service.ts:42-58 - Multi-Resource Permission Orchestration
async contractorPermissionAndPermissionProfile(
  createContractorPermissionDto: CreateContractorPermissionDto,
) {
  // Orchestrates both permission creation and profile setup
  // Handles soft delete recovery with state reset
  // Coordinates with contractor-specific business rules
}

async partnerCompanyPermissionAndPermissionProfile(
  createPartnerCompanyPermissionDto: CreatePartnerCompanyPermissionDto,
) {
  // Company-level permission orchestration
  // Integration with company-specific workflows
}

async tongPlacePermissionAndPermissionProfile(
  createTongPlacePermissionDto: CreateTongPlacePermissionDto,
) {
  // Site-level permission management
  // TongPlace-specific business rule enforcement
}
```

**Orchestration Capabilities:**
- **Multi-Level Resource Management**: Contractors, Companies, Sites, Teams
- **Permission State Lifecycle**: REQUESTED → ALLOWED → DISALLOWED with recovery
- **Profile Synchronization**: Automatic profile state updates with permission changes
- **Business Rule Enforcement**: Different validation per resource type

## Pattern 18: User State Machine Pattern

The user management system implements a comprehensive state machine for user lifecycle:

```typescript
// users/entities/users.entity.ts:85-91 - User State Progression
export enum USER_STATE {
  NEED_PASSWORD_SET = 'NEED_PASSWORD_SET',                    // Initial registration
  ACCOUNT_INITIALIZED = 'ACCOUNT_INITIALIZED',                // Password configured  
  PROFILE_SETTING_INITIALIZED = 'PROFILE_SETTING_INITIALIZED', // Profile created
  PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE = 'PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE', // Profile with attendance
  TERMS_OF_SERVICE_AGREEMENT = 'TERMS_OF_SERVICE_AGREEMENT',  // Legal consent
  TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE = 'TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE', // Legal consent with attendance
  SIGNATURE_INITIALIZED_AND_COMPLETED = 'SIGNATURE_INITIALIZED_AND_COMPLETED', // Fully onboarded
  REMOVED = 'REMOVED'                                         // Soft deleted
}
```

**State Transition Business Rules:**
```typescript
// users.service.ts:89-103 - Token Payload Generation
async userTokenPayload(userUUID: string): Promise<Record<string, Record<string, Array<USER_TYPE>>>> {
  // Aggregates permissions from all resource types
  // Creates hierarchical permission structure: { ResourceType: { ResourceUUID: [Roles] } }
  // Used for JWT token generation with complete permission context
  
  const result = {};
  for (const permission of permissions) {
    const resourceType = permission.constructor.name.replace('Permission', '');
    if (!result[resourceType]) result[resourceType] = {};
    if (!result[resourceType][permission.resourceUUID]) {
      result[resourceType][permission.resourceUUID] = [];
    }
    result[resourceType][permission.resourceUUID].push(permission.role);
  }
  return result;
}
```

**Multi-Device Support Pattern:**
```typescript
// users.entity.ts:70-75 - Cross-Platform Device Management
@Column({ nullable: true })
deviceToken: string;        // Android FCM token

@Column({ nullable: true })  
appleDeviceToken: string;   // iOS APNS token

@Column({ nullable: true })
webDeviceToken: string;     // Web push token
```

## Pattern 19: Resource Ownership Protection Pattern

The system implements strict business rules to prevent data integrity violations:

```typescript
// users.service.ts:196-203 - Owner Protection Logic
async removeUser(removeUserDto: RemoveUserDto) {
  const permissions = await this.permissionsService.findAllUserPermissions(userUUID);
  const ownerPermission = permissions.filter(item => item.role === USER_TYPE.OWNER);
  
  if (ownerPermission.length !== 0) {
    throw new BadRequestException('permission is owner.');
  }
  
  // Safe to remove: user has no ownership responsibilities
  user.state = USER_STATE.REMOVED;
}
```

**Ownership Business Rules:**
- **Owner Protection**: Users with OWNER role cannot be removed
- **Resource Integrity**: Prevents orphaned resources without owners
- **Soft Deletion**: Maintains audit trail while marking as removed
- **Permission Cascade**: Checks all resource types before removal

## Pattern 20: Administrative Separation Pattern

Clear architectural separation between regular users and administrative functions:

```typescript
// admin-profiles.service.ts:25-40 - Admin Profile Management
async createAdminProfile(createAdminProfileDto: CreateAdminProfileDto) {
  // Separate entity hierarchy for administrative accounts
  // Independent permission system from regular users
  // Specialized workflows for admin operations
}

// admins.service.ts:89-102 - Analytics Integration
async getDAU(query: DAUQueryDto): Promise<IAnalyticsResponse<IDauAnalyticsData>> {
  // Google Analytics integration for business intelligence
  // Administrative dashboard data aggregation
  // Performance metrics for construction operations
}
```

**Administrative Domain Features:**
- **Sales Manager Profiles**: Marketing and referral management
- **System Administrator Profiles**: Platform administration and analytics
- **Analytics Integration**: Google Analytics for business intelligence
- **Profile Search**: Keyword-based search with pagination
- **Excel Import/Export**: Template processing for bulk operations

## Pattern 21: Digital Consent Management Pattern

Comprehensive legal document and consent tracking system:

```typescript
// agreements.entity.ts:15-26 - Agreement Structure
export interface IAgreement {
  fileUUID: string;                     // Associated legal document
  userUUID: string;                     // Consenting user
  resource: AttendanceCompanyType;      // Business context (Contractor/Company/Site)
  resourcePermissionProfileUUID: string; // Permission context link
  type: FileEnumType;                   // Document classification
  agreementJson: string;                // Structured consent data
}
```

**Consent Management Features:**
```typescript
// agreements.service.ts:42-67 - Context-Specific Agreement Creation
async createAgreements(createAgreementsDto: CreateAgreementsDto) {
  // Different agreement requirements per resource type
  // Profile-linked consent with audit trail
  // Multi-language template support
  // Document type classification and validation
}
```

**Digital Consent Business Rules:**
- **Resource-Specific Requirements**: Different agreements per business context
- **Profile Binding**: Consent linked to specific permission profiles
- **Template Management**: Centralized legal document templates
- **Audit Trail**: Complete history of all consent activities
- **Multi-Language Support**: Locale-based agreement presentation

## Pattern 22: SMS-Based Temporary Authentication Pattern

Sophisticated temporary authorization system with multi-purpose support:

```typescript
// auth-temporary-authorization-code.service.ts:67-89 - SMS Code Generation
async sendAuthCodeToPhone(sendAuthCodeToPhoneDto: SendAuthCodeToPhoneDto) {
  const { phone, locale, purpose } = sendAuthCodeToPhoneDto;
  
  // Dual storage pattern: Database + Redis
  await this.authTempCodeRepository.save({
    phone,
    code: randomCode,
    purpose,
    expiresAt: new Date(Date.now() + 3 * 60 * 1000), // 3 minutes
  });
  
  await this.redisService.set(
    `auth_code:${phone}:${purpose}`,
    randomCode,
    'EX',
    180 // 3 minutes TTL
  );
}
```

**Authentication Business Logic:**
```typescript
// auth-temporary-authorization-code.service.ts:125-148 - User State Validation
async isSendingNeedUser(phone: string, purpose: AUTHORIZATION_PURPOSE_ENUM): Promise<IsSendingNeedUserResponse> {
  const existingUser = await this.usersService.findByPhone(phone);
  
  if (purpose === AUTHORIZATION_PURPOSE_ENUM.SIGN_UP) {
    if (existingUser && existingUser.state !== USER_STATE.REMOVED) {
      return { isSendingNeed: false, user: existingUser };
    }
    return { isSendingNeed: true, user: null };
  }
  
  if (purpose === AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD) {
    if (!existingUser || existingUser.state === USER_STATE.REMOVED) {
      throw new BadRequestException('User not found for password reset');
    }
    return { isSendingNeed: true, user: existingUser };
  }
}
```

**SMS Authentication Features:**
- **Multi-Purpose Codes**: Signup vs Password Reset with different validation
- **Dual Storage**: Database persistence + Redis performance  
- **Time-Limited Access**: 3-minute expiration with automatic cleanup
- **Rate Limiting**: Redis-based abuse prevention
- **Locale Support**: Multi-language SMS messages
- **User State Integration**: Different behavior based on user lifecycle state

## Domain Interaction Patterns

### Permission-User Integration Flow

```typescript
// Cross-domain coordination pattern
User Registration → SMS Verification → Password Setup → 
Profile Creation → Terms Agreement → Permission Request → 
Profile Setup → Full Platform Access
```

### Resource Management Flow

```typescript
// Multi-level resource coordination
Permission Request → Admin Approval → Profile Creation → 
Resource Access → Attendance Tracking → Performance Analytics
```

### Administrative Oversight Flow

```typescript
// Administrative domain separation
Regular User Operations ↔ Business Analytics ↔ Administrative Dashboard
                        ↕                    ↕
                Admin Profiles ←→ System Administration
```

## Business Domain Deep Dive

### Core Identity Domain

**Primary Responsibilities:**
- User lifecycle management with state machine progression
- Multi-device authentication and token management
- SMS-based temporary authentication for secure onboarding
- Cross-platform device token management for notifications

**Key Business Rules:**
- Sequential state progression prevents incomplete onboarding
- Owner protection prevents resource orphaning
- Multi-device support enables flexible access patterns
- Temporary authentication provides secure password reset flows

### Permission Management Domain

**Primary Responsibilities:**
- Central orchestration of all resource-level permissions
- Multi-level permission hierarchy (Contractor/Company/Site/Team)
- Permission lifecycle management with recovery capabilities
- Profile synchronization ensuring consistent access control

**Key Business Rules:**
- Permission state transitions follow defined workflow
- Soft delete recovery maintains permission history
- Profile synchronization ensures consistent access
- Resource-specific validation enforces business constraints

### Administrative Domain

**Primary Responsibilities:**
- Separate administrative identity management
- Business analytics and performance monitoring
- System administration and configuration management
- Marketing and sales management workflows

**Key Business Rules:**
- Clear separation from regular user workflows
- Analytics integration for business intelligence
- Administrative privilege escalation controls
- Bulk operation support for efficiency

### Legal Compliance Domain

**Primary Responsibilities:**
- Digital consent management and audit trails
- Legal document template management
- Multi-language consent support
- Resource-specific compliance requirements

**Key Business Rules:**
- Consent must be linked to specific business contexts
- Profile binding ensures proper authorization
- Template management provides consistency
- Audit trails support compliance reporting

---

## Data Flow Architecture

### Permission Resolution Flow

```typescript
// JWT Token Generation Process
User Authentication Request →
  All User Permissions Query →
    Resource-Specific Permission Aggregation →
      Role Hierarchy Resolution →
        Token Payload Generation →
          Signed JWT with Complete Permission Context
```

### User Onboarding Flow

```typescript
// Complete User Registration Process  
Phone Number Input →
  SMS Code Generation & Storage →
    Code Verification →
      User State Progression →
        Profile Creation →
          Agreement Collection →
            Permission Request →
              Full Platform Access
```

### Administrative Analytics Flow

```typescript
// Business Intelligence Data Flow
User Activity Tracking →
  Google Analytics Integration →
    Data Aggregation & Processing →
      Administrative Dashboard Updates →
        Business Performance Reports
```

## Next Steps

This domain architecture analysis reveals a sophisticated business domain structure with clear separation of concerns and well-defined interaction patterns. The next analysis phase will examine the technical implementation architecture and API design patterns.

**Upcoming Analysis:**
- API design patterns and endpoint organization
- Service layer architecture and dependency injection
- Database schema design and relationship patterns
- Integration architecture and external service coordination