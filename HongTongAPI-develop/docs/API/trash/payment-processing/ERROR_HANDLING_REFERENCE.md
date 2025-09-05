# Payment Error Handling Reference
## HyeonJangTong Construction Safety Platform

### Overview

This comprehensive guide covers error handling strategies, error codes, recovery mechanisms, and troubleshooting procedures for the payment processing system. It serves as both a developer reference and operational guide for handling payment-related failures.

### Error Handling Philosophy

The payment system implements a multi-layered error handling approach:

1. **Prevention**: Input validation and business rule enforcement
2. **Detection**: Comprehensive error monitoring and logging
3. **Classification**: Categorizing errors by type and severity
4. **Recovery**: Automated retry mechanisms and fallback procedures
5. **Communication**: Clear error messages for users and detailed logs for developers

---

## Error Classification System

### Error Categories

#### 1. Validation Errors (4xx)
Client-side errors due to invalid input or business rule violations.

#### 2. Authentication Errors (401, 403)
Security-related errors including invalid tokens and insufficient permissions.

#### 3. Processing Errors (422)
Business logic errors that prevent payment processing.

#### 4. Integration Errors (502, 503)
External service failures, primarily Toss Payments API issues.

#### 5. System Errors (500)
Internal application failures requiring immediate attention.

---

## Toss Payments API Error Mapping

### Comprehensive Error Transformation

The system implements sophisticated error mapping from Toss Payments API responses:

```typescript
@Injectable()
export class TossPaymentErrorHandler {
  // HTTP status code mapping
  transformTossPaymentsConfirmErrorToHttpException(err: AxiosError): HttpException {
    const { response } = err;
    const { status, statusText, data } = response;
    
    switch (status) {
      case 400:
        return this.handleBadRequestError(data, statusText);
      case 401:
        return this.handleUnauthorizedError(data, statusText);
      case 403:
        return this.handleForbiddenError(data, statusText);
      case 404:
        return this.handleNotFoundError(data, statusText);
      case 429:
        return this.handleRateLimitError(data, statusText);
      case 500:
        return this.handleInternalServerError(data, statusText);
      default:
        return this.handleUnexpectedError(status, data, statusText);
    }
  }
  
  // Error code-based transformation
  transformTossPaymentsConfirmErrorWithCodeToHttpException(
    code: string,
    message: string,
  ): HttpException {
    const errorMapping = this.getTossErrorCodeMapping();
    const httpStatus = this.getHttpStatusFromErrorCode(code);
    
    const errorDetails = {
      code,
      message,
      userMessage: this.getUserFriendlyMessage(code),
      suggestions: this.getRecoverySuggestions(code),
      timestamp: new Date().toISOString(),
    };
    
    switch (httpStatus) {
      case 400:
        return new BadRequestException(errorDetails);
      case 401:
      case 403:
        return new ForbiddenException(errorDetails);
      case 404:
        return new NotFoundException(errorDetails);
      case 500:
        return new InternalServerErrorException(errorDetails);
      default:
        return new InternalServerErrorException(errorDetails);
    }
  }
}
```

### Toss Payments Error Codes

#### Payment Confirmation Errors

| Error Code | HTTP Status | Description | Recovery Action |
|------------|-------------|-------------|----------------|
| `INVALID_PAYMENT_KEY` | 400 | Invalid or malformed payment key | Regenerate payment and retry |
| `INVALID_ORDER_ID` | 400 | Order ID format invalid | Validate order ID format |
| `AMOUNT_MISMATCH` | 400 | Payment amount doesn't match | Verify amount calculation |
| `ALREADY_PROCESSED_PAYMENT` | 400 | Payment already confirmed | Check payment status |
| `EXPIRED_PAYMENT` | 400 | Payment session expired | Restart payment flow |
| `CANCELED_PAYMENT` | 400 | Payment was canceled | Handle cancellation scenario |
| `FAILED_PAYMENT` | 400 | Payment processing failed | Retry with different method |
| `INVALID_CARD_INFO` | 400 | Card information invalid | Re-enter card details |
| `INSUFFICIENT_FUNDS` | 400 | Card has insufficient balance | Use different payment method |
| `DECLINED_CARD` | 400 | Card declined by issuer | Contact card issuer |

#### Billing Key Errors

| Error Code | HTTP Status | Description | Recovery Action |
|------------|-------------|-------------|----------------|
| `INVALID_AUTH_KEY` | 400 | Authentication key invalid/expired | Restart card registration |
| `INVALID_CUSTOMER_KEY` | 400 | Customer key format invalid | Validate UUID format |
| `ALREADY_REGISTERED_CARD` | 400 | Card already registered | Use existing billing key |
| `UNSUPPORTED_CARD` | 400 | Card type not supported | Use supported card type |
| `CARD_REGISTRATION_FAILED` | 400 | Card registration process failed | Retry registration |
| `EXPIRED_AUTH_KEY` | 400 | Auth key expired during registration | Restart registration flow |

#### API Authentication Errors

| Error Code | HTTP Status | Description | Recovery Action |
|------------|-------------|-------------|----------------|
| `UNAUTHORIZED_KEY` | 401 | Invalid or expired API key | Check API key configuration |
| `INVALID_API_KEY` | 400 | API key format invalid | Verify key format |
| `INVALID_CLIENT_KEY` | 400 | Client key invalid | Check client key configuration |
| `INCORRECT_BASIC_AUTH_FORMAT` | 401 | Auth header format wrong | Fix authorization header |

---

## Business Logic Error Handling

### Payment State Validation

```typescript
@Injectable()
export class PaymentBusinessRuleValidator {
  validatePaymentCreation(params: OrderSubscribePlanDto): ValidationResult {
    const errors: string[] = [];
    
    // Validate subscription plan
    if (!params.subscribePlan) {
      errors.push('Subscription plan is required');
    }
    
    if (params.subscribePlan.price <= 0) {
      errors.push('Subscription plan price must be greater than 0');
    }
    
    // Validate TongPlace
    if (!params.tongPlace) {
      errors.push('TongPlace is required for subscription');
    }
    
    if (params.tongPlace.status !== 'ACTIVE') {
      errors.push('TongPlace must be active to create subscription');
    }
    
    // Validate payment state transitions
    if (params.latestPayment) {
      const validationResult = this.validatePaymentStateTransition(
        params.latestPayment.remoPaymentProgressStatus,
        'READY'
      );
      
      if (!validationResult.isValid) {
        errors.push(validationResult.error);
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }
  
  validatePaymentStateTransition(
    currentState: RemoPaymentProgressStatusType,
    targetState: RemoPaymentProgressStatusType,
  ): ValidationResult {
    const validTransitions: Record<RemoPaymentProgressStatusType, RemoPaymentProgressStatusType[]> = {
      'READY': ['IN-PROGRESS', 'FAILED', 'EXPIRED', 'CANCELED'],
      'IN-PROGRESS': ['DONE', 'FAILED', 'EXPIRED', 'CANCELED'],
      'IN-PROGRESS-REFUND': ['REFUND', 'FAILED'],
      'DONE': ['IN-PROGRESS-REFUND', 'CANCELED'],
      'FAILED': ['READY', 'EXPIRED'],
      'EXPIRED': ['READY'],
      'CANCELED': ['READY'],
      'REFUND': ['READY'],
    };
    
    const allowedStates = validTransitions[currentState] || [];
    
    if (!allowedStates.includes(targetState)) {
      return {
        isValid: false,
        error: `Invalid state transition from ${currentState} to ${targetState}`,
        allowedStates,
      };
    }
    
    return { isValid: true };
  }
}
```

### Subscription Management Errors

```typescript
@Injectable()
export class SubscriptionErrorHandler {
  async handleSubscriptionError(
    error: any,
    context: SubscriptionContext,
  ): Promise<ErrorResponse> {
    switch (error.code) {
      case 'SUBSCRIPTION_LIMIT_EXCEEDED':
        return {
          code: 'SUBSCRIPTION_LIMIT_EXCEEDED',
          message: 'Organization has reached maximum subscription limit',
          userMessage: 'Your organization has reached the maximum number of subscriptions. Please upgrade your plan or contact support.',
          suggestions: [
            'Upgrade to a higher tier subscription plan',
            'Cancel unused subscriptions',
            'Contact support for limit increase',
          ],
          metadata: {
            currentCount: context.currentSubscriptionCount,
            limit: context.subscriptionLimit,
          },
        };
        
      case 'PAYMENT_METHOD_REQUIRED':
        return {
          code: 'PAYMENT_METHOD_REQUIRED',
          message: 'Valid payment method required for subscription',
          userMessage: 'Please add a valid payment method to continue with your subscription.',
          suggestions: [
            'Add a credit card through billing settings',
            'Update expired payment method',
            'Contact billing support for assistance',
          ],
          actions: [
            {
              type: 'redirect',
              url: '/billing/payment-methods',
              label: 'Add Payment Method',
            },
          ],
        };
        
      case 'SUBSCRIPTION_ALREADY_ACTIVE':
        return {
          code: 'SUBSCRIPTION_ALREADY_ACTIVE',
          message: 'Active subscription already exists for this TongPlace',
          userMessage: 'This construction site already has an active subscription.',
          suggestions: [
            'Check existing subscription details',
            'Modify current subscription instead',
            'Cancel existing subscription before creating new one',
          ],
        };
        
      default:
        return this.handleUnknownSubscriptionError(error, context);
    }
  }
}
```

---

## Error Recovery Mechanisms

### Automatic Retry Logic

```typescript
@Injectable()
export class PaymentRetryService {
  private readonly retryConfig = {
    maxAttempts: 3,
    baseDelay: 1000,     // 1 second
    maxDelay: 30000,     // 30 seconds
    retryableStatuses: [408, 429, 500, 502, 503, 504],
    retryableErrorCodes: [
      'NETWORK_ERROR',
      'TIMEOUT_ERROR',
      'TEMPORARY_SERVICE_ERROR',
      'RATE_LIMIT_EXCEEDED',
    ],
  };
  
  async executeWithRetry<T>(
    operation: () => Promise<T>,
    context: RetryContext,
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 1; attempt <= this.retryConfig.maxAttempts; attempt++) {
      try {
        const result = await operation();
        
        // Log successful retry
        if (attempt > 1) {
          this.logger.info('Payment operation succeeded after retry', {
            operation: context.operation,
            attempts: attempt,
            context,
          });
        }
        
        return result;
      } catch (error) {
        lastError = error;
        
        // Check if error is retryable
        if (!this.isRetryableError(error)) {
          this.logger.error('Non-retryable payment error', {
            operation: context.operation,
            attempt,
            error: error.message,
            context,
          });
          throw error;
        }
        
        // Don't retry on final attempt
        if (attempt === this.retryConfig.maxAttempts) {
          this.logger.error('Payment operation failed after all retries', {
            operation: context.operation,
            attempts: attempt,
            error: error.message,
            context,
          });
          break;
        }
        
        // Calculate delay with exponential backoff
        const delay = this.calculateRetryDelay(attempt);
        
        this.logger.warn('Payment operation failed, retrying', {
          operation: context.operation,
          attempt,
          nextRetryIn: delay,
          error: error.message,
          context,
        });
        
        await this.delay(delay);
      }
    }
    
    throw new InternalServerErrorException({
      code: 'MAX_RETRIES_EXCEEDED',
      message: 'Payment operation failed after maximum retry attempts',
      attempts: this.retryConfig.maxAttempts,
      lastError: lastError.message,
    });
  }
  
  private isRetryableError(error: any): boolean {
    // Check HTTP status codes
    if (error.response?.status) {
      return this.retryConfig.retryableStatuses.includes(error.response.status);
    }
    
    // Check error codes
    if (error.code) {
      return this.retryConfig.retryableErrorCodes.includes(error.code);
    }
    
    // Check error types
    return error.name === 'TimeoutError' || 
           error.name === 'NetworkError' ||
           error.code === 'ECONNRESET' ||
           error.code === 'ETIMEDOUT';
  }
  
  private calculateRetryDelay(attempt: number): number {
    const exponentialDelay = this.retryConfig.baseDelay * Math.pow(2, attempt - 1);
    const jitteredDelay = exponentialDelay * (0.5 + Math.random() * 0.5); // Add jitter
    return Math.min(jitteredDelay, this.retryConfig.maxDelay);
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### Circuit Breaker Pattern

```typescript
@Injectable()
export class PaymentCircuitBreaker {
  private readonly circuitState = new Map<string, CircuitBreakerState>();
  private readonly config = {
    failureThreshold: 5,      // Open after 5 failures
    recoveryTimeout: 30000,   // 30 seconds
    monitoringPeriod: 60000,  // 1 minute
  };
  
  async execute<T>(
    serviceKey: string,
    operation: () => Promise<T>,
  ): Promise<T> {
    const state = this.getCircuitState(serviceKey);
    
    switch (state.status) {
      case 'CLOSED':
        return this.executeInClosedState(serviceKey, operation);
        
      case 'OPEN':
        if (this.shouldAttemptReset(state)) {
          return this.executeInHalfOpenState(serviceKey, operation);
        }
        throw new ServiceUnavailableException({
          code: 'CIRCUIT_BREAKER_OPEN',
          message: `Payment service ${serviceKey} is currently unavailable`,
          retryAfter: this.config.recoveryTimeout,
        });
        
      case 'HALF_OPEN':
        return this.executeInHalfOpenState(serviceKey, operation);
        
      default:
        throw new Error(`Unknown circuit breaker state: ${state.status}`);
    }
  }
  
  private async executeInClosedState<T>(
    serviceKey: string,
    operation: () => Promise<T>,
  ): Promise<T> {
    try {
      const result = await operation();
      this.onSuccess(serviceKey);
      return result;
    } catch (error) {
      this.onFailure(serviceKey, error);
      throw error;
    }
  }
  
  private async executeInHalfOpenState<T>(
    serviceKey: string,
    operation: () => Promise<T>,
  ): Promise<T> {
    try {
      const result = await operation();
      this.closeCircuit(serviceKey);
      return result;
    } catch (error) {
      this.openCircuit(serviceKey);
      throw error;
    }
  }
  
  private onFailure(serviceKey: string, error: any): void {
    const state = this.getCircuitState(serviceKey);
    state.failureCount++;
    state.lastFailureTime = Date.now();
    
    if (state.failureCount >= this.config.failureThreshold) {
      this.openCircuit(serviceKey);
    }
    
    this.logger.warn('Payment service failure recorded', {
      service: serviceKey,
      failureCount: state.failureCount,
      threshold: this.config.failureThreshold,
      error: error.message,
    });
  }
  
  private openCircuit(serviceKey: string): void {
    const state = this.getCircuitState(serviceKey);
    state.status = 'OPEN';
    state.lastFailureTime = Date.now();
    
    this.logger.error('Payment circuit breaker opened', {
      service: serviceKey,
      failureCount: state.failureCount,
    });
  }
  
  private closeCircuit(serviceKey: string): void {
    const state = this.getCircuitState(serviceKey);
    state.status = 'CLOSED';
    state.failureCount = 0;
    state.lastFailureTime = null;
    
    this.logger.info('Payment circuit breaker closed', {
      service: serviceKey,
    });
  }
}
```

---

## Error Response Formatting

### Standardized Error Response

```typescript
export interface StandardErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  error: {
    code: string;
    message: string;
    userMessage?: string;
    details?: any;
    suggestions?: string[];
    actions?: ErrorAction[];
  };
  correlationId: string;
  requestId: string;
}

export interface ErrorAction {
  type: 'retry' | 'redirect' | 'contact';
  url?: string;
  label: string;
  parameters?: Record<string, any>;
}
```

### Global Error Filter

```typescript
@Catch()
export class PaymentGlobalExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly logger: Logger,
    private readonly errorSanitizer: PaymentErrorSanitizer,
  ) {}
  
  catch(exception: any, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    const errorResponse = this.buildErrorResponse(exception, request);
    
    // Log error details
    this.logError(exception, request, errorResponse);
    
    // Send sanitized error to client
    response.status(errorResponse.statusCode).json(errorResponse);
  }
  
  private buildErrorResponse(exception: any, request: Request): StandardErrorResponse {
    const statusCode = exception.getStatus?.() || 500;
    const correlationId = request.headers['x-correlation-id'] || this.generateCorrelationId();
    
    return {
      statusCode,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      error: this.formatError(exception),
      correlationId,
      requestId: request.headers['x-request-id'] || this.generateRequestId(),
    };
  }
  
  private formatError(exception: any): any {
    if (exception instanceof BadRequestException) {
      return this.formatBadRequestError(exception);
    }
    
    if (exception instanceof UnauthorizedException) {
      return this.formatUnauthorizedError(exception);
    }
    
    if (exception instanceof ForbiddenException) {
      return this.formatForbiddenError(exception);
    }
    
    if (exception instanceof NotFoundException) {
      return this.formatNotFoundError(exception);
    }
    
    return this.formatInternalServerError(exception);
  }
  
  private formatBadRequestError(exception: BadRequestException): any {
    const response = exception.getResponse() as any;
    
    return {
      code: response.code || 'BAD_REQUEST',
      message: response.message || exception.message,
      userMessage: this.getUserFriendlyMessage(response.code),
      suggestions: this.getErrorSuggestions(response.code),
      details: response.details,
    };
  }
  
  private getUserFriendlyMessage(errorCode: string): string {
    const messageMap: Record<string, string> = {
      'INVALID_PAYMENT_KEY': 'Payment session has expired. Please try again.',
      'AMOUNT_MISMATCH': 'Payment amount is incorrect. Please verify and retry.',
      'EXPIRED_PAYMENT': 'Payment session has expired. Please start a new payment.',
      'INSUFFICIENT_FUNDS': 'Insufficient funds. Please use a different payment method.',
      'DECLINED_CARD': 'Payment was declined. Please contact your card issuer.',
      'INVALID_CARD_INFO': 'Card information is invalid. Please check and retry.',
      'ALREADY_PROCESSED_PAYMENT': 'This payment has already been processed.',
    };
    
    return messageMap[errorCode] || 'An error occurred while processing your payment.';
  }
  
  private getErrorSuggestions(errorCode: string): string[] {
    const suggestionMap: Record<string, string[]> = {
      'INVALID_PAYMENT_KEY': ['Start a new payment process', 'Check internet connection'],
      'AMOUNT_MISMATCH': ['Verify payment amount', 'Refresh the page and retry'],
      'EXPIRED_PAYMENT': ['Start a new payment', 'Complete payment within time limit'],
      'INSUFFICIENT_FUNDS': ['Use a different card', 'Check account balance', 'Use alternative payment method'],
      'DECLINED_CARD': ['Contact card issuer', 'Use a different card', 'Try again later'],
      'INVALID_CARD_INFO': ['Check card number', 'Verify expiry date', 'Check CVV code'],
    };
    
    return suggestionMap[errorCode] || ['Contact customer support', 'Try again later'];
  }
}
```

---

## Error Monitoring & Alerting

### Error Tracking Service

```typescript
@Injectable()
export class PaymentErrorTrackingService {
  private readonly errorCounts = new Map<string, number>();
  private readonly errorThresholds = {
    payment_failure: 10,    // 10 failures per 5 minutes
    api_error: 20,          // 20 API errors per 5 minutes
    validation_error: 50,   // 50 validation errors per 5 minutes
  };
  
  trackError(error: PaymentError, context: ErrorContext): void {
    const errorKey = this.getErrorKey(error, context);
    const count = (this.errorCounts.get(errorKey) || 0) + 1;
    this.errorCounts.set(errorKey, count);
    
    // Check if error threshold is exceeded
    if (this.shouldTriggerAlert(error.category, count)) {
      this.triggerAlert(error, context, count);
    }
    
    // Log error for analysis
    this.logError(error, context, count);
  }
  
  private shouldTriggerAlert(category: string, count: number): boolean {
    const threshold = this.errorThresholds[category] || 100;
    return count >= threshold;
  }
  
  private async triggerAlert(
    error: PaymentError,
    context: ErrorContext,
    count: number,
  ): Promise<void> {
    const alert = {
      severity: this.calculateSeverity(error, count),
      title: `High Payment Error Rate: ${error.code}`,
      description: `${count} occurrences of ${error.code} in the last 5 minutes`,
      error,
      context,
      count,
      timestamp: new Date().toISOString(),
    };
    
    // Send to alerting system
    await this.alertingService.sendAlert(alert);
    
    // Reset counter after alert
    this.errorCounts.delete(this.getErrorKey(error, context));
  }
  
  private calculateSeverity(error: PaymentError, count: number): AlertSeverity {
    if (error.category === 'payment_failure' && count >= 20) {
      return 'CRITICAL';
    }
    
    if (error.category === 'api_error' && count >= 50) {
      return 'HIGH';
    }
    
    return 'MEDIUM';
  }
}
```

### Error Analytics Dashboard

```typescript
@Injectable()
export class PaymentErrorAnalyticsService {
  async getErrorAnalytics(period: AnalyticsPeriod): Promise<ErrorAnalytics> {
    return {
      overview: await this.getErrorOverview(period),
      topErrors: await this.getTopErrors(period),
      errorTrends: await this.getErrorTrends(period),
      impactAnalysis: await this.getImpactAnalysis(period),
      recoveryMetrics: await this.getRecoveryMetrics(period),
    };
  }
  
  private async getErrorOverview(period: AnalyticsPeriod): Promise<ErrorOverview> {
    const stats = await this.errorRepository.aggregate([
      { $match: { timestamp: { $gte: period.startDate, $lte: period.endDate } } },
      { $group: {
        _id: '$category',
        count: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' },
      }},
    ]);
    
    return {
      totalErrors: stats.reduce((sum, stat) => sum + stat.count, 0),
      errorsByCategory: stats.map(stat => ({
        category: stat._id,
        count: stat.count,
        affectedUsers: stat.uniqueUsers.length,
      })),
      errorRate: await this.calculateErrorRate(period),
      successRate: await this.calculateSuccessRate(period),
    };
  }
  
  private async getImpactAnalysis(period: AnalyticsPeriod): Promise<ImpactAnalysis> {
    return {
      revenueImpact: await this.calculateRevenueImpact(period),
      userExperienceImpact: await this.calculateUXImpact(period),
      operationalImpact: await this.calculateOperationalImpact(period),
      complianceImpact: await this.calculateComplianceImpact(period),
    };
  }
}
```

---

## Troubleshooting Guides

### Common Payment Issues

#### Issue: Payment Confirmation Timeout

**Symptoms**:
- Payment stuck in "IN_PROGRESS" state
- Customer charged but payment not confirmed
- Webhook not received within expected timeframe

**Investigation Steps**:
1. Check payment status in Toss Payments dashboard
2. Verify webhook endpoint accessibility
3. Review application logs for timeout errors
4. Check network connectivity to Toss Payments API

**Resolution**:
```typescript
async resolvePaymentTimeout(paymentKey: string): Promise<void> {
  try {
    // Query payment status from Toss Payments
    const paymentStatus = await this.tossClient.getPaymentStatus(paymentKey);
    
    // Update local payment record
    await this.syncPaymentStatus(paymentKey, paymentStatus);
    
    // Process any pending webhooks
    await this.processDelayedWebhook(paymentStatus);
    
    this.logger.info('Payment timeout resolved', { paymentKey });
  } catch (error) {
    this.logger.error('Failed to resolve payment timeout', { paymentKey, error });
    throw error;
  }
}
```

#### Issue: Billing Key Registration Failure

**Symptoms**:
- Card registration widget fails
- AuthKey validation errors
- Billing key not generated

**Investigation Steps**:
1. Verify customer key format (UUID v4)
2. Check auth key expiration
3. Validate API credentials
4. Review card registration flow logs

**Resolution**:
```typescript
async resolveBillingKeyIssue(customerKey: string, authKey: string): Promise<void> {
  // Validate inputs
  if (!this.isValidUUID(customerKey)) {
    throw new BadRequestException('Invalid customer key format');
  }
  
  if (this.isAuthKeyExpired(authKey)) {
    throw new BadRequestException('Auth key expired, restart registration');
  }
  
  // Retry billing key generation
  const billingKeyData = await this.tossClient.getBillingKeyWithAuthKey({
    customerKey,
    authKey,
  });
  
  // Store billing key
  await this.storeBillingKey(customerKey, billingKeyData);
}
```

---

## Error Prevention Strategies

### Proactive Monitoring

```typescript
@Injectable()
export class PaymentHealthMonitorService {
  @Cron('*/5 * * * *') // Every 5 minutes
  async monitorPaymentHealth(): Promise<void> {
    const healthChecks = [
      this.checkTossPaymentsConnectivity(),
      this.checkDatabaseConnectivity(),
      this.checkRedisConnectivity(),
      this.checkPaymentProcessingQueue(),
      this.checkWebhookEndpoint(),
    ];
    
    const results = await Promise.allSettled(healthChecks);
    
    const failures = results
      .map((result, index) => ({ result, check: healthChecks[index].name, index }))
      .filter(({ result }) => result.status === 'rejected');
    
    if (failures.length > 0) {
      await this.handleHealthCheckFailures(failures);
    }
  }
  
  private async checkTossPaymentsConnectivity(): Promise<void> {
    try {
      const response = await this.httpService.get('https://api.tosspayments.com/v1/brandpay/payments/status', {
        timeout: 5000,
        headers: { Authorization: this.tossClient.generateAuthorization() },
      });
      
      if (response.status !== 200) {
        throw new Error(`Unexpected status: ${response.status}`);
      }
    } catch (error) {
      throw new Error(`Toss Payments connectivity failed: ${error.message}`);
    }
  }
}
```

---

**Related Documentation:**
- [Payment Confirmation API](./PAYMENT_CONFIRMATION_API.md)
- [Billing Key Management API](./BILLING_KEY_MANAGEMENT_API.md)
- [Security Implementation](./SECURITY_IMPLEMENTATION.md)
- [Webhook Integration Guide](./WEBHOOK_INTEGRATION_GUIDE.md)
- [Operational Runbook](./OPERATIONAL_RUNBOOK.md)