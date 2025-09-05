# GET /payments/{id} - Get Payment Details API

## Overview
Retrieves detailed information about a specific payment record by its unique identifier. This API provides access to payment status, transaction details, and related metadata for payment tracking and management purposes.

## Business Context
- **Purpose**: Provides detailed payment information for transaction tracking and customer service
- **Primary Users**: Customer service representatives, payment administrators, billing systems
- **Business Impact**: Enables payment status tracking, dispute resolution, and financial reporting

## Technical Specifications

### HTTP Method & Endpoint
```
GET /payments/{id}
```

### Authentication Requirements
- **Authentication**: Required (Bearer Token)
- **Guard**: Standard authentication guards (to be determined based on implementation)
- **Authorization Level**: Payment owner or authorized administrator access

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | number | Yes | Unique numeric identifier of the payment record |

### Request Example
```bash
curl -X GET "https://api.example.com/payments/12345" \
  -H "Authorization: Bearer {jwt_token}" \
  -H "Content-Type: application/json"
```

### Response Schema

#### Success Response (200)
```typescript
interface PaymentDetailsResponse {
  id: number;
  paymentKey: string;        // Toss Payments transaction key
  orderId: string;           // Order identifier
  amount: number;            // Payment amount
  status?: string;           // Payment status
  method?: string;           // Payment method used
  createdAt?: string;        // Payment creation timestamp
  updatedAt?: string;        // Last update timestamp
  // Additional payment metadata based on implementation
}
```

#### Response Example
```json
{
  "id": 12345,
  "paymentKey": "tgen_202508271030Ab1C2d3E4f5G6h7I8j9K0L",
  "orderId": "ORDER_20250827_001234",
  "amount": 50000,
  "status": "COMPLETED",
  "method": "카드",
  "createdAt": "2025-08-27T10:30:00Z",
  "updatedAt": "2025-08-27T10:35:00Z",
  "card": {
    "issuerCode": "11",
    "number": "433012******1234",
    "cardType": "신용"
  }
}
```

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid payment ID format. Must be a positive integer",
  "error": "Bad Request"
}
```

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Unauthorized access. Valid authentication token required",
  "error": "Unauthorized"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to access this payment",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Payment not found with ID: 12345",
  "error": "Not Found"
}
```

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Failed to retrieve payment information",
  "error": "Internal Server Error"
}
```

## Implementation Details

### Service Method
```typescript
findOne(id: number): Promise<Payment>
```

### Current Implementation Status
- **Status**: Placeholder implementation
- **Current Return**: Returns string message: `"This action returns a #${id} payment"`
- **Expected Implementation**: Database query to retrieve payment record with full details

### Expected Implementation
```typescript
async findOne(id: number): Promise<Payment> {
  const payment = await this.paymentRepository.findOne({
    where: { id },
    relations: ['paymentMethod', 'tongPlace', 'user']  // Based on payment entity relations
  });
  
  if (!payment) {
    throw new NotFoundException(`Payment not found with ID: ${id}`);
  }
  
  return payment;
}
```

### Database Operations
- **Primary Query**: Single payment record retrieval by ID
- **Relations Loading**: Payment method details, associated TongPlace, user information
- **Performance**: Indexed lookup by primary key (fast retrieval)

## Usage Examples

### Basic Payment Retrieval
```javascript
const getPaymentDetails = async (paymentId) => {
  const response = await fetch(`/payments/${paymentId}`, {
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    throw new Error(`Payment not found: ${response.status}`);
  }
  
  const payment = await response.json();
  return payment;
};

// Usage
const payment = await getPaymentDetails(12345);
console.log('Payment status:', payment.status);
```

### Payment Status Monitoring
```javascript
const monitorPaymentStatus = async (paymentId, onStatusChange) => {
  const checkStatus = async () => {
    try {
      const payment = await getPaymentDetails(paymentId);
      onStatusChange(payment.status, payment);
      
      // Continue monitoring if payment is still processing
      if (['PENDING', 'IN_PROGRESS'].includes(payment.status)) {
        setTimeout(checkStatus, 5000); // Check every 5 seconds
      }
    } catch (error) {
      console.error('Payment monitoring error:', error);
    }
  };
  
  checkStatus();
};

// Usage
monitorPaymentStatus(12345, (status, payment) => {
  console.log(`Payment ${payment.id} status changed to: ${status}`);
});
```

### Bulk Payment Information Retrieval
```javascript
const getMultiplePayments = async (paymentIds) => {
  const promises = paymentIds.map(id => getPaymentDetails(id));
  
  try {
    const payments = await Promise.allSettled(promises);
    return payments.map((result, index) => ({
      id: paymentIds[index],
      success: result.status === 'fulfilled',
      payment: result.status === 'fulfilled' ? result.value : null,
      error: result.status === 'rejected' ? result.reason.message : null
    }));
  } catch (error) {
    console.error('Bulk payment retrieval error:', error);
    return [];
  }
};
```

## Security Considerations

### Access Control
- **Payment Ownership**: Verify user has access to requested payment
- **Administrator Access**: Allow admin users to access all payments
- **Role-Based Access**: Different permission levels for different user roles

### Data Privacy
- **Sensitive Information**: Mask or exclude sensitive payment details based on user role
- **Audit Logging**: Log payment information access for security auditing
- **Data Retention**: Respect data retention policies for payment information

### Input Validation
- **ID Validation**: Ensure payment ID is valid positive integer
- **Range Checking**: Prevent access to non-existent or future payment IDs
- **SQL Injection Prevention**: Use parameterized queries for database access

## Performance Considerations

### Database Performance
- **Primary Key Lookup**: Fast retrieval using indexed payment ID
- **Relations Loading**: Consider lazy loading for optional related data
- **Query Optimization**: Use selective field loading based on use case

### Caching Strategy
- **Payment Caching**: Cache completed payment details (immutable data)
- **Cache TTL**: Short TTL for processing payments, longer for completed payments
- **Cache Invalidation**: Invalidate cache when payment status changes

### Response Optimization
- **Conditional Loading**: Load relations only when needed
- **Field Selection**: Return only required fields for specific use cases
- **Compression**: Enable response compression for large payment objects

## Monitoring & Observability

### Key Metrics
- **Response Time**: Monitor payment retrieval performance
- **Success Rate**: Track successful payment information retrieval
- **Error Patterns**: Identify common payment lookup failures

### Business Intelligence
- **Access Patterns**: Track which payments are accessed most frequently
- **User Behavior**: Monitor payment status checking patterns
- **System Health**: Payment data retrieval as system health indicator

## Integration Points

### Payment Processing System
- **Status Updates**: Real-time payment status information
- **Transaction History**: Integration with payment transaction logs
- **Reconciliation**: Payment information for financial reconciliation

### Customer Service Tools
- **Support Interface**: Payment details for customer service representatives
- **Dispute Resolution**: Payment information for handling payment disputes
- **Refund Processing**: Payment details for refund operations

## Related APIs

### Payment Management
- `PATCH /payments/:id` - Update payment information
- `DELETE /payments/:id` - Remove/cancel payment
- `POST /payments/confirm` - Create new payment

### Payment Operations
- Payment history and listing endpoints
- Payment status notification endpoints
- Payment reconciliation endpoints

---

**File Location**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/payments/payments.controller.ts:125`  
**Service Method**: `paymentsService.findOne(+id)`  
**Current Status**: Placeholder implementation requiring database integration  
**Last Updated**: 2025-08-27