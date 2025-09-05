# Payment Method Module Documentation

## Overview

The Payment Method module manages payment methods for construction sites (TongPlace) in the HongTong system. It handles integration with Toss Payments API for storing and managing payment method information, including billing keys for recurring payments.

## Architecture

### Module Structure
```
payment-method/
├── payment-method.module.ts           # NestJS module definition
├── payment-method.service.ts          # Core business logic
├── payment-method.provider.ts         # Database providers
├── payment-method.service.spec.ts     # Unit tests
├── constants/                         # Configuration constants
│   ├── payment-method.default-select.ts
│   └── payment-method.relation-select.ts
├── dto/                              # Data transfer objects
│   ├── create-payment-method.dto.ts
│   ├── find-payment-method.dto.ts
│   └── delete-payment-method.dto.ts
├── entities/                         # Database entities
│   └── payment-method.entity.ts
└── responses/                        # API response types
    └── find-one-payment-method.success.response.ts
```

### Dependencies

**Internal Dependencies:**
- `RemoLoggerModule` - Structured logging system
- `TongPlace` entity - Construction site reference
- `TossBillingDto` - Toss Payments integration
- Base entity classes (`RemoBaseWIthOutPKParanoidEntity`)

**External Dependencies:**
- TypeORM for database operations
- NestJS core modules
- class-validator for DTO validation
- class-transformer for object transformation

## Core Implementation

### Entity Design

**PaymentMethod Entity** (`payment-method.entity.ts:14`)
```typescript
@Entity()
export class PaymentMethod extends RemoBaseWIthOutPKParanoidEntity {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;                        // Primary identifier
  
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | string;       // Construction site reference
  
  @Column({ type: 'simple-json' })
  method: object;                      // Toss Payment method object
  
  @Column({ type: 'varchar', length: 400, nullable: true })
  billingKey: string;                  // Recurring payment billing key
}
```

**Key Features:**
- Composite primary key with UUID and TongPlace reference
- Soft delete support through paranoid entity base class
- JSON storage for flexible payment method data
- Cascade delete relationship with TongPlace

### Service Operations

**PaymentMethodService** (`payment-method.service.ts:36`)

#### Core Methods

1. **Create Payment Method** (`payment-method.service.ts:46`)
   - Creates new payment method linked to construction site
   - Supports transaction context with QueryRunner
   - Transforms DTO to entity using class-transformer

2. **Find by TongPlace UUID** (`payment-method.service.ts:70`)
   - Retrieves payment methods for specific construction site
   - Privacy control - excludes billing key for public access
   - Supports both single and multiple result queries

3. **Find by Contractor UUID** (`payment-method.service.ts:126`)
   - Finds payment methods across all contractor's construction sites
   - Two-stage query: contractor → tong places → payment methods
   - Efficient batch processing using `In` operator

4. **Delete Operations** (`payment-method.service.ts:169`, `payment-method.service.ts:192`)
   - Soft delete by TongPlace UUID and payment method UUID
   - Bulk delete for contractor's all payment methods
   - Returns affected count for operation verification

### Data Transfer Objects

**CreatePaymentMethodDto** (`create-payment-method.dto.ts:12`)
```typescript
export class CreatePaymentMethodDto {
  @MaxLength(200)
  billingKey?: string;              // Optional billing key for recurring payments
  
  @ValidateNested()
  method: TossBillingDto;           // Toss Payments method object
  
  @ValidateNested()
  tongPlace: TongPlace;             // Associated construction site
}
```

**Query DTOs:**
- `FindPaymentMethodWithTongPlaceUUIDDto` - Basic UUID-based queries
- `FindOnePaymentMethodWithTongPlaceUUIDDto` - Single result with optional relations
- `FindPaymentMethodWithContractorUUIDDto` - Contractor-based queries

### Privacy Controls

**Select Constants** (`payment-method.default-select.ts:4`)
```typescript
// Full access (includes billing key)
PaymentMethodDefaultSelect = {
  uuid: true,
  method: true,
  billingKey: true,
  // ... timestamps
}

// Public access (excludes billing key)
PaymentMethodWithOutBillingKeySelect = {
  uuid: true,
  method: true,
  // billingKey excluded for security
  // ... timestamps
}
```

The service implements privacy controls through the `isPrivate` parameter, automatically selecting appropriate field sets.

## Business Logic

### Payment Method Lifecycle

1. **Creation Flow:**
   ```
   Client Request → DTO Validation → Entity Creation → Database Save → Response
   ```

2. **Query Flow:**
   ```
   UUID Input → Privacy Check → Database Query → Result Filtering → Response
   ```

3. **Deletion Flow:**
   ```
   Identification → Soft Delete → Affected Count → Boolean Response
   ```

### Toss Payments Integration

- Stores Toss Payments method objects as JSON
- Manages billing keys for recurring payment setup
- Links payment methods to specific construction sites
- Maintains audit trail through soft delete

### Security Considerations

- **Billing Key Protection:** Sensitive billing keys excluded from public queries
- **Site Isolation:** Payment methods scoped to specific construction sites
- **Soft Delete:** Maintains audit trail without permanent data loss
- **Transaction Support:** Ensures data consistency in complex operations

## Integration Points

### With TongPlace Domain
- **Relationship:** Many-to-One (PaymentMethod → TongPlace)
- **Cascade Delete:** Payment methods automatically deleted when TongPlace is deleted
- **Access Control:** Payment methods accessible through TongPlace ownership

### With Payments Domain
- **Billing Integration:** Provides billing keys for recurring payments
- **Method Storage:** Stores Toss Payments method configurations
- **Payment Processing:** Enables automated payment execution

### With Contractor Domain
- **Indirect Access:** Contractors access payment methods through owned TongPlaces
- **Bulk Operations:** Supports contractor-wide payment method management
- **Permission Model:** Follows TongPlace permission hierarchy

## Technical Specifications

### Database Schema
```sql
-- Table: payment_method
CREATE TABLE payment_method (
  uuid UUID PRIMARY KEY,
  tongPlaceUUID UUID NOT NULL REFERENCES tong_place(uuid) ON DELETE CASCADE,
  method JSON NOT NULL,
  billingKey VARCHAR(400) NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  PRIMARY KEY (uuid, tongPlaceUUID)
);
```

### Performance Considerations
- **Composite Primary Key:** Optimizes queries by TongPlace
- **JSON Storage:** Flexible for varying payment method structures
- **Index Strategy:** Primary key provides efficient TongPlace-based queries
- **Query Patterns:** Batch processing for contractor-wide operations

### Error Handling
- Repository-level error propagation
- Transaction rollback support
- Structured logging for debugging
- Type-safe operations through TypeScript

## API Response Format

**Success Response** (`find-one-payment-method.success.response.ts:4`)
```typescript
export class FindOnePaymentMethodDefaultSuccessResponse {
  method: object;        // Payment method details
  billingKey: string;    // Billing key (privacy-controlled)
  // Base response fields (timestamps, etc.)
}
```

## Reconstruction Guidelines

### Adding New Payment Methods
1. Extend `CreatePaymentMethodDto` with new fields
2. Update entity with corresponding columns
3. Modify select constants for privacy control
4. Update service methods for new field handling

### Adding Payment Providers
1. Create new DTO for provider-specific data
2. Extend method object structure
3. Update validation rules
4. Maintain backward compatibility

### Performance Optimization
1. Consider caching frequently accessed payment methods
2. Implement pagination for large result sets
3. Add database indexes for common query patterns
4. Monitor query performance and optimize as needed

### Security Enhancements
1. Implement field-level encryption for sensitive data
2. Add audit logging for payment method changes
3. Enhance access control granularity
4. Regular security audits of stored payment data

## Testing Strategy

The module includes comprehensive unit tests (`payment-method.service.spec.ts`) covering:
- Payment method creation and validation
- Query operations with privacy controls
- Deletion operations and affected counts
- Transaction handling and error scenarios
- Integration with related entities

---

**Priority Level:** P1 (Core Business Functionality)
**Domain:** Payment Management
**Last Updated:** Based on codebase analysis
**Related Modules:** payments, tong-places, contractors