# Documentation Types Module

## Overview
The `src/types/docs/` module provides TypeScript type definitions for API documentation and client-server relationship mapping within the HongTong construction site management system. This module serves as the foundation for creating structured documentation that links API endpoints with their corresponding client applications.

## Priority Classification
**Priority Level: P3** - Configuration and utility code that supports documentation generation and API client mapping.

## Technical Architecture

### File Structure
```
src/types/docs/
└── docs-types.ts          # Core type definitions for API documentation mapping
```

### Core Type System

#### 1. URL Mapping System
```typescript
export type URLMapKey = string;
export type APIClientItemBaseType = { path: string };
```
- **URLMapKey**: String identifier for API endpoints
- **APIClientItemBaseType**: Base structure containing the API path

#### 2. Client-Server Relationship Types
```typescript
export type APICallComponentRelationItemType = APIClientItemBaseType & {
  app?: string;
  web?: string;
};
```
Extends base type to include:
- `app`: Mobile application endpoint reference
- `web`: Web application endpoint reference

#### 3. Documentation Description Types
```typescript
export type APICallRelationDescriptionItemType = APIClientItemBaseType & {
  description: string;
};
```
Adds human-readable descriptions to API paths for documentation generation.

#### 4. Mapping Container Types
```typescript
export type APIPathComponentMapItemType = Readonly<
  Record<URLMapKey, APICallComponentRelationItemType>
>;
export type APIPathWebRelationMapItemType = Readonly<
  Record<URLMapKey, APICallRelationDescriptionItemType>
>;
export type APIPathAppRelationMapItemType = Readonly<
  Record<URLMapKey, APICallRelationDescriptionItemType>
>;
```
Immutable record types for organizing API relationships by client type.

#### 5. Unified API Client Map
```typescript
export type APIAndClientMap = Record<
  URLMapKey,
  {
    path: string;
    app?: { name: string; description?: string };
    web?: { name: string; description?: string };
    description?: string;
  }
>;
```
Comprehensive mapping structure that combines all client types with optional descriptions.

## Dependencies

### Internal Dependencies
- None - This is a pure TypeScript type definition module

### External Dependencies
- None - Uses only built-in TypeScript types

## Integration Points

### Usage Context
This module is likely used by:
- API documentation generators (Swagger/OpenAPI)
- Client SDK generators
- Development tools for API-client relationship tracking
- Documentation build systems

### Consumer Modules
Based on the architecture, potential consumers include:
- `src/bootUtils/docs/` - Documentation generation utilities
- NestJS Swagger configuration
- API client generation tools

## Technical Specifications

### Type Safety Features
- **Readonly Types**: Prevents accidental mutation of API mappings
- **Optional Properties**: Flexible configuration for different client types
- **Generic Record Types**: Type-safe key-value mapping

### Design Patterns
- **Composition**: Base types extended with specific functionality
- **Immutability**: Readonly records prevent runtime modifications
- **Type Intersection**: Combining base types with specific properties

## Business Logic

### Purpose
Supports the HongTong system's multi-client architecture by:
1. **API Documentation**: Enabling automated documentation generation
2. **Client Mapping**: Linking server endpoints to mobile and web clients
3. **Development Tools**: Supporting IDE features and development workflows

### Key Features
- Multi-client support (app/web distinction)
- Flexible description system
- Type-safe mapping structures
- Immutable configuration

## Reconstruction Guidelines

### Adding New Client Types
```typescript
// Extend base type for new client
export type APICallNewClientRelationItemType = APIClientItemBaseType & {
  newClient?: string;
};

// Add to unified map
export type APIAndClientMap = Record<
  URLMapKey,
  {
    path: string;
    app?: { name: string; description?: string };
    web?: { name: string; description?: string };
    newClient?: { name: string; description?: string };
    description?: string;
  }
>;
```

### Usage Example
```typescript
import { APIAndClientMap } from './docs-types';

const apiMap: APIAndClientMap = {
  'contractors': {
    path: '/api/v1/contractors',
    app: { name: 'ContractorList', description: 'Mobile contractor list' },
    web: { name: 'ContractorTable', description: 'Web contractor management' },
    description: 'Contractor management endpoints'
  }
};
```

### Best Practices
1. **Consistency**: Use consistent naming conventions for client types
2. **Documentation**: Always provide descriptions for complex mappings
3. **Type Safety**: Leverage TypeScript's type system for validation
4. **Immutability**: Use readonly types for configuration data

## Domain Context

### HongTong Integration
This module supports the HongTong construction site management system's documentation infrastructure by providing type-safe mapping between:
- Server API endpoints
- Mobile application screens
- Web application components

### Domain Terminology
- **TongPlace**: Construction site (현장)
- **Contractor**: Individual worker (근로자)
- **PartnerCompany**: Partner company (협력사)
- **API**: Application Programming Interface
- **Client**: Frontend application (mobile/web)

## Maintenance Notes

### Version Compatibility
- Pure TypeScript types - no runtime dependencies
- Compatible with TypeScript 4.9.4+
- No breaking changes expected for type definitions

### Future Enhancements
- Consider adding validation schemas
- Potential integration with OpenAPI generators
- Support for additional client types (desktop, API clients)

---

*This documentation covers the API documentation type system used throughout the HongTong project. For implementation details, refer to the actual usage in documentation generation utilities.*