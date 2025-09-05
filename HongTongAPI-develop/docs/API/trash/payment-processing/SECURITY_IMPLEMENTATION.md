# Payment Security Implementation Guide
## HyeonJangTong Construction Safety Platform

### Overview

This document outlines the comprehensive security implementation for the payment processing system, covering authentication, authorization, data protection, compliance requirements, and security best practices for handling financial transactions.

### Security Architecture

The payment security implementation follows a multi-layered approach:

1. **Application Security**: Authentication, authorization, input validation
2. **Transport Security**: TLS encryption, certificate management
3. **Data Security**: Encryption at rest, PII protection
4. **Integration Security**: API security, webhook validation
5. **Compliance Security**: PCI DSS, Korean financial regulations

---

## Authentication & Authorization

### JWT-Based Authentication

All payment endpoints require valid JWT authentication tokens:

```typescript
@Controller({ version: '1', path: RESOURCE_ENUM['/payments'] })
export class PaymentsController {
  // All endpoints inherit authentication requirement
  
  @UseGuards(JWTUserGuard)  // Primary user authentication
  @Post('confirm')
  confirmPayment(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentsService.create(createPaymentDto);
  }
  
  @UseGuards(JWTBackOfficeAdminGuard)  // Admin-only operations
  @Get('admin/payments')
  getAdminPayments() {
    // Admin payment management
  }
}
```

### Authentication Guard Implementation

```typescript
@Injectable()
export class JWTUserGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}
  
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('Authentication token required');
    }
    
    try {
      const payload = await this.jwtService.verifyAsync(token);
      
      // Validate token payload
      if (!this.validateTokenPayload(payload)) {
        throw new UnauthorizedException('Invalid token payload');
      }
      
      // Add user context to request
      request['user'] = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid authentication token');
    }
  }
  
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
  
  private validateTokenPayload(payload: any): boolean {
    return payload.sub && payload.iat && payload.exp && 
           payload.exp > Date.now() / 1000;
  }
}
```

### Role-Based Access Control

```typescript
@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) {
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    
    // Validate user has required roles for payment operations
    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}
```

### Payment-Specific Authorization

```typescript
@Injectable()
export class PaymentAuthorizationGuard implements CanActivate {
  constructor(private paymentService: PaymentsService) {}
  
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const paymentId = request.params.id;
    
    // Verify user can access specific payment
    const payment = await this.paymentService.findOne(paymentId);
    
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    
    // Check if user owns the payment or has admin access
    if (payment.subscriber.uuid !== user.tongPlaceUuid && 
        !user.roles.includes('ADMIN')) {
      throw new ForbiddenException('Insufficient permissions for this payment');
    }
    
    return true;
  }
}
```

---

## Input Validation & Sanitization

### DTO Validation

All payment-related inputs undergo strict validation:

```typescript
export class CreatePaymentDto {
  @IsString()
  @Matches(/^[a-zA-Z0-9_-]+$/)  // Alphanumeric and safe chars only
  @Length(10, 200)
  paymentKey: string;

  @IsString()
  @Matches(/^[a-zA-Z0-9_-]+$/)
  @Length(6, 64)
  orderId: string;

  @IsNumber()
  @Min(1000)                     // Minimum payment amount
  @Max(100000000)               // Maximum payment amount
  amount: number;
}

export class RequestBillingKeyQueryDto {
  @IsString()
  @IsUUID(4)                    // Strict UUID v4 validation
  customerKey: string;

  @IsString()
  @MaxLength(300)
  @Matches(/^[a-zA-Z0-9+/=]+$/) // Base64 characters only
  authKey: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Escape()                     // XSS protection
  message?: string;
}
```

### Custom Validation Decorators

```typescript
@ValidatorConstraint({ name: 'isValidPaymentAmount', async: false })
export class IsValidPaymentAmountConstraint implements ValidatorConstraintInterface {
  validate(amount: number): boolean {
    // Business rule: amount must be multiple of 100 (no fractional currency)
    return Number.isInteger(amount) && amount >= 1000 && amount % 100 === 0;
  }

  defaultMessage(): string {
    return 'Payment amount must be an integer multiple of 100, minimum 1000';
  }
}

export function IsValidPaymentAmount(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidPaymentAmountConstraint,
    });
  };
}
```

---

## Transport Security

### TLS Configuration

All payment communications require TLS 1.2 or higher:

```typescript
// HTTPS enforcement middleware
@Injectable()
export class HttpsEnforcementMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Enforce HTTPS for payment endpoints
    if (req.path.startsWith('/v1/payments') && req.header('x-forwarded-proto') !== 'https') {
      return res.redirect(301, `https://${req.get('host')}${req.url}`);
    }
    
    // Add security headers
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    next();
  }
}
```

### Certificate Pinning for Toss Payments

```typescript
@Injectable()
export class SecureHttpService {
  private readonly httpService: HttpService;
  
  constructor(httpService: HttpService) {
    this.httpService = httpService;
    this.configureTLSOptions();
  }
  
  private configureTLSOptions() {
    // Pin Toss Payments certificate for added security
    const tossPaymentsCert = process.env.TOSS_PAYMENTS_CERT_FINGERPRINT;
    
    this.httpService.axiosRef.defaults.httpsAgent = new https.Agent({
      // Certificate pinning
      checkServerIdentity: (host, cert) => {
        if (host === 'api.tosspayments.com') {
          const fingerprint = cert.fingerprint256;
          if (fingerprint !== tossPaymentsCert) {
            throw new Error('Certificate fingerprint mismatch');
          }
        }
        return tls.checkServerIdentity(host, cert);
      },
      // Minimum TLS version
      minVersion: 'TLSv1.2',
      // Cipher suites
      ciphers: [
        'ECDHE-RSA-AES128-GCM-SHA256',
        'ECDHE-RSA-AES256-GCM-SHA384',
        'ECDHE-RSA-AES128-SHA256',
        'ECDHE-RSA-AES256-SHA384'
      ].join(':'),
    });
  }
}
```

---

## Data Protection

### Sensitive Data Handling

Payment-related sensitive data is handled with strict controls:

```typescript
@Injectable()
export class PaymentDataProtectionService {
  private readonly encryptionKey: string;
  
  constructor() {
    this.encryptionKey = process.env.PAYMENT_ENCRYPTION_KEY;
    if (!this.encryptionKey) {
      throw new Error('Payment encryption key not configured');
    }
  }
  
  // Encrypt sensitive payment data before storage
  encryptSensitiveData(data: string): string {
    const cipher = crypto.createCipher('aes-256-gcm', this.encryptionKey);
    const iv = crypto.randomBytes(16);
    cipher.setAAD(Buffer.from('payment-data', 'utf8'));
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }
  
  // Decrypt sensitive payment data
  decryptSensitiveData(encryptedData: string): string {
    const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
    
    const decipher = crypto.createDecipher('aes-256-gcm', this.encryptionKey);
    decipher.setAAD(Buffer.from('payment-data', 'utf8'));
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}
```

### Database Security

```typescript
// Entity with encrypted sensitive fields
@Entity('payments')
export class Payment extends HongTongBaseEntity {
  @Column({ type: 'varchar', length: 200 })
  paymentKey: string;
  
  @Column({ type: 'varchar', length: 64 })
  orderId: string;
  
  @Column({ type: 'int', unsigned: true })
  amount: number;
  
  // Encrypted billing key storage
  @Column({ type: 'text', nullable: true })
  @Transform(({ value }) => value ? encryptSensitiveData(value) : null, { toPlainOnly: true })
  @Transform(({ value }) => value ? decryptSensitiveData(value) : null, { toClassOnly: true })
  encryptedBillingKey?: string;
  
  // Audit fields
  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
  
  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
  
  @Column({ type: 'varchar', length: 45, nullable: true })
  createdByIp?: string;
  
  @Column({ type: 'varchar', length: 45, nullable: true })
  lastModifiedByIp?: string;
}
```

---

## API Security

### Rate Limiting

Payment endpoints implement sophisticated rate limiting:

```typescript
@Injectable()
export class PaymentThrottlerGuard extends ThrottlerGuard {
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // Skip rate limiting for internal system calls
    if (request.headers['x-internal-api-key'] === process.env.INTERNAL_API_KEY) {
      return true;
    }
    
    return false;
  }
  
  protected async getTracker(req: Record<string, any>): Promise<string> {
    // Rate limit by user ID and IP for payment endpoints
    return `${req.user?.sub || 'anonymous'}-${req.ip}`;
  }
}

// Apply different rate limits for different payment operations
@Controller('payments')
@UseGuards(PaymentThrottlerGuard)
export class PaymentsController {
  @Throttle(10, 60)  // 10 requests per minute for payment confirmation
  @Post('confirm')
  confirmPayment(@Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(dto);
  }
  
  @Throttle(5, 60)   // 5 requests per minute for billing key requests
  @Get('request-billing-auth/:responseStatus')
  requestBillingKey(@Query() query: RequestBillingKeyQueryDto) {
    return this.paymentsService.requestBillingKey(query);
  }
}
```

### Request Signing & Verification

```typescript
@Injectable()
export class RequestSignatureService {
  private readonly signingSecret: string;
  
  constructor() {
    this.signingSecret = process.env.API_SIGNING_SECRET;
  }
  
  // Sign outgoing requests to Toss Payments
  signRequest(method: string, url: string, body: string, timestamp: string): string {
    const message = `${method}\n${url}\n${timestamp}\n${body}`;
    return crypto
      .createHmac('sha256', this.signingSecret)
      .update(message, 'utf8')
      .digest('base64');
  }
  
  // Verify incoming webhook signatures
  verifyWebhookSignature(payload: string, signature: string, timestamp: string): boolean {
    const expectedSignature = this.signRequest('POST', '/webhook', payload, timestamp);
    
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'base64'),
      Buffer.from(expectedSignature, 'base64')
    );
  }
}
```

---

## Toss Payments Integration Security

### Secure API Key Management

```typescript
export class TossClient {
  private readonly secretKey: string;
  private readonly clientKey: string;
  
  constructor(httpService: HttpService, secretKey: string, clientKey: string) {
    if (!secretKey || !clientKey) {
      throw new TossClientInvalidSecretKeyError('API keys must be provided');
    }
    
    // Validate key format
    if (!this.validateKeyFormat(secretKey)) {
      throw new TossClientInvalidSecretKeyError('Invalid secret key format');
    }
    
    this.secretKey = secretKey;
    this.clientKey = clientKey;
  }
  
  static generateAuthorization(secretKey: string): string {
    if (isEmpty(secretKey) || !isString(secretKey)) {
      throw new TossClientInvalidSecretKeyError('Invalid secret key provided');
    }
    
    // Secure key encoding with validation
    const encodedKey = Buffer.from(`${secretKey}:`).toString('base64');
    return `${TossClient.PREFIX_AUTHORIZATION}${encodedKey}`;
  }
  
  private validateKeyFormat(key: string): boolean {
    // Toss Payments keys follow specific format
    return /^test_|live_/.test(key) && key.length >= 32;
  }
}
```

### Error Response Sanitization

```typescript
@Injectable()
export class PaymentErrorSanitizer {
  sanitizeError(error: any): any {
    // Remove sensitive information from error responses
    const sanitizedError = {
      statusCode: error.status || 500,
      message: this.sanitizeErrorMessage(error.message),
      timestamp: new Date().toISOString(),
    };
    
    // Log full error details for debugging (not returned to client)
    this.logger.error('Payment error occurred', {
      originalError: error,
      stack: error.stack,
      sensitive: true, // Mark as sensitive for log filtering
    });
    
    return sanitizedError;
  }
  
  private sanitizeErrorMessage(message: string): string {
    // Remove potentially sensitive information
    return message
      .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '**** **** **** ****') // Credit card numbers
      .replace(/billingKey['":\s]*[a-zA-Z0-9_-]+/gi, 'billingKey: ***')            // Billing keys
      .replace(/paymentKey['":\s]*[a-zA-Z0-9_-]+/gi, 'paymentKey: ***')            // Payment keys
      .replace(/secret['":\s]*[a-zA-Z0-9_-]+/gi, 'secret: ***');                   // Secrets
  }
}
```

---

## Webhook Security

### Signature Verification

```typescript
@Injectable()
export class WebhookSecurityService {
  private readonly webhookSecret: string;
  
  constructor() {
    this.webhookSecret = process.env.TOSS_WEBHOOK_SECRET;
    if (!this.webhookSecret) {
      throw new Error('Webhook secret not configured');
    }
  }
  
  verifyWebhookSignature(payload: string, signature: string, timestamp: string): boolean {
    // Verify timestamp to prevent replay attacks
    const requestTime = new Date(timestamp).getTime();
    const currentTime = Date.now();
    const timeDifference = Math.abs(currentTime - requestTime) / 1000;
    
    if (timeDifference > 300) { // 5 minutes tolerance
      throw new UnauthorizedException('Webhook timestamp too old');
    }
    
    // Calculate expected signature
    const expectedSignature = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(`${timestamp}.${payload}`, 'utf8')
      .digest('hex');
    
    const receivedSignature = signature.replace('sha256=', '');
    
    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature, 'hex'),
      Buffer.from(receivedSignature, 'hex')
    );
  }
  
  // Virtual account specific validation
  validateVirtualAccountSecret(paymentSecret: string, webhookSecret: string): boolean {
    return crypto.timingSafeEqual(
      Buffer.from(paymentSecret),
      Buffer.from(webhookSecret)
    );
  }
}
```

### Webhook Endpoint Protection

```typescript
@Controller('payments/webhooks')
export class WebhookController {
  @Post('toss')
  @UseGuards(WebhookSignatureGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async handleTossWebhook(
    @Body() payload: TossWebhookDto,
    @Headers() headers: Record<string, string>,
    @Req() request: Request,
  ) {
    // Additional security checks
    this.validateWebhookOrigin(request);
    this.logWebhookRequest(payload, headers, request);
    
    try {
      await this.webhookService.processWebhook(payload);
      return { status: 'success' };
    } catch (error) {
      this.logger.error('Webhook processing failed', error);
      throw new InternalServerErrorException('Webhook processing failed');
    }
  }
  
  private validateWebhookOrigin(request: Request): void {
    const allowedOrigins = process.env.TOSS_WEBHOOK_ORIGINS?.split(',') || [];
    const origin = request.ip;
    
    if (allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
      throw new ForbiddenException('Invalid webhook origin');
    }
  }
  
  private logWebhookRequest(payload: any, headers: Record<string, string>, request: Request): void {
    this.logger.info('Webhook received', {
      eventType: payload.eventType,
      origin: request.ip,
      userAgent: headers['user-agent'],
      contentLength: headers['content-length'],
      timestamp: new Date().toISOString(),
    });
  }
}
```

---

## Compliance & Audit

### PCI DSS Compliance

The system maintains PCI DSS compliance through:

1. **Data Minimization**: No card data stored in application
2. **Encryption**: All data encrypted in transit and at rest  
3. **Access Control**: Strict authentication and authorization
4. **Monitoring**: Comprehensive audit logging
5. **Network Security**: Firewall rules and network segmentation

### Audit Logging

```typescript
@Injectable()
export class PaymentAuditLogger {
  private readonly auditLogger: Logger;
  
  constructor() {
    this.auditLogger = new Logger('PaymentAudit');
  }
  
  logPaymentAttempt(userId: string, orderId: string, amount: number, ip: string): void {
    this.auditLogger.log({
      event: 'PAYMENT_ATTEMPT',
      userId,
      orderId,
      amount,
      ip,
      timestamp: new Date().toISOString(),
    });
  }
  
  logPaymentSuccess(userId: string, orderId: string, paymentKey: string, ip: string): void {
    this.auditLogger.log({
      event: 'PAYMENT_SUCCESS',
      userId,
      orderId,
      paymentKey,
      ip,
      timestamp: new Date().toISOString(),
    });
  }
  
  logPaymentFailure(userId: string, orderId: string, reason: string, ip: string): void {
    this.auditLogger.warn({
      event: 'PAYMENT_FAILURE',
      userId,
      orderId,
      reason,
      ip,
      timestamp: new Date().toISOString(),
    });
  }
  
  logBillingKeyCreated(userId: string, customerKey: string, ip: string): void {
    this.auditLogger.log({
      event: 'BILLING_KEY_CREATED',
      userId,
      customerKey,
      ip,
      timestamp: new Date().toISOString(),
    });
  }
}
```

### Data Retention & Purging

```typescript
@Injectable()
export class PaymentDataRetentionService {
  // Automatically purge sensitive data based on retention policies
  @Cron('0 2 * * *') // Daily at 2 AM
  async purgeExpiredPaymentData(): Promise<void> {
    const retentionPeriod = 7 * 365; // 7 years for financial records
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionPeriod);
    
    // Archive and purge old payment records
    await this.archiveOldPayments(cutoffDate);
    await this.purgePersonalData(cutoffDate);
    
    this.logger.log(`Payment data purged for records older than ${cutoffDate.toISOString()}`);
  }
  
  private async archiveOldPayments(cutoffDate: Date): Promise<void> {
    // Move old payment records to archive storage
    const oldPayments = await this.paymentRepository.find({
      where: { createdAt: LessThan(cutoffDate) },
    });
    
    for (const payment of oldPayments) {
      await this.archiveService.archivePayment(payment);
      await this.paymentRepository.remove(payment);
    }
  }
  
  private async purgePersonalData(cutoffDate: Date): Promise<void> {
    // Remove PII from old records while maintaining transaction integrity
    await this.paymentRepository
      .createQueryBuilder()
      .update(Payment)
      .set({
        customerEmail: null,
        customerName: null,
        encryptedBillingKey: null,
      })
      .where('createdAt < :cutoffDate', { cutoffDate })
      .execute();
  }
}
```

---

## Security Monitoring & Alerts

### Real-time Security Monitoring

```typescript
@Injectable()
export class PaymentSecurityMonitor {
  private readonly securityAlerts = new Map<string, number>();
  
  @EventPattern('payment.security.threat')
  async handleSecurityThreat(event: SecurityThreatEvent): Promise<void> {
    const alertKey = `${event.type}_${event.ip}`;
    const alertCount = (this.securityAlerts.get(alertKey) || 0) + 1;
    this.securityAlerts.set(alertKey, alertCount);
    
    // Trigger alerts based on threat severity
    if (alertCount >= 5) {
      await this.triggerSecurityAlert(event);
      await this.blockSuspiciousIP(event.ip);
    }
  }
  
  private async triggerSecurityAlert(event: SecurityThreatEvent): Promise<void> {
    const alert = {
      severity: 'HIGH',
      type: 'PAYMENT_SECURITY_THREAT',
      message: `Multiple security violations from IP: ${event.ip}`,
      details: event,
      timestamp: new Date().toISOString(),
    };
    
    // Send to security team
    await this.alertService.sendSecurityAlert(alert);
    
    // Log for SIEM integration
    this.logger.error('Security threat detected', alert);
  }
  
  private async blockSuspiciousIP(ip: string): Promise<void> {
    // Add IP to temporary block list
    await this.redisService.setex(`blocked_ip:${ip}`, 3600, 'payment_security_violation');
    
    this.logger.warn(`IP blocked due to security violations: ${ip}`);
  }
}
```

### Security Metrics Dashboard

```typescript
@Injectable()
export class PaymentSecurityMetrics {
  async getSecurityMetrics(): Promise<SecurityMetricsDto> {
    return {
      failedAuthenticationAttempts: await this.getFailedAuthCount(),
      suspiciousPaymentAttempts: await this.getSuspiciousPaymentCount(),
      blockedIPs: await this.getBlockedIPCount(),
      webhookValidationFailures: await this.getWebhookValidationFailures(),
      encryptionFailures: await this.getEncryptionFailureCount(),
      complianceScore: await this.calculateComplianceScore(),
    };
  }
  
  private async calculateComplianceScore(): Promise<number> {
    const checks = [
      await this.verifyEncryptionCompliance(),
      await this.verifyAccessControlCompliance(),
      await this.verifyAuditLogCompliance(),
      await this.verifyNetworkSecurityCompliance(),
    ];
    
    const passedChecks = checks.filter(Boolean).length;
    return (passedChecks / checks.length) * 100;
  }
}
```

---

**Related Documentation:**
- [Billing Key Management API](./BILLING_KEY_MANAGEMENT_API.md)
- [Payment Confirmation API](./PAYMENT_CONFIRMATION_API.md)
- [Webhook Integration Guide](./WEBHOOK_INTEGRATION_GUIDE.md)
- [Error Handling Reference](./ERROR_HANDLING_REFERENCE.md)
- [Compliance Checklist](./COMPLIANCE_CHECKLIST.md)