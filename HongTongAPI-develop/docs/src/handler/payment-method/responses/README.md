# Payment Method Responses Documentation

## Component Overview

**Path**: `./src/handler/payment-method/responses`  
**Type**: FOLDER - API Response Layer  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Payment System - API Interface  

## Purpose and Role

The payment-method responses folder contains TypeScript class definitions for API response structures used in payment method management endpoints. This component serves as the data transfer layer for returning payment method information to API clients in the 현장통 (HongTong) construction site management system.

## Technical Architecture

### Response Structure

The folder contains a single response class:

#### FindOnePaymentMethodDefaultSuccessResponse

**Location**: `src/handler/payment-method/responses/find-one-payment-method.success.response.ts:4`

```typescript
export class FindOnePaymentMethodDefaultSuccessResponse extends BaseResponseVersioning
```

**Inheritance Hierarchy**:
- Extends `BaseResponseVersioning` (Standard API response base class)
- Implements 현장통 API response patterns

## Core Implementation Details

### Response Class Definition

The response class represents successful payment method retrieval with the following structure:

#### Base Class Integration
```typescript
export class FindOnePaymentMethodDefaultSuccessResponse extends BaseResponseVersioning
```

- **Base Class**: `BaseResponseVersioning`
- **Location**: `src/base/responseBaseClass.ts`
- **Purpose**: Provides standard API response structure (status, versioning, metadata)

#### Response Fields

1. **Payment Method Data**
   ```typescript
   @ApiProperty({
     description: 'PaymentMethod 내용.(Toss Payment method 객체)',
     required: false,
     nullable: true,
   })
   method: object;
   ```
   - **Type**: `object` (flexible JSON structure)
   - **Purpose**: Contains Toss Payment method object data
   - **Nullability**: Optional and nullable
   - **Content**: Payment provider-specific method information

2. **Billing Key**
   ```typescript
   @ApiProperty({
     description: 'PaymentMethod 정기 결제용 등록인 경우 billingKey',
     required: false,
     nullable: true,
   })
   billingKey: string;
   ```
   - **Type**: `string`
   - **Purpose**: Recurring payment billing key for subscription services
   - **Nullability**: Optional and nullable
   - **Usage**: Enables automatic recurring billing

### API Documentation Structure

Both fields include comprehensive Swagger documentation:
- **Korean Descriptions**: Business context in Korean language
- **Optionality**: Both fields marked as `required: false`
- **Nullability**: Both fields marked as `nullable: true`
- **Business Context**: Clear explanations of payment system integration

## Business Logic and Rules

### Response Data Flow
1. **Successful Retrieval**: Response returned when payment method is found
2. **Optional Data**: Both `method` and `billingKey` can be null
3. **Toss Integration**: Method field contains Toss Payment system data
4. **Subscription Support**: Billing key enables recurring payment functionality

### Data Handling
- **Flexible Schema**: Object type allows varying payment method structures
- **Null Safety**: All fields designed to handle null values gracefully
- **Provider Agnostic**: Structure supports different payment providers

## Integration Points

### Internal Dependencies

1. **Base Response Class**: `BaseResponseVersioning`
   - Location: `src/base/responseBaseClass.ts`
   - Provides: Standard API response structure, versioning, status codes
   - Purpose: Consistent API response format across all endpoints

### External Dependencies

1. **NestJS Swagger**
   - Decorator: `@ApiProperty`
   - Purpose: API documentation generation
   - Usage: Automatic OpenAPI specification generation

### Related Components

1. **PaymentMethod Entity**
   - Location: `src/handler/payment-method/entities/payment-method.entity.ts`
   - Relationship: Response mirrors entity field structure
   - Mapping: Direct field correspondence for API responses

2. **Payment Method Service**
   - Expected location: `src/handler/payment-method/payment-method.service.ts`
   - Purpose: Business logic layer that populates this response
   - Usage: Service methods return instances of this response class

### Toss Payment Integration

- **Method Object**: Contains Toss Payment API response structure
- **Billing Key**: Stores Toss Payment billing key for recurring payments
- **API Compatibility**: Structure designed to match Toss Payment system responses

## Technical Specifications

### Response Schema
```typescript
{
  // Inherited from BaseResponseVersioning
  // - status, version, timestamp, etc.
  
  // Payment Method specific fields
  method?: object | null,      // Toss Payment method object
  billingKey?: string | null   // Recurring payment key
}
```

### HTTP Usage Context
- **Endpoint**: `GET /payment-method/{id}` (expected)
- **Status Code**: 200 OK (successful retrieval)
- **Content-Type**: `application/json`
- **Response Format**: JSON with payment method data

### Field Specifications
| Field | Type | Required | Nullable | Purpose |
|-------|------|----------|----------|---------|
| method | object | false | true | Toss Payment method data |
| billingKey | string | false | true | Recurring payment key |

## Reconstruction Guidelines

### Response Class Creation Steps

1. **Import Dependencies**
   ```typescript
   import { BaseResponseVersioning } from '../../../base/responseBaseClass';
   import { ApiProperty } from '@nestjs/swagger';
   ```

2. **Class Declaration**
   ```typescript
   export class FindOnePaymentMethodDefaultSuccessResponse extends BaseResponseVersioning
   ```

3. **Method Field Setup**
   ```typescript
   @ApiProperty({
     description: 'PaymentMethod 내용.(Toss Payment method 객체)',
     required: false,
     nullable: true,
   })
   method: object;
   ```

4. **Billing Key Field Setup**
   ```typescript
   @ApiProperty({
     description: 'PaymentMethod 정기 결제용 등록인 경우 billingKey',
     required: false,
     nullable: true,
   })
   billingKey: string;
   ```

### Usage Integration

1. **Controller Integration**
   ```typescript
   @ApiOkResponse({
     description: '결제 방법 조회 성공',
     type: FindOnePaymentMethodDefaultSuccessResponse,
   })
   async findOne(): Promise<FindOnePaymentMethodDefaultSuccessResponse>
   ```

2. **Service Layer Mapping**
   ```typescript
   // Map entity to response
   const response = new FindOnePaymentMethodDefaultSuccessResponse();
   response.method = paymentMethodEntity.method;
   response.billingKey = paymentMethodEntity.billingKey;
   ```

### Additional Response Classes

Consider creating additional response classes for:
- **List Responses**: Array of payment methods
- **Creation Responses**: Newly created payment method confirmation
- **Update Responses**: Modified payment method data
- **Error Responses**: Payment method not found, validation errors

## Domain Context

### System Map Reference
- **Domain**: Payment System (P1 Priority)
- **Module**: `/src/handler/payment-method/` (11 files total)
- **Layer**: API Response Layer
- **Related**: `responses/` folder (1 file currently)

### Terminology Alignment
- **PaymentMethod**: 결제수단 (Payment method in 현장통 domain)
- **BillingKey**: 정기결제키 (Recurring payment key)
- **Method**: 결제방법 (Payment method object from Toss)

### Architecture Compliance
- Follows established 현장통 response patterns
- Extends standard base response class
- Implements Swagger documentation standards
- Maintains consistency with entity structure

### API Design Patterns
- **Nullability**: Graceful handling of optional data
- **Flexibility**: Object type for varying payment provider schemas
- **Documentation**: Comprehensive Korean descriptions for business context
- **Consistency**: Standard field naming and structure alignment

---

*This documentation reflects the payment method response structure as of the current codebase analysis. The response class serves as a critical interface layer for payment method data retrieval in construction site management workflows.*