# Boot Utilities Documentation

## Overview
The `bootUtils` directory contains application bootstrap utilities for the HongTong (현장통) construction site management system. This directory provides essential services for API documentation generation, WebSocket API documentation, and application startup configuration.

## Purpose
This folder provides critical bootstrap utilities for:
- REST API documentation generation with Swagger/OpenAPI
- WebSocket API documentation with AsyncAPI
- Application startup configuration
- Development and production environment setup

## Technical Architecture

### Directory Structure
```
bootUtils/
├── SwaggerDocumentBuilder.spec.ts         # Swagger builder tests
├── SwaggerDocumentBuilder.ts              # REST API documentation builder
├── WsAsyncAPIDocumentBuilder.ts           # WebSocket API documentation builder
└── docs/                                  # API documentation utilities
    ├── ApiDocumentAppDescriptionItems.ts  # App component descriptions
    ├── ApiDocumentAppItems.ts             # App API endpoint mappings
    ├── ApiDocumentWebDescriptionItems.ts  # Web component descriptions
    └── mergeDocs.ts                       # Documentation merging utilities
```

### File Analysis

#### Core Builder Classes
- **SwaggerDocumentBuilder.ts** (Priority: P1)
  - Singleton pattern for REST API documentation
  - Integrates with NestJS Swagger module
  - Generates OpenAPI 3.0 specification
  - Supports multi-environment configuration
  - Includes changelog integration

- **WsAsyncAPIDocumentBuilder.ts** (Priority: P1)
  - Singleton pattern for WebSocket API documentation
  - Generates AsyncAPI specification
  - Supports multiple WebSocket namespaces
  - Environment-aware server configuration
  - Socket.IO protocol documentation

#### Documentation Utilities
- **ApiDocumentAppItems.ts** (Priority: P2)
  - Comprehensive API endpoint to client component mapping
  - Mobile app component references
  - Web component references
  - Platform-specific usage documentation

- **ApiDocumentAppDescriptionItems.ts** (Priority: P3)
  - App component descriptions and metadata
  - Component documentation and usage guidelines

- **ApiDocumentWebDescriptionItems.ts** (Priority: P3)
  - Web component descriptions and metadata
  - Web interface documentation

- **mergeDocs.ts** (Priority: P3)
  - Documentation merging and aggregation utilities
  - Cross-platform documentation coordination

#### Test Files
- **SwaggerDocumentBuilder.spec.ts** (Priority: P3)
  - Unit tests for Swagger documentation builder
  - Validates documentation generation process

## Dependencies

### Documentation Framework Dependencies
- **@nestjs/swagger**: v6.1.4 - OpenAPI/Swagger documentation
- **nestjs-asyncapi**: v1.3.0 - AsyncAPI WebSocket documentation
- **@nestjs/platform-express**: NestJS Express integration
- **@nestjs/config**: Configuration management

### File System Dependencies
- **fs**: Node.js file system operations
- **path**: Node.js path utilities
- **process**: Node.js process utilities

### Internal Dependencies
- **RESOURCE_ENUM**: API resource enumeration from settings
- **Environment**: Environment validation utilities
- **WebSocket Configuration**: WebSocket path and namespace definitions

## Core Implementation Details

### Swagger Documentation Builder
```typescript
export class SwaggerDocumentBuilder {
  private static instance: SwaggerDocumentBuilder;
  private readonly _app: NestExpressApplication;
  private _document_settings: OpenAPIObject;

  public static getInstance(app: NestExpressApplication): SwaggerDocumentBuilder {
    if (!SwaggerDocumentBuilder.instance) {
      SwaggerDocumentBuilder.instance = new SwaggerDocumentBuilder(app);
    }
    return SwaggerDocumentBuilder.instance;
  }

  public build(): SwaggerDocumentBuilder {
    // Changelog integration
    // Bearer authentication setup
    // API tags configuration
    // Document generation
  }

  public setup(): void {
    // File system operations
    // Environment-specific configuration
    // Swagger UI setup
  }
}
```

### AsyncAPI Documentation Builder
```typescript
export class WsAsyncAPIDocumentBuilder {
  private static instance: WsAsyncAPIDocumentBuilder;
  private readonly _app: NestExpressApplication;
  private _document_settings: AsyncApiDocument;

  public build(): WsAsyncAPIDocumentBuilder {
    // Server configuration
    // Namespace setup
    // Protocol configuration
    // Security setup
  }

  public async setup(): Promise<void> {
    // AsyncAPI documentation setup
  }
}
```

### API Endpoint Mapping
```typescript
const apiEndpoint: APIPathComponentMapItemType = {
  '/v1/endpoint': {
    path: '/v1/endpoint',
    app: 'MobileComponent',
    web: 'WebComponent',
  },
};
```

## Business Logic and Rules

### Documentation Generation Rules
- **Singleton Pattern**: Only one instance per application lifecycle
- **Environment Awareness**: Different configurations for development/production
- **Changelog Integration**: Automatic changelog inclusion in documentation
- **Security Documentation**: Bearer token authentication documentation

### API Mapping Rules
- **Platform Differentiation**: Separate mappings for mobile app and web interface
- **Component Tracking**: Each API endpoint mapped to specific UI components
- **Usage Context**: Component folder structure reflected in mappings
- **Consistency**: Standardized naming conventions across platforms

### WebSocket Documentation Rules
- **Namespace Separation**: Different namespaces for different user types
- **Protocol Versioning**: Socket.IO version 4 specification
- **Security Integration**: User authentication required for all connections
- **Environment Configuration**: Protocol selection based on environment

## Integration Points

### NestJS Integration
- **Application Context**: Full integration with NestJS application
- **Module System**: Integrates with all application modules
- **Configuration Service**: Uses NestJS configuration management
- **Middleware Integration**: Swagger UI middleware setup

### Development Integration
- **Hot Reload**: Documentation updates with code changes
- **Development Server**: Integrated with development workflow
- **Testing Integration**: Documentation generation in test environments
- **IDE Support**: TypeScript and IntelliSense support

### Production Integration
- **Build Process**: Documentation generation during build
- **Static Assets**: Generated documentation served as static files
- **Performance Optimization**: Optimized for production serving
- **Security**: Production-ready security configuration

## Technical Specifications

### Swagger Configuration
```typescript
const apiDocumentBuilder = new DocumentBuilder()
  .setTitle(process.env.npm_package_name)
  .setDescription(process.env.npm_package_description + '\n' + recentChanges)
  .setVersion(process.env.npm_package_version)
  .addBearerAuth({
    description: 'Bearer <JWT>',
    name: 'authorization',
    bearerFormat: 'Bearer',
    scheme: 'Bearer',
    type: 'http',
    in: 'Header',
  }, 'authorization');
```

### AsyncAPI Configuration
```typescript
const options = new AsyncApiDocumentBuilder()
  .setTitle(process.env.npm_package_name)
  .setDescription(process.env.npm_package_description + '\n' + recentChanges)
  .setVersion(process.env.npm_package_version)
  .setDefaultContentType('application/json')
  .addSecurity('user-password', { type: 'userPassword' })
  .addServers([
    { name: '루트게이트웨이', server: rootGateWay },
    { name: '현장 권한자 네임스페이스', server: tongPlaceGateWay },
    { name: '출근 승인자 네임스페이스', server: tongPlaceApprovedAttendanceGateWay },
  ])
  .build();
```

### File System Operations
- **Directory Creation**: Automatic creation of documentation directories
- **File Generation**: JSON documentation file generation
- **Environment Handling**: Different file operations per environment
- **Path Resolution**: Cross-platform path handling

## Reconstruction Guidelines

### Development Environment Setup
1. **Environment Variables**: Configure npm package metadata
2. **Changelog**: Maintain CHANGELOG.md in project root
3. **Configuration**: Set up NestJS configuration service
4. **Dependencies**: Install all required documentation packages

### Production Deployment
1. **Build Process**: Include documentation generation in build pipeline
2. **Static Serving**: Configure static file serving for documentation
3. **Security**: Set up proper authentication for documentation access
4. **Performance**: Optimize documentation serving for production

### API Documentation Maintenance
1. **Endpoint Updates**: Keep API mappings current with code changes
2. **Component Sync**: Maintain component mappings with frontend changes
3. **Version Control**: Update documentation versions with releases
4. **Testing**: Validate documentation generation in CI/CD pipeline

### WebSocket Documentation Maintenance
1. **Namespace Updates**: Keep WebSocket namespaces current
2. **Protocol Changes**: Update protocol versions as needed
3. **Security Updates**: Maintain authentication documentation
4. **Server Configuration**: Update server endpoints for environments

## Configuration Requirements

### Environment Variables
- **npm_package_name**: Package name for documentation
- **npm_package_description**: Package description
- **npm_package_version**: Package version
- **NODE_ENV**: Environment configuration
- **HOST**: Server host configuration
- **PORT**: Server port configuration

### File System Configuration
- **Documentation Directory**: `/client/swagger/` for Swagger files
- **Changelog File**: `CHANGELOG.md` in project root
- **Static File Serving**: Express.js static middleware configuration
- **File Permissions**: Proper read/write permissions for documentation

### WebSocket Configuration
- **Protocol Selection**: ws/wss based on environment
- **Server URLs**: Environment-specific server endpoints
- **Namespace Paths**: WebSocket namespace configuration
- **Security Settings**: Authentication and authorization setup

## API Documentation Structure

### REST API Documentation
- **Swagger UI**: Interactive API documentation at `/api` endpoint
- **OpenAPI Specification**: JSON specification at `/client/swagger/api.json`
- **Authentication**: Bearer token authentication documentation
- **Endpoints**: Comprehensive endpoint documentation with examples

### WebSocket API Documentation
- **AsyncAPI Documentation**: Interactive WebSocket documentation at `/socket`
- **Server Configuration**: Multiple server configurations for different environments
- **Namespace Documentation**: Detailed namespace and event documentation
- **Security**: Authentication and authorization documentation

### Component Mapping Documentation
- **API to Component Mapping**: Detailed mapping of API endpoints to UI components
- **Platform Differentiation**: Separate mappings for mobile app and web interface
- **Usage Context**: Component folder structure and usage guidelines
- **Maintenance Guidelines**: Instructions for keeping mappings current

## Performance and Optimization

### Documentation Generation Performance
- **Singleton Pattern**: Efficient instance management
- **Lazy Loading**: Documentation generated only when needed
- **Caching**: Built-in caching for generated documentation
- **File System Optimization**: Efficient file operations

### Runtime Performance
- **Static Serving**: Documentation served as static files
- **Compression**: Gzip compression for documentation files
- **CDN Integration**: Compatible with CDN serving
- **Caching Headers**: Proper HTTP caching headers

This documentation provides a comprehensive overview of the boot utilities, emphasizing their critical role in API documentation generation and application startup configuration within the HongTong construction management platform.