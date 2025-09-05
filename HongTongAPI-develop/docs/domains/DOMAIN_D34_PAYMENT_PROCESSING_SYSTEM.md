# DOMAIN D34: Payment Processing System

## Domain Overview

**Domain ID**: D34  
**Domain Name**: Payment Processing System  
**File Count**: 12 files assigned to D34 domain
**Category**: Business  
**Description**: Comprehensive payment processing system with Toss Payments integration, subscription billing, and payment lifecycle management

## Component Systems Analysis

### 1. Payment Method Management (`payment-method/`)
- **Purpose**: Core payment method registration and management
- **Components**:
  - Payment method entity and service layer
  - Toss Payments integration for billing key storage
  - Security controls for payment method privacy
  - TongPlace association for payment method binding

### 2. Payments Processing (`payments/`)
- **Purpose**: Comprehensive payment processing and transaction management
- **Components**:
  - Payment entity with subscription management
  - Full Toss Payments API integration
  - Payment lifecycle state machine
  - Card management and status tracking
  - Error handling and failure recovery

### 3. Toss Payments Client (`toss-client/`)
- **Purpose**: Direct integration with Toss Payments API
- **Components**:
  - Billing key management (customer key, auth key)
  - Card auto-billing acceptance
  - API response handling
  - Transaction processing interface

### 4. Payment Queue Processing (`schedule-queue/payment-*`)
- **Purpose**: Asynchronous payment processing using BullMQ
- **Components**:
  - Payment processor for background operations
  - Queue job management
  - Error handling and retry logic

### 5. Group Provider Integration (`group-providers/`)
- **Purpose**: Dependency injection management for payment components
- **Components**:
  - Payment method providers
  - Payments service providers
  - Cross-module dependency configuration

### 6. TongPlace Payment Integration (`tong-places/`)
- **Purpose**: Integration between payment methods and construction sites
- **Components**:
  - Payment method addition to TongPlace
  - TongPlace with payment method responses
  - Site-specific payment configurations

## Detailed File Index (Domain-Specific)

| ID | Path | Description | Domain | Source | Related |
|----|------|-------------|---------|---------|---------|
| 263 | docs/src/handler/payment-method/README.md | Payment method management with Toss Payments integration | D34 | src/handler/payment-method/* | 264, 265, 266, 267, 268 |
| 264 | docs/src/handler/payment-method/constants/README.md | Payment method query optimization constants with security controls | D34 | src/handler/payment-method/constants/* | 263, 265 |
| 265 | docs/src/handler/payment-method/dto/README.md | Payment method DTOs with Toss Payments API compatibility | D34 | src/handler/payment-method/dto/* | 263, 264, 266 |
| 266 | docs/src/handler/payment-method/entities/README.md | Payment method entity with TongPlace association and billing key storage | D34 | src/handler/payment-method/entities/* | 265, 267 |
| 267 | docs/src/handler/payment-method/responses/README.md | Payment method API response structure with privacy controls | D34 | src/handler/payment-method/responses/* | 266, 268 |
| 268 | docs/src/handler/payments/README.md | Comprehensive payment processing system with subscription state machine | D34 | src/handler/payments/* | 267, 269, 270 |
| 269 | docs/src/handler/payments/constants/README.md | Payment processing constants with complete Toss Payments API integration | D34 | src/handler/payments/constants/* | 268, 270 |
| 270 | docs/src/handler/payments/dto/README.md | Payment processing DTOs with full Toss Payments API compatibility | D34 | src/handler/payments/dto/* | 268, 269 |
| 271 | docs/src/handler/payments/entities/README.md | Payment entity with subscription management and composite primary keys | D34 | src/handler/payments/entities/* | 270, 272 |
| 272 | docs/src/handler/payments/enum/README.md | Toss Payments integration enums with card management and status tracking | D34 | src/handler/payments/enum/* | 271, 273 |
| 273 | docs/src/handler/payments/infterface/README.md | Subscription plan handler interfaces with transaction support | D34 | src/handler/payments/infterface/* | 272, 274 |
| 274 | docs/src/handler/payments/responses/README.md | Payment API response structures with status tracking and relationships | D34 | src/handler/payments/responses/* | 273, 275 |
| *A01 | src/group-providers/payment-method.providers.ts | Payment method dependency injection providers | D34 | src/group-providers/* | 263-267 |
| *A02 | src/group-providers/payments.providers.ts | Payments service dependency injection providers | D34 | src/group-providers/* | 268-274 |
| *A03 | src/handler/payment-method/constants/payment-method.default-select.ts | Payment method default field selection constants | D34 | src/handler/payment-method/constants/* | 264 |
| *A04 | src/handler/payment-method/constants/payment-method.relation-select.ts | Payment method relationship field selection constants | D34 | src/handler/payment-method/constants/* | 264 |
| *A05 | src/handler/payment-method/dto/create-payment-method.dto.ts | Payment method creation DTO with validation | D34 | src/handler/payment-method/dto/* | 265 |
| *A06 | src/handler/payment-method/dto/delete-payment-method.dto.ts | Payment method deletion DTO with security checks | D34 | src/handler/payment-method/dto/* | 265 |
| *A07 | src/handler/payment-method/dto/find-payment-method.dto.ts | Payment method query DTO with filtering | D34 | src/handler/payment-method/dto/* | 265 |
| *A08 | src/handler/payment-method/entities/payment-method.entity.ts | Payment method entity with TongPlace association | D34 | src/handler/payment-method/entities/* | 266 |
| *A09 | src/handler/payment-method/payment-method.module.ts | Payment method NestJS module configuration | D34 | src/handler/payment-method/* | 263 |
| *A10 | src/handler/payment-method/payment-method.provider.ts | Payment method repository provider | D34 | src/handler/payment-method/* | 263 |
| *A11 | src/handler/payment-method/payment-method.service.spec.ts | Payment method service unit tests | D34 | src/handler/payment-method/* | 263 |
| *A12 | src/handler/payment-method/payment-method.service.ts | Payment method business logic service | D34 | src/handler/payment-method/* | 263 |
| *A13 | src/handler/payment-method/responses/find-one-payment-method.success.response.ts | Payment method single record response | D34 | src/handler/payment-method/responses/* | 267 |
| *A14 | src/handler/payments/constants/payments.default-select.ts | Payments default field selection constants | D34 | src/handler/payments/constants/* | 269 |
| *A15 | src/handler/payments/constants/payments.relation-select.ts | Payments relationship field selection constants | D34 | src/handler/payments/constants/* | 269 |
| *A16 | src/handler/payments/constants/remo-payment-type-constants.ts | Remo payment type constant definitions | D34 | src/handler/payments/constants/* | 269 |
| *A17 | src/handler/payments/constants/toss-billing-constants.ts | Toss billing API constants | D34 | src/handler/payments/constants/* | 269 |
| *A18 | src/handler/payments/constants/toss-brand-pay-api-error-code-constants.ts | Toss brand pay API error code constants | D34 | src/handler/payments/constants/* | 269 |
| *A19 | src/handler/payments/constants/toss-card-constants.ts | Toss card type and configuration constants | D34 | src/handler/payments/constants/* | 269 |
| *A20 | src/handler/payments/constants/toss-card-promotion-constants.ts | Toss card promotion constants | D34 | src/handler/payments/constants/* | 269 |
| *A21 | src/handler/payments/constants/toss-cash-receipt-constants.ts | Toss cash receipt constants | D34 | src/handler/payments/constants/* | 269 |
| *A22 | src/handler/payments/constants/toss-checkout-constants.ts | Toss checkout process constants | D34 | src/handler/payments/constants/* | 269 |
| *A23 | src/handler/payments/constants/toss-core-api-error-code-constants.ts | Toss core API error code constants | D34 | src/handler/payments/constants/* | 269 |
| *A24 | src/handler/payments/constants/toss-discount-constants.ts | Toss discount system constants | D34 | src/handler/payments/constants/* | 269 |
| *A25 | src/handler/payments/constants/toss-easypay-constants.ts | Toss easypay constants | D34 | src/handler/payments/constants/* | 269 |
| *A26 | src/handler/payments/constants/toss-failure-constants.ts | Toss payment failure constants | D34 | src/handler/payments/constants/* | 269 |
| *A27 | src/handler/payments/constants/toss-fee-constants.ts | Toss fee calculation constants | D34 | src/handler/payments/constants/* | 269 |
| *A28 | src/handler/payments/constants/toss-gift-certificate-constants.ts | Toss gift certificate constants | D34 | src/handler/payments/constants/* | 269 |
| *A29 | src/handler/payments/constants/toss-mobile-phone-constants.ts | Toss mobile phone payment constants | D34 | src/handler/payments/constants/* | 269 |
| *A30 | src/handler/payments/constants/toss-payment-type-constants.ts | Toss payment type constants | D34 | src/handler/payments/constants/* | 269 |
| *A31 | src/handler/payments/constants/toss-receipt-constants.ts | Toss receipt constants | D34 | src/handler/payments/constants/* | 269 |
| *A32 | src/handler/payments/constants/toss-settlement-constants.ts | Toss settlement constants | D34 | src/handler/payments/constants/* | 269 |
| *A33 | src/handler/payments/constants/toss-transaction-constants.ts | Toss transaction constants | D34 | src/handler/payments/constants/* | 269 |
| *A34 | src/handler/payments/constants/toss-transfer-constants.ts | Toss transfer constants | D34 | src/handler/payments/constants/* | 269 |
| *A35 | src/handler/payments/constants/toss-virtual-account-contants.ts | Toss virtual account constants | D34 | src/handler/payments/constants/* | 269 |
| *A36 | src/handler/payments/dto/create-payment.dto.ts | Payment creation DTO with validation | D34 | src/handler/payments/dto/* | 270 |
| *A37 | src/handler/payments/dto/find-payment.dto.ts | Payment query DTO with filtering | D34 | src/handler/payments/dto/* | 270 |
| *A38 | src/handler/payments/dto/request-billing-key.dto.ts | Billing key request DTO | D34 | src/handler/payments/dto/* | 270 |
| *A39 | src/handler/payments/dto/toss-billing.dto.ts | Toss billing DTO definitions | D34 | src/handler/payments/dto/* | 270 |
| *A40 | src/handler/payments/dto/toss-cancel-payment.dto.ts | Toss payment cancellation DTO | D34 | src/handler/payments/dto/* | 270 |
| *A41 | src/handler/payments/dto/toss-card.dto.ts | Toss card information DTO | D34 | src/handler/payments/dto/* | 270 |
| *A42 | src/handler/payments/dto/toss-cash-receipt.dto.ts | Toss cash receipt DTO | D34 | src/handler/payments/dto/* | 270 |
| *A43 | src/handler/payments/dto/toss-checkout.dto.ts | Toss checkout DTO | D34 | src/handler/payments/dto/* | 270 |
| *A44 | src/handler/payments/dto/toss-discount.dto.ts | Toss discount DTO | D34 | src/handler/payments/dto/* | 270 |
| *A45 | src/handler/payments/dto/toss-easypay.dto.ts | Toss easypay DTO | D34 | src/handler/payments/dto/* | 270 |
| *A46 | src/handler/payments/dto/toss-failure.dto.ts | Toss payment failure DTO | D34 | src/handler/payments/dto/* | 270 |
| *A47 | src/handler/payments/dto/toss-fee.dto.ts | Toss fee DTO | D34 | src/handler/payments/dto/* | 270 |
| *A48 | src/handler/payments/dto/toss-gift-certificate.dto.ts | Toss gift certificate DTO | D34 | src/handler/payments/dto/* | 270 |
| *A49 | src/handler/payments/dto/toss-mobile-phone.dto.ts | Toss mobile phone payment DTO | D34 | src/handler/payments/dto/* | 270 |
| *A50 | src/handler/payments/dto/toss-payment.dto.ts | Toss payment DTO | D34 | src/handler/payments/dto/* | 270 |
| *A51 | src/handler/payments/dto/toss-receipt.dto.ts | Toss receipt DTO | D34 | src/handler/payments/dto/* | 270 |
| *A52 | src/handler/payments/dto/toss-settlement.dto.ts | Toss settlement DTO | D34 | src/handler/payments/dto/* | 270 |
| *A53 | src/handler/payments/dto/toss-transaction.dto.ts | Toss transaction DTO | D34 | src/handler/payments/dto/* | 270 |
| *A54 | src/handler/payments/dto/toss-transfer.dto.ts | Toss transfer DTO | D34 | src/handler/payments/dto/* | 270 |
| *A55 | src/handler/payments/dto/toss-virtual-account.dto.ts | Toss virtual account DTO | D34 | src/handler/payments/dto/* | 270 |
| *A56 | src/handler/payments/dto/update-payment.dto.ts | Payment update DTO | D34 | src/handler/payments/dto/* | 270 |
| *A57 | src/handler/payments/entities/payment.entity.ts | Payment entity with subscription management | D34 | src/handler/payments/entities/* | 271 |
| *A58 | src/handler/payments/enum/order-subscribe-plan-handler.enum.ts | Order subscription plan handler enum | D34 | src/handler/payments/enum/* | 272 |
| *A59 | src/handler/payments/enum/toss-card-code.enum.ts | Toss card code enum | D34 | src/handler/payments/enum/* | 272 |
| *A60 | src/handler/payments/enum/toss-card-status.enum.ts | Toss card status enum | D34 | src/handler/payments/enum/* | 272 |
| *A61 | src/handler/payments/enum/toss-card-translate.enum.ts | Toss card translation enum | D34 | src/handler/payments/enum/* | 272 |
| *A62 | src/handler/payments/enum/toss-card-type.enum.ts | Toss card type enum | D34 | src/handler/payments/enum/* | 272 |
| *A63 | src/handler/payments/infterface/order-subscribe-plan-handler.interface.ts | Order subscription plan handler interface | D34 | src/handler/payments/infterface/* | 273 |
| *A64 | src/handler/payments/payments.controller.spec.ts | Payments controller unit tests | D34 | src/handler/payments/* | 268 |
| *A65 | src/handler/payments/payments.controller.ts | Payments REST API controller | D34 | src/handler/payments/* | 268 |
| *A66 | src/handler/payments/payments.module.ts | Payments NestJS module configuration | D34 | src/handler/payments/* | 268 |
| *A67 | src/handler/payments/payments.provider.ts | Payments repository provider | D34 | src/handler/payments/* | 268 |
| *A68 | src/handler/payments/payments.service.spec.ts | Payments service unit tests | D34 | src/handler/payments/* | 268 |
| *A69 | src/handler/payments/payments.service.ts | Payments business logic service | D34 | src/handler/payments/* | 268 |
| *A70 | src/handler/payments/responses/payment.success.response.ts | Payment operation success response | D34 | src/handler/payments/responses/* | 274 |
| *A71 | src/handler/scehdule-queue/payment-processor.provide.ts | Payment processor provider for queue system | D34 | src/handler/scehdule-queue/* | D40 |
| *A72 | src/handler/scehdule-queue/payment-processor.spec.ts | Payment processor unit tests | D34 | src/handler/scehdule-queue/* | D40 |
| *A73 | src/handler/scehdule-queue/payment.processor.ts | Payment background job processor | D34 | src/handler/scehdule-queue/* | D40 |
| *A74 | src/handler/tong-places/responses/tong-place-add-payment-method.success.response.ts | TongPlace payment method addition response | D34 | src/handler/tong-places/responses/* | D22 |
| *A75 | src/handler/tong-places/responses/tong-place-with-payment-method.success.response.ts | TongPlace with payment method response | D34 | src/handler/tong-places/responses/* | D22 |
| *A76 | src/toss-client/dto/accept-card-auto-billing.dto.ts | Toss card auto-billing acceptance DTO | D34 | src/toss-client/dto/* | TBD |
| *A77 | src/toss-client/dto/get-toss-billing-key-with-auth-key.dto.ts | Toss billing key with auth key DTO | D34 | src/toss-client/dto/* | TBD |
| *A78 | src/toss-client/dto/get-toss-billing-key-with-customer-key.dto.ts | Toss billing key with customer key DTO | D34 | src/toss-client/dto/* | TBD |
| *A79 | src/toss-client/interface/toss-client.inerface.ts | Toss client interface definition | D34 | src/toss-client/interface/* | TBD |
| *A80 | src/toss-client/responses/accept-toss-card-auto-billing.response.ts | Toss card auto-billing acceptance response | D34 | src/toss-client/responses/* | TBD |
| *A81 | src/toss-client/responses/get-toss-billing-key-with-customer-or-auth-key-success.response.ts | Toss billing key success response | D34 | src/toss-client/responses/* | TBD |
| *A82 | src/toss-client/toss-client.module.ts | Toss client NestJS module | D34 | src/toss-client/* | TBD |
| *A83 | src/toss-client/toss-client.provider.ts | Toss client provider | D34 | src/toss-client/* | TBD |
| *A84 | src/toss-client/toss-client.spec.ts | Toss client unit tests | D34 | src/toss-client/* | TBD |
| *A85 | src/toss-client/toss-client.ts | Toss client service implementation | D34 | src/toss-client/* | TBD |

## Technical Architecture

### 1. Entity Design Pattern
- **Payment Entity**: Complex entity with subscription management and composite primary keys
- **PaymentMethod Entity**: Associated with TongPlace entities for site-specific payments
- **Relationship Management**: Many-to-one relationships with subscription plans and organizations

### 2. Toss Payments Integration Architecture
- **API Client Layer**: Direct HTTP client for Toss Payments API
- **DTO Mapping Layer**: Comprehensive DTOs for all Toss Payments API endpoints
- **Constants Layer**: Extensive constants for error codes, payment types, and configurations
- **Response Handling**: Standardized response processing with error handling

### 3. State Machine Pattern
- **Payment Lifecycle**: States from creation to completion/cancellation
- **Subscription Management**: Integration with subscription plan lifecycles
- **Error Recovery**: Automatic retry mechanisms for failed payments

### 4. Queue Processing Architecture
- **BullMQ Integration**: Asynchronous payment processing
- **Payment Processor**: Background job processing for payment operations
- **Failure Handling**: Comprehensive error handling and retry logic

### 5. Security Architecture
- **Billing Key Management**: Secure storage and handling of billing keys
- **Privacy Controls**: Field-level privacy controls for payment information
- **API Security**: Comprehensive authentication and authorization

## Business Context

### 1. Construction Industry Payment Processing
- **TongPlace Integration**: Payments associated with specific construction sites
- **Subscription-Based Billing**: Monthly/annual subscription payments for construction management services
- **Multi-Organization Support**: Support for different organization types and their payment needs

### 2. Payment Method Management
- **Registration Flow**: Secure payment method registration with Toss Payments
- **Billing Key Storage**: Secure storage of billing keys for recurring payments
- **Multi-Payment Support**: Support for various payment methods (cards, mobile payments, virtual accounts)

### 3. Transaction Processing
- **Real-Time Processing**: Immediate payment processing for critical operations
- **Batch Processing**: Background processing for subscription renewals
- **Failure Recovery**: Automatic retry mechanisms for failed transactions

### 4. Financial Compliance
- **Receipt Management**: Comprehensive receipt and settlement tracking
- **Audit Trail**: Complete transaction history and audit capabilities
- **Regulatory Compliance**: Adherence to Korean financial regulations

## Development Guidelines

### 1. Toss Payments Integration
- **API Version Management**: Maintain compatibility with Toss Payments API versions
- **Error Handling**: Implement comprehensive error handling for all API calls
- **Rate Limiting**: Respect API rate limits and implement appropriate throttling
- **Testing**: Use Toss Payments sandbox environment for testing

### 2. Security Best Practices
- **Sensitive Data**: Never log or expose sensitive payment information
- **Encryption**: Encrypt sensitive data at rest and in transit
- **Access Control**: Implement strict access controls for payment operations
- **Audit Logging**: Log all payment operations for security auditing

### 3. Performance Optimization
- **Database Indexing**: Optimize queries with appropriate indexes
- **Caching**: Implement caching for frequently accessed payment data
- **Background Processing**: Use queue processing for heavy payment operations
- **Connection Pooling**: Optimize database connections for high throughput

### 4. Error Handling and Monitoring
- **Comprehensive Logging**: Log all payment operations and errors
- **Alerting**: Implement monitoring and alerting for payment failures
- **Retry Logic**: Implement appropriate retry mechanisms for transient failures
- **Fallback Strategies**: Provide fallback options for critical payment operations

### 5. Testing Strategy
- **Unit Testing**: Comprehensive unit tests for all payment components
- **Integration Testing**: Test integration with Toss Payments API
- **Security Testing**: Regular security testing for payment flows
- **Performance Testing**: Load testing for high-volume payment scenarios

## Related Systems

### Primary Dependencies
- **D42 (Subscription Plan Management)**: Payment processing for subscription plans
- **D22 (Partner Company Management)**: TongPlace payment method associations
- **D40 (Background Job Processing)**: Asynchronous payment processing
- **D35 (Permission Management)**: Access control for payment operations

### Secondary Dependencies
- **D12 (Resource Management & Quotas)**: Payment-based quota management
- **D33 (Organization Resource Quota)**: Organization-level payment processing
- **D07 (Security & Error Handling)**: Security controls and error handling

### External Integrations
- **Toss Payments API**: Primary payment processing service
- **AWS SES**: Email notifications for payment events
- **Redis**: Caching and session management for payment flows
- **MySQL**: Primary database for payment data storage

## Monitoring and Maintenance

### 1. Performance Metrics
- **Payment Success Rate**: Monitor successful payment completion rates
- **API Response Times**: Track Toss Payments API response times
- **Queue Processing**: Monitor payment queue processing performance
- **Database Performance**: Track payment-related database query performance

### 2. Security Monitoring
- **Failed Payment Attempts**: Monitor and alert on unusual payment failures
- **Billing Key Management**: Audit billing key creation and usage
- **API Security**: Monitor for unauthorized API access attempts
- **Data Privacy**: Ensure compliance with data privacy regulations

### 3. Business Metrics
- **Transaction Volume**: Track payment transaction volumes
- **Revenue Processing**: Monitor subscription revenue processing
- **Error Rates**: Track payment error rates and types
- **Customer Impact**: Monitor customer-facing payment issues

### 4. Operational Procedures
- **Payment Recovery**: Procedures for handling failed payments
- **Subscription Management**: Processes for subscription lifecycle management
- **Billing Key Rotation**: Procedures for secure billing key management
- **Incident Response**: Emergency procedures for payment system issues