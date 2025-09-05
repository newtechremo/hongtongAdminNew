# HongTong API - Comprehensive Error Handling and Troubleshooting Guide

## Table of Contents

1. [Overview](#overview)
2. [Error Response Structure](#error-response-structure)
3. [HTTP Status Codes](#http-status-codes)
4. [Business Logic Errors](#business-logic-errors)
5. [Authentication and Authorization Errors](#authentication-and-authorization-errors)
6. [Korean Construction Industry Specific Errors](#korean-construction-industry-specific-errors)
7. [Common Integration Issues](#common-integration-issues)
8. [Debugging Techniques](#debugging-techniques)
9. [Error Recovery Patterns](#error-recovery-patterns)
10. [Monitoring and Alerting](#monitoring-and-alerting)

---

## Overview

This guide provides comprehensive information about error handling in the HongTong Construction Management API. The API follows Korean construction industry standards and includes specialized error codes for construction-specific scenarios.

### Error Philosophy

The HongTong API uses a structured approach to error handling:

- **Predictable**: All errors follow the same response structure
- **Actionable**: Error messages provide clear guidance on resolution
- **Localized**: Error messages are available in Korean and English
- **Contextual**: Errors include relevant context for debugging
- **Recoverable**: Most errors can be automatically retried or gracefully handled

---

## Error Response Structure

All API errors follow a consistent JSON structure:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "입력 데이터에 오류가 있습니다",
    "messageEn": "Input validation failed",
    "details": {
      "field": "mobilePhoneNumber",
      "value": "010-123-4567",
      "constraint": "KOREAN_PHONE_FORMAT",
      "expected": "010-XXXX-XXXX format"
    },
    "timestamp": "2024-08-30T10:15:30+09:00",
    "requestId": "req_1234567890abcdef",
    "retryable": false,
    "suggestions": [
      "한국 휴대폰 번호 형식을 확인해주세요 (010-XXXX-XXXX)",
      "숫자와 하이픈만 사용해주세요"
    ]
  },
  "timestamp": "2024-08-30T10:15:30+09:00"
}
```

### Error Object Fields

| Field | Type | Description |
|-------|------|-------------|
| `code` | string | Unique error code for programmatic handling |
| `message` | string | Human-readable error message (Korean) |
| `messageEn` | string | English error message for developers |
| `details` | object | Additional error context and metadata |
| `timestamp` | string | Error occurrence time (ISO 8601) |
| `requestId` | string | Unique request identifier for tracking |
| `retryable` | boolean | Whether the request can be safely retried |
| `suggestions` | string[] | Actionable suggestions for resolution |

---

## HTTP Status Codes

### 1xx Informational
- **102 Processing**: Long-running operations (migration, bulk operations)

### 2xx Success
- **200 OK**: Standard successful response
- **201 Created**: Resource created successfully
- **202 Accepted**: Request accepted for asynchronous processing
- **204 No Content**: Successful request with no response body

### 3xx Redirection
- **301 Moved Permanently**: API version deprecated
- **302 Found**: Temporary redirect for maintenance
- **304 Not Modified**: Resource not changed (ETag validation)

### 4xx Client Errors

#### **400 Bad Request**
```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "요청 형식이 올바르지 않습니다",
    "messageEn": "Invalid request format",
    "details": {
      "invalidFields": ["businessRegistrationNumber", "constructionType"],
      "missingRequired": ["contactPhone"]
    }
  }
}
```

#### **401 Unauthorized**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "인증이 필요합니다",
    "messageEn": "Authentication required",
    "details": {
      "authType": "JWT_TOKEN",
      "reason": "TOKEN_EXPIRED",
      "expiredAt": "2024-08-30T09:00:00+09:00"
    },
    "retryable": true,
    "suggestions": [
      "Access token을 갱신해주세요",
      "다시 로그인해주세요"
    ]
  }
}
```

#### **403 Forbidden**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "권한이 부족합니다",
    "messageEn": "Insufficient permissions",
    "details": {
      "required": ["SITE_MANAGER", "ADMIN"],
      "current": "CONTRACTOR",
      "resource": "TongPlace",
      "action": "CREATE"
    }
  }
}
```

#### **404 Not Found**
```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "요청한 리소스를 찾을 수 없습니다",
    "messageEn": "Requested resource not found",
    "details": {
      "resourceType": "TongPlace",
      "resourceId": "550e8400-e29b-41d4-a716-446655440000",
      "possibleCauses": [
        "리소스가 삭제되었을 수 있습니다",
        "UUID가 잘못되었을 수 있습니다",
        "접근 권한이 없을 수 있습니다"
      ]
    }
  }
}
```

#### **409 Conflict**
```json
{
  "success": false,
  "error": {
    "code": "BUSINESS_RULE_VIOLATION",
    "message": "사업자등록번호가 이미 사용 중입니다",
    "messageEn": "Business registration number already in use",
    "details": {
      "conflictingField": "businessRegistrationNumber",
      "conflictingValue": "123-45-67890",
      "existingResource": {
        "type": "TongPlace",
        "uuid": "existing-tongplace-uuid",
        "name": "기존 건설현장"
      }
    }
  }
}
```

#### **422 Unprocessable Entity**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "입력 데이터 검증에 실패했습니다",
    "messageEn": "Input validation failed",
    "details": {
      "validationErrors": [
        {
          "field": "startDate",
          "value": "2024-12-31",
          "constraint": "MUST_BE_BEFORE_END_DATE",
          "message": "시작일은 종료일보다 이전이어야 합니다"
        },
        {
          "field": "workerCapacity",
          "value": -10,
          "constraint": "POSITIVE_INTEGER",
          "message": "작업자 수는 양수여야 합니다"
        }
      ]
    }
  }
}
```

#### **429 Too Many Requests**
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "요청 한도를 초과했습니다",
    "messageEn": "Rate limit exceeded",
    "details": {
      "limit": 100,
      "window": "15 minutes",
      "remaining": 0,
      "resetTime": "2024-08-30T10:30:00+09:00"
    },
    "retryable": true,
    "retryAfter": 900
  }
}
```

### 5xx Server Errors

#### **500 Internal Server Error**
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "서버 내부 오류가 발생했습니다",
    "messageEn": "Internal server error occurred",
    "details": {
      "errorId": "err_1234567890",
      "component": "DatabaseConnection",
      "operation": "CREATE_TONGPLACE"
    },
    "retryable": true
  }
}
```

#### **502 Bad Gateway**
```json
{
  "success": false,
  "error": {
    "code": "EXTERNAL_SERVICE_ERROR",
    "message": "외부 서비스 연결에 실패했습니다",
    "messageEn": "External service connection failed",
    "details": {
      "service": "TossPayments",
      "operation": "ProcessPayment",
      "serviceStatus": "TEMPORARILY_UNAVAILABLE"
    },
    "retryable": true
  }
}
```

#### **503 Service Unavailable**
```json
{
  "success": false,
  "error": {
    "code": "SERVICE_MAINTENANCE",
    "message": "시스템 점검 중입니다",
    "messageEn": "System under maintenance",
    "details": {
      "maintenanceStart": "2024-08-30T02:00:00+09:00",
      "estimatedEnd": "2024-08-30T04:00:00+09:00",
      "reason": "Database optimization"
    },
    "retryable": true,
    "retryAfter": 7200
  }
}
```

---

## Business Logic Errors

### Construction Industry Specific Errors

#### **CONS001: Invalid Construction Type**
```json
{
  "success": false,
  "error": {
    "code": "CONS001_INVALID_CONSTRUCTION_TYPE",
    "message": "지원하지 않는 건설 유형입니다",
    "messageEn": "Unsupported construction type",
    "details": {
      "provided": "SPACESHIP",
      "supported": [
        "APARTMENT", "OFFICE_BUILDING", "OFFICETEL", 
        "SINGLE_HOUSE", "COMMERCIAL", "INDUSTRIAL"
      ]
    }
  }
}
```

#### **CONS002: Safety Education Required**
```json
{
  "success": false,
  "error": {
    "code": "CONS002_SAFETY_EDUCATION_REQUIRED",
    "message": "안전교육을 완료해야 현장에 출입할 수 있습니다",
    "messageEn": "Safety education completion required for site access",
    "details": {
      "contractorUUID": "contractor-uuid",
      "requiredEducations": [
        {
          "id": "safety-101",
          "name": "기본 안전교육",
          "status": "NOT_STARTED"
        },
        {
          "id": "height-work",
          "name": "고소작업 안전교육",
          "status": "EXPIRED",
          "expiredAt": "2024-07-15T00:00:00+09:00"
        }
      ]
    }
  }
}
```

#### **CONS003: Quota Exceeded**
```json
{
  "success": false,
  "error": {
    "code": "CONS003_QUOTA_EXCEEDED",
    "message": "현장 인원 한도를 초과했습니다",
    "messageEn": "Site worker capacity exceeded",
    "details": {
      "tongPlaceUUID": "site-uuid",
      "currentCount": 150,
      "maxCapacity": 150,
      "quotaType": "WORKER_CAPACITY",
      "upgradeOptions": [
        {
          "planName": "Premium",
          "maxCapacity": 300,
          "monthlyFee": 200000
        }
      ]
    }
  }
}
```

#### **CONS004: Invalid Work Schedule**
```json
{
  "success": false,
  "error": {
    "code": "CONS004_INVALID_WORK_SCHEDULE",
    "message": "근로기준법 위반: 연속 근무일수가 6일을 초과했습니다",
    "messageEn": "Labor law violation: Consecutive work days exceed 6 days",
    "details": {
      "contractorUUID": "contractor-uuid",
      "consecutiveWorkDays": 7,
      "maxAllowed": 6,
      "lawReference": "근로기준법 제59조",
      "mandatoryRestDay": "2024-08-31"
    }
  }
}
```

### Payment Related Errors

#### **PAY001: Payment Processing Failed**
```json
{
  "success": false,
  "error": {
    "code": "PAY001_PAYMENT_PROCESSING_FAILED",
    "message": "결제 처리에 실패했습니다",
    "messageEn": "Payment processing failed",
    "details": {
      "orderId": "ORDER_1234567890",
      "paymentKey": "payment_key_123",
      "failReason": "INSUFFICIENT_FUNDS",
      "pgResponse": {
        "code": "CARD_DECLINED",
        "message": "한도초과"
      },
      "retryable": false
    }
  }
}
```

#### **PAY002: Subscription Required**
```json
{
  "success": false,
  "error": {
    "code": "PAY002_SUBSCRIPTION_REQUIRED",
    "message": "프리미엄 구독이 필요한 기능입니다",
    "messageEn": "Premium subscription required",
    "details": {
      "currentPlan": "BASIC",
      "requiredPlan": "PREMIUM",
      "feature": "ADVANCED_ANALYTICS",
      "upgradeUrl": "/subscription/upgrade"
    }
  }
}
```

### Document Management Errors

#### **DOC001: Document Approval Required**
```json
{
  "success": false,
  "error": {
    "code": "DOC001_DOCUMENT_APPROVAL_REQUIRED",
    "message": "문서 승인이 완료되지 않았습니다",
    "messageEn": "Document approval not completed",
    "details": {
      "documentId": "DOC_123456789",
      "documentType": "RISK_ASSESSMENT",
      "currentStatus": "PENDING_APPROVAL",
      "pendingApprovers": [
        {
          "role": "SAFETY_MANAGER",
          "name": "김안전",
          "deadline": "2024-08-31T23:59:59+09:00"
        }
      ]
    }
  }
}
```

#### **DOC002: Invalid File Format**
```json
{
  "success": false,
  "error": {
    "code": "DOC002_INVALID_FILE_FORMAT",
    "message": "지원하지 않는 파일 형식입니다",
    "messageEn": "Unsupported file format",
    "details": {
      "filename": "document.xyz",
      "providedMimeType": "application/xyz",
      "supportedFormats": [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/jpeg",
        "image/png"
      ],
      "maxFileSize": "10MB"
    }
  }
}
```

---

## Authentication and Authorization Errors

### JWT Token Errors

#### **AUTH001: Token Expired**
```typescript
// Automatic token refresh handling
const handleTokenExpiration = async (error: AxiosError) => {
  if (error.response?.status === 401) {
    const errorCode = error.response.data?.error?.code;
    
    if (errorCode === 'AUTH001_TOKEN_EXPIRED') {
      try {
        // Attempt to refresh token
        await apiClient.refreshToken();
        // Retry original request
        return apiClient.request(error.config);
      } catch (refreshError) {
        // Redirect to login
        window.location.href = '/login';
        throw refreshError;
      }
    }
  }
  throw error;
};
```

#### **AUTH002: Invalid Token Format**
```json
{
  "success": false,
  "error": {
    "code": "AUTH002_INVALID_TOKEN_FORMAT",
    "message": "토큰 형식이 올바르지 않습니다",
    "messageEn": "Invalid token format",
    "details": {
      "tokenType": "ACCESS_TOKEN",
      "expectedFormat": "Bearer <jwt_token>",
      "receivedFormat": "Invalid format"
    }
  }
}
```

#### **AUTH003: Account Locked**
```json
{
  "success": false,
  "error": {
    "code": "AUTH003_ACCOUNT_LOCKED",
    "message": "계정이 잠겨있습니다. 관리자에게 문의하세요",
    "messageEn": "Account is locked. Contact administrator",
    "details": {
      "lockReason": "MULTIPLE_FAILED_ATTEMPTS",
      "lockedAt": "2024-08-30T09:00:00+09:00",
      "unlockAt": "2024-08-30T12:00:00+09:00",
      "contactInfo": "admin@hongtong.co.kr"
    }
  }
}
```

### Permission Errors

#### **PERM001: Role Based Access Denied**
```json
{
  "success": false,
  "error": {
    "code": "PERM001_ROLE_ACCESS_DENIED",
    "message": "현장소장 권한이 필요합니다",
    "messageEn": "Site manager role required",
    "details": {
      "userRole": "CONTRACTOR",
      "requiredRole": "SITE_MANAGER",
      "resource": "TongPlace",
      "action": "UPDATE",
      "upgradeProcess": "현장소장 승인이 필요합니다"
    }
  }
}
```

#### **PERM002: Resource Access Denied**
```json
{
  "success": false,
  "error": {
    "code": "PERM002_RESOURCE_ACCESS_DENIED",
    "message": "이 현장에 대한 접근 권한이 없습니다",
    "messageEn": "No access permission for this construction site",
    "details": {
      "resourceType": "TongPlace",
      "resourceId": "tongplace-uuid",
      "userAssignments": [],
      "requestAccessUrl": "/request-access"
    }
  }
}
```

---

## Korean Construction Industry Specific Errors

### Business Registration Validation

```typescript
// Korean business registration number validation
const validateBusinessRegistrationNumber = (brn: string): ValidationResult => {
  const pattern = /^\d{3}-\d{2}-\d{5}$/;
  
  if (!pattern.test(brn)) {
    return {
      valid: false,
      error: {
        code: 'KR001_INVALID_BRN_FORMAT',
        message: '사업자등록번호 형식이 올바르지 않습니다 (XXX-XX-XXXXX)',
        messageEn: 'Invalid business registration number format'
      }
    };
  }
  
  // Checksum validation
  const digits = brn.replace(/-/g, '').split('').map(Number);
  const checksum = calculateBRNChecksum(digits);
  
  if (checksum !== digits[9]) {
    return {
      valid: false,
      error: {
        code: 'KR002_INVALID_BRN_CHECKSUM',
        message: '유효하지 않은 사업자등록번호입니다',
        messageEn: 'Invalid business registration number checksum'
      }
    };
  }
  
  return { valid: true };
};
```

### Korean Phone Number Validation

```typescript
// Korean mobile phone validation
const validateKoreanPhoneNumber = (phone: string): ValidationResult => {
  const patterns = [
    /^010-\d{4}-\d{4}$/,  // Standard mobile
    /^01[1-9]-\d{3,4}-\d{4}$/,  // Other mobile prefixes
    /^0[2-8][0-4]?-\d{3,4}-\d{4}$/  // Landline (optional support)
  ];
  
  const isValid = patterns.some(pattern => pattern.test(phone));
  
  if (!isValid) {
    return {
      valid: false,
      error: {
        code: 'KR003_INVALID_PHONE_FORMAT',
        message: '올바른 한국 전화번호 형식이 아닙니다',
        messageEn: 'Invalid Korean phone number format',
        details: {
          examples: ['010-1234-5678', '011-123-4567', '02-1234-5678']
        }
      }
    };
  }
  
  return { valid: true };
};
```

### Construction Industry Regulations

#### **REG001: Working Hours Violation**
```json
{
  "success": false,
  "error": {
    "code": "REG001_WORKING_HOURS_VIOLATION",
    "message": "근로기준법 위반: 주 52시간을 초과할 수 없습니다",
    "messageEn": "Labor law violation: Cannot exceed 52 hours per week",
    "details": {
      "currentWeekHours": 55,
      "maxAllowedHours": 52,
      "overtimeHours": 3,
      "lawReference": "근로기준법 제50조",
      "fineAmount": 500000,
      "complianceDeadline": "2024-08-31T23:59:59+09:00"
    }
  }
}
```

#### **REG002: Safety Equipment Required**
```json
{
  "success": false,
  "error": {
    "code": "REG002_SAFETY_EQUIPMENT_REQUIRED",
    "message": "필수 안전장비 착용 후 현장 출입이 가능합니다",
    "messageEn": "Required safety equipment must be worn for site entry",
    "details": {
      "missingEquipment": [
        {
          "item": "HARD_HAT",
          "itemKorean": "안전모",
          "required": true,
          "availableAt": "장비창고"
        },
        {
          "item": "SAFETY_HARNESS",
          "itemKorean": "안전벨트",
          "required": true,
          "workType": "HEIGHT_WORK"
        }
      ],
      "equipmentCheckLocation": "현장 출입구",
      "emergencyContact": "010-1234-5678"
    }
  }
}
```

---

## Common Integration Issues

### Database Connection Issues

```typescript
// Database connection error handling
const handleDatabaseError = (error: any) => {
  if (error.code === 'ECONNREFUSED') {
    return {
      code: 'DB001_CONNECTION_REFUSED',
      message: '데이터베이스에 연결할 수 없습니다',
      messageEn: 'Cannot connect to database',
      details: {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        troubleshooting: [
          'Check database server status',
          'Verify connection parameters',
          'Check network connectivity',
          'Review firewall settings'
        ]
      },
      retryable: true
    };
  }
  
  if (error.code === 'ER_ACCESS_DENIED_ERROR') {
    return {
      code: 'DB002_ACCESS_DENIED',
      message: '데이터베이스 접근이 거부되었습니다',
      messageEn: 'Database access denied',
      details: {
        username: error.sqlMessage.includes('user') ? 'Check username' : undefined,
        password: error.sqlMessage.includes('password') ? 'Check password' : undefined
      },
      retryable: false
    };
  }
};
```

### Redis Connection Issues

```typescript
// Redis connection monitoring
const redisHealthCheck = async () => {
  try {
    await redisClient.ping();
    return { status: 'healthy' };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: {
        code: 'REDIS001_CONNECTION_FAILED',
        message: 'Redis 연결에 실패했습니다',
        messageEn: 'Redis connection failed',
        impact: [
          'Session management unavailable',
          'Caching disabled',
          'Real-time features affected'
        ],
        fallback: 'Using database session storage'
      }
    };
  }
};
```

### External Service Integration

#### **Toss Payments Integration**
```typescript
// Toss Payments error handling
const handleTossPaymentError = (error: any) => {
  const errorCode = error.response?.data?.code;
  
  switch (errorCode) {
    case 'PAY_PROCESS_CANCELED':
      return {
        code: 'TOSS001_PAYMENT_CANCELED',
        message: '사용자가 결제를 취소했습니다',
        messageEn: 'Payment canceled by user',
        retryable: true,
        userAction: 'RETRY_PAYMENT'
      };
      
    case 'PAY_PROCESS_ABORTED':
      return {
        code: 'TOSS002_PAYMENT_ABORTED',
        message: '결제 처리 중 오류가 발생했습니다',
        messageEn: 'Payment processing error occurred',
        details: {
          orderId: error.orderId,
          paymentKey: error.paymentKey,
          failReason: error.response.data.message
        },
        retryable: false
      };
      
    default:
      return {
        code: 'TOSS999_UNKNOWN_ERROR',
        message: '알 수 없는 결제 오류가 발생했습니다',
        messageEn: 'Unknown payment error occurred',
        retryable: true
      };
  }
};
```

#### **Firebase FCM Integration**
```typescript
// FCM push notification error handling
const handleFCMError = (error: any) => {
  if (error.code === 'messaging/registration-token-not-registered') {
    return {
      code: 'FCM001_TOKEN_NOT_REGISTERED',
      message: '기기 등록 토큰이 유효하지 않습니다',
      messageEn: 'Device registration token is invalid',
      action: 'REQUEST_NEW_TOKEN',
      retryable: false
    };
  }
  
  if (error.code === 'messaging/message-rate-exceeded') {
    return {
      code: 'FCM002_RATE_LIMIT_EXCEEDED',
      message: '푸시 알림 전송 한도를 초과했습니다',
      messageEn: 'Push notification rate limit exceeded',
      retryAfter: 3600, // 1 hour
      retryable: true
    };
  }
};
```

---

## Debugging Techniques

### Request Tracing

```typescript
// Request ID tracking for debugging
const generateRequestId = (): string => {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Add request ID to all API calls
axios.interceptors.request.use((config) => {
  const requestId = generateRequestId();
  config.headers['X-Request-ID'] = requestId;
  
  // Log request for debugging
  console.log(`[${requestId}] ${config.method?.toUpperCase()} ${config.url}`, {
    headers: config.headers,
    data: config.data
  });
  
  return config;
});

// Log responses with request ID
axios.interceptors.response.use(
  (response) => {
    const requestId = response.config.headers['X-Request-ID'];
    console.log(`[${requestId}] Response:`, {
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    const requestId = error.config?.headers['X-Request-ID'];
    console.error(`[${requestId}] Error:`, {
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
);
```

### Error Context Collection

```typescript
// Collect comprehensive error context
const collectErrorContext = (error: any, operation: string) => {
  return {
    timestamp: new Date().toISOString(),
    operation,
    error: {
      message: error.message,
      stack: error.stack,
      code: error.code
    },
    request: {
      method: error.config?.method,
      url: error.config?.url,
      headers: error.config?.headers,
      data: error.config?.data
    },
    response: {
      status: error.response?.status,
      headers: error.response?.headers,
      data: error.response?.data
    },
    environment: {
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: Date.now(),
      locale: navigator.language
    },
    user: {
      id: getCurrentUserId(),
      role: getCurrentUserRole(),
      permissions: getCurrentUserPermissions()
    }
  };
};
```

### Performance Monitoring

```typescript
// API performance monitoring
const monitorApiPerformance = () => {
  const performanceMap = new Map();
  
  axios.interceptors.request.use((config) => {
    const requestId = config.headers['X-Request-ID'];
    performanceMap.set(requestId, {
      startTime: performance.now(),
      endpoint: `${config.method} ${config.url}`
    });
    return config;
  });
  
  axios.interceptors.response.use(
    (response) => {
      const requestId = response.config.headers['X-Request-ID'];
      const requestData = performanceMap.get(requestId);
      
      if (requestData) {
        const duration = performance.now() - requestData.startTime;
        
        // Log slow requests (>5 seconds)
        if (duration > 5000) {
          console.warn(`Slow API request detected:`, {
            endpoint: requestData.endpoint,
            duration: `${duration.toFixed(2)}ms`,
            requestId
          });
        }
        
        performanceMap.delete(requestId);
      }
      
      return response;
    },
    (error) => {
      const requestId = error.config?.headers['X-Request-ID'];
      if (requestId) {
        performanceMap.delete(requestId);
      }
      throw error;
    }
  );
};
```

---

## Error Recovery Patterns

### Automatic Retry Logic

```typescript
// Exponential backoff retry implementation
const retryWithBackoff = async (
  operation: () => Promise<any>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<any> => {
  let lastError: any;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry non-retryable errors
      if (error.response?.data?.error?.retryable === false) {
        throw error;
      }
      
      // Don't retry client errors (4xx except 429)
      const status = error.response?.status;
      if (status >= 400 && status < 500 && status !== 429) {
        throw error;
      }
      
      // Calculate delay with exponential backoff
      const delay = baseDelay * Math.pow(2, attempt - 1);
      const jitter = Math.random() * 0.1 * delay; // Add 10% jitter
      const totalDelay = delay + jitter;
      
      console.log(`Retry attempt ${attempt}/${maxRetries} after ${totalDelay}ms`);
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, totalDelay));
      }
    }
  }
  
  throw lastError;
};

// Usage example
const createTongPlace = async (data: any) => {
  return retryWithBackoff(
    () => apiClient.post('/create-tong-places-transaction/create', data),
    3, // Max 3 retries
    2000 // Start with 2 second delay
  );
};
```

### Circuit Breaker Pattern

```typescript
// Circuit breaker for external services
class CircuitBreaker {
  private failures: number = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private nextAttempt: number = 0;
  
  constructor(
    private failureThreshold: number = 5,
    private timeout: number = 60000 // 1 minute
  ) {}
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() < this.nextAttempt) {
        throw new Error('Circuit breaker is OPEN');
      }
      this.state = 'HALF_OPEN';
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess(): void {
    this.failures = 0;
    this.state = 'CLOSED';
  }
  
  private onFailure(): void {
    this.failures++;
    if (this.failures >= this.failureThreshold) {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.timeout;
    }
  }
}

// Usage for external payment service
const paymentCircuitBreaker = new CircuitBreaker(3, 30000);

const processPayment = async (paymentData: any) => {
  return paymentCircuitBreaker.execute(() => 
    tossPaymentsClient.processPayment(paymentData)
  );
};
```

### Graceful Degradation

```typescript
// Graceful degradation for non-critical features
const getAnalyticsWithFallback = async (tongPlaceUUID: string) => {
  try {
    // Try to get real-time analytics
    return await apiClient.get(`/analytics/dashboard?tongPlaceUUID=${tongPlaceUUID}`);
  } catch (error) {
    console.warn('Real-time analytics unavailable, using cached data:', error);
    
    // Fallback to cached data
    try {
      const cachedData = localStorage.getItem(`analytics_${tongPlaceUUID}`);
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        return {
          ...parsed,
          cached: true,
          cachedAt: parsed.timestamp,
          warning: '실시간 데이터를 불러올 수 없어 캐시된 데이터를 표시합니다'
        };
      }
    } catch (cacheError) {
      console.error('Cache read error:', cacheError);
    }
    
    // Final fallback to minimal data
    return {
      totalWorkers: 0,
      activeWorkers: 0,
      attendanceRate: 0,
      error: true,
      message: '분석 데이터를 불러올 수 없습니다. 나중에 다시 시도해주세요.'
    };
  }
};
```

---

## Monitoring and Alerting

### Error Rate Monitoring

```typescript
// Error rate tracking
class ErrorRateMonitor {
  private errorCounts = new Map<string, number>();
  private totalRequests = 0;
  private resetInterval = 60000; // 1 minute
  
  constructor() {
    // Reset counters every minute
    setInterval(() => this.reset(), this.resetInterval);
  }
  
  recordError(errorCode: string): void {
    const current = this.errorCounts.get(errorCode) || 0;
    this.errorCounts.set(errorCode, current + 1);
  }
  
  recordRequest(): void {
    this.totalRequests++;
  }
  
  getErrorRate(): number {
    const totalErrors = Array.from(this.errorCounts.values())
      .reduce((sum, count) => sum + count, 0);
    return this.totalRequests > 0 ? totalErrors / this.totalRequests : 0;
  }
  
  getTopErrors(limit: number = 5): Array<{code: string, count: number}> {
    return Array.from(this.errorCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([code, count]) => ({ code, count }));
  }
  
  private reset(): void {
    this.errorCounts.clear();
    this.totalRequests = 0;
  }
}

const errorMonitor = new ErrorRateMonitor();

// Integrate with axios interceptors
axios.interceptors.request.use((config) => {
  errorMonitor.recordRequest();
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorCode = error.response?.data?.error?.code || 'UNKNOWN_ERROR';
    errorMonitor.recordError(errorCode);
    
    // Alert if error rate exceeds threshold
    const errorRate = errorMonitor.getErrorRate();
    if (errorRate > 0.1) { // 10% error rate
      console.error('High error rate detected:', {
        rate: errorRate,
        topErrors: errorMonitor.getTopErrors()
      });
      
      // Send alert to monitoring service
      sendAlertToMonitoringService({
        type: 'HIGH_ERROR_RATE',
        rate: errorRate,
        timestamp: new Date().toISOString()
      });
    }
    
    throw error;
  }
);
```

### Health Check Implementation

```typescript
// Comprehensive health check
const performHealthCheck = async (): Promise<HealthCheckResult> => {
  const checks: HealthCheck[] = [
    {
      name: 'API Server',
      check: () => apiClient.get('/health')
    },
    {
      name: 'MySQL Database',
      check: () => mysqlClient.query('SELECT 1')
    },
    {
      name: 'MongoDB',
      check: () => mongoClient.admin().ping()
    },
    {
      name: 'Redis Cache',
      check: () => redisClient.ping()
    },
    {
      name: 'Toss Payments',
      check: () => tossClient.getStatus()
    },
    {
      name: 'Firebase FCM',
      check: () => fcmClient.validateRegistration()
    }
  ];
  
  const results = await Promise.allSettled(
    checks.map(async ({ name, check }) => {
      const start = Date.now();
      try {
        await check();
        return {
          name,
          status: 'healthy',
          responseTime: Date.now() - start
        };
      } catch (error) {
        return {
          name,
          status: 'unhealthy',
          error: error.message,
          responseTime: Date.now() - start
        };
      }
    })
  );
  
  const healthChecks = results.map((result, index) => 
    result.status === 'fulfilled' ? result.value : {
      name: checks[index].name,
      status: 'error',
      error: result.reason?.message || 'Unknown error'
    }
  );
  
  const overallHealth = healthChecks.every(check => check.status === 'healthy');
  
  return {
    status: overallHealth ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    checks: healthChecks,
    uptime: process.uptime?.() || 0
  };
};

// Automated health monitoring
setInterval(async () => {
  const health = await performHealthCheck();
  
  if (health.status !== 'healthy') {
    console.error('System health degraded:', health);
    
    // Send alert
    sendAlertToMonitoringService({
      type: 'HEALTH_CHECK_FAILED',
      details: health,
      severity: 'HIGH'
    });
  }
}, 60000); // Check every minute
```

---

## Best Practices Summary

### Error Handling Best Practices

1. **Always Handle Errors Gracefully**
   ```typescript
   try {
     const result = await apiCall();
     return result;
   } catch (error) {
     // Log error with context
     logger.error('API call failed', { error, context });
     
     // Return user-friendly error or fallback data
     return {
       success: false,
       message: '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
     };
   }
   ```

2. **Use Proper Error Types**
   ```typescript
   // Good: Specific error handling
   if (error.response?.status === 401) {
     // Handle authentication error
   } else if (error.response?.status === 403) {
     // Handle authorization error
   } else if (error.response?.status >= 500) {
     // Handle server error
   }
   ```

3. **Implement Proper Retry Logic**
   ```typescript
   // Only retry appropriate errors
   const shouldRetry = (error: any): boolean => {
     // Retry server errors and rate limits
     const status = error.response?.status;
     return status >= 500 || status === 429 || 
            error.code === 'NETWORK_ERROR';
   };
   ```

4. **Provide Actionable Error Messages**
   ```typescript
   // Good: Actionable message
   {
     message: "사업자등록번호 형식이 올바르지 않습니다",
     suggestion: "XXX-XX-XXXXX 형식으로 입력해주세요",
     example: "123-45-67890"
   }
   
   // Bad: Vague message
   {
     message: "Validation failed"
   }
   ```

5. **Log Errors with Sufficient Context**
   ```typescript
   logger.error('TongPlace creation failed', {
     userId: currentUser.id,
     requestData: tongPlaceData,
     error: error.message,
     stack: error.stack,
     timestamp: new Date().toISOString(),
     requestId: req.headers['x-request-id']
   });
   ```

### Testing Error Scenarios

```typescript
// Test error handling in unit tests
describe('TongPlace API Error Handling', () => {
  it('should handle validation errors', async () => {
    const invalidData = { name: '', businessRegistrationNumber: 'invalid' };
    
    await expect(apiClient.createTongPlace(invalidData))
      .rejects
      .toMatchObject({
        response: {
          data: {
            error: {
              code: 'VALIDATION_ERROR'
            }
          }
        }
      });
  });
  
  it('should retry on server errors', async () => {
    const mockRetry = jest.fn()
      .mockRejectedValueOnce({ response: { status: 500 } })
      .mockRejectedValueOnce({ response: { status: 500 } })
      .mockResolvedValueOnce({ data: { success: true } });
    
    const result = await retryWithBackoff(mockRetry, 3);
    
    expect(mockRetry).toHaveBeenCalledTimes(3);
    expect(result.data.success).toBe(true);
  });
});
```

---

This comprehensive error handling guide provides the foundation for robust integration with the HongTong Construction Management API. Remember to always consider the Korean construction industry context and provide localized, actionable error messages to users.