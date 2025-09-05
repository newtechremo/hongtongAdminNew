# Toss Client Responses Module

## Overview

The `toss-client/responses` module provides TypeScript response class definitions for the Toss payment system integration within the HongTong (현장통) construction site management platform. This module defines the response objects returned by the Toss Payments API for billing key management and automatic billing operations.

## Module Information

- **Path**: `./src/toss-client/responses`
- **Type**: FOLDER (Response Type Definitions)
- **Priority**: P0 (Critical Infrastructure)
- **Files**: 2 files
- **Domain**: Payment System Integration
- **External Dependency**: Toss Payments API

## Technical Architecture

### Structure
```
src/toss-client/responses/
├── accept-toss-card-auto-billing.response.ts          # Auto billing response
└── get-toss-billing-key-with-customer-or-auth-key-success.response.ts  # Billing key response
```

### Dependencies
This module extends DTOs from the payments handler:
- `../../handler/payments/dto/toss-payment.dto` - Complete payment information
- `../../handler/payments/dto/toss-billing.dto` - Billing key information

## Core Implementation Details

### 1. Auto Billing Response (accept-toss-card-auto-billing.response.ts:1-4)

```typescript
export class AcceptTossCardAutoBillingResponse extends TossPaymentDto {}
```

**Purpose**: Response class for automatic card billing acceptance
**Inheritance**: Extends `TossPaymentDto` from payments handler
**Data Structure**: Contains complete payment transaction information

**Key Features from TossPaymentDto**:
- **Payment Identification**: `paymentKey`, `orderId`, `orderName`
- **Transaction Details**: `totalAmount`, `balanceAmount`, `suppliedAmount`
- **Status Information**: `status`, `requestedAt`, `approvedAt`
- **Payment Method**: `method`, `card`, `virtualAccount`
- **Tax Information**: `vat`, `taxFreeAmount`, `taxExemptionAmount`
- **Customer Data**: `mobilePhone`, `country`
- **Integration Data**: `mId`, `version`, `type`

### 2. Billing Key Response (get-toss-billing-key-with-customer-or-auth-key-success.response.ts:1-4)

```typescript
export class GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse extends TossBillingDto {}
```

**Purpose**: Response class for billing key retrieval (both customer key and auth key methods)
**Inheritance**: Extends `TossBillingDto` from payments handler
**Data Structure**: Contains billing key and associated card information

**Key Features from TossBillingDto**:
- **Merchant Information**: `mid` (Merchant ID, max 15 chars)
- **Customer Identification**: `customerKey` (max 300 chars, UUID recommended)
- **Authentication Data**: `authenticatedAt` (ISO 8601 timestamp)
- **Payment Method**: `method` (currently "카드" only)
- **Billing Key**: `billingKey` (max 200 chars, replaces card info for recurring payments)
- **Card Information**: `card` (associated card details via TossCardInBillingDto)

## Business Logic and Rules

### 1. Payment Processing Workflow
- **Auto Billing Response**: Returns complete payment transaction data after processing automatic billing
- **Billing Key Response**: Returns billing key and card association data for future recurring payments
- **Unified Structure**: Both responses follow Toss Payments API specifications

### 2. Data Security and Validation
- **Strong Validation**: Both base DTOs include comprehensive class-validator decorators
- **API Documentation**: Extensive Swagger documentation with Korean descriptions
- **Data Integrity**: Ensures response data matches Toss API specifications

### 3. Response Categorization
- **Transaction Response**: `AcceptTossCardAutoBillingResponse` for completed payments
- **Key Management Response**: `GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse` for billing setup
- **Type Safety**: Strong typing prevents runtime errors in payment processing

## Integration Points

### 1. Internal Dependencies
- **Payments Handler DTOs**: Base classes from `src/handler/payments/dto/`
- **Interface Definitions**: Used by interfaces in `../interface/toss-client.interface.ts`
- **Service Implementation**: Consumed by `toss-client.service.ts`

### 2. External API Integration
- **Toss Payments API**: Response structures match external API specifications
- **Billing Key Management**: Supports both customer key and auth key authentication
- **Auto Billing**: Handles recurring payment setup and execution

### 3. System Integration
- **Payment Processing**: Primary responses for payment handler operations
- **Subscription Management**: Billing keys enable recurring billing
- **Transaction History**: Payment responses provide audit trail

## Technical Specifications

### Response Inheritance Pattern
```typescript
// Pattern: Response extends existing DTO for reusability
export class ResponseClass extends ExistingDto {}
```

**Benefits**:
- **Code Reuse**: Leverages existing comprehensive DTO definitions
- **Consistency**: Ensures response structure matches internal data models
- **Maintainability**: Single source of truth for data structure definitions
- **Validation**: Inherits all validation decorators from base DTOs

### Data Structures

#### TossPaymentDto Features (AcceptTossCardAutoBillingResponse)
- **913 lines** of comprehensive payment data structure
- **40+ properties** covering all payment aspects
- **Extensive validation** with class-validator decorators
- **Korean documentation** with Toss API reference links
- **Type safety** with enums and interfaces

#### TossBillingDto Features (GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse)
- **218 lines** of billing key data structure
- **6 core properties** for billing key management
- **Security considerations** in customerKey documentation
- **ISO 8601 timestamp** validation for authentication
- **Card association** through nested validation

## Reconstruction Guidelines

### 1. File Structure Recreation
```bash
mkdir -p src/toss-client/responses/
touch src/toss-client/responses/accept-toss-card-auto-billing.response.ts
touch src/toss-client/responses/get-toss-billing-key-with-customer-or-auth-key-success.response.ts
```

### 2. Implementation Order
1. Ensure base DTO classes exist in payments handler
2. Create response classes extending appropriate base DTOs
3. Export classes for interface and service consumption
4. Verify type compatibility with interface definitions

### 3. Base DTO Dependencies
- **TossPaymentDto**: Must exist in `../../handler/payments/dto/toss-payment.dto`
- **TossBillingDto**: Must exist in `../../handler/payments/dto/toss-billing.dto`
- **Validation**: Base DTOs must include complete validation decorators
- **Documentation**: Base DTOs must include Swagger API documentation

### 4. Integration Requirements
- Response classes must align with interface method return types
- Service implementation must return instances of these response classes
- Error handling must be consistent with NestJS patterns
- Type system must prevent runtime errors

## Usage Patterns

### Service Implementation Example
```typescript
@Injectable()
export class TossClientService {
  async acceptCardAutoBilling(
    pathData: AcceptCardAutoBillingParamDto,
    bodyData: AcceptCardAutoBillingBodyDto
  ): Promise<AcceptTossCardAutoBillingResponse> {
    // Call Toss API
    const response = await this.httpService.post(url, bodyData);
    
    // Return typed response
    return plainToClass(AcceptTossCardAutoBillingResponse, response.data);
  }
  
  async getBillingKeyWithCustomerKey(
    bodyData: GetTossBillingKeyWithCustomerKeyBodyDto
  ): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse> {
    // Call Toss API
    const response = await this.httpService.post(url, bodyData);
    
    // Return typed response
    return plainToClass(GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse, response.data);
  }
}
```

### Consumer Pattern
```typescript
// Payment processing
const autoBillingResult: AcceptTossCardAutoBillingResponse = 
  await this.tossClient.acceptCardAutoBilling(pathData, bodyData);

// Access payment details
console.log(autoBillingResult.paymentKey);
console.log(autoBillingResult.totalAmount);
console.log(autoBillingResult.status);

// Billing key management
const billingKeyResult: GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse = 
  await this.tossClient.getBillingKeyWithCustomerKey(bodyData);

// Access billing details
console.log(billingKeyResult.billingKey);
console.log(billingKeyResult.customerKey);
console.log(billingKeyResult.card);
```

## Critical Infrastructure Notes

As a P0 critical infrastructure component, this module:

- **Ensures Type Safety**: Prevents runtime errors in payment response handling
- **Maintains API Compatibility**: Matches Toss Payments API response structures
- **Enables Business Operations**: Supports both one-time and recurring payment processing
- **Provides Data Integrity**: Comprehensive validation ensures data quality
- **Supports Audit Requirements**: Complete transaction and billing key information

The response classes are essential for proper payment system operation and any changes must be carefully coordinated with the base DTO classes and consuming services.

## Security Considerations

### 1. Sensitive Data Handling
- **Customer Keys**: Must be generated as secure UUIDs, not predictable values
- **Billing Keys**: Sensitive data that enables recurring payments
- **Card Information**: Handled through secure nested objects
- **Transaction Data**: Complete payment information requires secure handling

### 2. Validation Requirements
- **Input Validation**: Inherited from base DTOs with class-validator
- **Output Validation**: Response data validated against API specifications
- **Type Safety**: Prevents data corruption through strong typing
- **Documentation**: Clear security warnings in API documentation

### 3. Compliance
- **PCI Compliance**: Payment data handling follows security standards
- **Data Protection**: Customer information protected through proper validation
- **Audit Trail**: Complete transaction information for compliance requirements
- **API Security**: Proper authentication and authorization required for access