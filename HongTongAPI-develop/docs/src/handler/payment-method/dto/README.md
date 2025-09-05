# Payment Method DTOs Module

## Component Overview

The `src/handler/payment-method/dto/` folder contains Data Transfer Objects for payment method operations within the 현장통 (HongTong) construction site management platform. This module is part of the core Payment System domain (P1 priority), providing type-safe request/response interfaces for payment method management APIs.

## Technical Architecture

### Module Structure
```
src/handler/payment-method/dto/
├── create-payment-method.dto.ts     # Payment method creation DTO
├── delete-payment-method.dto.ts     # Payment method deletion DTOs
└── find-payment-method.dto.ts       # Payment method query DTOs
```

### Technology Stack
- **Framework**: NestJS with class-validator for validation
- **Documentation**: Swagger/OpenAPI with @nestjs/swagger
- **Validation**: class-validator decorators for request validation
- **Integration**: Toss Payments API compatibility
- **Cross-Domain**: TongPlace and Contractor entity relationships

## Core Implementation

### Payment Method Creation

**File**: `create-payment-method.dto.ts`

```typescript
export class CreatePaymentMethodDto {
  billingKey?: string;      // Toss Payments billing key (max 200 chars)
  method: TossBillingDto;   // Payment method details from Toss
  tongPlace: TongPlace;     // Associated construction site
}
```

#### Key Features

1. **Toss Payments Integration**
   - Compatible with Toss Payments billing API
   - Comprehensive documentation with external API references
   - customerKey association for automatic billing

2. **Billing Key Management**
   - Optional field for automatic payment processing
   - 200-character limit as per Toss Payments specification
   - Secure handling of payment credentials

3. **Entity Relationships**
   - Direct association with TongPlace (construction site)
   - Nested validation for complex payment method objects
   - Cross-domain data integrity validation

4. **Documentation Integration**
   - Rich Swagger documentation with external API links
   - Korean language descriptions for local development team
   - Auto-generated reference links to Toss Payments docs

### Payment Method Deletion

**File**: `delete-payment-method.dto.ts`

#### DeletePaymentMethodWithTongPlaceUUIDDto
```typescript
export class DeletePaymentMethodWithTongPlaceUUIDDto {
  paymentMethodUUID: string;  // Target payment method ID
  tongPlaceUUID: string;      // Associated construction site ID
}
```

#### DeletePaymentMethodWithContractorUUIDDto
```typescript
export class DeletePaymentMethodWithContractorUUIDDto {
  contractorUUID: string;     // Contractor-specific deletion
}
```

**Security Features**:
- UUID v4 validation for all identifiers
- Context-specific deletion patterns
- Multi-entity relationship validation

### Payment Method Queries

**File**: `find-payment-method.dto.ts`

#### FindPaymentMethodWithTongPlaceUUIDDto
```typescript
export class FindPaymentMethodWithTongPlaceUUIDDto {
  uuid: string;              // Payment method identifier
}
```

#### FindOnePaymentMethodWithTongPlaceUUIDDto
```typescript
export class FindOnePaymentMethodWithTongPlaceUUIDDto extends FindPaymentMethodWithTongPlaceUUIDDto {
  withTongPlace?: boolean;   // Optional relational loading
}
```

#### FindPaymentMethodWithContractorUUIDDto
```typescript
export class FindPaymentMethodWithContractorUUIDDto extends FindPaymentMethodWithTongPlaceUUIDDto {}
```

**Query Features**:
- Inheritance-based DTO composition
- Optional relational data loading
- Context-aware query patterns

## Dependencies

### Internal Dependencies
- `../../tong-places/entities/tong-place.entity` - TongPlace entity for site association
- `../../payments/dto/toss-billing.dto` - Toss Payments integration DTO
- `../../../utils/MarkDownUtils` - Documentation utilities

### External Dependencies
- `class-validator` - Request validation decorators
- `@nestjs/swagger` - API documentation decorators

### Cross-Domain Integration
- **TongPlace Domain**: Site-based payment method management
- **Contractor Domain**: Individual contractor payment methods
- **Payments Domain**: Toss Payments API integration

## Business Logic

### Payment Method Lifecycle
1. **Creation**: Associates payment methods with construction sites or contractors
2. **Query**: Supports flexible retrieval with optional relational data
3. **Deletion**: Context-aware removal with proper entity relationships

### Multi-Context Support
The DTOs support multiple business contexts:

- **Site-Based Payments**: Payment methods associated with construction sites
- **Contractor-Based Payments**: Individual contractor payment preferences
- **Flexible Querying**: Optional relational data loading for performance optimization

### Security Considerations
- **UUID Validation**: All identifiers validated as UUID v4 format
- **Optional Billing Keys**: Secure handling of sensitive payment data
- **Context Isolation**: Separate DTOs for different access contexts

## Integration Points

### Toss Payments API
The module integrates directly with Toss Payments services:
- **Billing Key Management**: Handles customerKey associations
- **Method Validation**: Validates payment method structures
- **Documentation**: Provides direct links to Toss API documentation

### Database Operations
- **Entity Validation**: Ensures proper entity relationships
- **Relational Loading**: Supports efficient query patterns
- **Data Integrity**: Maintains referential integrity across domains

### API Endpoints
These DTOs are used across payment method endpoints:
- POST `/payment-methods` - Create new payment methods
- GET `/payment-methods/:uuid` - Query payment methods
- DELETE `/payment-methods/:uuid` - Remove payment methods

## Technical Specifications

### Validation Patterns
```typescript
// UUID validation for identifiers
@IsUUID(4)
paymentMethodUUID: string;

// Optional fields with proper typing
@IsOptional()
@IsBoolean()
withTongPlace?: boolean;

// Nested object validation
@ValidateNested()
method: TossBillingDto;

// String constraints for external APIs
@IsString()
@MaxLength(200)
billingKey?: string;
```

### Inheritance Structure
```
FindPaymentMethodWithTongPlaceUUIDDto (base)
├── FindOnePaymentMethodWithTongPlaceUUIDDto (extends with options)
└── FindPaymentMethodWithContractorUUIDDto (alias for context)
```

### Documentation Features
- **External API Links**: Direct references to Toss Payments documentation
- **Markdown Integration**: Rich formatting using custom utilities
- **Korean Localization**: Comprehensive Korean descriptions
- **Contextual Examples**: Business-specific usage examples

## Reconstruction Guidelines

### Adding New DTOs
1. **Follow Naming Convention**: Use action-based naming (Create, Find, Delete)
2. **Implement Proper Validation**: Use class-validator decorators consistently
3. **Document Thoroughly**: Include Korean descriptions and external API references
4. **Consider Context**: Create separate DTOs for different business contexts

### Security Best Practices
1. **Validate All Inputs**: Use appropriate validation decorators
2. **Handle Sensitive Data**: Mark billing keys as optional and document security implications
3. **UUID Validation**: Ensure all identifiers follow UUID v4 format
4. **Cross-Reference Validation**: Validate entity relationships

### Documentation Standards
1. **External References**: Link to relevant external API documentation
2. **Korean Descriptions**: Provide clear Korean language descriptions
3. **Business Context**: Explain business use cases for each DTO
4. **Field Constraints**: Document validation rules and limits

### Testing Considerations
- Validate Toss Payments API compatibility
- Test UUID validation edge cases
- Verify nested object validation
- Confirm optional field handling
- Test inheritance relationships

## Related Components

- **Payment Method Entities**: `src/handler/payment-method/entities/`
- **Payment Method Constants**: `src/handler/payment-method/constants/`
- **Payment Method Services**: `src/handler/payment-method/payment-method.service.ts`
- **Payment Method Controllers**: Payment method controller files
- **Toss Payments Integration**: `src/handler/payments/dto/toss-billing.dto.ts`
- **TongPlace Entities**: `src/handler/tong-places/entities/`

## Usage Patterns

### Controller Integration
```typescript
@Post()
async createPaymentMethod(@Body() dto: CreatePaymentMethodDto) {
  return this.service.create(dto);
}

@Get(':uuid')
async findPaymentMethod(
  @Param() params: FindPaymentMethodWithTongPlaceUUIDDto,
  @Query() query: FindOnePaymentMethodWithTongPlaceUUIDDto
) {
  return this.service.findOne(params.uuid, query.withTongPlace);
}

@Delete(':uuid')
async deletePaymentMethod(@Param() dto: DeletePaymentMethodWithTongPlaceUUIDDto) {
  return this.service.delete(dto);
}
```

### Service Integration
```typescript
async create(dto: CreatePaymentMethodDto) {
  // Validate Toss billing method
  await this.validateTossMethod(dto.method);
  
  // Create with site association
  return this.repository.create({
    billingKey: dto.billingKey,
    method: dto.method,
    tongPlace: dto.tongPlace,
  });
}
```

### Validation Examples
```typescript
// Valid creation request
const createDto: CreatePaymentMethodDto = {
  billingKey: "customer_123_billing_key",
  method: {
    type: "CARD",
    // ... Toss billing details
  },
  tongPlace: {
    uuid: "550e8400-e29b-41d4-a716-446655440000"
  }
};

// Valid query with relational data
const queryDto: FindOnePaymentMethodWithTongPlaceUUIDDto = {
  uuid: "550e8400-e29b-41d4-a716-446655440001",
  withTongPlace: true
};
```

## Notes

This DTO module demonstrates sophisticated payment integration patterns with external APIs while maintaining type safety and proper validation. The integration with Toss Payments and the dual context support (site-based vs contractor-based) shows the flexibility required for complex payment management scenarios in construction industry applications.

The comprehensive documentation and validation patterns make this module suitable for handling sensitive financial data while maintaining security and compliance with external payment service requirements.

---

**Priority**: P1 (Core Business Functionality)  
**Domain**: Payment Method Management  
**Integration**: Toss Payments API  
**Security Level**: High (Handles billing data)  
**Last Updated**: Current analysis  
**Status**: Production-ready DTO module