# Auth Temporary Authorization Code - Interfaces Component

## 📋 Component Overview

**Path**: `./src/handler/auth-temporary-authorization-code/interfaces`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Domain**: Authentication & Authorization  

This folder contains TypeScript interfaces and type definitions for the auth-temporary-authorization-code module, defining contracts for service implementations and external SMS service integration.

## 🏗️ Technical Architecture

### Structure
```
interfaces/
├── IAuthTemporaryAuthorizationCodeService.ts    # Service interface contract
└── SensV2.ts                                    # SMS service interface
```

### Dependencies
- **Internal**: 
  - `CreateAuthTemporaryAuthorizationCodeDto` (DTO)
  - `AuthTemporaryAuthorizationCode` (Entity)
  - `User` (Entity)
  - `AUTHORIZATION_PURPOSE_ENUM` (Enum)
- **External**: 
  - `SensType` (SMS service types)

## 📚 Core Implementation

### Service Interface Contract
**File**: `IAuthTemporaryAuthorizationCodeService.ts`

```typescript
export type TSendAuthorizationSMSResult = Promise<{
  user: User | null;
  authorizationCode: AuthTemporaryAuthorizationCode | null;
} | null>;

export interface ISendAuthorizationSMS {
  (
    params: CreateAuthTemporaryAuthorizationCodeDto,
    purpose: AUTHORIZATION_PURPOSE_ENUM,
  ): TSendAuthorizationSMSResult;
}

export interface IAuthTemporaryAuthorizationCodeService {
  sendAuthorizationSMS: ISendAuthorizationSMS;
}
```

**Purpose**: Defines the contract for the authorization code service, ensuring consistent implementation across the system.

### SMS Service Interface
**File**: `SensV2.ts`

```typescript
export type ISensSendSMSRequestBodyTypeV2 = SensSendSMSRequestBodyTypeV2;
```

**Purpose**: Type alias for Naver SENS SMS service v2 API integration, providing type safety for SMS operations.

## 🔄 Business Logic

### Service Contract Logic
1. **SMS Sending**: Defines how authorization SMS messages are sent
2. **User Validation**: Handles existing user lookup during authorization
3. **Code Generation**: Manages temporary authorization code creation
4. **Result Processing**: Standardizes service response format

### Integration Patterns
- **Service Implementation**: Concrete service must implement `IAuthTemporaryAuthorizationCodeService`
- **External API**: SMS service integration through typed interfaces
- **Error Handling**: Consistent error response through interface contracts

## 🔗 System Integration

### Service Implementation
The interface is implemented by:
- `AuthTemporaryAuthorizationCodeService` - Main service implementation
- Used in dependency injection for testability and modularity

### External Service Integration
- **Naver SENS SMS**: Integration with SMS service provider
- **Type Safety**: Ensures correct API parameter structure
- **Version Management**: Supports SMS service API versioning

### Cross-Module Dependencies
- **Users Module**: User entity and validation
- **DTOs**: Request/response data structures
- **Enums**: Authorization purpose validation

## 📊 Technical Specifications

### Interface Characteristics
- **Type Safety**: Provides compile-time validation
- **Contract Definition**: Ensures consistent service implementation
- **Dependency Injection**: Supports NestJS DI container
- **Testability**: Enables easy mocking and testing

### Return Type Structure
```typescript
TSendAuthorizationSMSResult = Promise<{
  user: User | null;           // Existing user if found
  authorizationCode: AuthTemporaryAuthorizationCode | null;  // Generated code
} | null>;  // Null if operation fails
```

## 🔄 Usage Patterns

### Service Implementation
```typescript
@Injectable()
export class AuthTemporaryAuthorizationCodeService 
  implements IAuthTemporaryAuthorizationCodeService {
  
  async sendAuthorizationSMS(
    params: CreateAuthTemporaryAuthorizationCodeDto,
    purpose: AUTHORIZATION_PURPOSE_ENUM,
  ): TSendAuthorizationSMSResult {
    // Implementation logic
  }
}
```

### Dependency Injection
```typescript
// Constructor injection
constructor(
  private readonly authService: IAuthTemporaryAuthorizationCodeService,
) {}
```

### External SMS Integration
```typescript
const smsPayload: ISensSendSMSRequestBodyTypeV2 = {
  type: 'SMS',
  from: process.env.SMS_FROM_NUMBER,
  content: 'Your authorization code is: ${code}',
  messages: [{ to: phoneNumber }]
};
```

## 🛠️ Reconstruction Guidelines

### Interface Design
1. **Service Contract**: Define clear method signatures
2. **Return Types**: Use consistent result structures
3. **Error Handling**: Include error cases in type definitions
4. **Extensibility**: Design for future enhancements

### File Structure
1. **Create** `IAuthTemporaryAuthorizationCodeService.ts`
2. **Define** service interface with method contracts
3. **Create** `SensV2.ts` for external service types
4. **Export** all interfaces for module consumption

### Implementation Requirements
- **Type Safety**: All parameters and returns must be typed
- **Null Safety**: Handle null/undefined cases explicitly
- **Promise-based**: All async operations return promises
- **Consistent Naming**: Follow project naming conventions

## 📈 Extension Points

### Future Enhancements
1. **Additional Methods**: Email verification, code validation, resend logic
2. **Error Types**: Specific error interfaces for different failure modes
3. **Callback Interfaces**: Support for async notification callbacks
4. **Batch Operations**: Interface for bulk SMS operations

### Service Evolution
- **Version Compatibility**: Interface versioning for API evolution
- **Provider Abstraction**: Support for multiple SMS providers
- **Configuration Interface**: Runtime configuration through interfaces
- **Monitoring Interface**: Service health and metrics exposure

## 📚 Domain Context

### Authentication Architecture
These interfaces are central to the temporary authorization system:
- **User Onboarding**: Phone verification during registration
- **Security Operations**: Password reset verification
- **Multi-factor Authentication**: Secondary verification steps
- **Audit Compliance**: Consistent logging and tracking

### Integration Patterns
- **Clean Architecture**: Interface segregation and dependency inversion
- **Testability**: Mock implementations for unit testing
- **Modularity**: Loose coupling between service layers
- **Extensibility**: Easy addition of new authorization methods

## 🔒 Security Considerations

### Interface Security
- **Input Validation**: Parameters must be validated before processing
- **Rate Limiting**: SMS sending should be rate-limited per user
- **Token Management**: Secure handling of authorization codes
- **Audit Logging**: All operations should be logged for security

### Privacy Compliance
- **Data Minimization**: Only necessary data in interface contracts
- **Retention Policies**: Temporary code lifecycle management
- **Consent Management**: User consent for SMS communications
- **Data Protection**: Secure transmission and storage

---

**Note**: These interfaces define critical contracts for the authorization system and should be modified with careful consideration of backward compatibility and security implications.