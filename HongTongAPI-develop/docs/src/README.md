# HongTong API Source Code Documentation

## Overview

The `./src` directory contains the **complete source code** for the HongTong construction site management system. This is a **P0 critical infrastructure** component implementing a comprehensive NestJS-based application with dual database architecture (MySQL + MongoDB), Redis caching, WebSocket support, and extensive AWS integrations.

## Architecture Summary

### System Statistics
- **Total Files**: 1,500+ source files
- **Business Modules**: 80+ domain modules
- **Infrastructure Modules**: 15+ core infrastructure components
- **External Integrations**: 10+ third-party services
- **Database Support**: MySQL + MongoDB + Redis
- **API Endpoints**: 200+ REST endpoints + WebSocket namespaces

### Core Technology Stack
- **Framework**: NestJS v9.2.1 with TypeScript v4.9.4
- **Runtime**: Node.js v18.0.0+
- **Databases**: MySQL 8.0+ (TypeORM), MongoDB 8.0+ (Mongoose)
- **Caching**: Redis with BullMQ queuing
- **WebSockets**: Socket.IO with Redis adapter
- **Cloud**: AWS S3, SES, Cognito
- **Authentication**: JWT with multi-tier guards

## Directory Structure

```
src/
├── main.ts                   # Application entry point
├── handler/                  # Business logic layer (1,274 files)
│   ├── app.module.ts         # Main application module
│   ├── tong-places/          # Construction site management
│   ├── contractors/          # Individual contractor management
│   ├── partner-companies/    # Company-level management
│   ├── attendances/          # Attendance tracking system
│   ├── documents/            # Document management (largest module)
│   ├── payments/             # Payment processing
│   ├── safety-educations/    # Safety training
│   ├── permissions/          # Access control
│   └── [67 other domains]    # Additional business modules
├── group-providers/          # Database repository providers (71 files)
├── utils/                    # Utility functions (59 files)
├── aws/                      # AWS service integrations (19 files)
├── guard/                    # Authentication & authorization (16 files)
├── base/                     # Base entities & interfaces (14 files)
├── database/                 # MySQL configuration (9 files)
├── redis/                    # Redis configuration (4 files)
├── mongo-database/           # MongoDB configuration (3 files)
├── toss-client/              # Payment integration (10 files)
├── logger/                   # Custom logging system (4 files)
├── constants/                # System constants (15 files)
├── enums/                    # Enumeration definitions (7 files)
├── types/                    # TypeScript definitions (12 files)
├── decorators/               # Custom decorators (9 files)
├── interceptors/             # Request/response interceptors (4 files)
├── middleware/               # Express middleware (3 files)
├── exceptions/               # Custom exceptions (3 files)
├── settings/                 # Configuration management (23 files)
├── bootUtils/                # Bootstrap utilities (7 files)
├── baseResponse/             # Response classes (7 files)
├── adapters/                 # WebSocket adapters (1 file)
├── exceptionFilters/         # Exception filters (1 file)
├── i18n/                     # Internationalization (1 file)
└── validation-pipe/          # Input validation (1 file)
```

## Application Bootstrap

### Main Application Entry Point (`main.ts`)

The application follows a **comprehensive bootstrap sequence**:

1. **Logger Configuration**
   - Dynamic log level based on environment
   - Custom RemoLogger with structured output
   - Request/response logging middleware

2. **NestJS Application Setup**
   ```typescript
   const app = await NestFactory.create(AppModule, {
     logger: new RemoLogger(),
     bufferLogs: true,
     rawBody: true
   });
   ```

3. **WebSocket Integration**
   - Redis-backed WebSocket adapter for scaling
   - Real-time communication support
   - Emergency notification system

4. **Security Configuration**
   - CORS with wildcard origin support
   - HTTPS enforcement in production
   - Request size limits (500MB)
   - Basic authentication for API docs

5. **API Documentation**
   - Swagger for REST API documentation
   - AsyncAPI for WebSocket documentation
   - Environment-based access control

6. **Global Middleware**
   - Request timeout interceptor (5s-60s)
   - Validation pipe with transformation
   - Logger middleware for all routes

### Application Module (`app.module.ts`)

The main application module orchestrates **80+ business modules**:

```typescript
@Module({
  imports: [
    // Core Infrastructure
    GlobalConfigModule,
    DatabaseModule,
    MongodbModule,
    RedisModule,
    RemoLoggerModule,
    
    // External Services
    AwsModule,
    ScheduleQueueModule,
    MessageGateWayModule,
    
    // Business Modules (80+ modules)
    UsersModule,
    ContractorsModule,
    PartnerCompaniesModule,
    TongPlacesModule,
    AttendancesModule,
    DocumentsModule,
    PaymentsModule,
    SafetyEducationsModule,
    PermissionsModule,
    // ... 71 additional modules
  ]
})
```

## Infrastructure Components

### Database Architecture

#### MySQL Configuration (`database/`)
- **Purpose**: Primary transactional database
- **ORM**: TypeORM with connection pooling
- **Features**:
  - 20 connection pool size
  - 15-second query timeout
  - Spatial data support
  - Auto-migration in development
  - UTC timezone normalization

#### MongoDB Configuration (`mongo-database/`)
- **Purpose**: Document storage and flexible schemas
- **ODM**: Mongoose with custom schema system
- **Features**:
  - 10-20 connection pool size
  - Auto-indexing enabled
  - Discriminator pattern support
  - Transaction support via sessions

#### Redis Configuration (`redis/`)
- **Purpose**: Caching, sessions, and queue backend
- **Features**:
  - WebSocket scaling adapter
  - BullMQ job queue backend
  - Session storage
  - Rate limiting storage

### Authentication & Authorization (`guard/`)

#### Multi-Tier Security System
```typescript
// Guard Types
- JWTUserGuard           # Standard user authentication
- JWTBackOfficeAdminGuard # Admin authentication
- JWTTemporaryAuthGuard  # Temporary access tokens
- RoleGuard              # Role-based authorization
- HealthStatusCheckGuard # System health protection
```

#### Permission System Architecture
- **Hierarchical Permissions**: Site → Team → Individual
- **Permission Profiles**: Reusable role templates
- **Dynamic Authorization**: Runtime permission checking
- **Audit Logging**: Complete permission change tracking

### AWS Services Integration (`aws/`)

#### S3 File Storage
- **Bucket Types**: PUBLIC, PRIVATE, PROTECTED
- **Features**:
  - Multipart upload support
  - Permission-based access control
  - Automatic thumbnailing
  - CDN integration

#### SES Email Service
- **Template System**: Multi-language email templates
- **Automation**: Welcome emails, notifications
- **Monitoring**: Delivery and bounce tracking

#### Cognito Integration
- **User Management**: Identity and user pools
- **Token Management**: JWT token integration
- **Admin Separation**: Separate admin authentication

### Queue System (`ScheduleQueueModule`)

#### BullMQ-Based Processing
```typescript
// Queue Types
- Payment Processing Queue
- Attendance Processing Queue
- FCM Notification Queue
- User Removal Queue
- TongPlace State Management Queue
- Initialization Queue
```

#### Queue Configuration
- **Retry Strategy**: Exponential backoff (3 attempts)
- **Job Limits**: 100KB job size, 50K max events
- **Monitoring**: Bull Board dashboard integration
- **Scaling**: Redis cluster support

### WebSocket Infrastructure (`MessageGateWayModule`)

#### Real-Time Communication
- **Technology**: Socket.IO with Redis adapter
- **Features**:
  - Room-based messaging
  - Emergency alert broadcasting
  - Presence tracking
  - Connection lifecycle management

#### Integration Points
- **Emergency Sirens**: Instant alert delivery
- **Attendance Updates**: Real-time status changes
- **Document Notifications**: Collaborative editing
- **System Status**: Health monitoring

## Utility Systems

### Logging Infrastructure (`logger/`)

#### Custom Logger System
```typescript
export class RemoLogger implements LoggerService {
  // Dynamic log levels by environment
  // Structured logging with metadata
  // Request correlation tracking
  // Error context preservation
}
```

#### Middleware Integration
- **Request Logging**: Method, URL, headers, timing
- **Response Logging**: Status, size, processing time
- **Error Logging**: Stack traces, user context
- **Performance Monitoring**: Response time tracking

### Validation & Transformation (`validation-pipe/`)

#### Input Validation
- **Global Validation**: All requests automatically validated
- **Type Transformation**: Automatic type conversion
- **Custom Validators**: Domain-specific validation rules
- **Error Standardization**: Consistent error responses

### Exception Handling (`exceptions/`, `exceptionFilters/`)

#### Structured Error Handling
```typescript
// Exception Types
- HttpException           # Standard HTTP errors
- TooManyRequestException # Rate limiting
- WsException            # WebSocket errors
- DocumentException      # Document-specific errors
```

#### Error Response Format
```typescript
{
  message: string;
  statusCode: number;
  timestamp: Date;
  path: string;
  type?: string;
  context?: any;
}
```

## External Integration Infrastructure

### Payment Processing (`toss-client/`)
- **Toss Payments Integration**: Multiple API keys
- **Payment Methods**: Credit cards, bank transfers
- **Webhook Processing**: Real-time payment updates
- **Subscription Billing**: Recurring payment handling

### Third-Party Services
- **Firebase**: FCM push notifications
- **Google APIs**: Calendar (holidays), Maps (locations)
- **NCP**: SMS and Alimtalk messaging
- **Apple**: App Store Connect integration

## Configuration Management

### Environment Configuration (`settings/`)
- **Multi-Environment**: local, test, development, production
- **Validation**: Type-safe configuration with class-validator
- **Security**: Encrypted sensitive values
- **Hot Reload**: Configuration updates without restart

### Constants & Enums (`constants/`, `enums/`)
- **System Constants**: Database connections, API endpoints
- **Business Constants**: Domain-specific values
- **Error Messages**: Standardized error responses
- **Enum Definitions**: Type-safe enumeration values

### Type Definitions (`types/`)
- **API Types**: Request/response interfaces
- **Database Types**: ORM type definitions
- **Integration Types**: External service interfaces
- **Utility Types**: Helper type definitions

## Performance & Scalability

### Optimization Strategies
- **Connection Pooling**: Optimized database connections
- **Redis Caching**: Multi-tier caching strategy
- **Queue Processing**: Asynchronous heavy operations
- **Lazy Loading**: On-demand resource loading

### Monitoring & Observability
- **Health Checks**: System component monitoring
- **Performance Metrics**: Response time tracking
- **Error Tracking**: Comprehensive error logging
- **Resource Usage**: Memory and CPU monitoring

## Security Implementation

### Multi-Layer Security
1. **Network Security**: HTTPS enforcement, CORS configuration
2. **Authentication**: JWT with multiple token types
3. **Authorization**: Role-based access control
4. **Input Validation**: Comprehensive request sanitization
5. **Data Protection**: Encryption at rest and in transit

### Audit & Compliance
- **Audit Logging**: All user actions logged
- **Data Privacy**: GDPR-compliant data handling
- **Access Control**: Fine-grained permission system
- **Security Headers**: Comprehensive security headers

## Development Guidelines

### Code Organization
- **Module Structure**: Consistent NestJS patterns
- **Dependency Injection**: Constructor-based DI
- **Error Handling**: Standardized exception patterns
- **Testing**: Unit and integration test coverage

### Database Patterns
- **Repository Pattern**: Data access abstraction
- **Transaction Management**: ACID compliance
- **Migration Strategy**: Version-controlled schema changes
- **Connection Management**: Pooling and optimization

### API Development
- **REST Standards**: RESTful API design
- **Documentation**: Swagger/OpenAPI specification
- **Versioning**: URI-based API versioning
- **Error Responses**: Consistent error format

## Deployment & Operations

### Environment Requirements
- **Node.js**: v18.0.0+ (< v22.0.0)
- **Databases**: MySQL 8.0+, MongoDB 8.0+, Redis 6.0+
- **Cloud Services**: AWS S3, SES, Cognito
- **Memory**: 4GB+ recommended for production

### Configuration Requirements
- **Environment Variables**: 150+ required configurations
- **Database Setup**: Sequential migration execution
- **Queue Workers**: Background job processors
- **Health Monitoring**: System health endpoints

### Scaling Considerations
- **Horizontal Scaling**: Redis adapter for WebSocket scaling
- **Database Scaling**: Read replicas, connection pooling
- **Queue Scaling**: Multiple worker processes
- **CDN Integration**: Static asset delivery

## Reconstruction Guidelines

### Critical Setup Order
1. **Database Infrastructure**: MySQL, MongoDB, Redis
2. **Environment Configuration**: All 150+ variables
3. **Authentication Setup**: JWT secrets, Cognito
4. **AWS Services**: S3, SES credentials
5. **Queue System**: BullMQ workers
6. **WebSocket**: Redis adapter configuration

### Validation Steps
1. **Database Connectivity**: All three databases accessible
2. **Authentication**: JWT token generation/validation
3. **File Upload**: S3 integration working
4. **Queue Processing**: Background jobs executing
5. **WebSocket**: Real-time communication functional

---

**Note**: This documentation provides a comprehensive overview of the HongTong API source code structure. Each component is designed for high availability, scalability, and maintainability in a production construction site management environment.

✅ **Created documentation: ./docs/src/README.md**