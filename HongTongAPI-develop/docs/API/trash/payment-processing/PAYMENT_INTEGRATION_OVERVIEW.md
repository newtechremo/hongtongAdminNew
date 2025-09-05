# Payment Integration System Overview
## HyeonJangTong Construction Safety Platform

### Executive Summary

This document provides comprehensive documentation for the payment integration endpoints of the HyeonJangTong construction safety platform, specifically focusing on Toss Payments integration, billing key management, and webhook handling for subscription-based services.

The payment system is designed to handle recurring billing for construction site management services, providing secure card registration, automated billing, and comprehensive payment confirmation workflows.

### System Architecture

#### Core Components

1. **Payment Controller** (`/src/handler/payments/payments.controller.ts`)
   - Primary payment API endpoints
   - Billing authentication workflows
   - Payment confirmation handling

2. **Payment Service** (`/src/handler/payments/payments.service.ts`)
   - Business logic for payment processing
   - Subscription plan management
   - Payment state transitions

3. **Toss Client Integration** (`/src/toss-client/`)
   - Direct integration with Toss Payments API
   - Billing key management
   - Automated billing processing

4. **Payment Entity System**
   - MySQL-based payment tracking
   - Subscription plan relationships
   - Payment status management

### Key Business Processes

#### 1. Billing Key Registration Workflow
The system supports card registration through Toss Payments widget integration:
- Customer redirected to billing authentication endpoint after card registration
- System validates authentication key and customer key
- Billing key issued for future automated payments

#### 2. Subscription Payment Management
Comprehensive subscription lifecycle management:
- Payment plan upgrades/downgrades
- Failed payment retry mechanisms
- Payment state tracking (READY, IN-PROGRESS, DONE, FAILED, EXPIRED, CANCELED)

#### 3. Automated Billing Processing
Recurring payment processing for subscription services:
- Automatic card charging using stored billing keys
- Payment confirmation and validation
- Error handling and retry logic

### Integration Points

#### Toss Payments API Integration
- **Host**: `api.tosspayments.com`
- **Version**: `v1`
- **Authentication**: Basic Auth with Base64-encoded secret key
- **Supported Payment Types**: NORMAL, BILLING, BRANDPAY

#### Webhook Support
The system is designed to handle Toss Payments webhook events:
- Payment status change notifications
- Virtual account deposit callbacks
- Billing key status updates

### Security Considerations

#### Authentication & Authorization
- JWT-based authentication for API endpoints
- Role-based access control for admin functions
- Secure billing key storage and management

#### Payment Security
- PCI DSS compliant payment processing through Toss Payments
- Encrypted communication with payment gateway
- Webhook signature validation for authentic requests

#### Data Protection
- Sensitive payment data handled by certified payment provider
- Customer information encrypted at rest
- Audit trails for all payment transactions

### API Endpoint Categories

1. **Billing Authentication Endpoints**
   - Production and test billing key request handling
   - Customer authentication workflows

2. **Payment Confirmation Endpoints**
   - Payment approval and confirmation
   - Transaction validation

3. **Test & Development Endpoints**
   - Sandbox environment support
   - Test order ID generation
   - Development webhook testing

### Error Handling Strategy

#### Payment Gateway Errors
- Comprehensive error code mapping from Toss Payments
- HTTP status code transformation
- User-friendly error messages

#### Business Logic Errors
- Payment state validation
- Subscription plan conflict resolution
- Retry mechanisms for failed payments

### Compliance & Standards

#### Payment Industry Standards
- PCI DSS Level 1 compliance through Toss Payments
- Korean payment regulations compliance
- Financial data protection requirements

#### API Design Standards
- RESTful API design principles
- OpenAPI/Swagger documentation
- Consistent error response formats

---

**Next Sections:**
- [Billing Key Management API](./BILLING_KEY_MANAGEMENT_API.md)
- [Payment Confirmation API](./PAYMENT_CONFIRMATION_API.md)  
- [Webhook Integration Guide](./WEBHOOK_INTEGRATION_GUIDE.md)
- [Security Implementation](./SECURITY_IMPLEMENTATION.md)
- [Error Handling Reference](./ERROR_HANDLING_REFERENCE.md)