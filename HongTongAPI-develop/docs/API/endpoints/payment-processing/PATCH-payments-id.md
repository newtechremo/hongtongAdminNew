# PATCH /payments/{id} - Update Payment API

## Overview
Updates payment information and metadata for existing payment records. This API enables modification of payment details, status updates, and metadata corrections for payment management and reconciliation purposes.

## Business Context
- **Purpose**: Enables payment information updates for corrections, status changes, and metadata management
- **Primary Users**: Payment administrators, billing systems, customer service representatives
- **Business Impact**: Facilitates payment corrections, dispute resolution, and financial record maintenance

## Technical Specifications

### HTTP Method & Endpoint
```
PATCH /payments/{id}
```

### Authentication Requirements
- **Authentication**: Required (Bearer Token)
- **Guard**: Standard authentication guards with administrative permissions
- **Authorization Level**: Payment administrator or system-level access required

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | number | Yes | Unique numeric identifier of the payment to update |

### Request Body Schema

Based on `UpdatePaymentDto` (partial update of `CreatePaymentDto`):

```typescript
interface PaymentUpdateRequest {
  paymentKey?: string;  // Toss Payments transaction key
  orderId?: string;     // Order identifier
  amount?: number;      // Payment amount
  // Additional fields based on payment entity structure
}
```

### Request Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `paymentKey` | string | No | Toss Payments transaction key identifier |
| `orderId` | string | No | Associated order identifier |
| `amount` | number | No | Payment amount (for corrections) |

### Request Examples

#### Update Payment Amount
```bash
curl -X PATCH "https://api.example.com/payments/12345" \
  -H "Authorization: Bearer {admin_jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 55000
  }'
```

#### Update Order Association
```bash
curl -X PATCH "https://api.example.com/payments/12345" \
  -H "Authorization: Bearer {admin_jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER_20250827_CORRECTED_001234"
  }'
```

#### Update Payment Key
```bash
curl -X PATCH "https://api.example.com/payments/12345" \
  -H "Authorization: Bearer {admin_jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "paymentKey": "tgen_202508271045Xy1Z2a3B4c5D6e7F8g9H0I"
  }'
```

#### Multiple Field Update
```bash
curl -X PATCH "https://api.example.com/payments/12345" \
  -H "Authorization: Bearer {admin_jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER_20250827_UPDATED_001234",
    "amount": 60000,
    "paymentKey": "tgen_202508271100Ab1C2d3E4f5G6h7I8j9K0L"
  }'
```

### Response Schema

#### Success Response (200)
```typescript
interface PaymentUpdateResponse {
  message: string;  // Update confirmation message
  id: number;       // Updated payment ID
  updatedFields: string[];  // List of fields that were updated
}
```

#### Response Example (Current Placeholder)
```json
"This action updates a #12345 payment"
```

#### Expected Response Format
```json
{
  "message": "Payment updated successfully",
  "id": 12345,
  "updatedFields": ["amount", "orderId"],
  "updatedAt": "2025-08-27T11:00:00Z"
}
```

### Error Responses

**400 Bad Request - Validation Error**
```json
{
  "statusCode": 400,
  "message": [
    "amount must be a positive number",
    "paymentKey must be a string"
  ],
  "error": "Bad Request"
}
```

**400 Bad Request - Invalid Payment ID**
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
  "message": "Insufficient permissions to update payments",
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

**409 Conflict**
```json
{
  "statusCode": 409,
  "message": "Cannot update payment in current status: COMPLETED",
  "error": "Conflict"
}
```

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Failed to update payment information",
  "error": "Internal Server Error"
}
```

## Implementation Details

### Service Method
```typescript
update(id: number, updatePaymentDto: UpdatePaymentDto): Promise<PaymentUpdateResult>
```

### Current Implementation Status
- **Status**: Placeholder implementation
- **Current Return**: Returns string message: `"This action updates a #${id} payment"`
- **Expected Implementation**: Database update with validation and business rules

### Expected Implementation
```typescript
async update(id: number, updatePaymentDto: UpdatePaymentDto): Promise<PaymentUpdateResult> {
  // 1. Validate payment exists
  const existingPayment = await this.paymentRepository.findOne({ where: { id } });
  if (!existingPayment) {
    throw new NotFoundException(`Payment not found with ID: ${id}`);
  }
  
  // 2. Validate update permissions and business rules
  await this.validatePaymentUpdate(existingPayment, updatePaymentDto);
  
  // 3. Perform update
  const updateResult = await this.paymentRepository.update(id, {
    ...updatePaymentDto,
    updatedAt: new Date()
  });
  
  // 4. Log update activity
  await this.logPaymentUpdate(id, updatePaymentDto);
  
  return {
    message: 'Payment updated successfully',
    id,
    updatedFields: Object.keys(updatePaymentDto),
    updatedAt: new Date().toISOString()
  };
}
```

### Business Rules Validation
- **Status Constraints**: Prevent updates to completed or cancelled payments
- **Amount Validation**: Ensure amount updates are within reasonable bounds
- **Key Validation**: Validate payment key format and uniqueness

## Usage Examples

### Payment Correction Workflow
```javascript
const correctPaymentAmount = async (paymentId, newAmount) => {
  try {
    // 1. Get current payment details
    const currentPayment = await fetch(`/payments/${paymentId}`, {
      headers: { 'Authorization': 'Bearer ' + adminToken }
    }).then(res => res.json());
    
    console.log(`Correcting payment ${paymentId} from ${currentPayment.amount} to ${newAmount}`);
    
    // 2. Update payment amount
    const updateResponse = await fetch(`/payments/${paymentId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': 'Bearer ' + adminToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ amount: newAmount })
    });
    
    const result = await updateResponse.json();
    console.log('Payment correction completed:', result);
    
    return result;
  } catch (error) {
    console.error('Payment correction failed:', error);
    throw error;
  }
};
```

### Bulk Payment Updates
```javascript
const bulkUpdatePayments = async (updates) => {
  const results = await Promise.allSettled(
    updates.map(async ({ id, updateData }) => {
      const response = await fetch(`/payments/${id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer ' + adminToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });
      
      return {
        id,
        success: response.ok,
        result: await response.json()
      };
    })
  );
  
  return results.map((result, index) => ({
    id: updates[index].id,
    success: result.status === 'fulfilled' && result.value.success,
    data: result.status === 'fulfilled' ? result.value.result : null,
    error: result.status === 'rejected' ? result.reason.message : null
  }));
};

// Usage
const paymentUpdates = [
  { id: 12345, updateData: { amount: 55000 } },
  { id: 12346, updateData: { orderId: 'CORRECTED_ORDER_001' } }
];

const results = await bulkUpdatePayments(paymentUpdates);
```

### Payment Status Synchronization
```javascript
const syncPaymentWithToss = async (paymentId, tossPaymentData) => {
  const updates = {
    paymentKey: tossPaymentData.paymentKey,
    amount: tossPaymentData.totalAmount
  };
  
  const response = await fetch(`/payments/${paymentId}`, {
    method: 'PATCH',
    headers: {
      'Authorization': 'Bearer ' + systemToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  });
  
  if (!response.ok) {
    throw new Error(`Failed to sync payment ${paymentId} with Toss data`);
  }
  
  return response.json();
};
```

## Security Considerations

### Access Control
- **Administrative Permissions**: Restrict payment updates to authorized administrators
- **Payment Ownership**: Validate user has permission to update specific payments
- **Role-Based Updates**: Different update permissions for different user roles

### Audit Requirements
- **Change Tracking**: Log all payment updates with user identification
- **Before/After Values**: Record original and updated values
- **Reason Codes**: Require justification for payment modifications

### Data Validation
- **Input Sanitization**: Validate and sanitize all update fields
- **Business Rule Enforcement**: Prevent invalid state transitions
- **Integrity Checks**: Maintain referential integrity with related records

## Performance Considerations

### Update Optimization
- **Selective Updates**: Only update fields that have actually changed
- **Transaction Safety**: Use database transactions for atomic updates
- **Concurrent Updates**: Handle concurrent modification scenarios

### Validation Performance
- **Cached Lookups**: Cache payment status and validation rules
- **Minimal Queries**: Optimize validation queries for performance
- **Batch Validation**: Validate multiple updates efficiently

## Monitoring & Observability

### Update Tracking
- **Update Frequency**: Monitor payment update patterns
- **Success Rate**: Track payment update success/failure rates
- **Error Analysis**: Identify common update failures

### Business Intelligence
- **Correction Patterns**: Analyze common payment correction scenarios
- **User Activity**: Track administrator update activities
- **System Health**: Payment update performance as health indicator

## Integration Points

### Payment Processing System
- **Status Synchronization**: Update payment status from external processors
- **Amount Adjustments**: Handle payment amount corrections
- **Transaction Reconciliation**: Update payments for financial reconciliation

### Audit System
- **Change Logs**: Integration with audit trail systems
- **Compliance Reporting**: Payment update reporting for compliance
- **Data Governance**: Payment data modification tracking

## Related APIs

### Payment Management
- `GET /payments/:id` - Retrieve payment details before/after update
- `DELETE /payments/:id` - Remove payment records
- `POST /payments/confirm` - Create new payments

### Administrative Operations
- Payment bulk update endpoints
- Payment reconciliation endpoints
- Payment audit trail endpoints

---

**File Location**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/payments/payments.controller.ts:130`  
**Service Method**: `paymentsService.update(+id, updatePaymentDto)`  
**Current Status**: Placeholder implementation requiring database integration  
**Last Updated**: 2025-08-27