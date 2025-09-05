# Group Providers Module Documentation

## Component Overview
**Path**: `./src/group-providers`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**File Count**: 71 files

## Purpose and Architecture

The group-providers module serves as the central dependency injection orchestration system for the 현장통 (HongTong) API. This P0 critical infrastructure consolidates and organizes provider arrays from all 67 business domain modules, enabling modular architecture while maintaining centralized dependency management. It acts as the bridge between individual domain providers and the main application module.

## Technical Architecture

### 1. Module Structure Overview
```
src/group-providers/
├── entities.providers.ts           # Master entity providers aggregation
├── models.providers.ts             # MongoDB model providers aggregation
├── fcm.providers.ts                # FCM notification providers
├── message-gate-way.providers.ts   # WebSocket gateway providers
├── {domain}.providers.ts           # Individual domain provider files (67 files)
└── permissions.providers.ts        # Permission system providers
```

**File Distribution:**
- **67 Domain Provider Files**: One per business domain module
- **2 Master Aggregation Files**: entities.providers.ts, models.providers.ts
- **2 Specialized Provider Files**: fcm.providers.ts, message-gate-way.providers.ts

### 2. Master Provider Aggregation System

#### A. Entities Providers (`entities.providers.ts`)

**Primary Aggregation Hub** - Consolidates all MySQL/TypeORM repository providers:

```typescript
export const entitiesProviders = [
  // User Management (4 provider arrays)
  ...authTemporaryAuthorizationCodesProvider,
  ...usersProvider,
  ...profilesProvider,
  ...adminProfilesProvider,

  // Contractor Management (8 provider arrays)  
  ...contractorsProvider,
  ...contractorPermissionsProvider,
  ...contractorPermissionProfilesProvider,
  ...contractorTeamsProvider,
  ...contractorAttendancesProvider,
  ...contractorAttendanceInfosProvider,
  ...contractorAttendanceCountsProvider,
  ...contractorJobTitlesProvider,

  // Partner Company Management (8 provider arrays)
  ...partnerCompaniesProvider,
  ...partnerCompanyPermissionsProvider,
  ...partnerCompanyPermissionProfilesProvider,
  ...partnerCompanyAttendancesProvider,
  ...partnerCompanyAttendanceInfosProvider,
  ...partnerCompanyAttendanceCountsProvider,
  ...partnerCompanyTeamsProvider,
  ...partnerCompanyJoinToTongPlaceProvider,

  // TongPlace Management (8 provider arrays)
  ...tongPlacesProvider,
  ...tongPlacePermissionsProvider,
  ...tongPlacePermissionProfilesProvider,
  ...tongPlaceAttendancesProvider,
  ...tongPlaceAttendanceInfosProvider,
  ...tongPlaceAttendanceCountsProvider,
  ...tongPlaceTeamsProvider,
  ...tongPlaceJobTitlesProvider,

  // Team Management (5 provider arrays)
  ...teamsProvider,
  ...teamPermissionsProvider,
  ...teamPermissionProfilesProvider,
  ...teamAttendancesProvider,
  ...teamAttendanceCountsProvider,

  // Document & File Management (4 provider arrays)
  ...documentsProvider,
  ...filesProvider,
  ...fileShareContractorPermissionProfilesProvider,
  ...fileSharePartnerCompanyPermissionProfilesProvider,
  ...fileShareTongPlacePermissionProfilesProvider,

  // Safety & Risk Management (6 provider arrays)
  ...riskMetaCategoriesProvider,
  ...riskContractorCategoriesProvider,
  ...riskTongPlaceCategoriesProvider,
  ...riskCategoriesDefaultTemplatesProvider,
  ...attendanceAccidentsProvider,
  ...emergencySirensSettingProvider,

  // Payment & Subscription (5 provider arrays)
  ...paymentMethodProvider,
  ...paymentsProvider,
  ...subscribePlanProvider,
  ...subscribePlanAtomicQuotaProvider,
  ...referralCodesProvider,

  // Workflow & Approval (2 provider arrays)
  ...approvalLinesProvider,
  ...approvalItemsProvider,

  // Additional Business Logic (12 provider arrays)
  ...jobTitlesProvider,
  ...jobTitleDefaultTemplatesProvider,
  ...teamDefaultTemplatesProvider,
  ...consentLinkProvider,
  ...agreementsProvider,
  ...createTongPlacesTransactionProvider,
  ...consortiumsProvider,
  ...employeeFeedbackProvider,
  ...nationalHolidaysProvider,
  ...statusProvider,
  ...tongPlaceApproveProvider,

  // Quota Management (3 provider arrays)
  atomicQuotaProvider,
  serviceQuotaProvider,
  organizationQuotaProvider,

  // Safety Education (2 providers)
  safetyEducationMetaDataTemplateProvider,
  safetyEducationMetaDataRepoProvider,

  // FCM Transactions
  fcmTransactionsProvider,

  // Referral Code Registration
  referralCodeRegisterTongPlaceProvider,
  referralCodeRegisterContractorProvider,
];
```

**Key Features:**
- **150+ Individual Providers**: Aggregated from 67 domain modules
- **Dual Database Support**: MySQL entity repositories and MongoDB model providers
- **Consistent Pattern**: All domain providers follow `...{domain}Provider` spread syntax
- **Type Safety**: All providers maintain TypeScript type checking

#### B. Models Providers (`models.providers.ts`)

**MongoDB Model Aggregation Hub** - Consolidates all Mongoose model providers:

```typescript
export const modelsProviders = [
  // User-Related Models
  contractorModelProvider,
  partnerCompanyModelProvider,
  tongPlacesModelProvider,

  // Workflow Models
  approvalItemsModelProvider,
  approvalLinesModelProvider,

  // Communication Models
  ...announcementsModelProvider,
  ...fcmDeviceGroupModelProvider,

  // Document Models
  ...checkDocumentsProvider,
  ...riskAssessmentDocumentModelProvider,

  // Safety & Education Models
  ...safetyEducationMetaDataModelProvider,
  ...emergencySirensModelProvider,
];
```

**MongoDB Integration Pattern:**
- **Schema-Model Mapping**: Each provider maps Mongoose schemas to injectable models
- **Collection Management**: Handles MongoDB collection name conventions
- **Model Injection**: Provides type-safe model injection for services

### 3. Individual Domain Provider Analysis

#### A. Representative Domain Provider (`contractors.providers.ts`)

```typescript
export const contractorsProviders = [
  ...permissionsProviders,              // Permission system integration
  ...partnerCompanyJoinToTongPlacesProviders,  // Cross-domain dependencies
  ProfilesService,                      // User profile management
  ContractorsService,                   // Core contractor business logic
  ContractorPermissionsService,         // Contractor permission management
  TongPlacesService,                    // TongPlace integration
  TongPlacePermissionsService,          // TongPlace permission integration
  TongPlacePermissionProfilesService,   // Permission profile management
  ConfigService,                        // Configuration service
  UsersService,                         // User management integration
];
```

**Provider Pattern Analysis:**
- **Service Aggregation**: Combines related services into logical groups
- **Cross-Domain Dependencies**: Includes services from other domains when needed
- **Configuration Integration**: Includes ConfigService for environment-specific settings
- **Permission System**: Integrates with complex permission hierarchy

#### B. Specialized Provider Categories

**Permission Providers** (`permissions.providers.ts`):
- Centralizes all permission-related services
- Supports role-based access control (RBAC)
- Manages resource-level permissions
- Handles permission inheritance and hierarchies

**Message Gateway Providers** (`message-gate-way.providers.ts`):
- WebSocket event handling services
- Real-time communication providers
- Socket.IO integration providers
- Redis adapter providers for scaling

**FCM Providers** (`fcm.providers.ts`):
- Firebase Cloud Messaging services
- Push notification management
- Device registration and token management
- Notification queue processing

### 4. Provider Injection Patterns

#### A. Standard Repository Pattern
```typescript
// Individual domain provider file structure
export const {domain}Provider = [
  // TypeORM Repository Injection
  {
    provide: ENTITY_REPOSITORY_TOKEN,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(EntityClass),
    inject: [DataSource],
  },
  
  // MongoDB Model Injection  
  {
    provide: MODEL_INJECTION_TOKEN,
    useFactory: (connection: Connection) => connection.model(ModelName),
    inject: [getConnectionToken()],
  },
  
  // Service Dependencies
  ServiceClass,
];
```

#### B. Cross-Domain Integration Pattern
```typescript
// Example of cross-domain provider dependencies
export const complexDomainProvider = [
  ...baseProviders,           // Own domain providers
  ...relatedDomainProviders,  // Related domain providers
  SharedService,              // Shared utility services
  ConfigService,              // Configuration services
];
```

## Dependencies

### Internal Dependencies

#### Core Framework Dependencies
```typescript
// NestJS Core
import { DataSource } from 'typeorm';
import { Connection } from 'mongoose';
import { ConfigService } from '@nestjs/config';

// Business Domain Services
import { ContractorsService } from '../handler/contractors/contractors.service';
import { UsersService } from '../handler/users/users.service';
// ... 200+ service imports across 67 domains
```

#### Provider Token Dependencies
```typescript
// Provider constants from individual domains
import { CONTRACTORS_REPOSITORY } from '../handler/contractors/constants/ProvideConstants';
import { USERS_REPOSITORY } from '../handler/users/constants/ProvideConstants';
// ... Repository tokens for all entities
```

### External Dependencies
- **TypeORM**: Database repository management
- **Mongoose**: MongoDB model management
- **@nestjs/config**: Configuration management
- **@nestjs/common**: Core NestJS functionality

## Integration Points

### 1. Application Module Integration
**Primary Integration Point** - Main application module imports:
```typescript
// app.module.ts
@Module({
  providers: [
    ...entitiesProviders,    // All MySQL/TypeORM providers
    ...modelsProviders,      // All MongoDB/Mongoose providers
    // Additional specialized providers
  ],
  // ... other module configuration
})
export class AppModule {}
```

### 2. Service Layer Integration
**Dependency Injection Chain:**
```
Controller → Service → Repository/Model (via Provider)
     ↓         ↓           ↓
   HTTP     Business    Data Access
  Request    Logic       Layer
```

### 3. Database Integration
**Dual Database Architecture:**
- **MySQL Providers**: Handle transactional business data
- **MongoDB Providers**: Handle document-based data and schemas
- **Cross-Database Services**: Coordinate between both systems

### 4. Queue System Integration
**BullMQ Provider Integration:**
- FCM notification queues
- Attendance processing queues  
- Payment processing queues
- User management queues
- TongPlace state management queues

## Business Logic and Rules

### 1. Provider Organization Rules
- **Domain Isolation**: Each business domain has its own provider file
- **Service Aggregation**: Related services are grouped together
- **Dependency Resolution**: Cross-domain dependencies are explicitly managed
- **Configuration Injection**: All domains include ConfigService access

### 2. Database Provider Rules
- **Repository Pattern**: All entities follow TypeORM repository pattern
- **Model Injection**: All MongoDB schemas follow Mongoose model pattern
- **Connection Management**: Providers handle database connection injection
- **Transaction Support**: Providers support both database transaction systems

### 3. Service Lifecycle Rules
- **Singleton Pattern**: All services are singleton-scoped by default
- **Lazy Loading**: Services are instantiated only when needed
- **Circular Dependency Prevention**: Provider organization prevents circular dependencies
- **Error Handling**: Provider failures are handled at module initialization

## Technical Specifications

### 1. Performance Characteristics
- **Provider Count**: 150+ individual providers across 71 files
- **Memory Footprint**: Optimized through singleton pattern and lazy loading
- **Initialization Time**: Parallel provider resolution for faster startup
- **Dependency Graph**: Optimized dependency resolution order

### 2. Scalability Features
- **Modular Architecture**: New domains can be added without affecting existing providers
- **Provider Isolation**: Domain providers are independently maintainable
- **Service Discovery**: Automatic service resolution through NestJS DI container
- **Resource Management**: Providers handle resource cleanup and connection pooling

### 3. Error Handling Patterns
```typescript
// Provider error handling example
{
  provide: REPOSITORY_TOKEN,
  useFactory: async (dataSource: DataSource) => {
    try {
      return dataSource.getRepository(Entity);
    } catch (error) {
      throw new Error(`Failed to initialize repository: ${error.message}`);
    }
  },
  inject: [DataSource],
}
```

## Reconstruction Guidelines

### 1. Adding New Domain Providers
```typescript
// 1. Create domain provider file
// src/group-providers/new-domain.providers.ts
export const newDomainProviders = [
  // Repository providers
  {
    provide: NEW_DOMAIN_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(NewDomainEntity),
    inject: [DataSource],
  },
  
  // Service providers
  NewDomainService,
  
  // Cross-domain dependencies
  ...relatedProviders,
];

// 2. Add to entities.providers.ts
export const entitiesProviders = [
  ...existingProviders,
  ...newDomainProviders,  // Add new domain
];
```

### 2. Adding MongoDB Model Providers
```typescript
// 1. Create model provider
export const newModelProvider = {
  provide: NewModelSchema.getModelInjectName(),
  useFactory: (connection: Connection) => connection.model(
    NewModelSchema.getCollectionName(),
    NewModelSchema.getSchema().schema
  ),
  inject: [getConnectionToken()],
};

// 2. Add to models.providers.ts
export const modelsProviders = [
  ...existingProviders,
  newModelProvider,
];
```

### 3. Managing Cross-Domain Dependencies
```typescript
// Identify dependencies
const crossDomainProvider = [
  // Own domain services
  ...ownDomainProviders,
  
  // Required external services
  ExternalService1,
  ExternalService2,
  
  // Shared utilities
  ...sharedProviders,
];
```

### 4. Testing Provider Integration
```typescript
// Provider testing pattern
describe('DomainProviders', () => {
  let module: TestingModule;
  
  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: domainProviders,
      imports: [DatabaseModule, ConfigModule],
    }).compile();
  });
  
  it('should resolve all providers', () => {
    const service = module.get<DomainService>(DomainService);
    expect(service).toBeDefined();
  });
});
```

## Security Considerations

### 1. Provider Security
- **Access Control**: Providers respect service-level access controls
- **Data Isolation**: Each provider maintains data access boundaries
- **Connection Security**: Database connections use secure authentication
- **Configuration Protection**: Sensitive configuration handled securely

### 2. Dependency Injection Security
- **Provider Validation**: All providers are validated at module compilation
- **Type Safety**: Full TypeScript type checking prevents injection errors
- **Scope Management**: Providers maintain appropriate scoping rules
- **Resource Cleanup**: Automatic resource cleanup on module destruction

## Migration and Compatibility

### 1. Version Compatibility
- **NestJS v9.2.1**: Fully compatible with current framework version
- **TypeORM v0.3.11**: Compatible with current ORM version
- **Mongoose v8.2.1**: Compatible with current ODM version

### 2. Provider Evolution Strategy
- **Backward Compatibility**: Provider interfaces remain stable
- **Incremental Updates**: New providers can be added without breaking changes
- **Deprecation Policy**: Old providers are deprecated before removal
- **Migration Support**: Tools provided for provider migration

### 3. Performance Optimization
- **Provider Caching**: Providers support result caching where appropriate
- **Lazy Loading**: Non-essential providers support lazy loading
- **Memory Management**: Providers implement proper memory cleanup
- **Connection Pooling**: Database providers use connection pooling

---

## Summary

The group-providers module represents the architectural backbone of the 현장통 system's dependency injection strategy. As P0 critical infrastructure, it orchestrates the complex relationships between 67 business domain modules, enabling modular development while maintaining centralized control over service dependencies.

**Key Architectural Strengths:**
- **Centralized Orchestration**: Single point of provider management
- **Modular Scalability**: Easy addition of new business domains
- **Type Safety**: Full TypeScript support throughout the provider chain
- **Cross-Domain Integration**: Seamless service sharing between domains
- **Dual Database Support**: Unified provider pattern for MySQL and MongoDB

**Critical System Functions:**
- Enables the injection of 150+ services across the application
- Supports complex permission and authorization systems
- Facilitates real-time communication through WebSocket providers
- Manages queue systems for asynchronous processing
- Coordinates dual database architecture (MySQL + MongoDB)

**Integration Impact:**
- Used by all 67 business domain modules
- Essential for application startup and initialization
- Critical for maintaining service dependencies
- Required for database connectivity and model management

This module exemplifies enterprise-level dependency injection patterns and serves as the foundation for the entire application's service architecture. Its design enables maintainable, testable, and scalable service organization while supporting the complex business requirements of construction site management software.