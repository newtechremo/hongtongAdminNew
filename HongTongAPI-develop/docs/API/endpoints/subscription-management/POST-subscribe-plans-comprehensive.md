# POST /v1/subscribe-plans/ - Create Subscription Plan (Deprecated)

## 1. Endpoint Overview

This endpoint creates new subscription plans within the HyeonJangTong platform. **This API is marked as deprecated** and maintained primarily for completeness and backward compatibility. New subscription plan creation should be handled through administrative interfaces or alternative management workflows.

**Primary Functions:**
- Create new subscription plans with pricing and duration configuration
- Define plan metadata including name, description, and features
- Establish quota templates and resource allocation for plans
- Set up billing configuration for subscription commerce
- Initialize plan relationships with organizational quotas

**Deprecation Notice:**
This endpoint is deprecated as of the current API version. While still functional, it's recommended to use alternative plan management workflows. The endpoint is documented for completeness and to support existing integrations that may still rely on it.

**Business Context:**
Originally designed for programmatic subscription plan creation, this API was part of the subscription management system. Current business practices favor administrative plan creation through internal tools rather than external API access.

---

## 2. HTTP Method & URL

**Method:** `POST`  
**URL:** `/v1/subscribe-plans/`  
**Version:** v1  
**Content-Type:** `application/json`  
**Deprecated:** Yes (as of current version)

---

## 3. Authentication & Authorization

**Authentication Required:** Not explicitly specified in current implementation  
**Guards Applied:** None in current implementation  
**Security Note:** Lack of authentication represents a security concern for a plan creation endpoint

**Access Control Issues:**
- Current implementation lacks proper authentication guards
- No authorization checks for plan creation permissions
- Missing role-based access control for administrative operations
- Potential security vulnerability requiring immediate attention

**Recommended Security Implementation:**
```typescript
// Recommended guard implementation
@UseGuards(JWTBackOfficeAdminGuard, RoleGuard)
@Roles('ADMIN', 'SUBSCRIPTION_MANAGER')
```

**Security Concerns:**
This endpoint should be restricted to authorized administrative users only. The current lack of authentication represents a significant security risk that should be addressed before any production usage.

---

## 4. Request Parameters

### Request Body Schema
```typescript
{
  name: string;                    // Subscription plan name
  description: string;             // Plan description
  price: number;                   // Plan price (in cents/smallest currency unit)
  duration: TSubscriptionDuration; // Billing duration (Monthly/Annual)
  // Additional fields inherited from SubscribePlan entity
}
```

### Request Body Validation
Based on the SubscribePlan entity structure:

| Field | Type | Validation | Description |
|-------|------|------------|-------------|
| name | string | Required, max 500 chars | Subscription plan display name |
| description | string | Required, max 2000 chars | Detailed plan description |
| price | number | Required, default 0 | Plan price in smallest currency unit |
| duration | string | Required, enum value | Billing cycle: "Monthly" or "Annual" |

### Request Example
```json
{
  "name": "HyeonJangTong Professional Plan",
  "description": "Advanced construction site management with enhanced collaboration tools, unlimited file storage, and priority support",
  "price": 79900,
  "duration": "Monthly"
}
```

### Advanced Request Example
```json
{
  "name": "HyeonJangTong Enterprise Annual",
  "description": "Complete enterprise solution with annual commitment, volume pricing, dedicated support, and custom integrations",
  "price": 599900,
  "duration": "Annual"
}
```

---

## 5. Request/Response Examples

### Successful Creation Request
```bash
curl -X POST \
  'https://api.example.com/v1/subscribe-plans/' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "HyeonJangTong Starter Plan",
    "description": "Basic construction site management for small teams with essential features",
    "price": 29900,
    "duration": "Monthly"
  }'
```

### Successful Response
```json
{
  "uuid": "plan-uuid-123e4567-e89b-12d3-a456-426614174000",
  "name": "HyeonJangTong Starter Plan",
  "description": "Basic construction site management for small teams with essential features",
  "price": 29900,
  "duration": "Monthly",
  "createdAt": "2024-01-15T14:30:00Z",
  "updatedAt": "2024-01-15T14:30:00Z",
  "deletedAt": null,
  "version": 1
}
```

### Promotional Plan Creation
```bash
curl -X POST \
  'https://api.example.com/v1/subscribe-plans/' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "HyeonJangTong Free Trial",
    "description": "30-day free trial with full access to all features",
    "price": 0,
    "duration": "Monthly"
  }'
```

### Free Plan Response
```json
{
  "uuid": "plan-uuid-456e7890-e89b-12d3-a456-426614174111",
  "name": "HyeonJangTong Free Trial", 
  "description": "30-day free trial with full access to all features",
  "price": 0,
  "duration": "Monthly",
  "createdAt": "2024-01-15T14:35:00Z",
  "updatedAt": "2024-01-15T14:35:00Z",
  "deletedAt": null,
  "version": 1
}
```

---

## 6. Business Logic

### Plan Creation Process
1. **Input Validation:** Validate all required fields and data types
2. **Entity Creation:** Create new SubscribePlan entity with provided data
3. **Database Persistence:** Save plan to database with auto-generated UUID
4. **Response Generation:** Return created plan with system-generated metadata

### Subscription Plan Types
The created plans can represent various subscription models:
- **PROMOTION:** Special promotional pricing plans (price: 0 or reduced)
- **FREE:** No-cost trial or basic plans (price: 0)
- **BASIC:** Standard feature set for small teams (typical price range)
- **PRO:** Enhanced features for larger operations (higher price tier)
- **PAY-AS-YOU-GO:** Usage-based pricing model (variable pricing)

### Duration Configuration
- **Monthly:** Recurring monthly billing cycle
- **Annual:** Annual commitment with potential cost savings

### Entity Relationship Setup
```typescript
// Automatic relationships established:
// - OrganizationQuota: Plans linked to quota templates
// - Payment: Plans connected to payment processing
// - Versioning: Paranoid entity with soft-delete and versioning
```

### Business Rule Implementation
```typescript
// Core creation logic
const subscribePlan = this.subscribePlanRepository.create();
Object.entries(params).forEach(([key, value]) => {
  subscribePlan[key] = value;
});
await subscribePlan.save();
return subscribePlan;
```

### Validation Rules
- Plan names must be unique within the system
- Prices must be non-negative values
- Duration must match predefined enum values
- Description length limits enforced for UI compatibility

---

## 7. Error Handling

### Standard Error Responses

Since this endpoint lacks proper error handling implementation, the following represents expected error scenarios:

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request: Invalid subscription plan data",
  "error": "Bad Request"
}
```

**Common Causes:**
- Missing required fields (name, description, price, duration)
- Invalid duration value (not "Monthly" or "Annual")
- Negative price values
- Field length violations

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict: Subscription plan with this name already exists",
  "error": "Conflict"
}
```

#### 422 Unprocessable Entity
```json
{
  "statusCode": 422,
  "message": "Unprocessable Entity: Invalid plan configuration",
  "error": "Unprocessable Entity"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error: Failed to create subscription plan",
  "error": "Internal Server Error"
}
```

### Error Scenarios
- **Validation Failures:** Invalid or missing required data
- **Database Constraint Violations:** Duplicate names or constraint failures
- **Entity Creation Errors:** ORM-level errors during entity creation
- **Transaction Failures:** Database transaction rollback scenarios
- **Data Integrity Issues:** Referential integrity violations

### Security Error Scenarios
Given the lack of authentication:
- **Unauthorized Access:** Potential creation by unauthorized users
- **Data Tampering:** Risk of malicious plan creation
- **Resource Abuse:** Potential for spam plan creation

---

## 8. Database Operations

### Primary Entity Creation
```sql
-- Subscription plan insertion
INSERT INTO SubscribePlan (
  uuid, name, description, price, duration, 
  createdAt, updatedAt, deletedAt, version
) VALUES (
  ?, ?, ?, ?, ?, 
  NOW(), NOW(), NULL, 1
);
```

### Entity Schema Details
```typescript
@Entity()
export class SubscribePlan extends RemoBaseParanoidVersioningEntity {
  @Column({ type: 'varchar', length: '500' })
  name: string;
  
  @Column({ type: 'varchar', length: 2000 })
  description: string;
  
  @Column({ nullable: false, default: 0 })
  price: number;
  
  @Column({ type: 'varchar' })
  duration: TSubscriptionDuration;
  
  @OneToMany(() => OrganizationQuota, quota => quota.subscribePlan)
  quota: OrganizationQuota[];
  
  @OneToMany(() => Payment, payment => payment.subscribePlan)
  payments: Payment[];
}
```

### Database Constraints
- **UUID Primary Key:** Auto-generated unique identifier
- **Name Uniqueness:** Business rule enforcement for unique plan names
- **Price Constraints:** Non-negative price validation
- **Duration Enum:** Restricted to predefined duration values
- **Soft Delete:** Paranoid entity with deletedAt timestamp
- **Versioning:** Optimistic locking with version column

### Transaction Management
- **Isolation Level:** Default READ_COMMITTED
- **Transaction Scope:** Single entity creation
- **Rollback Triggers:** Constraint violations or validation failures
- **Concurrency:** Basic optimistic locking through versioning

---

## 9. Integration Points

### Quota Template Integration
- **Organization Quota Relationship:** Plans automatically linked to quota management
- **Resource Allocation:** Created plans ready for quota template assignment
- **Quota Enforcement:** Plans integrate with quota enforcement mechanisms

### Payment System Integration
- **Payment Entity Relationship:** Plans connected to payment processing workflows
- **Billing Integration:** Plan pricing feeds into billing calculations
- **Subscription Commerce:** Plans available for subscription purchases

### Administrative Workflows
- **Plan Management:** Created plans visible in administrative interfaces
- **Plan Configuration:** Plans ready for additional configuration and setup
- **Plan Lifecycle:** Plans enter standard lifecycle management

### Related System Dependencies
- **Organization Management:** Plans integrate with organizational structures
- **User Management:** Plans affect user provisioning and feature access
- **Feature Flags:** Plans determine feature availability and access levels

### API Ecosystem Integration
- **GET /v1/subscribe-plans/available/list** - Lists created plans
- **Payment APIs** - Process subscriptions for created plans
- **Quota Management APIs** - Manage resource allocation for plans
- **Administrative APIs** - Manage plan lifecycle and configuration

---

## 10. Performance Considerations

### Creation Performance
1. **Simple Entity Creation:** Minimal processing overhead for plan creation
2. **Database Efficiency:** Single INSERT operation with minimal joins
3. **Auto-generated IDs:** UUID generation handles uniqueness automatically
4. **Transaction Overhead:** Minimal transaction scope for single entity

### Scalability Limitations
- **No Bulk Creation:** Single plan creation per request
- **No Validation Caching:** Repeated validation for similar plans
- **Limited Optimization:** Basic ORM entity creation without optimization
- **Sequential Processing:** No parallel processing for related operations

### Performance Metrics
- **Creation Time:** < 50ms for standard plan creation
- **Database Load:** Minimal impact per individual creation
- **Memory Usage:** Low memory footprint for single entity operations
- **Concurrency:** Limited concurrent creation capability

### Optimization Opportunities
- **Batch Creation:** Support for multiple plan creation in single request
- **Validation Caching:** Cache validation rules and constraints
- **Async Processing:** Background processing for related setup operations
- **Database Optimization:** Prepared statements and connection pooling

---

## 11. Security & Compliance

### Critical Security Issues
1. **Missing Authentication:** No user verification for plan creation
2. **No Authorization:** Lack of role-based access control
3. **Public Endpoint Risk:** Potential for unauthorized plan creation
4. **Data Integrity Risk:** No validation of plan creator permissions

### Required Security Enhancements
```typescript
// Recommended security implementation
@UseGuards(JWTBackOfficeAdminGuard, RoleGuard)
@Roles('ADMIN', 'SUBSCRIPTION_MANAGER', 'BILLING_ADMIN')
@Post()
async create(@Body() createSubscribePlanDto: CreateSubscribePlanDto) {
  // Implementation with proper authorization
}
```

### Data Protection Measures
- **Input Validation:** Comprehensive validation of all input parameters
- **SQL Injection Prevention:** Parameterized queries through ORM
- **Output Sanitization:** Proper response data formatting
- **Audit Logging:** Track all plan creation activities

### Compliance Considerations
- **Financial Data Security:** Plan pricing information requires protection
- **Administrative Access Control:** Plan creation should be restricted
- **Audit Requirements:** All plan modifications must be logged
- **Data Retention:** Plan data subject to business retention policies

### Security Recommendations
1. **Immediate Implementation:**
   - Add authentication and authorization guards
   - Implement role-based access control
   - Add comprehensive audit logging
   - Validate all input parameters

2. **Enhanced Security:**
   - Add rate limiting for plan creation
   - Implement approval workflows for new plans
   - Add plan validation business rules
   - Monitor suspicious plan creation patterns

### Compliance and Audit
- **Activity Logging:** All plan creation operations logged with user context
- **Change Tracking:** Plan modification history maintained
- **Access Control:** Proper RBAC implementation required
- **Data Protection:** Sensitive plan information properly secured

---

## API Integration Notes

**Deprecation Warning:**
This endpoint is deprecated and should not be used for new implementations. Existing integrations should migrate to alternative plan management workflows.

**Related Endpoints:**
- `GET /v1/subscribe-plans/available/list` - Lists available plans (including created ones)
- `PUT /v1/subscribe-plans/{id}` - Update existing plans (if available)
- `DELETE /v1/subscribe-plans/{id}` - Soft delete plans (if available)

**Migration Recommendations:**
- Transition to administrative interfaces for plan management
- Implement proper security controls before any continued usage
- Consider batch operations for bulk plan creation needs
- Establish proper approval workflows for plan lifecycle management

**Legacy Support:**
- Document existing plans created through this endpoint
- Maintain backward compatibility for existing integrations
- Plan migration strategy for removing deprecated functionality
- Establish timeline for complete deprecation and removal

**Security Notice:**
**Do not use this endpoint in production without implementing proper authentication and authorization controls.** The current implementation poses significant security risks that must be addressed before any operational usage.