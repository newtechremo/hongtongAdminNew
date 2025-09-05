# Users Module Documentation

## Component Overview

**Path**: `./src/handler/users`  
**Type**: Business Domain Module  
**Priority**: P1 (Core Business Functionality)  
**File Count**: 41 files across 5 subdirectories

The Users module serves as the central authentication and user management hub for the HongTong construction site management system. This module handles user registration, authentication, authorization, and serves as the foundation for all user-related operations across the platform.

## Purpose and Business Context

In the HongTong construction management ecosystem, the Users module is the core identity management system that:

- **Manages User Lifecycle**: From initial account creation through complete profile setup
- **Provides Authentication**: Secure login/logout with JWT tokens and refresh mechanisms  
- **Enables Authorization**: Integration with role-based access control across all business entities
- **Supports Multi-Device Access**: Mobile and web device token management for push notifications
- **Ensures Compliance**: Progressive registration flow ensuring complete user information
- **Facilitates Business Operations**: Connection point for contractors, companies, teams, and construction sites

## Technical Architecture

### Module Structure
```
users/
├── constants/                          # Query optimization and configuration
│   ├── user.default-select.ts         # Optimized field selection patterns
│   ├── user.errors-state.ts           # Error handling constants
│   └── user.relation-select.ts        # Relationship loading configurations
├── dto/                                # Data Transfer Objects (16 files)
│   ├── create-account.dto.ts          # Basic account creation
│   ├── sign-up-user.dto.ts            # Complete user registration
│   ├── sign-in-user.dto.ts            # Authentication
│   ├── refresh-token.dto.ts           # Token management
│   └── [12 other DTOs]                # Specialized operations
├── entities/                           # Data Models
│   ├── user.entity.ts                 # Main User entity
│   └── user.interface.ts              # TypeScript interfaces
├── enum/                               # Enumerations
│   ├── user-state.enum.ts             # Registration state machine
│   ├── user-type.enum.ts              # User classification
│   └── connect-type.enum.ts           # Connection methods
├── responses/                          # API Response Types (10 files)
│   ├── user.success.response.ts       # Standard user response
│   ├── users-token.success.response.ts # Authentication responses
│   └── [8 other response types]       # Specialized responses
├── users.module.ts                     # NestJS module configuration
├── users.controller.ts                 # REST API endpoints
├── users.service.ts                   # Business logic implementation
├── users.provider.ts                  # Dependency injection providers
└── [test files]                       # Comprehensive test coverage
```

### Dependencies

#### Internal Dependencies
- `../profiles` - User profile management
- `../permissions` - Role-based access control
- `../../base` - Base entity classes and utilities
- `../../aws` - AWS Cognito integration
- `../../redis` - Session and cache management
- `../../constants` - System-wide constants
- `../../utils` - Utility functions and validators

#### External Dependencies
- `@nestjs/common` - NestJS core functionality
- `typeorm` - Database ORM operations
- `bcrypt` - Password encryption
- `jsonwebtoken` - JWT token management
- `class-validator` - DTO validation
- `libphonenumber-js` - Phone number validation

## Core Implementation Details

### User Entity Architecture

**File**: `entities/user.entity.ts`  
**Base Class**: `RemoBaseParanoidEntity` (supports soft deletion)

#### Core Properties
```typescript
@Entity()
export class User extends RemoBaseParanoidEntity {
  @Column({ unique: true })
  phone: string;                    // Primary identifier
  
  @Column({ nullable: true })
  password?: string;                // Optional encrypted password
  
  @Column({ default: 'kr' })
  locale: string;                   // Phone locale for validation
  
  @Column({ default: USER_STATE.NEED_PASSWORD_SET })
  state: USER_STATE;                // Registration progress
  
  @Column({ nullable: true })
  deviceToken?: string;             // Mobile FCM token
  
  @Column({ nullable: true })
  webDeviceToken?: string;          // Web FCM token
  
  @Column({ nullable: true })
  appleDeviceToken?: string;        // iOS FCM token
  
  @Column({ default: false })
  isAdmin: boolean;                 // Admin privilege flag
  
  @Column({ nullable: true })
  adminRole?: ADMIN_ROLE;           // Admin role type
}
```

#### Relationship Architecture
The User entity maintains extensive relationships across the system:

**Profile Relationships**
- `OneToOne` with Profile entity for personal information
- Support for contractor, partner company, and team profiles

**Business Entity Relationships**
- `OneToMany` with Contractor, PartnerCompany, Team entities
- Complex permission relationships for access control

**Operational Relationships**  
- Attendance tracking across multiple business contexts
- File management and document associations
- Transaction and audit trail management

### User State Management System

**File**: `enum/user-state.enum.ts`

The system implements a progressive registration state machine:

```typescript
enum USER_STATE {
  NEED_PASSWORD_SET = 'NEED_PASSWORD_SET',                     // Initial account
  ACCOUNT_INITIALIZED = 'ACCOUNT_INITIALIZED',                 // Password set
  PROFILE_SETTING_INITIALIZED = 'PROFILE_SETTING_INITIALIZED', // Profile created
  TERMS_OF_SERVICE_AGREEMENT = 'TERMS_OF_SERVICE_AGREEMENT',   // Terms accepted
  SIGNATURE_INITIALIZED_AND_COMPLETED = 'SIGNATURE_INITIALIZED_AND_COMPLETED' // Complete
}
```

This ensures complete user onboarding with regulatory compliance.

### Service Implementation Patterns

**File**: `users.service.ts`  
**Pattern**: Repository Pattern with Transaction Support

#### Key Service Methods

1. **Authentication Flow**
   ```typescript
   signUpUser(params: SignUpUserDto): Promise<User>
   signInUser(params: SignInUserDto): Promise<UserSignInSuccessResponse>
   signOutUser(params: SignOutUserDto): Promise<UserSignOutSuccessResponse>
   refreshToken(params: RefreshTokenDto): Promise<UsersTokenSuccessResponse>
   ```

2. **Account Management**
   ```typescript
   createAccount(params: CreateAccountDto): Promise<User>
   setPassword(params: SetPasswordDto): Promise<User>
   resetPassword(params: ResetPasswordDto): Promise<User>
   updateDeviceToken(params: UpdateDeviceTokenDto): Promise<User>
   ```

3. **Admin Operations**
   ```typescript
   createBackOfficeAdmin(params: CreateBackOfficeAdminAccountDto): Promise<User>
   updatePermissionRoleStateByAdmin(): Promise<UpdatePermissionRoleStateByAdminSuccessResponse>
   ```

#### Security Implementation
- **Password Security**: bcrypt encryption with proper salting
- **Token Management**: JWT with refresh token rotation
- **Phone Validation**: International phone number validation
- **Role-Based Access**: Integration with permission system

### DTO Architecture and Validation

The DTOs demonstrate comprehensive input validation and business logic:

#### Core Registration DTOs

1. **SignUpUserDto** - Complete user registration
   ```typescript
   export class SignUpUserDto {
     @IsLocaleMobile()
     phone: string;
     
     @IsHongTongPassword()
     password: string;
     
     profile: CreateProfileDto;
     termsOfServiceAgreement: TermsOfServiceAgreementDto;
     
     @IsOptional()
     deviceToken?: string;
   }
   ```

2. **CreateAccountDto** - Initial account creation
   ```typescript
   export class CreateAccountDto {
     @IsLocaleMobile()
     phone: string;
     
     @IsLocale()
     locale: string;
     
     @IsOptional()
     @IsEnum(USER_TYPE)
     userType?: USER_TYPE;
   }
   ```

#### Specialized DTOs
- **CreateBackOfficeAdminAccountDto**: Admin account with secret key validation
- **CreateUserWithShortUrlDto**: User creation with referral tracking
- **UpdateUserHasPermissionInfoDto**: Permission state updates

### Response Architecture

**Directory**: `responses/`  
**Pattern**: Hierarchical response types with specialized contexts

#### Core Response Types

1. **UserDefaultSuccessResponse**
   ```typescript
   export class UserDefaultSuccessResponse extends BaseParanoidResponse {
     phone: string;
     locale: string;
     state: USER_STATE;
     isAdmin: boolean;
     adminRole?: ADMIN_ROLE;
   }
   ```

2. **UserSignInSuccessResponse**
   ```typescript
   export class UserSignInSuccessResponse {
     user: UserDefaultSuccessResponse;
     accessToken: string;
     refreshToken: string;
   }
   ```

3. **GetAllPermissionsAndPermissionProfilesSuccessResponse**
   - Complex permission mapping across business entities
   - Role-based access information
   - Business entity associations

### Query Optimization Strategy

**Directory**: `constants/`  
**Pattern**: Selective field loading for performance

#### Select Configurations
- **UserDefaultSelect**: Basic user information
- **UserWithoutPasswordSelect**: Security-conscious field selection  
- **UserWithProfileAndFileSelect**: Optimized joins for profile operations
- **UserCreateTokenSelect**: Minimal fields for token generation

This approach reduces query overhead and improves API performance.

## Business Logic and Rules

### Registration Flow
1. **Account Creation**: Phone-based account creation with locale detection
2. **Password Setting**: Secure password creation with validation
3. **Profile Creation**: Complete personal and professional information
4. **Terms Acceptance**: Legal compliance with terms of service
5. **Signature Capture**: Digital signature for construction site requirements

### Authentication Rules
- **Phone-Based Identity**: Primary identifier for user accounts
- **Multi-Device Support**: Separate tokens for mobile, web, and Apple devices
- **Token Rotation**: Refresh token system for enhanced security
- **Admin Privileges**: Separate admin role system with elevated permissions

### Permission Integration
- **Role-Based Access**: Integration with permission system across all business entities
- **Resource-Specific Permissions**: Granular access control for contractors, companies, teams, sites
- **Hierarchical Permissions**: Support for ownership, management, and viewer roles

## Integration Points with Other Components

### Authentication System
- **JWT Guard Integration**: Works with `JWTUserGuard` and `JWTBackOfficeAdminGuard`
- **Permission Guards**: Integration with `RoleGuard` for resource access
- **Session Management**: Redis-based session tracking

### Business Entity Integration
- **Contractor Management**: User association with contractor profiles
- **Partner Company Management**: Company ownership and membership
- **Team Management**: Team membership and role assignments
- **TongPlace Management**: Construction site access and permissions

### External Service Integration
- **AWS Cognito**: Identity federation for enhanced security
- **Firebase FCM**: Push notification management across devices
- **Redis**: Session management and caching
- **Email Services**: Account verification and notifications

### Queue System Integration
- **Background Processing**: User removal and cleanup operations
- **Notification Queues**: Push notification delivery
- **Data Processing**: Profile and permission updates

## Technical Specifications

### Database Schema
- **Primary Table**: `users` (MySQL)
- **Soft Deletion**: Paranoid entity with `deletedAt` timestamp
- **Indexing**: Optimized indexes on phone, UUID, and state fields
- **Relationships**: Extensive foreign key relationships across business entities

### API Endpoints
- **Authentication**: `/api/v1/users/sign-in`, `/api/v1/users/sign-up`
- **Account Management**: `/api/v1/users/account`, `/api/v1/users/password`
- **Token Management**: `/api/v1/users/refresh-token`
- **Admin Operations**: `/api/v1/users/admin/*`

### Security Features
- **Password Encryption**: bcrypt with configurable rounds
- **Token Security**: JWT with RS256 signing
- **Input Validation**: Comprehensive DTO validation
- **Rate Limiting**: Integrated with global throttling system

## Development Guidelines

### Adding New User Operations
1. **Create DTO**: Define input validation in `dto/` directory
2. **Update Service**: Add business logic to `users.service.ts`
3. **Create Response Type**: Define API response in `responses/`
4. **Add Controller Endpoint**: Implement REST API in `users.controller.ts`
5. **Update Tests**: Comprehensive test coverage required

### Security Considerations
- Always validate phone numbers using `@IsLocaleMobile()`
- Use custom password validation with `@IsHongTongPassword()`
- Implement proper error handling for authentication failures
- Ensure proper token cleanup on sign-out

### Performance Optimization
- Use selective field loading from `constants/` directory
- Implement proper caching for frequently accessed user data
- Optimize relationship loading for complex queries
- Consider pagination for list operations

## Reconstruction Guidelines

### Implementation Priority Order
1. **Core Entity**: User entity with basic properties and relationships
2. **Authentication DTOs**: Sign-up, sign-in, and token management
3. **Service Layer**: Core business logic implementation
4. **Response Types**: API response structures
5. **Controller Layer**: REST API endpoints
6. **Advanced Features**: Admin operations, permission integration
7. **Optimization**: Query optimization and caching

### Critical Dependencies
1. **Base Classes**: Ensure `RemoBaseParanoidEntity` is available
2. **Validation System**: Custom validators for phone and password
3. **Security Infrastructure**: JWT, bcrypt, and AWS Cognito integration
4. **Database Setup**: Proper TypeORM configuration with relationships
5. **Testing Infrastructure**: Comprehensive test setup with mock dependencies

### Data Migration Considerations
- **Phone Number Format**: Ensure consistent international format
- **Password Migration**: Handle existing encrypted passwords
- **State Transitions**: Migrate users through proper state progression
- **Token Management**: Invalidate existing tokens during migration

This Users module represents the foundation of the HongTong platform's identity and access management system, providing secure, scalable user management with comprehensive business entity integration. Its sophisticated state management and extensive relationship architecture make it suitable for complex construction industry workflows while maintaining security and performance standards.