# Main Application Entry Point - Complete Documentation

## Overview

The `main.ts` file is the **P0 critical infrastructure** entry point that bootstraps the entire HongTong NestJS application. This module orchestrates application initialization, middleware configuration, security setup, documentation generation, and server startup with WebSocket support.

## Component Purpose

- **Primary Function**: Application bootstrap and server initialization
- **Secondary Function**: Global middleware and security configuration
- **Integration Role**: Coordinates all application subsystems and external services
- **Architecture Position**: Application entry point and orchestration layer

## Technical Architecture

### Bootstrap Function Structure

```typescript
async function bootstrap() {
  // 1. Logger Setup
  const loggerLevelManager = new LoggerLevelManager();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: loggerLevelManager.getLoggerLevel(),
    bodyParser: true,
  });

  // 2. Documentation Generation
  await buildAPIAndClientMapDocs();

  // 3. Redis WebSocket Adapter
  const redisIoAdapter = new RedisIoAdapter(app);
  await redisIoAdapter.connectToRedis();

  // 4. Core Application Configuration
  // 5. Security Middleware
  // 6. API Documentation Setup  
  // 7. Global Pipes and Interceptors
  // 8. Server Startup
}
```

### Application Configuration Pipeline

The bootstrap process follows a specific initialization sequence:

1. **Logger Configuration**: Environment-based log level management
2. **Documentation Build**: API and client documentation generation
3. **Redis Connection**: WebSocket scaling adapter setup
4. **Express Configuration**: Request parsing and CORS setup
5. **Security Layer**: HTTPS redirection and Basic Auth
6. **API Documentation**: Swagger and AsyncAPI setup
7. **Global Components**: Validation pipes and timeout interceptors
8. **Server Launch**: HTTP and WebSocket server startup

## Dependencies

### Internal Dependencies

- **Core Modules**:
  - `AppModule` from `./handler/app.module` - Root application module
  - `UsersService` from `./handler/users/users.service` - Authentication service
  - `RemoLogger` from `./logger/RemoLogger` - Structured logging
  - `LoggerLevelManager` from `./logger/LoggerLevelManager` - Log level management

- **Configuration**:
  - `LOGGER` from `./constants/ProvideConstants` - Logger injection token
  - `TimeoutInterceptor` from `./interceptors/global.timeout.interceptor` - Request timeout handling

- **Documentation**:
  - `SwaggerDocumentBuilder` from `./bootUtils/SwaggerDocumentBuilder` - REST API docs
  - `WsAsyncAPIDocumentBuilder` from `./bootUtils/WsAsyncAPIDocumentBuilder` - WebSocket docs
  - `buildAPIAndClientMapDocs` from `./bootUtils/docs/mergeDocs` - Documentation merger

- **Adapters**:
  - `RedisIoAdapter` from `./adapters/redis-io.adapter` - WebSocket Redis scaling

### External Dependencies

- **NestJS Core**:
  - `NestFactory` - Application factory
  - `ValidationPipe`, `VersioningType` - Core functionality
  - `NestExpressApplication` - Express adapter type

- **Express**:
  - `express` - Web framework
  - `Request`, `Response`, `NextFunction` - Express types

- **Validation**:
  - `class-transformer` - Object transformation
  - `class-validator` - DTO validation

- **System**:
  - `process` - Node.js process environment

### Environment Dependencies

Critical environment variables:
- `NODE_ENV`: Environment type (local, development, production)
- `HOST`: Application hostname for HTTPS redirection
- `PORT`: Server port (default: 3000)

## Core Implementation Details

### 1. Logger Configuration

```typescript
const loggerLevelManager = new LoggerLevelManager();
const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  logger: loggerLevelManager.getLoggerLevel(),
  bodyParser: true,
});
```

**Features:**
- **Environment-based Log Levels**: Different verbosity per environment
- **Body Parser**: 500MB payload limit for large file uploads
- **Structured Logging**: Integration with custom RemoLogger

### 2. Redis WebSocket Adapter

```typescript
const redisIoAdapter = new RedisIoAdapter(app);
await redisIoAdapter.connectToRedis();
app.useWebSocketAdapter(redisIoAdapter);
```

**Capabilities:**
- **Horizontal Scaling**: Multiple server instances share WebSocket state
- **Redis Pub/Sub**: Message broadcasting across server instances
- **Connection Management**: Automatic reconnection and failover

### 3. Request Processing Configuration

```typescript
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));
```

**Specifications:**
- **Payload Limit**: 500MB for large file uploads and document processing
- **JSON Parsing**: Automatic request body parsing
- **URL Encoding**: Extended format support for complex form data

### 4. CORS and Security Headers

```typescript
app.enableCors({ origin: '*' });
app.enable('trust proxy');
```

**Security Configuration:**
- **CORS Policy**: Permissive origin policy (⚠️ Security consideration)
- **Proxy Trust**: Enables proper IP detection behind load balancers
- **Request Headers**: Supports X-Forwarded-Proto for HTTPS detection

### 5. API Versioning

```typescript
app.enableVersioning({
  type: VersioningType.URI,
  prefix: 'v',
});
```

**Versioning Strategy:**
- **URI-based**: `/v1/users`, `/v2/users` pattern
- **Backward Compatibility**: Multiple API versions simultaneously
- **Migration Path**: Smooth API evolution strategy

### 6. HTTPS Redirection Middleware

```typescript
app.use((req, res, next) => {
  if (
    req.headers['x-forwarded-proto'] !== 'https' &&
    (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'development')
  ) {
    res.redirect(`https://${process.env.HOST}${req.url}`);
  } else {
    next();
  }
});
```

**Security Features:**
- **Environment-specific**: Only in production and development
- **Header Detection**: Uses X-Forwarded-Proto from load balancer
- **Automatic Redirect**: Forces HTTPS for all requests

### 7. Basic Authentication for API Routes

```typescript
app.use('/api*', async (req: Request, res: Response, next: NextFunction) => {
  // Production/Development only
  if (!(process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'development'))
    return next();

  // Extract Basic Auth credentials
  const reqCredential = req.get('authorization')?.split('Basic ')?.[1] ?? null;
  if (!reqCredential) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Your realm", charset="UTF-8"');
    res.sendStatus(401);
    return;
  }

  // Decode and validate credentials
  const decodedCredential = Buffer.from(reqCredential, 'base64').toString('utf-8');
  const [user, password] = decodedCredential.split(':');
  
  // Validate using backend admin authentication
  const usersService = app.get(UsersService);
  const authDto = plainToInstance(SignInBackOfficeAdminDto, { phone: user, password });
  const isErrors = await validate(authDto);
  
  if (isErrors.length) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Your realm", charset="UTF-8"');
    res.sendStatus(401);
    return;
  }

  try {
    await usersService.signInBackOfficeAdminAccount(authDto, false);
    next();
  } catch (e) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Your realm", charset="UTF-8"');
    res.sendStatus(401);
  }
});
```

**Authentication Flow:**
1. **Route Filtering**: Applies to all `/api*` routes
2. **Environment Check**: Only in production/development environments
3. **Credential Extraction**: Basic Auth header parsing
4. **DTO Validation**: Phone number and password format validation
5. **Backend Verification**: Uses existing admin authentication service
6. **Error Handling**: Proper HTTP 401 responses with WWW-Authenticate header

### 8. Documentation Setup

```typescript
SwaggerDocumentBuilder.getInstance(app).build().setup();
await WsAsyncAPIDocumentBuilder.getInstance(app).build().setup();
```

**Documentation Systems:**
- **REST API**: Swagger/OpenAPI documentation
- **WebSocket API**: AsyncAPI specification
- **Client Integration**: Combined documentation for frontend development

### 9. Global Application Components

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    transform: true,
  }),
);

const logger = app.get<RemoLogger>(LOGGER);
const httpServer = app.getHttpAdapter();
app.useGlobalInterceptors(new TimeoutInterceptor(logger, httpServer));
```

**Global Components:**
- **Validation Pipe**: Automatic DTO validation and transformation
- **Timeout Interceptor**: Request timeout handling with logging
- **Logger Integration**: Structured logging throughout application

## Business Logic and Rules

### Environment-Specific Behavior

1. **Local Development**:
   - No HTTPS redirection
   - No Basic Auth for API routes
   - Enhanced logging (debug, verbose)

2. **Development Environment**:
   - HTTPS redirection enabled
   - Basic Auth for API routes
   - Production-like security

3. **Production Environment**:
   - Full security stack enabled
   - HTTPS mandatory
   - Restricted logging levels

### Security Rules

1. **Authentication Requirements**:
   - API routes require Basic Auth in non-local environments
   - WebSocket connections inherit HTTP authentication context
   - Admin credentials validated against backend service

2. **Request Processing**:
   - 500MB payload limit for file uploads
   - JSON and URL-encoded parsing enabled
   - Cross-origin requests permitted (⚠️ Review for production)

3. **Transport Security**:
   - HTTPS redirection in production environments
   - Proxy headers trusted for load balancer integration
   - WebSocket connections use same security context

### Performance Rules

1. **Connection Management**:
   - Redis adapter for WebSocket scaling
   - HTTP adapter timeout handling
   - Request validation and transformation

2. **Resource Limits**:
   - 500MB request body limit
   - Global timeout interceptor
   - Logger performance optimization

## Integration Points

### Application Architecture Integration

1. **Module System**: Bootstraps `AppModule` as root module
2. **Service Layer**: Direct integration with `UsersService` for authentication
3. **Logging System**: Global logger setup for all application components
4. **Documentation**: Automated API documentation generation

### External System Integration

1. **Redis**: WebSocket adapter for horizontal scaling
2. **Load Balancer**: Proxy header support and HTTPS redirection
3. **Client Applications**: CORS policy and API documentation
4. **Monitoring**: Structured logging and timeout interceptors

### Development Tool Integration

1. **Swagger UI**: REST API documentation and testing
2. **AsyncAPI**: WebSocket API documentation
3. **Hot Reload**: Development server with file watching
4. **Environment Configuration**: Multi-environment deployment support

## Technical Specifications

### Server Configuration

- **Port**: Environment variable `PORT` or default 3000
- **Request Limit**: 500MB for JSON and URL-encoded payloads
- **Timeout**: Global request timeout handling via interceptor
- **Versioning**: URI-based API versioning with `/v{n}/` prefix

### Security Specifications

- **HTTPS**: Mandatory in production and development environments
- **Authentication**: Basic Auth for API routes with backend validation
- **CORS**: Permissive policy (⚠️ Security review recommended)
- **Headers**: Proxy trust and forwarded protocol detection

### Performance Specifications

- **WebSocket Scaling**: Redis adapter for multi-instance deployment
- **Request Processing**: Optimized JSON parsing and validation
- **Logging**: Environment-specific log level management
- **Documentation**: Compile-time API documentation generation

## Error Handling

### Bootstrap Errors

- **Module Loading**: Application fails to start if AppModule has issues
- **Redis Connection**: WebSocket adapter connection failures
- **Documentation**: Build errors in API documentation generation

### Runtime Errors

- **Authentication**: HTTP 401 responses for invalid credentials
- **Request Timeout**: Global timeout interceptor handles long-running requests
- **Validation**: Automatic DTO validation with error responses

### Environment Errors

- **Missing Variables**: Application startup fails without required environment variables
- **Configuration**: Invalid logger levels or adapter configurations
- **Service Dependencies**: Authentication service availability for API routes

## Reconstruction Guidelines

### Complete Application Bootstrap

1. **Environment Setup**:
   ```bash
   export NODE_ENV=development
   export HOST=api.hongtong.com
   export PORT=3000
   ```

2. **Bootstrap Function Implementation**:
   ```typescript
   async function bootstrap() {
     // Logger configuration
     const loggerLevelManager = new LoggerLevelManager();
     const app = await NestFactory.create<NestExpressApplication>(AppModule, {
       logger: loggerLevelManager.getLoggerLevel(),
       bodyParser: true,
     });

     // Documentation generation
     await buildAPIAndClientMapDocs();

     // Redis WebSocket adapter
     const redisIoAdapter = new RedisIoAdapter(app);
     await redisIoAdapter.connectToRedis();

     // CORS and proxy configuration
     app.enableCors({ origin: '*' });
     app.enable('trust proxy');

     // API versioning
     app.enableVersioning({
       type: VersioningType.URI,
       prefix: 'v',
     });

     // Request parsing
     app.use(express.json({ limit: '500mb' }));
     app.use(express.urlencoded({ limit: '500mb', extended: true }));

     // HTTPS redirection middleware
     // Basic authentication middleware
     // Documentation setup
     // Global components
     // Server startup
   }
   ```

3. **Security Middleware**:
   ```typescript
   // HTTPS redirection
   app.use((req, res, next) => {
     if (req.headers['x-forwarded-proto'] !== 'https' && isProduction) {
       res.redirect(`https://${process.env.HOST}${req.url}`);
     } else {
       next();
     }
   });

   // Basic authentication for API routes
   app.use('/api*', async (req, res, next) => {
     // Credential extraction and validation logic
   });
   ```

4. **Global Application Setup**:
   ```typescript
   // Documentation
   SwaggerDocumentBuilder.getInstance(app).build().setup();
   await WsAsyncAPIDocumentBuilder.getInstance(app).build().setup();

   // Global pipes and interceptors
   app.useGlobalPipes(new ValidationPipe({ transform: true }));
   app.useGlobalInterceptors(new TimeoutInterceptor(logger, httpServer));

   // WebSocket adapter
   app.useWebSocketAdapter(redisIoAdapter);

   // Server startup
   await app.listen(process.env.PORT || 3000);
   ```

### Critical Dependencies

1. **Module Dependencies**:
   - Ensure `AppModule` is properly configured
   - Verify all imported services and utilities exist
   - Check provider constants are defined

2. **External Dependencies**:
   - Redis server for WebSocket adapter
   - Environment variable configuration
   - SSL certificates for HTTPS (in production)

3. **Documentation Dependencies**:
   - Swagger configuration files
   - AsyncAPI specifications
   - Client documentation builders

### Testing Considerations

1. **Unit Testing**:
   - Mock external dependencies (Redis, environment variables)
   - Test bootstrap function initialization steps
   - Verify middleware configuration

2. **Integration Testing**:
   - Test complete application startup
   - Verify WebSocket adapter connectivity
   - Test authentication middleware with real credentials

3. **Environment Testing**:
   - Test behavior in different NODE_ENV values
   - Verify HTTPS redirection in production
   - Test API route authentication

## Security Considerations

### Current Security Implementation

1. **Basic Authentication**: API routes protected with backend credential validation
2. **HTTPS Enforcement**: Automatic redirection in production environments
3. **Request Validation**: Global DTO validation and transformation
4. **Timeout Protection**: Global request timeout handling

### Security Recommendations

1. **CORS Policy Review**: Consider restricting origins in production
2. **Rate Limiting**: Add request rate limiting middleware
3. **Security Headers**: Implement security headers (HSTS, CSP, etc.)
4. **Authentication Enhancement**: Consider JWT tokens for API authentication

## Performance Optimization

### Current Optimizations

1. **WebSocket Scaling**: Redis adapter for horizontal scaling
2. **Request Processing**: Optimized JSON parsing with large payload support
3. **Logging**: Environment-specific log level management
4. **Documentation**: Compile-time generation reduces runtime overhead

### Performance Recommendations

1. **Caching**: Implement response caching for frequently accessed data
2. **Compression**: Add gzip compression middleware
3. **Connection Pooling**: Optimize database connection management
4. **Monitoring**: Add performance metrics collection

## Domain Context

In the HongTong construction site management system:

- **Construction Site Access**: Secure API access for multiple construction sites
- **Real-time Communication**: WebSocket support for live updates and notifications
- **Document Management**: Large payload support for construction document uploads
- **Multi-environment**: Support for development, staging, and production deployments
- **Authentication**: Backend admin authentication for API access control
- **Documentation**: Comprehensive API documentation for construction management workflows

This main entry point orchestrates all aspects of the construction site management system, ensuring secure, scalable, and well-documented API access for construction teams, contractors, and administrative users.