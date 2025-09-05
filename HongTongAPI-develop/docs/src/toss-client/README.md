# Toss Client Component Documentation (P0 - Critical Infrastructure)

## Component Overview

The `src/toss-client` component is a critical P0 infrastructure module that provides secure integration with Toss Payments API for the HongTong payment system. It implements a comprehensive client library for billing key management and auto-billing functionality, supporting the core payment operations of the application.

## Technical Architecture

### Core Components

1. **TossClient** (`toss-client.ts`) - Main Toss Payments API client
2. **TossClientModule** (`toss-client.module.ts`) - NestJS module definition
3. **TossClientProvider** (`toss-client.provider.ts`) - Factory provider for client instantiation
4. **ITossClientMethodInterface** (`interface/toss-client.inerface.ts`) - Type definitions
5. **DTOs** (`dto/`) - Request/response data transfer objects
6. **Responses** (`responses/`) - API response type definitions

### Dependencies

#### Internal Dependencies
- `../constants/ProvideConstants` - Provides `TOSS` injection token
- `../handler/payments/constants/` - Payment type constants and error codes
- `../handler/payments/dto/` - Payment and billing DTOs
- `../utils/` - Validation utilities and markdown helpers
- `../exceptions/http/` - Custom HTTP exceptions

#### External Dependencies
- `@nestjs/common` - NestJS core framework
- `@nestjs/axios` - HTTP client integration
- `@nestjs/config` - Configuration management
- `class-transformer` - Object transformation
- `class-validator` - DTO validation
- `rxjs` - Reactive programming
- `axios` - HTTP client library
- `lodash` - Utility functions

## Core Implementation Details

### TossClient Class

**Location**: `src/toss-client/toss-client.ts:30`

```typescript
export class TossClient implements ITossClientMethodInterface
```

#### Configuration Properties

**API Configuration** (`toss-client.ts:31-34`):
```typescript
private readonly API_VERSION = 1;
private readonly HOST = TOSS_PAYMENT_API_HOST;
private readonly API_BASE_URL = `https://${this.HOST}/v${this.API_VERSION}`;
```

**Authentication** (`toss-client.ts:35-36`):
```typescript
private Authorization: string;
public static readonly PREFIX_AUTHORIZATION = 'Basic ';
```

#### Constructor and Authentication

**Constructor** (`toss-client.ts:37`):
```typescript
constructor(httpService: HttpService, secretKey: string)
```

**Authorization Generation** (`toss-client.ts:42`):
```typescript
static generateAuthorization(secretKey: string)
```

**Implementation Details**:
- Validates secret key using lodash utilities
- Creates Base64-encoded Basic Auth header
- Throws `TossClientInvalidSecretKeyError` for invalid keys
- Pattern: `Basic ${base64(secretKey:)}`

#### Core API Methods

##### 1. Billing Key with Customer Key

**Method**: `getBillingKeyWithCustomerKey()` (`toss-client.ts:65`)

```typescript
async getBillingKeyWithCustomerKey(
  bodyData: GetTossBillingKeyWithCustomerKeyBodyDto,
): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>
```

**Endpoint**: `POST /billing/authorization/card`

**Purpose**: Issues billing key using customer key (currently not used due to widget limitations)

**Features**:
- Class-transformer for DTO serialization
- Comprehensive error handling via `reformatTossAPIError`
- RxJS pipe with catchError operator

##### 2. Billing Key with Auth Key (Primary Method)

**Method**: `getBillingKeyWithAuthKey()` (`toss-client.ts:94`)

```typescript
async getBillingKeyWithAuthKey(
  bodyData: GetTossBillingKeyWithAuthKeyBodyDto,
): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>
```

**Endpoint**: `POST /billing/authorizations/issue`

**Purpose**: Issues billing key using authKey from Toss widget success callback

**Business Logic**:
- Primary method for billing key issuance
- Used with Toss card registration widget
- Receives customerKey and authKey from widget success URL

##### 3. Auto Billing Accept

**Method**: `acceptCardAutoBilling()` (`toss-client.ts:115`)

```typescript
async acceptCardAutoBilling(
  pathData: AcceptCardAutoBillingParamDto,
  bodyData: AcceptCardAutoBillingBodyDto,
): Promise<AcceptTossCardAutoBillingResponse>
```

**Endpoint**: `POST /billing/authorizations/issue/{billingKey}`

**Purpose**: Processes automatic billing using established billing key

**Features**:
- Path parameter injection for billing key
- Comprehensive billing request handling
- Installment plan support

#### Error Handling System

**Method**: `reformatTossAPIError()` (`toss-client.ts:141`)

```typescript
reformatTossAPIError(err: AxiosError)
```

**Error Mapping**:
- **400**: `BadRequestException` with custom message mapping
- **401**: `BadRequestException` (authentication errors)
- **403**: `ForbiddenException` 
- **404**: `NotFoundException`
- **429**: `TooManyRequestException` (rate limiting)
- **500**: `InternalServerErrorException`
- **Default**: `InternalServerErrorException`

**Error Code Resolution**:
```typescript
TossCoreAPIHttpExceptionRecord[status][data?.code ? data.code : statusText]
```

**Fallback Handling**:
```typescript
catch (e) {
  console.log(e);
  return new InternalServerErrorException({
    message: 'Something was wrong in Toss Payment API Server.',
  });
}
```

### Module Architecture

#### TossClientModule

**Location**: `src/toss-client/toss-client.module.ts:4`

```typescript
@Module({
  imports: [],
  providers: [tossClientProvider],
  exports: [tossClientProvider],
})
export class TossClientModule {}
```

#### Provider Factory

**Location**: `src/toss-client/toss-client.provider.ts:6`

```typescript
export const tossClientProvider = {
  provide: TOSS,
  useFactory: (configService: ConfigService, httpService: HttpService) => {
    const secretKey = configService.get('TOSS_PAYMENTS_CLIENT_API_SECRET_KEY');
    const tossClient = new TossClient(httpService, secretKey);
    return tossClient;
  },
  inject: [ConfigService, HttpService],
};
```

**Factory Features**:
- Environment-based secret key injection
- HttpService dependency injection
- Singleton instance creation

### Data Transfer Objects

#### GetTossBillingKeyWithCustomerKeyBodyDto

**Location**: `src/toss-client/dto/get-toss-billing-key-with-customer-key.dto.ts:53`

**Key Fields**:
- `cardNumber`: Card number (max 20 chars)
- `cardExpirationYear`: YY format (00-99)
- `cardExpirationMonth`: MM format (01-12)
- `customerIdentityNumber`: Birth date (YYMMDD) or business number (10 digits)
- `cardPassword`: Optional 2-digit password prefix
- `customerName`: Optional customer name (max 100 chars)
- `customerEmail`: Optional email (max 100 chars)
- `vbv`: Optional 3DS authentication data

**Validation Features**:
- Custom validators for card expiration
- Customer identity number validation
- Card prefix password validation
- Email format validation
- Nested VBV object validation

#### GetTossBillingKeyWithAuthKeyBodyDto

**Location**: `src/toss-client/dto/get-toss-billing-key-with-auth-key.dto.ts:6`

**Key Fields**:
- `authKey`: Authentication key from widget (max 300 chars)
- Extends `TossBillingCustomerKeyDto` for customer information

#### AcceptCardAutoBillingBodyDto

**Location**: `src/toss-client/dto/accept-card-auto-billing.dto.ts:16`

**Key Fields**:
- `amount`: Payment amount (number)
- `customerKey`: Customer identifier (max 300 chars)
- `cardInstallmentPlan`: Installment months (0-12)
- `customerEmail`: Customer email (max 100 chars)
- `customerName`: Customer name (max 100 chars)
- Inherits: `orderId`, `orderName`, `taxFreeAmount`, `taxExemptionAmount`

### Interface Definitions

**Location**: `src/toss-client/interface/toss-client.inerface.ts:26`

```typescript
export interface ITossClientMethodInterface {
  getBillingKeyWithCustomerKey: ITossClientGetBillingKeyWithCustomerKeyMethod;
  getBillingKeyWithAuthKey: ITossClientGetBillingKeyWithAuthKeyMethod;
  acceptCardAutoBilling: ITossClientAcceptCardAutoBillingMethod;
}
```

**Type Safety Features**:
- Strongly typed method signatures
- Promise-based return types
- DTO parameter validation
- Response type guarantees

## Business Logic and Rules

### Billing Key Management
1. **Primary Flow**: Widget-based authKey → billing key issuance
2. **Alternative Flow**: Direct customer key → billing key (not currently used)
3. **Security**: Base64-encoded Basic Authentication
4. **Validation**: Comprehensive DTO validation with custom validators

### Auto Billing Process
1. **Prerequisites**: Valid billing key from previous issuance
2. **Payment Flow**: billing key + payment details → transaction processing
3. **Installment Support**: 0 (lump sum) or 2-12 months
4. **Customer Data**: Required for compliance and notifications

### Error Handling Strategy
1. **API Error Mapping**: Toss-specific error codes to NestJS exceptions
2. **Fallback Handling**: Generic error message for unknown errors
3. **Logging**: Console logging for debugging (production consideration needed)
4. **Exception Hierarchy**: Appropriate HTTP status codes

## Integration Points

### Payment System Integration
Used by the payments module (`src/handler/payments/`) for:
- Subscription billing
- Recurring payment processing
- Payment method registration
- Transaction processing

### Configuration Dependencies
- `TOSS_PAYMENTS_CLIENT_API_SECRET_KEY`: Environment variable for API authentication
- Toss Payments API host configuration
- HTTP timeout and retry settings

### Module Dependencies
```typescript
// In consuming modules
imports: [TossClientModule]

// In services
constructor(@Inject(TOSS) private tossClient: TossClient) {}
```

### Usage Patterns
```typescript
// Billing key issuance
const billingKey = await this.tossClient.getBillingKeyWithAuthKey({
  customerKey: 'customer-uuid',
  authKey: 'auth-key-from-widget'
});

// Auto billing
const payment = await this.tossClient.acceptCardAutoBilling(
  { billingKey: 'billing-key' },
  {
    amount: 10000,
    orderId: 'order-uuid',
    orderName: 'Subscription Fee',
    customerKey: 'customer-uuid',
    // ... other fields
  }
);
```

## Technical Specifications

### API Communication
- **Protocol**: HTTPS
- **Authentication**: Basic Auth with Base64-encoded secret key
- **Data Format**: JSON request/response
- **HTTP Methods**: POST only
- **Error Handling**: HTTP status code-based exception mapping

### Security Features
- **Secret Key Validation**: Prevents invalid authentication
- **HTTPS Only**: Secure communication channel
- **Input Validation**: Comprehensive DTO validation
- **Error Sanitization**: Structured error response without sensitive data exposure

### Performance Characteristics
- **Async Operations**: All API calls are Promise-based
- **RxJS Integration**: Reactive error handling
- **HTTP Client**: Axios-based with NestJS integration
- **Serialization**: Class-transformer for efficient object conversion

## Reconstruction Guidelines

### Dependencies Setup
```bash
npm install @nestjs/common @nestjs/axios @nestjs/config
npm install class-transformer class-validator
npm install rxjs axios lodash
```

### Environment Configuration
```env
TOSS_PAYMENTS_CLIENT_API_SECRET_KEY=sk_test_your_secret_key
```

### Module Registration
```typescript
// app.module.ts
imports: [
  HttpModule,
  ConfigModule,
  TossClientModule,
]
```

### Implementation Steps
1. Configure environment variables for Toss API credentials
2. Import required NestJS and HTTP modules
3. Implement TossClient class with API methods
4. Create factory provider for dependency injection
5. Define comprehensive DTOs with validation
6. Implement error handling and mapping
7. Create module registration and exports
8. Add interface definitions for type safety

## Security Considerations

### API Security
- **Secret Key Protection**: Environment variable storage only
- **Authentication Header**: Proper Basic Auth implementation
- **Request Validation**: Comprehensive input validation
- **Error Handling**: No sensitive information in error responses

### Data Protection
- **PCI Compliance**: Secure card data handling
- **Customer Data**: Encrypted transmission
- **Billing Information**: Secure storage and transmission
- **Audit Trail**: Transaction logging for compliance

## Known Issues and Limitations

1. **Console Logging**: Error logging to console in production (should use logger service)
2. **Error Message Customization**: Limited error message customization
3. **Retry Logic**: No automatic retry mechanism for failed requests
4. **Rate Limiting**: No client-side rate limiting implementation
5. **Connection Pooling**: No HTTP connection pooling optimization

## Usage Across Application

Based on the system architecture, this Toss client is used in:

1. **Payment Processing**: Core billing and payment operations
2. **Subscription Management**: Recurring payment processing
3. **User Registration**: Payment method setup during onboarding
4. **Auto Billing**: Scheduled payment processing
5. **Payment Recovery**: Failed payment retry mechanisms

### Integration with Business Domains
- **Users Module**: Payment method registration
- **Subscriptions Module**: Recurring billing processing
- **Payments Module**: Transaction processing and validation
- **Queue System**: Asynchronous payment processing

---

**Component Classification**: P0 Critical Infrastructure  
**Integration Pattern**: Factory Provider with Dependency Injection  
**Primary Purpose**: Toss Payments API integration for billing and auto-payment  
**Key Feature**: Comprehensive billing key management with secure authentication