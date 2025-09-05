# Consent Links Module Documentation

## Overview
The Consent Links module manages the creation and tracking of consent links sent to new users for registration purposes. This module handles Short URL generation and tracks the delivery status of invitation messages in the 현장통 (HongTong) construction site management system.

## Module Architecture

### Module Structure
```
src/handler/consent-links/
├── consent-links.module.ts          # NestJS module definition
├── consent-links.controller.ts      # REST API endpoints
├── consent-links.service.ts         # Business logic
├── consent-link.provider.ts         # Database repository provider
├── dto/                             # Data Transfer Objects
│   ├── create-consent-link.dto.ts
│   └── update-consent-link.dto.ts
├── entities/                        # TypeORM entities
│   └── consent-link.entity.ts
└── enum/                           # Enumerations
    └── consent-link.enum.ts
```

## Technical Architecture

### Dependencies
- **Internal Dependencies:**
  - `RemoLoggerModule` - Centralized logging
  - `USER_TYPE` enums from users module
  - `ATTENDANCE_COMPANY_TYPE` from attendance module
  - Base entity classes from `src/base/`
  - UUID utilities from `src/utils/`

- **External Dependencies:**
  - `@nestjs/common` - Core NestJS functionality
  - `@nestjs/swagger` - API documentation
  - `typeorm` - Database ORM
  - `class-validator` - DTO validation
  - `class-transformer` - Object transformation

### Database Schema
**Table:** `consent_links`
- **Primary Key:** `uuid` (UUID, auto-generated)
- **Foreign Keys:**
  - `tongPlaceUUID` → `tong_places.uuid` (CASCADE DELETE)
  - `contractorUUID` → `contractors.uuid` (SET NULL)
  - `partnerCompanyUUID` → `partner_companies.uuid` (SET NULL)
  - `targetUserUUID` → `users.uuid` (SET NULL)
  - `teamUUID` → `teams.uuid` (SET NULL)
  - `jobTitleUUID` → `job_titles.uuid` (SET NULL)

## Core Implementation

### Entity Structure
```typescript
@Entity()
export class ConsentLink extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  // Core fields
  uuid: string;                    // Primary key
  phone: string;                   // Target phone number
  locale: ValidatorJS.MobilePhoneLocale; // Phone locale
  transactionUUID?: string;        // Batch transaction identifier
  
  // User information
  name: string;                    // User name
  birthDay: Date;                  // Birth date
  gender: GENDER_ENUM;             // Gender
  nationality: string;             // Nationality
  role: USER_TYPE;                 // User role (CO_OWNER | COMMON_MEMBER)
  
  // Company information
  affiliatedCompany?: string;      // Company name
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  
  // State tracking
  state: ConsentLinkStateEnum;     // Current state
  stateIndex: ConsentLinkStateEnumIndex; // Search index
  targetUserState?: USER_STATE;    // Target user state
  targetUserStateIndex?: USER_STATE_NUMBER;
  
  // Relationships
  tongPlace: TongPlace;            // Target workplace
  contractor?: Contractor;         // Requesting contractor
  partnerCompany?: PartnerCompany; // Requesting partner company
  targetUser?: User;               // Target user
  team?: Team;                     // Target team
  jobTitle?: JobTitle;             // Target job title
}
```

### State Management
```typescript
enum ConsentLinkStateEnum {
  SENDING = 'SENDING',           // Message sent
  ARRIVED = 'ARRIVED',           // Message received and clicked
  SENDING_FAILURE = 'SENDING_FAILURE', // Send failed
  EXPIRED = 'EXPIRED'            // Message expired or ignored
}

enum ConsentLinkStateEnumIndex {
  SENDING = 0,
  ARRIVED = 1,
  SENDING_FAILURE = 2,
  EXPIRED = 3
}
```

### Service Implementation
The service provides the following core functionality:

#### Batch Creation
```typescript
async create(createConsentLinkDto: CreateConsentLinkDto, queryRunner?: QueryRunner)
```
- Creates multiple consent links in a single transaction
- Generates shared `transactionUUID` for batch operations
- Maps user data from `CreateUserWithShortURL` objects
- Supports both transactional and non-transactional execution

#### Key Features:
1. **Bulk Processing**: Handles multiple user invitations in one request
2. **Data Mapping**: Extracts specific fields from user creation DTOs
3. **Transaction Support**: Optional QueryRunner for database transactions
4. **Validation**: Input validation using class-validator decorators

### API Endpoints
- `POST /v1/consent-links` - Create consent links
- `GET /v1/consent-links` - Get all consent links
- `GET /v1/consent-links/:id` - Get specific consent link
- `PATCH /v1/consent-links/:id` - Update consent link
- `DELETE /v1/consent-links/:id` - Delete consent link

**Note:** Currently only the create endpoint is fully implemented.

## Business Logic and Rules

### User Registration Flow
1. **Link Creation**: Administrator creates consent links for new users
2. **Message Sending**: Short URL messages are sent to target phone numbers
3. **State Tracking**: System tracks delivery and interaction states
4. **User Onboarding**: Recipients click links to begin registration process

### Data Validation Rules
- **Phone Number**: Must be valid mobile phone number
- **Role Restriction**: Only `CO_OWNER` and `COMMON_MEMBER` roles allowed
- **Required Fields**: name, birthDay, gender, nationality, role, phone
- **Company Association**: Must specify company type and workplace

### Transaction Management
- Supports batch operations with shared transaction UUID
- QueryRunner integration for database transactions
- Rollback capability for failed batch operations

## Integration Points

### With User Management
- Links to `User` entity for target user tracking
- Uses `USER_TYPE` and `USER_STATE` enums
- Integrates with user creation workflow

### With Workplace Management
- Required association with `TongPlace` entity
- Optional association with `Contractor` or `PartnerCompany`
- Team and job title assignment

### With Message System
- Tracks message delivery states
- Supports localized phone number formats
- Handles message expiration logic

## Technical Specifications

### Database Characteristics
- **Soft Delete**: Inherits paranoid deletion from base entity
- **Audit Trail**: Automatic createdAt/updatedAt timestamps
- **UUID Primary Key**: Uses generated UUID for primary identification
- **Relationship Integrity**: Cascade delete on workplace, SET NULL on users

### Performance Considerations
- **Batch Operations**: Optimized for bulk consent link creation
- **Index Support**: State index for efficient querying
- **Transaction Batching**: Reduces database round trips

### Error Handling
- **Validation Errors**: Comprehensive DTO validation
- **Database Errors**: Proper error propagation
- **Transaction Rollback**: Automatic rollback on failures

## Reconstruction Guidelines

### Module Recreation Steps
1. **Create Module Structure**:
   ```bash
   mkdir -p src/handler/consent-links/{dto,entities,enum}
   ```

2. **Implement Core Files**:
   - Start with `consent-link.entity.ts` for database schema
   - Add `consent-link.enum.ts` for state management
   - Create `create-consent-link.dto.ts` for API contracts

3. **Add Service Layer**:
   - Implement `consent-links.service.ts` with create method
   - Add repository provider in `consent-link.provider.ts`

4. **Create API Layer**:
   - Implement `consent-links.controller.ts` with REST endpoints
   - Add Swagger documentation decorators

5. **Configure Module**:
   - Wire dependencies in `consent-links.module.ts`
   - Register logger module

### Dependencies to Install
```bash
# Core dependencies already available in project
npm install class-validator class-transformer
npm install @nestjs/swagger
npm install typeorm
```

### Configuration Requirements
- Database connection via TypeORM
- Logger configuration
- Swagger documentation setup

## Domain Context

This module is part of the **User Management** domain within the 현장통 system, specifically handling the invitation and onboarding workflow for new users. It serves as a bridge between administrative user management and the actual user registration process.

**Related Modules:**
- `users` - Target user management
- `tong-places` - Workplace context
- `contractors` - Contractor management
- `partner-companies` - Partner company management
- `teams` - Team assignments
- `job-titles` - Role assignments

**Priority Classification:** P2 (Supporting functionality for user onboarding)