# Toss Payments Client DTO Module

## Overview

The `src/toss-client/dto` module contains Data Transfer Objects (DTOs) for integrating with Toss Payments API, South Korea's leading fintech payment platform. This module is part of the critical infrastructure (P0 priority) for handling subscription-based billing and automatic payment processing in the HongTong system.

## Architecture

### Module Structure
```
src/toss-client/dto/
├── accept-card-auto-billing.dto.ts           # Auto-billing payment execution
├── get-toss-billing-key-with-auth-key.dto.ts # Billing key via auth token
└── get-toss-billing-key-with-customer-key.dto.ts # Billing key via customer details
```

### Component Classification
- **Type**: Payment Integration DTOs
- **Priority**: P0 (Critical Infrastructure)  
- **Domain**: Payment Processing
- **External API**: Toss Payments REST API
- **Framework**: NestJS with class-validator

## Technical Implementation

### DTO Hierarchy

```typescript
TossBillingBillingKeyDto (from payments module)
└── AcceptCardAutoBillingParamDto

TossPaymentDto (from payments module)
└── AcceptCardAutoBillingBodyDto (PickType)

TossBillingCustomerKeyDto (from payments module)
├── GetTossBillingKeyWithAuthKeyBodyDto
└── GetTossBillingKeyWithCustomerKeyBodyDto
    └── VBVDto (nested 3DS authentication)
```

## Core DTOs

### AcceptCardAutoBillingParamDto & AcceptCardAutoBillingBodyDto
**File**: `src/toss-client/dto/accept-card-auto-billing.dto.ts`

#### Purpose
Handles automatic card billing execution for subscription payments

#### AcceptCardAutoBillingParamDto
```typescript
export class AcceptCardAutoBillingParamDto extends TossBillingBillingKeyDto {}
```
- **Inheritance**: Extends billing key DTO from payments module
- **Usage**: URL parameters for billing key identification
- **API Endpoint**: Card auto-billing approval

#### AcceptCardAutoBillingBodyDto
**Base**: `PickType(TossPaymentDto, ['orderId', 'orderName', 'taxFreeAmount', 'taxExemptionAmount'])`

**Core Properties:**

##### amount (Required)
- **Type**: `number`
- **Validation**: `@IsNumber()`
- **Purpose**: Payment amount in KRW
- **API Reference**: Toss Payments card auto-billing approval

##### customerKey (Required)
- **Type**: `string`
- **Validation**: `@IsString()`, `@MaxLength(300)`
- **Purpose**: Merchant-generated customer identifier
- **Security Requirements**:
  - Minimum 2 characters, maximum 300 characters
  - Must include alphanumeric + special chars (-, _, =, ., @)
  - Must be cryptographically random (UUID recommended)
  - Cannot be sequential numbers, emails, phone numbers, or user IDs
- **Critical**: Prevents malicious access if compromised

##### cardInstallmentPlan (Optional)
- **Type**: `number`
- **Validation**: `@IsInt()`, `@Min(0)`
- **Range**: 0 (lump sum) or 2-12 (installment months)
- **Purpose**: Credit card installment configuration

##### customerEmail (Optional)
- **Type**: `string`
- **Validation**: `@IsString()`, `@IsEmail()`, `@MaxLength(100)`
- **Purpose**: Customer notification email
- **Usage**: Payment result notifications

##### customerName (Optional)
- **Type**: `string`
- **Validation**: `@IsString()`, `@MaxLength(100)`
- **Purpose**: Customer identification
- **Usage**: Payment record keeping

### GetTossBillingKeyWithAuthKeyBodyDto
**File**: `src/toss-client/dto/get-toss-billing-key-with-auth-key.dto.ts`

#### Purpose
Generates billing key using authentication token (simplified flow)

#### Implementation
```typescript
export class GetTossBillingKeyWithAuthKeyBodyDto extends TossBillingCustomerKeyDto {
  @IsString()
  @MaxLength(300)
  authKey: string;
}
```

**Properties:**

##### authKey (Required)
- **Type**: `string`
- **Validation**: `@IsString()`, `@MaxLength(300)`
- **Purpose**: Pre-authenticated card token
- **API Reference**: Toss Payments billing key issuance via authKey
- **Security**: Temporary token with limited validity

### GetTossBillingKeyWithCustomerKeyBodyDto & VBVDto
**File**: `src/toss-client/dto/get-toss-billing-key-with-customer-key.dto.ts`

#### Purpose
Generates billing key using full card details (comprehensive flow)

#### VBVDto (3D Secure Authentication)
```typescript
export class VBVDto {
  @IsOptional()
  cavv: any;    // 3D Secure authentication value
  
  @IsOptional()
  xid: any;     // Transaction ID
  
  @IsOptional()
  eci: any;     // 3DS authentication result code
}
```

**Usage**: Required for international card payments with 3D Secure verification

#### GetTossBillingKeyWithCustomerKeyBodyDto
**Base**: `TossBillingCustomerKeyDto`

**Core Properties:**

##### cardNumber (Required)
- **Type**: `string`
- **Validation**: `@IsString()`, `@MaxLength(20)`
- **Purpose**: Credit/debit card number
- **Security**: PCI DSS compliance required

##### cardExpirationYear (Required)
- **Type**: `string`
- **Validation**: `@IsCardExpirationYear()` (custom validator)
- **Format**: YY (00-99)
- **Purpose**: Card validity period

##### cardExpirationMonth (Required)
- **Type**: `string`
- **Validation**: `@IsCardExpirationMonth()` (custom validator)
- **Format**: MM (01-12)
- **Purpose**: Card validity period

##### customerIdentityNumber (Required)
- **Type**: `string`
- **Validation**: `@IsCustomerIdentityNumber()` (custom validator)
- **Format**: 
  - Personal: YYMMDD (6 digits birth date)
  - Business: 10-digit business registration number
- **Purpose**: Cardholder verification

##### cardPassword (Optional)
- **Type**: `string`
- **Validation**: `@IsOptional()`, `@IsCardPrefixPassword()` (custom validator)
- **Format**: First 2 digits of card password
- **Purpose**: Additional security verification

##### customerName (Optional)
- **Type**: `string`
- **Validation**: `@IsOptional()`, `@IsString()`, `@MaxLength(100)`
- **Purpose**: Cardholder name verification

##### customerEmail (Optional)
- **Type**: `string`
- **Validation**: `@IsOptional()`, `@IsEmail()`, `@MaxLength(100)`
- **Purpose**: Communication and receipt delivery

##### vbv (Optional)
- **Type**: `VBVDto`
- **Validation**: `@IsOptional()`, `@ValidateNested()`
- **Purpose**: 3D Secure authentication for international cards

## Integration Points

### Related Components

#### 1. Payment Handler Module
**Location**: `src/handler/payments/`
- **Base DTOs**: `TossBillingBillingKeyDto`, `TossPaymentDto`, `TossBillingCustomerKeyDto`
- **Service Integration**: Payment processing workflows
- **Entity Relations**: Payment records and billing keys

#### 2. Toss Client Service
**Location**: `src/toss-client/toss-client.service.ts`
- **Usage**: HTTP client for Toss Payments API
- **Endpoints**:
  - Card auto-billing approval
  - Billing key issuance (authKey)
  - Billing key issuance (customerKey)

#### 3. Custom Validators
**Location**: `src/utils/validators/`
- **IsCardExpirationYear**: Validates YY format (00-99)
- **IsCardExpirationMonth**: Validates MM format (01-12)
- **IsCustomerIdentityNumber**: Validates birth date or business number
- **IsCardPrefixPassword**: Validates 2-digit password prefix

#### 4. Markdown Utilities
**Location**: `src/utils/MarkDownUtils`
- **generateLink()**: Creates documentation links
- **lineBreakFromMD**: Formats multiline descriptions
- **Usage**: Rich API documentation generation

### Dependencies

#### Internal Dependencies
- **Payment DTOs**: Base classes from payments module
- **Custom Validators**: Card-specific validation logic
- **Utility Functions**: Markdown formatting for documentation

#### External Dependencies
- **@nestjs/swagger**: API documentation and decorators
- **class-validator**: DTO validation framework
- **Toss Payments API**: External payment processing service

## Business Logic

### Payment Workflow Integration

#### 1. Subscription Billing Flow
```typescript
// Step 1: Issue billing key (one-time setup)
const billingKeyDto = new GetTossBillingKeyWithCustomerKeyBodyDto();
billingKeyDto.customerKey = generateSecureCustomerKey();
billingKeyDto.cardNumber = customerCard.number;
// ... other card details

const billingKey = await tossService.issueBillingKey(billingKeyDto);

// Step 2: Execute recurring payments
const autoPaymentDto = new AcceptCardAutoBillingBodyDto();
autoPaymentDto.amount = subscriptionAmount;
autoPaymentDto.customerKey = existingCustomerKey;
autoPaymentDto.orderId = generateOrderId();

const payment = await tossService.processAutoPayment(billingKey, autoPaymentDto);
```

#### 2. Simplified Auth Flow
```typescript
// Using pre-authenticated token
const authBillingDto = new GetTossBillingKeyWithAuthKeyBodyDto();
authBillingDto.customerKey = secureCustomerKey;
authBillingDto.authKey = temporaryAuthToken;

const billingKey = await tossService.issueBillingKeyWithAuth(authBillingDto);
```

### Security Considerations

#### Customer Key Security
Critical security requirements for `customerKey`:
- **Randomness**: Must use cryptographically secure random generation
- **Uniqueness**: Global uniqueness across all customers  
- **Non-Predictable**: Cannot use sequential, email, phone, or user ID patterns
- **Format**: Alphanumeric + special characters (-, _, =, ., @)
- **Length**: 2-300 characters (recommend UUID format)

#### Card Data Handling
- **PCI DSS Compliance**: Required for handling card numbers
- **Encryption**: Card details must be encrypted in transit and at rest
- **Access Control**: Limited to authorized payment processing functions
- **Audit Trail**: All card operations must be logged and monitored

#### 3D Secure Integration
- **International Cards**: VBV required for overseas payment methods
- **Authentication Values**: CAVV, XID, ECI must be properly validated
- **Session Management**: 3DS sessions must be securely managed

### Error Handling

#### Validation Errors
```typescript
// Invalid customer key format
throw new BadRequestException({
  message: 'Customer key must be cryptographically random',
  field: 'customerKey',
  requirements: 'Use UUID or similar secure random value'
});

// Card expiration validation
throw new BadRequestException({
  message: 'Invalid card expiration',
  field: 'cardExpirationMonth',
  format: 'MM (01-12)'
});
```

#### Toss API Errors
- **Billing Key Conflicts**: Handle duplicate billing key scenarios
- **Card Verification Failures**: Invalid card details or insufficient funds
- **3DS Authentication Failures**: International card verification issues

## API Documentation Features

### Swagger Integration
Each DTO property includes comprehensive API documentation:

#### Rich Descriptions
```typescript
@ApiProperty({
  description: `고객 ID입니다. 빌링키와 연결됩니다. 가맹점에서 직접 생성하고 관리하는 값입니다.
${lineBreakFromMD}다른 사용자가 이 값을 알게 되면 악의적으로 사용될 수 있습니다.${lineBreakFromMD}
자동 증가하는 숫자 또는 이메일・전화번호・사용자 아이디와 같이 유추가 가능한 값은 안전하지 않습니다.`,
  required: true,
  nullable: false,
})
```

#### External Reference Links
```typescript
${generateLink(
  'UUID',
  'https://ko.wikipedia.org/wiki/%EB%B2%94%EC%9A%A9_%EA%B3%A0%EC%9C%A0_%EC%8B%9D%EB%B3%84%EC%9E%90'
)}
```

#### Toss Documentation Integration
All properties link to official Toss Payments API documentation for detailed specifications.

## Usage Patterns

### Service Integration
```typescript
@Injectable()
export class PaymentService {
  constructor(
    private readonly tossService: TossClientService,
  ) {}

  async setupSubscriptionBilling(setupDto: SetupBillingDto) {
    // Validate and create billing key
    const billingKeyDto = new GetTossBillingKeyWithCustomerKeyBodyDto();
    Object.assign(billingKeyDto, setupDto);
    
    // Issue billing key with Toss
    const billingKey = await this.tossService.issueBillingKey(billingKeyDto);
    
    // Store billing key for future payments
    return await this.saveBillingKey(billingKey);
  }

  async processSubscriptionPayment(subscriptionId: string, amount: number) {
    const billing = await this.getBillingInfo(subscriptionId);
    
    const paymentDto = new AcceptCardAutoBillingBodyDto();
    paymentDto.amount = amount;
    paymentDto.customerKey = billing.customerKey;
    paymentDto.orderId = this.generateOrderId();
    paymentDto.orderName = `Subscription #${subscriptionId}`;
    
    return await this.tossService.processAutoPayment(billing.billingKey, paymentDto);
  }
}
```

### Controller Implementation
```typescript
@Controller('api/v1/payments')
export class PaymentsController {
  @Post('billing-keys')
  async issueBillingKey(
    @Body() createBillingKeyDto: GetTossBillingKeyWithCustomerKeyBodyDto
  ) {
    return await this.paymentService.setupSubscriptionBilling(createBillingKeyDto);
  }

  @Post('auto-billing/:billingKeyId')
  async processAutoBilling(
    @Param() paramDto: AcceptCardAutoBillingParamDto,
    @Body() bodyDto: AcceptCardAutoBillingBodyDto
  ) {
    return await this.paymentService.processAutoPayment(paramDto, bodyDto);
  }
}
```

### Error Transformation
```typescript
// Transform Toss API errors to HTTP exceptions
async processPayment(dto: AcceptCardAutoBillingBodyDto) {
  try {
    return await this.tossService.processAutoPayment(dto);
  } catch (error) {
    if (error.code === 'INVALID_BILLING_KEY') {
      throw new BadRequestException('Invalid or expired billing key');
    } else if (error.code === 'INSUFFICIENT_FUNDS') {
      throw new PaymentRequiredException('Insufficient card balance');
    }
    throw new InternalServerErrorException('Payment processing failed');
  }
}
```

## Testing Considerations

### Mock Data Creation
```typescript
// Test data factory
export class TossPaymentDtoFactory {
  static createAutoBillingDto(): AcceptCardAutoBillingBodyDto {
    return {
      amount: 50000,
      customerKey: uuidv4(),
      orderId: `order_${Date.now()}`,
      orderName: 'Test Subscription',
      cardInstallmentPlan: 0,
      customerEmail: 'test@example.com',
      customerName: 'Test User'
    };
  }

  static createBillingKeyDto(): GetTossBillingKeyWithCustomerKeyBodyDto {
    return {
      customerKey: uuidv4(),
      cardNumber: '4111111111111111', // Test card number
      cardExpirationYear: '25',
      cardExpirationMonth: '12',
      customerIdentityNumber: '900101',
      customerName: 'Test User',
      customerEmail: 'test@example.com'
    };
  }
}
```

### Validation Testing
```typescript
describe('AcceptCardAutoBillingBodyDto Validation', () => {
  it('should validate correct auto billing data', async () => {
    const dto = TossPaymentDtoFactory.createAutoBillingDto();
    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should reject invalid customer key format', async () => {
    const dto = TossPaymentDtoFactory.createAutoBillingDto();
    dto.customerKey = '123'; // Too predictable
    
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('customerKey');
  });

  it('should validate installment plan range', async () => {
    const dto = TossPaymentDtoFactory.createAutoBillingDto();
    dto.cardInstallmentPlan = 15; // Invalid range
    
    const errors = await validate(dto);
    expect(errors[0].constraints).toHaveProperty('min');
  });
});
```

### Integration Testing
```typescript
describe('Toss Client Integration', () => {
  it('should issue billing key successfully', async () => {
    const dto = TossPaymentDtoFactory.createBillingKeyDto();
    const result = await tossService.issueBillingKey(dto);
    
    expect(result).toHaveProperty('billingKey');
    expect(result).toHaveProperty('customerKey', dto.customerKey);
  });

  it('should process auto payment successfully', async () => {
    const paymentDto = TossPaymentDtoFactory.createAutoBillingDto();
    const result = await tossService.processAutoPayment(billingKey, paymentDto);
    
    expect(result).toHaveProperty('paymentKey');
    expect(result).toHaveProperty('status', 'DONE');
  });
});
```

## Performance Considerations

### DTO Validation Overhead
- **Class Validator**: Efficient property-based validation
- **Custom Validators**: Optimized for card-specific formats
- **Caching**: Validation rules cached by framework

### API Call Optimization
- **Connection Pooling**: HTTP client optimized for Toss API
- **Request Batching**: Multiple billing keys can be processed efficiently
- **Timeout Management**: Appropriate timeouts for payment operations

### Memory Management
- **DTO Lifecycle**: Request-scoped objects with automatic cleanup
- **Card Data**: Secure disposal after processing
- **Response Caching**: Billing key responses cached appropriately

## Security Best Practices

### Data Protection
1. **PCI DSS Compliance**: All card data handling follows PCI DSS standards
2. **Encryption**: Card details encrypted in transit and at rest
3. **Access Logging**: All payment operations logged and audited
4. **Data Retention**: Card details not stored beyond processing needs

### API Security
1. **Authentication**: Toss API calls authenticated with secure credentials
2. **Rate Limiting**: Prevent abuse of payment endpoints
3. **Input Validation**: Comprehensive validation of all payment data
4. **Error Handling**: Secure error messages without sensitive data exposure

### Customer Key Management
1. **Secure Generation**: Cryptographically secure random generation
2. **Uniqueness Enforcement**: Database constraints prevent duplicates
3. **Access Control**: Limited to authorized payment operations
4. **Audit Trail**: All customer key operations logged

## Reconstruction Guidelines

### Dependencies Required
1. **Core Dependencies**
   - `@nestjs/swagger` (API documentation)
   - `class-validator` (DTO validation)
   - `class-transformer` (object transformation)

2. **Payment Dependencies**
   - Toss Payments API credentials
   - Payment handler module DTOs
   - Custom validation utilities

3. **Utility Dependencies**
   - Markdown formatting utilities
   - UUID generation library
   - Logging and monitoring tools

### Implementation Steps
1. Create base DTO classes extending payment module DTOs
2. Implement comprehensive validation using class-validator
3. Add rich API documentation with Swagger decorators
4. Create custom validators for card-specific formats
5. Integrate with Toss Client Service for API calls
6. Add comprehensive error handling and transformation
7. Implement security measures for card data handling

### Configuration Requirements
- **Toss API Credentials**: Secure storage of API keys
- **PCI DSS Compliance**: Security configuration for card data
- **Validation Rules**: Custom validator configuration
- **Logging Configuration**: Audit trail setup for payment operations

## Related Documentation
- `src/handler/payments/` - Core payment processing module
- `src/toss-client/toss-client.service.ts` - Toss API integration service
- `src/utils/validators/` - Custom validation implementations
- `src/toss-client/interface/` - Toss API interface definitions
- `src/toss-client/responses/` - Toss API response types

---

**File References:**
- `src/toss-client/dto/accept-card-auto-billing.dto.ts:14` - AcceptCardAutoBillingParamDto
- `src/toss-client/dto/accept-card-auto-billing.dto.ts:16-95` - AcceptCardAutoBillingBodyDto
- `src/toss-client/dto/get-toss-billing-key-with-auth-key.dto.ts:6-19` - GetTossBillingKeyWithAuthKeyBodyDto
- `src/toss-client/dto/get-toss-billing-key-with-customer-key.dto.ts:18-52` - VBVDto
- `src/toss-client/dto/get-toss-billing-key-with-customer-key.dto.ts:53-149` - GetTossBillingKeyWithCustomerKeyBodyDto