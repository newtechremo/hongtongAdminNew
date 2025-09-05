# Domain D37: Referral Code Management

## Domain Overview
**Domain ID**: D37  
**Domain Name**: Referral Code Management  
**File Count**: 6  
**Category**: Business  
**Business Context**: Business growth and marketing referral code system with generation, distribution, and tracking

## Business Purpose
The Referral Code Management domain provides a comprehensive system for managing referral codes used in business growth and marketing campaigns. It enables code generation, distribution, tracking, and registration across different organizational entities including contractors and construction sites (TongPlaces).

## Domain Scope
- Referral code generation and validation
- Code distribution and tracking
- Registration to contractors and TongPlaces
- Expiration management and lifecycle control
- Sales manager and admin code management
- Marketing campaign analytics and tracking

## Technical Architecture

### Module Structure
```
src/handler/referral-codes/
├── referral-codes.module.ts                        # NestJS module configuration
├── admins-referral-codes.controller.ts             # Admin-specific controller
├── sales-manages-referral-codes.controller.ts      # Sales manager controller
├── referral-codes.service.ts                       # Core business logic
├── referral-codes-register-contractor.service.ts   # Contractor registration service
├── referral-codes-register-tong-place.service.ts   # TongPlace registration service
├── constants/
│   ├── referral-code.default-select.ts             # Query optimization constants
│   └── referral-code.relation-select.ts            # Relation selection constants
├── dto/
│   ├── issue-code.dto.ts                           # Code issuance DTOs
│   ├── get-code.dto.ts                             # Code retrieval DTOs
│   ├── update-code.dto.ts                          # Code update DTOs
│   ├── register-code.dto.ts                        # Registration DTOs
│   ├── discard-code.dto.ts                         # Code discard DTOs
│   └── remove-code.dto.ts                          # Code removal DTOs
├── entities/
│   ├── referral-code.entity.ts                     # Main referral code entity
│   ├── referral-code-register-contractor.entity.ts # Contractor registration entity
│   └── referral-code-register-tong-place.entity.ts # TongPlace registration entity
├── enum/
│   └── referral-code-expired.ts                    # Expiration time enums
└── responses/
    └── referral-code.response.ts                   # API response DTOs
```

### Core Components

#### 1. Module Configuration
- **File**: `referral-codes.module.ts`
- **Purpose**: NestJS module setup with multiple controllers and logging
- **Controllers**: Admin controller, Sales manager controller
- **Dependencies**: RemoLogger integration, comprehensive provider injection

#### 2. Controller Layer
- **Admin Controller**: `admins-referral-codes.controller.ts`
  - Administrative referral code management
  - System-wide code oversight and control
- **Sales Manager Controller**: `sales-manages-referral-codes.controller.ts`
  - Sales manager-specific code operations
  - Personal code management and tracking

#### 3. Service Layer
- **Core Service**: `referral-codes.service.ts`
  - Primary business logic for referral code management
  - Code generation, validation, and lifecycle management
  - Registration orchestration across different entities
- **Registration Services**: Specialized services for entity-specific registration
  - Contractor registration service
  - TongPlace registration service

#### 4. Data Management
- **Entities**: Three-entity relationship model
  - Main referral code entity
  - Contractor registration tracking
  - TongPlace registration tracking
- **Constants**: Query optimization and performance tuning
- **DTOs**: Comprehensive input validation and data transfer

## File Index

| ID | File Path | Description | Navigator ID |
|----|-----------|-------------|--------------|
| 289 | src/handler/referral-codes/README.md | Referral code management system for business growth and marketing campaigns | 289 |
| 290 | src/handler/referral-codes/constants/README.md | Referral code validation constraints and TypeORM select optimization patterns | 290 |
| 291 | src/handler/referral-codes/dto/README.md | Referral code DTO system with comprehensive validation and service integration | 291 |
| 292 | src/handler/referral-codes/entities/README.md | Referral code database entities with registration tracking and ownership model | 292 |
| 293 | src/handler/referral-codes/enum/README.md | Time offset enumeration for referral code expiration management | 293 |
| 294 | src/handler/referral-codes/responses/README.md | Referral code API response DTOs with relationship data and operation results | 294 |

## Business Logic

### Code Generation and Validation
- **Unique Code Generation**: Ensures code uniqueness across the system
- **Normalization**: Unicode normalization for consistent code handling
- **Validation**: Real-time validation of code availability and format

### Lifecycle Management
- **Expiration Handling**: Flexible expiration policies with time offset support
- **Status Tracking**: Active, discarded, and expired state management
- **Registration Tracking**: Monitors usage across different organizational entities

### Registration System
- **Multi-Entity Registration**: Codes can be registered to both contractors and TongPlaces
- **Validation**: Ensures valid registrations with proper entity verification
- **Audit Trail**: Comprehensive tracking of registration events

### Access Control
- **Role-Based Management**: Different access levels for admins and sales managers
- **Ownership Model**: Sales managers can only manage their own codes
- **Administrative Override**: Admins have system-wide management capabilities

## Key Features

### Code Management
```typescript
// Core service capabilities
- issueCode(): Generate new referral codes
- isUniqueCode(): Validate code uniqueness
- isExpiredCode(): Check expiration status
- updateCode(): Modify existing codes
- discardCode(): Deactivate codes
- removeCode(): Permanently delete codes
```

### Registration Management
```typescript
// Registration capabilities
- registerReferralCodeToAllOrganizations(): Multi-entity registration
- checkAndRegisterReferralCodeToTongPlace(): Conditional registration
- getRegisterCodeCountByReferralCodeUUID(): Usage analytics
```

### Query Optimization
- **Selective Field Loading**: Performance-optimized database queries
- **Relationship Management**: Efficient loading of related entities
- **Pagination Support**: Large dataset handling with pagination

## Implementation Status
- **Module Structure**: ✅ Complete
- **Controller Endpoints**: ✅ Complete
- **Service Logic**: ✅ Complete
- **DTO Definitions**: ✅ Complete
- **Entity Definitions**: ✅ Complete
- **Enum Definitions**: ✅ Complete
- **Response DTOs**: ✅ Complete

## Integration Points

### External Dependencies
- **User Management**: Integration with user authentication system
- **Contractor Management**: Registration with contractor entities
- **TongPlace Management**: Registration with construction site entities
- **SMS Services**: Potential integration for code distribution

### Database Relationships
- **One-to-Many**: Referral codes to registrations
- **Many-to-One**: Registrations to organizational entities
- **User Association**: Codes linked to issuer and owner users

## Development Notes

### Performance Considerations
- Query optimization through selective field loading
- Efficient pagination for large datasets
- Caching strategies for frequently accessed codes

### Security Features
- Role-based access control
- Ownership validation for code management
- Audit logging for administrative actions

### Business Rules
- Code uniqueness enforcement
- Expiration policy management
- Registration validation rules
- Administrative override capabilities

## API Documentation
The domain provides comprehensive REST APIs with:
- Role-specific endpoints for different user types
- Proper HTTP status codes and error handling
- Input validation through DTOs
- Standardized response formats

## Detailed File Index (Domain-Specific)

This section provides comprehensive file indexing synchronized with SYSTEM_NAVIGATOR.md for all files assigned to this domain.

| ID | Path | Description | Domain | Source | Related |
|----|------|-------------|---------|---------|---------|
| 289 | docs/src/handler/referral-codes/README.md | Referral code management system for business growth and marketing campaigns | D37 | src/handler/referral-codes/* | 288, 290 |
| 290 | docs/src/handler/referral-codes/constants/README.md | Referral code validation constraints and TypeORM select optimization patterns | D37 | src/handler/referral-codes/constants/* | 289, 291 |
| 291 | docs/src/handler/referral-codes/dto/README.md | Referral code DTO system with comprehensive validation and service integration | D37 | src/handler/referral-codes/dto/* | 290, 292 |
| 292 | docs/src/handler/referral-codes/entities/README.md | Referral code database entities with registration tracking and ownership model | D37 | src/handler/referral-codes/entities/* | 291, 293 |
| 293 | docs/src/handler/referral-codes/enum/README.md | Time offset enumeration for referral code expiration management | D37 | src/handler/referral-codes/enum/* | 292, 294 |
| 294 | docs/src/handler/referral-codes/responses/README.md | Referral code API response DTOs with relationship data and operation results | D37 | src/handler/referral-codes/responses/* | 293, 295 |

**File Count**: 6 files assigned to D37 domain

## Testing Strategy
- Unit tests for service layer business logic
- Integration tests for API endpoints
- Code generation and validation testing
- Registration workflow testing
- Performance testing for large-scale operations

This domain serves as a critical component for the HyeonJangTong system's growth strategy, enabling effective referral tracking and marketing campaign management across the construction industry platform.