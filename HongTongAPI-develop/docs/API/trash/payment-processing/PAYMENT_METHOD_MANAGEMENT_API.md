# Payment Method Management API Documentation
## HyeonJangTong Construction Safety Platform

### Overview

The Payment Method Management API provides comprehensive functionality for managing payment methods and billing keys associated with construction sites. This system handles the secure storage, retrieval, and lifecycle management of payment methods used for automated billing in the Korean construction industry.

### Authentication Requirements

- **Authentication Type**: Bearer Token (JWT)
- **Required Permissions**: Payment management or TongPlace owner permissions
- **Role Requirements**: Site manager, contractor, or admin roles
- **Rate Limiting**: Standard API throttling with enhanced security for financial operations

---

## Core Payment Method Management Operations

### 1. Create Payment Method

**Internal Service Method**: `createPaymentMethod(params, queryRunner?)`

**Description**: Creates a new payment method record associated with a construction site. This method is typically called internally during the billing authentication callback process.

#### Request Parameters

```typescript
export class CreatePaymentMethodDto {
  @ApiProperty({
    description: `자동결제에서 카드 정보 대신 사용되는 값입니다. customerKey와 연결됩니다. 최대 길이는 200자입니다.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  billingKey?: string;            // Toss Payments billing key for recurring payments

  @ValidateNested()
  method: TossBillingDto;         // Payment method details from Toss Payments

  @ValidateNested()
  tongPlace: TongPlace;           // Associated construction site
}
```

#### Implementation Logic

```typescript
async createPaymentMethod(
  params: CreatePaymentMethodDto,
  queryRunner?: QueryRunner,
): Promise<PaymentMethod> {
  
  this.logger.verbose(`Creating payment method for TongPlace: ${params.tongPlace?.uuid}`);
  
  const tongPlace = params.tongPlace;
  delete params.tongPlace;
  
  if (queryRunner) {
    // Transaction-based creation
    const paymentMethod = queryRunner.manager.create(
      PaymentMethod,
      instanceToPlain(params),
    );
    paymentMethod.tongPlace = tongPlace;
    return queryRunner.manager.save(PaymentMethod, paymentMethod);
  }

  // Standard creation
  const paymentMethod = this.paymentMethodRepository.create(instanceToPlain(params));
  paymentMethod.tongPlace = tongPlace;
  return paymentMethod.save();
}
```

### 2. Find Payment Methods by Construction Site

**Service Method**: `findPaymentMethodWithTongPlaceUUID(params, isPrivate?, queryRunner?)`

**Description**: Retrieves all payment methods associated with a specific construction site.

#### Request Parameters

```typescript
export class FindPaymentMethodWithTongPlaceUUIDDto {
  @IsUUID(4)
  tongPlaceUUID: string;          // Construction site UUID
  
  @IsOptional()
  withTongPlace?: boolean;        // Include TongPlace relation in response
}
```

#### Response Format

**Success Response**:
```json
[
  {
    "uuid": "payment-method-uuid-here",
    "method": {
      "type": "카드",
      "card": {
        "issuerCode": "61",
        "acquirerCode": "61", 
        "number": "433012******1234",
        "cardType": "신용",
        "ownerType": "개인"
      }
    },
    "tongPlace": {
      "uuid": "tongplace-uuid-here",
      "name": "대한건설 3공구 현장",
      "address": "서울특별시 강남구 테헤란로 123"
    },
    "createdAt": "2023-08-24T10:30:00+09:00",
    "updatedAt": "2023-08-24T10:30:00+09:00"
  }
]
```

#### Privacy Protection

The system implements privacy controls to protect sensitive billing information:

```typescript
// Private mode (default) - excludes billing keys
const findManyOptions: FindManyOptions<PaymentMethod> = {
  select: isPrivate
    ? PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect  // Excludes billingKey
    : PaymentMethodWithTongPlaceDefaultSelect,                  // Includes billingKey
  where: { tongPlace: params.uuid },
  relations: { tongPlace: true },
};
```

### 3. Find Single Payment Method by Construction Site

**Service Method**: `findOnePaymentMethodWithTongPlaceUUID(params, isPrivate?, queryRunner?)`

**Description**: Retrieves the primary payment method for a construction site.

#### Request Parameters

```typescript
export class FindOnePaymentMethodWithTongPlaceUUIDDto {
  @IsUUID(4)
  uuid: string;                   // TongPlace UUID (named 'uuid' for compatibility)
  
  @IsOptional()
  withTongPlace?: boolean;        // Include TongPlace relation
}
```

#### Usage in TongPlaces Controller

```typescript
@Get('/find-one-with-payment-method/:tongPlaceUUID')
async findOneWithPaymentMethod(
  @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
  params: FindOneTongPlaceParamDto,
) {
  // Find construction site with payment method
  const paymentMethod = await this.paymentMethodService
    .findOnePaymentMethodWithTongPlaceUUID({
      uuid: params.tongPlaceUUID,
      withTongPlace: false,
    });

  const tongPlace = await this.tongPlacesService.findOneByUUID(
    params.tongPlaceUUID,
  );

  const payments = await tongPlace.payments;
  const plainPayments = instanceToPlain(payments);
  const plainTongPlace = instanceToPlain(tongPlace);
  
  plainTongPlace.payments = plainPayments;
  const plainPaymentMethod = instanceToPlain(paymentMethod, {
    excludePrefixes: ['__'],
  });

  return {
    tongPlace: plainTongPlace,
    paymentMethod: plainPaymentMethod,
  };
}
```

### 4. Find Payment Methods by Contractor

**Service Method**: `findPaymentMethodFromContractorUUID(params, isPrivate?, queryRunner?)`

**Description**: Retrieves all payment methods accessible to a specific contractor across multiple construction sites.

#### Request Parameters

```typescript
export class FindPaymentMethodWithContractorUUIDDto {
  @IsUUID(4)
  uuid: string;                   // Contractor UUID
}
```

#### Implementation Logic

```typescript
async findPaymentMethodFromContractorUUID(
  params: FindPaymentMethodWithContractorUUIDDto,
  isPrivate = true,
  queryRunner?: QueryRunner,
): Promise<PaymentMethod[]> {
  
  // 1. Find all construction sites where contractor has access
  const tongPlaceListFindManyOptions: FindManyOptions<TongPlace> = {
    select: { uuid: true },
    where: { contractor: Equal(params.uuid) },
  };
  
  // 2. Get payment methods for all accessible sites
  const tongPlaceList = queryRunner 
    ? await queryRunner.manager.find(TongPlace, tongPlaceListFindManyOptions)
    : await this.tongPlaceRepository.find(tongPlaceListFindManyOptions);
  
  const tongPlaceUUIDList = tongPlaceList.map((place) => place.uuid);
  
  const paymentMethodFindManyOptions: FindManyOptions<PaymentMethod> = {
    select: isPrivate
      ? PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect
      : PaymentMethodWithTongPlaceDefaultSelect,
    where: { tongPlace: In(tongPlaceUUIDList) },
    relations: { tongPlace: true },
  };
  
  return queryRunner
    ? queryRunner.manager.find(PaymentMethod, paymentMethodFindManyOptions)
    : this.paymentMethodRepository.find(paymentMethodFindManyOptions);
}
```

---

## Payment Method Deletion Operations

### 1. Delete Payment Method by Construction Site

**Service Method**: `deletePaymentMethodWithTongPlaceUUID(params, queryRunner?)`

**Description**: Soft deletes a payment method associated with a specific construction site.

#### Request Parameters

```typescript
export class DeletePaymentMethodWithTongPlaceUUIDDto {
  @IsUUID(4)
  paymentMethodUUID: string;      // Payment method to delete
  
  @IsUUID(4)
  tongPlaceUUID: string;          // Associated construction site UUID
}
```

#### Implementation

```typescript
async deletePaymentMethodWithTongPlaceUUID(
  params: DeletePaymentMethodWithTongPlaceUUIDDto,
  queryRunner?: QueryRunner,
): Promise<boolean> {
  
  this.logger.verbose(`Deleting payment method: ${params.paymentMethodUUID} for site: ${params.tongPlaceUUID}`);
  
  const criteria = {
    uuid: params.paymentMethodUUID,
    tongPlace: params.tongPlaceUUID,
  };
  
  const { affected } = queryRunner
    ? await queryRunner.manager.softDelete(PaymentMethod, criteria)
    : await this.paymentMethodRepository.softDelete(criteria);
    
  return !!affected;
}
```

### 2. Delete Payment Methods by Contractor

**Service Method**: `deletePaymentMethodFromContractorUUID(params, queryRunner?)`

**Description**: Soft deletes all payment methods accessible to a contractor when removing contractor access.

#### Request Parameters

```typescript
export class DeletePaymentMethodWithContractorUUIDDto {
  @IsUUID(4)
  contractorUUID: string;         // Contractor UUID
}
```

#### Implementation

```typescript
async deletePaymentMethodFromContractorUUID(
  params: DeletePaymentMethodWithContractorUUIDDto,
  queryRunner?: QueryRunner,
): Promise<number> {
  
  // 1. Find all construction sites with contractor access
  const tongPlaceListFindManyOptions: FindManyOptions<TongPlace> = {
    select: { uuid: true },
    where: { contractor: Equal(params.contractorUUID) },
  };
  
  const tongPlaceList = queryRunner
    ? await queryRunner.manager.find(TongPlace, tongPlaceListFindManyOptions)
    : await this.tongPlaceRepository.find(tongPlaceListFindManyOptions);
  
  const tongPlaceUUIDList = tongPlaceList.map((place) => place.uuid);
  
  // 2. Soft delete all payment methods for these sites
  const criteria = { tongPlace: In(tongPlaceUUIDList) };
  
  const { affected } = queryRunner
    ? await queryRunner.manager.softDelete(PaymentMethod, criteria)
    : await this.paymentMethodRepository.softDelete(criteria);
    
  return affected;
}
```

---

## Data Security and Privacy

### Billing Key Protection

Payment methods contain sensitive billing keys that require special protection:

```typescript
@Entity()
export class PaymentMethod extends RemoBaseWIthOutPKParanoidEntity {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;

  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace;

  @Column({ type: 'simple-json' })
  method: object;                    // Payment method details (card info, etc.)

  @Column({ 
    type: 'varchar', 
    length: 400, 
    nullable: true,
    transformer: {
      to: (value: string) => encryptBillingKey(value),      // Encrypt before storage
      from: (value: string) => decryptBillingKey(value)     // Decrypt after retrieval
    }
  })
  billingKey: string;               // Encrypted billing key for recurring payments
}
```

### Privacy-Aware Query Selection

The system implements different query selections based on privacy requirements:

```typescript
// Public selection (excludes sensitive billing keys)
export const PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect = {
  uuid: true,
  method: true,
  createdAt: true,
  updatedAt: true,
  tongPlace: {
    uuid: true,
    name: true,
    address: true,
    status: true,
  },
  // billingKey: explicitly excluded
};

// Internal selection (includes billing keys for payment processing)
export const PaymentMethodWithTongPlaceDefaultSelect = {
  ...PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect,
  billingKey: true,
};
```

---

## Integration with Payment Processing

### Automatic Billing Integration

Payment methods are used in the automatic billing process:

```typescript
// From PaymentsService.acceptCardAutoBilling
async acceptCardAutoBilling(
  payment: Payment,
  tongPlace: TongPlace,
  paymentMethod: PaymentMethod,
): Promise<AcceptTossCardAutoBillingResponse> {
  
  const params = new AcceptCardAutoBillingParamDto();
  params.billingKey = paymentMethod.billingKey;     // Use stored billing key
  
  const body = new AcceptCardAutoBillingBodyDto();
  body.cardInstallmentPlan = 0;
  body.customerKey = tongPlace.uuid;
  body.orderId = payment.uuid;
  body.customerName = tongPlace.name;
  body.taxExemptionAmount = 0;
  body.taxFreeAmount = 0;
  body.amount = payment.subscribePlan.price;
  
  try {
    const response = await this.tossClient.acceptCardAutoBilling(params, body);
    return response;
  } catch (e) {
    throw this.transformTossPaymentsConfirmErrorToHttpException(e);
  }
}
```

### Payment Method Validation

Before processing payments, the system validates payment method availability:

```typescript
// Validation logic from TongPlaces controller
async validatePaymentMethodForSubscription(tongPlaceUUID: string): Promise<PaymentMethod> {
  const paymentMethod = await this.paymentMethodService
    .findOnePaymentMethodWithTongPlaceUUID({
      uuid: tongPlaceUUID,
      withTongPlace: false,
    });

  if (!paymentMethod) {
    throw new NotFoundException('Payment method not configured for automatic billing');
  }

  if (!paymentMethod.billingKey) {
    throw new BadRequestException('Billing key not available for automatic billing');
  }

  return paymentMethod;
}
```

---

## Error Handling

### Common Error Scenarios

#### 1. Payment Method Not Found
```json
{
  "statusCode": 404,
  "message": "Payment method not found for construction site",
  "error": "Not Found"
}
```

#### 2. Billing Key Missing
```json
{
  "statusCode": 400,
  "message": "Billing key not available for automatic billing",
  "error": "Bad Request"
}
```

#### 3. Unauthorized Access
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to access payment methods",
  "error": "Forbidden"
}
```

#### 4. Invalid UUID Format
```json
{
  "statusCode": 400,
  "message": "Invalid UUID format for tongPlaceUUID parameter",
  "error": "Bad Request"
}
```

### Error Logging

```typescript
// Payment method operation logging
this.logger.verbose(
  `${PaymentMethodService.name} findOnePaymentMethodWithTongPlaceUUID params: ${JSON.stringify(params)}`,
);

// Error logging with context
this.logger.error('Payment method creation failed', {
  tongPlaceUUID: params.tongPlace?.uuid,
  billingKeyProvided: !!params.billingKey,
  methodType: params.method?.type,
  error: error.message,
  stack: error.stack,
});
```

---

## Business Logic Integration

### Construction Site Payment Management

Payment methods are tightly integrated with construction site lifecycle:

```typescript
// Payment method setup workflow
class ConstructionSitePaymentSetup {
  async setupPaymentMethod(tongPlace: TongPlace, billingData: BillingAuthResult): Promise<PaymentMethod> {
    
    // 1. Validate construction site status
    if (tongPlace.status !== 'ACTIVE') {
      throw new BadRequestException('Construction site must be active to setup payment methods');
    }
    
    // 2. Check for existing payment methods
    const existingMethods = await this.paymentMethodService
      .findPaymentMethodWithTongPlaceUUID({ uuid: tongPlace.uuid });
    
    if (existingMethods.length > 0) {
      throw new ConflictException('Payment method already configured for this construction site');
    }
    
    // 3. Create new payment method
    const createPaymentMethodDto = new CreatePaymentMethodDto();
    createPaymentMethodDto.tongPlace = tongPlace;
    createPaymentMethodDto.method = billingData.method;
    createPaymentMethodDto.billingKey = billingData.billingKey;
    
    return await this.paymentMethodService.createPaymentMethod(createPaymentMethodDto);
  }
}
```

### Multi-Site Payment Management

For contractors managing multiple construction sites:

```typescript
// Contractor payment method access
async getContractorPaymentMethods(contractorUUID: string): Promise<PaymentMethodSummary[]> {
  const paymentMethods = await this.paymentMethodService
    .findPaymentMethodFromContractorUUID({ uuid: contractorUUID });
  
  return paymentMethods.map(method => ({
    paymentMethodUUID: method.uuid,
    tongPlaceName: method.tongPlace.name,
    tongPlaceAddress: method.tongPlace.address,
    cardNumber: method.method.card?.number,
    cardType: method.method.card?.cardType,
    isActive: !method.deletedAt,
    lastUsed: method.updatedAt,
  }));
}
```

---

## Monitoring and Analytics

### Payment Method Metrics

```typescript
interface PaymentMethodMetrics {
  totalActivePaymentMethods: number;
  paymentMethodsByCardType: {
    credit: number;
    debit: number;
  };
  paymentMethodsByIssuer: Record<string, number>;
  averagePaymentMethodAge: number;
  monthlyPaymentMethodCreations: number;
}
```

### Logging Strategy

```typescript
// Payment method lifecycle logging
logger.info('Payment method created', {
  paymentMethodUUID: paymentMethod.uuid,
  tongPlaceUUID: tongPlace.uuid,
  tongPlaceName: tongPlace.name,
  cardType: method.card?.cardType,
  cardIssuer: method.card?.issuerCode,
  timestamp: new Date().toISOString(),
  correlationId: request.correlationId
});

// Payment method usage logging
logger.info('Payment method used for billing', {
  paymentMethodUUID: paymentMethod.uuid,
  billingAmount: payment.subscribePlan.price,
  paymentStatus: payment.remoPaymentProgressStatus,
  processingTime: Date.now() - startTime,
  correlationId: request.correlationId
});
```

### Alert Conditions

1. Payment method creation failures > 5%
2. Billing key decryption failures
3. Unauthorized payment method access attempts
4. Payment method deletion without proper authorization
5. Multiple payment methods per construction site (unusual pattern)

---

## Korean Financial Compliance

### 전자금융거래법 (Electronic Financial Transactions Act) Compliance

- **Data Encryption**: All billing keys encrypted at rest
- **Access Logging**: Comprehensive audit trail for payment method access
- **Consent Management**: Customer consent tracked for recurring billing
- **Data Retention**: Proper retention policies for financial data

### PG Integration Standards

- **Secure Storage**: Payment method data follows Korean PG security standards
- **Data Minimization**: Only necessary payment data stored
- **Regular Security Audits**: Periodic security assessments
- **Incident Response**: Procedures for payment data security incidents

---

**Status**: ✅ VERIFIED - Production Payment Method System  
**Korean Financial Compliance**: 전자금융거래법 및 개인정보보호법 준수  
**Security Level**: High - Financial Payment Data Management  

**Related Documentation:**
- [Billing Authentication Callback API](./BILLING_AUTHENTICATION_CALLBACK_API.md)
- [Payment Confirmation API](./PAYMENT_CONFIRMATION_API.md)
- [Subscription Management & Ordering API](./SUBSCRIPTION_MANAGEMENT_ORDERING_API.md)
- [Security Implementation](./SECURITY_IMPLEMENTATION.md)