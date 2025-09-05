# Subscribe Plans Module

## Overview

The Subscribe Plans module manages subscription plans for the HongTong system. It provides functionality to create, query, and manage subscription plans that define service tiers, pricing, and duration for users of the construction site management platform.

## Technical Architecture

### Module Structure
```
subscribe-plans/
├── subscribe-plans.module.ts          # NestJS module definition
├── subscribe-plans.controller.ts      # REST API endpoints
├── subscribe-plans.service.ts         # Business logic layer
├── subscribe-plan.provider.ts         # Database repository provider
├── entities/
│   └── subscribe-plan.entity.ts      # TypeORM entity
├── dto/
│   ├── create-subscribe-plan.dto.ts   # Creation request DTO
│   ├── find-subscribe-plan.dto.ts     # Query request DTO
│   └── update-subscribe-plan.dto.ts   # Update request DTO
├── responses/
│   └── subscribe-plan.success.response.ts  # API response types
├── enums/
│   └── subscribe-plan.enum.ts         # Subscription type definitions
├── constants/
│   └── subscribe-plan.default-select.ts    # Default query selections
├── utils/
│   ├── findSubscribePlansByKeywordConditionBuilder.ts  # Query builder
│   └── quota-dto-factory.ts          # DTO factory utilities
└── migrations/
    └── 1706001833511-subscribe-plan.migration.ts  # Database schema
```

## Core Implementation

### Entity Definition

**SubscribePlan** (`src/handler/subscribe-plans/entities/subscribe-plan.entity.ts:9`)
- Extends `RemoBaseParanoidVersioningEntity` for soft deletes and versioning
- Key properties:
  - `name: string` - Subscription plan name (max 500 chars)
  - `description: string` - Plan description (max 2000 chars)  
  - `price: number` - Plan price (default: 0)
  - `duration: TSubscriptionDuration` - Monthly or Annual
  - `quota: OrganizationQuota[]` - Associated quota limits
  - `payments: Payment[]` - Payment records for this plan

### Service Layer

**SubscribePlansService** (`src/handler/subscribe-plans/subscribe-plans.service.ts:10`)

Key Methods:
- `createSubscribePlan(params: CreateSubscribePlanDto)` - Creates new subscription plan
- `findAll(query: FindSubscribePlanQueryDto, withDeleted?, queryRunner?)` - Lists plans with filtering
- `findOneByUUID(uuid: string, queryRunner?)` - Retrieves specific plan by UUID

### Controller Layer

**SubscribePlansController** (`src/handler/subscribe-plans/subscribe-plans.controller.ts:44`)

API Endpoints:
- `POST /api/v1/subscribe-plans` - Create plan (deprecated)
- `GET /api/v1/subscribe-plans/available/list` - List available plans for ordering

## Business Logic

### Subscription Types
Defined in `SubscriptionType` enum:
- `PROMOTION` - Promotional plans
- `FREE` - Free tier
- `BASIC` - Basic paid plan
- `PRO` - Professional plan
- `PAY-AS-YOU-GO` - Usage-based pricing

### Subscription Duration
Defined in `SubscriptionDuration` enum:
- `Monthly` - Monthly billing cycle
- `Annual` - Annual billing cycle

### Query Filtering
The `FindSubscribePlansByKeywordConditionBuilder` enables keyword-based search across plan names and descriptions.

## Dependencies

### Internal Dependencies
- `organization-quota` - Quota management integration
- `payments` - Payment processing integration
- `base` - Base entity and pagination classes
- `group-providers` - Repository provider definitions

### External Dependencies
- TypeORM for database operations
- NestJS framework components
- Swagger for API documentation

## Integration Points

### Database Integration
- **MySQL**: Primary storage for subscription plan data
- **Relationships**:
  - One-to-Many with `OrganizationQuota`
  - One-to-Many with `Payment`

### API Integration
- Swagger documentation for all endpoints
- Pagination support via `PageNation` base class
- Standard error response handling

### Payment System Integration
- Links to payment entities for billing
- Supports promotional and free tiers
- Handles recurring billing cycles

## Technical Specifications

### Data Validation
- Plan name: 1-500 characters
- Description: 1-2000 characters
- Price: Non-negative number
- Duration: Must be Monthly or Annual

### Query Capabilities
- Keyword search across name and description
- Pagination support with configurable page size
- Soft delete support (withDeleted parameter)
- Transaction support via QueryRunner

### Response Format
All responses follow standardized format with:
- Success responses extend `BaseVersioningParanoidResponse`
- Error responses use standard error types
- Comprehensive Swagger documentation

## Reconstruction Guidelines

### Database Schema
1. Create `subscribe_plans` table with:
   - Standard base entity fields (id, uuid, timestamps)
   - Versioning fields for optimistic locking
   - Soft delete support (deletedAt)
   - Plan-specific fields (name, description, price, duration)

2. Set up relationships:
   - One-to-Many with organization_quota
   - One-to-Many with payments

### Service Implementation
1. Implement CRUD operations following repository pattern
2. Add keyword search functionality
3. Support transaction context for consistency
4. Handle soft deletes appropriately

### API Design
1. Follow REST conventions
2. Implement comprehensive error handling
3. Add Swagger documentation
4. Support pagination for list operations

### Business Rules
1. Validate subscription types and durations
2. Ensure price is non-negative
3. Maintain referential integrity with quotas and payments
4. Support plan lifecycle management

## Priority Classification

**P2 - Supporting Functionality**
- Core subscription management supporting main business operations
- Standard interfaces with main application features
- Important for service monetization but not critical path
- Follows established patterns from other modules

## Notes

- The create endpoint is marked as deprecated, suggesting a shift in plan management strategy
- The module includes comprehensive test coverage (spec files)
- Migration file indicates database schema versioning
- Integration with quota system enables feature-based plan tiers