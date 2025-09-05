# MongoDB Database Module

## Overview

The `mongo-database` module provides comprehensive MongoDB integration for the HongTong (현장통) construction site management platform. This module implements a sophisticated database layer with dynamic schema loading, discriminator pattern support, and advanced provider management for document-based data storage alongside the primary MySQL database.

## Module Information

- **Path**: `./src/mongo-database`
- **Type**: FOLDER (Database Infrastructure)
- **Priority**: P0 (Critical Infrastructure)
- **Files**: 3 files
- **Domain**: Database Layer - MongoDB Integration
- **Architecture Pattern**: Dual Database (MongoDB + MySQL)

## Technical Architecture

### Structure
```
src/mongo-database/
├── mongo-providers.module.ts           # Global provider registration
├── mongodb.module.ts                   # Core MongoDB module with dynamic loading
└── utils/
    └── validators/
        └── schema-property-validators.ts # Custom MongoDB validators
```

### Dependencies
- **NestJS**: `@nestjs/common`, `@nestjs/mongoose`
- **Mongoose**: v8.2.1 (ODM for MongoDB)
- **External Providers**: `../group-providers/models.providers`
- **Base Classes**: `../base/remoBaseSchema`
- **Validation**: `class-validator`, `glob` for dynamic imports

## Core Implementation Details

### 1. Global Provider Module (mongo-providers.module.ts:1-10)

```typescript
@Global()
@Module({
  providers: modelsProviders,
  exports: modelsProviders,
})
export class MongoProvidersModule {}
```

**Purpose**: Global module for MongoDB model provider registration
**Architecture**: 
- **Global Scope**: Available throughout the application without explicit imports
- **Provider Export**: Makes all MongoDB models available to other modules
- **Centralized Management**: Single point for MongoDB provider configuration

**Integration Points**:
- Imports `modelsProviders` from `../group-providers/models.providers`
- Provides global access to all MongoDB models
- Ensures dependency injection consistency across modules

### 2. Core MongoDB Module (mongodb.module.ts:1-267)

#### Dynamic Module Configuration (lines 52-74)
```typescript
public static async forRootAsync(
  schemas: Array<any>,
  options: MongooseModuleOptions,
): Promise<DynamicModule>
```

**Connection Management**:
- **Environment-based Configuration**: Uses environment variables for connection string
- **Connection Pool**: minPoolSize: 10, maxPoolSize: 20
- **Timeouts**: connectTimeoutMS: 10s, socketTimeoutMS: 10s
- **Auto Management**: autoIndex: true, autoCreate: true

**Connection String Pattern**:
```typescript
const uri = `${protocol}${user}:${password}@${host}/?retryWrites=true&w=majority&appName=${dbName}`;
```

#### Schema Discovery and Loading (lines 79-108)

**Dynamic Schema Loading**:
```typescript
// Glob-based file discovery
const filePathList = await glob(directory);
const modules = await Promise.all(
  filePathList.map((filePath) => import(filePath))
);

// Schema validation
const validSchemas = Object.values(modules)
  .map((module): RemoBaseSchema[] => {
    const constructors = Object.values(module).filter(isConstructor);
    const isExtendedBaseSchema = constructors.filter(
      (anonymousConstructor: any) =>
        new anonymousConstructor() instanceof RemoBaseSchema
    );
    return isExtendedBaseSchema as RemoBaseSchema[];
  })
  .flat();
```

**Features**:
- **Dynamic Discovery**: Automatically finds schema files using glob patterns
- **Validation**: Ensures all schemas extend RemoBaseSchema
- **Type Safety**: Constructor validation with runtime checks
- **Error Handling**: Comprehensive validation with descriptive error messages

#### Discriminator Pattern Support (lines 108-158)

**Discriminator Management**:
```typescript
const discriminatorFilterSchemas = validSchemas.filter((targetSchema: any) => {
  const data: RemoBaseGetSchemaReturnType = targetSchema.getSchema();
  const { schema, options, discriminators } = data;
  if (options && options.discriminatorKey) {
    discriminatorList.push(...discriminators);
    discriminatorMap[targetSchema.getCollectionName()] = discriminators;
    return true;
  }
  return false;
});
```

**Pattern Implementation**:
- **Parent-Child Relationships**: Supports MongoDB discriminator pattern
- **Dynamic Registration**: Automatically handles discriminator schemas
- **Collection Mapping**: Maps parent collections to child discriminators
- **Provider Generation**: Creates appropriate providers for all schema types

#### Model Compilation (lines 221-235)

```typescript
private static compileModel(db: Mongoose) {
  return (remoSchema: any) => {
    const provide = remoSchema.getModelInjectName();
    return {
      provide,
      useFactory: () => {
        const data: RemoBaseGetSchemaReturnType = remoSchema.getSchema();
        const { schema, options, discriminators } = data;
        return db.modelNames().includes(remoSchema.getCollectionName())
          ? db.models[remoSchema.getCollectionName()]
          : db.model(remoSchema.getCollectionName(), schema);
      },
    };
  };
}
```

**Model Management**:
- **Factory Pattern**: Dynamic model creation using useFactory
- **Singleton Pattern**: Reuses existing models if already registered
- **Injection Token**: Uses schema-defined injection names for DI
- **Type Safety**: Proper typing with RemoBaseGetSchemaReturnType

### 3. Custom Validators (utils/validators/schema-property-validators.ts:1-31)

#### UUID Validation
```typescript
export const uuidValidator = {
  validator: function (v: string) {
    return isUUID(v, 4);
  },
  message: (props: any) => `${props.value} is not a valid uuid version 4`,
} as const;
```

#### Array Length Validation
```typescript
export const arrayLengthValidator = <T>(maxLength: number) => {
  return {
    validator: function (v: T[]) {
      return v.length <= maxLength;
    },
    message: (props: any) =>
      `${props.value} exceeds the maximum length of ${maxLength}`,
  };
};

export const arrayMinMaxLengthValidator = <T>(minLength: number, maxLength: number) => {
  return {
    validator: function (v: T[]) {
      return v.length <= maxLength && v.length >= minLength;
    },
    message: (props: any) =>
      `${props.value} has reached a minimum length of less than ${minLength} or a maximum length of ${maxLength}.`,
  };
};
```

**Validator Features**:
- **Generic Types**: Supports generic array validation
- **UUID v4 Enforcement**: Ensures proper UUID format
- **Flexible Length Validation**: Both maximum and min-max range validation
- **Clear Error Messages**: Descriptive validation failure messages

## Business Logic and Rules

### 1. Database Architecture Strategy
- **Document Storage**: MongoDB for flexible document-based data (announcements, documents, files)
- **Schema Evolution**: Dynamic schema loading supports rapid development
- **Performance Optimization**: Connection pooling and timeout management
- **Scalability**: Discriminator patterns enable efficient inheritance hierarchies

### 2. Schema Management Rules
- **Base Schema Inheritance**: All schemas must extend RemoBaseSchema
- **Collection Naming**: Consistent naming through getCollectionName() method
- **Provider Injection**: Standardized injection tokens via getModelInjectName()
- **Validation Requirements**: Built-in validators for data integrity

### 3. Connection Management
- **Environment Configuration**: Database credentials managed through environment variables
- **Pool Management**: Optimized connection pooling (10-20 connections)
- **Timeout Handling**: Appropriate timeouts for production environments
- **Error Recovery**: Retry mechanisms and connection monitoring

## Integration Points

### 1. Internal Dependencies
- **Group Providers**: Integrates with `../group-providers/models.providers`
- **Base Schema**: Depends on `../base/remoBaseSchema` for schema foundation
- **Validation**: Uses `class-validator` for data validation
- **File Discovery**: Leverages `glob` for dynamic file loading

### 2. Application Integration
- **Global Module**: Available throughout the application without explicit imports
- **Handler Modules**: Used by document-based handlers (announcements, documents, files)
- **Service Layer**: Provides models for service injection
- **Transaction Support**: Supports MongoDB transactions via sessions

### 3. External Dependencies
- **MongoDB Server**: Requires MongoDB 8.0+ for full feature support
- **Environment Variables**: Relies on proper environment configuration
- **Network Connectivity**: Depends on network access to MongoDB cluster
- **Authentication**: Supports MongoDB authentication mechanisms

## Technical Specifications

### Environment Variables Required
```bash
MONGODB_PROTOCOL=mongodb+srv://
MONGODB_USERNAME=username
MONGODB_PASSWORD=password
MONGODB_HOST=cluster.mongodb.net
MONGODB_DB_NAME=database_name
```

### Connection Configuration
```typescript
{
  autoIndex: true,           // Automatically build indexes
  autoCreate: true,          // Automatically create collections
  authSource: 'admin',       // Authentication database
  connectTimeoutMS: 10000,   // Connection timeout
  socketTimeoutMS: 10000,    // Socket timeout
  minPoolSize: 10,           // Minimum connections
  maxPoolSize: 20,           // Maximum connections
}
```

### Schema Requirements
```typescript
// Required methods for all schemas
class ExampleSchema extends RemoBaseSchema {
  static getModelInjectName(): string { /* implementation */ }
  static getCollectionName(): string { /* implementation */ }
  static getSchema(): RemoBaseGetSchemaReturnType { /* implementation */ }
}
```

### Type Definitions
```typescript
export type RemoBaseGetSchemaReturnType = {
  schema: Schema;
  options?: SchemaOptions<any> | ResolveSchemaOptions<any>;
  discriminators?: RemoBaseSchema[];
};
```

## Reconstruction Guidelines

### 1. File Structure Recreation
```bash
mkdir -p src/mongo-database/utils/validators/
touch src/mongo-database/mongo-providers.module.ts
touch src/mongo-database/mongodb.module.ts
touch src/mongo-database/utils/validators/schema-property-validators.ts
```

### 2. Module Implementation Order
1. **Base Schema Setup**: Ensure RemoBaseSchema exists
2. **Validators Implementation**: Create custom validators first
3. **MongoDB Module**: Implement core module with dynamic loading
4. **Provider Module**: Create global provider registration
5. **Integration Testing**: Verify schema discovery and model creation

### 3. Environment Setup
```bash
# MongoDB connection configuration
export MONGODB_PROTOCOL="mongodb+srv://"
export MONGODB_USERNAME="your_username"
export MONGODB_PASSWORD="your_password"
export MONGODB_HOST="your_cluster.mongodb.net"
export MONGODB_DB_NAME="your_database"
```

### 4. Schema Development Pattern
```typescript
// Example schema implementation
export class ExampleSchema extends RemoBaseSchema {
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () => ExampleSchema.name.toLowerCase() + 's';
  
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const schema = new Schema({
      // Schema definition
    }, { timestamps: true });
    
    return { schema };
  };
}
```

## Usage Patterns

### Service Injection Example
```typescript
@Injectable()
export class ExampleService {
  constructor(
    @Inject(ExampleSchema.getModelInjectName())
    private exampleModel: Model<ExampleDocument>,
  ) {}
  
  async create(data: CreateExampleDto): Promise<ExampleDocument> {
    const example = new this.exampleModel(data);
    return example.save();
  }
  
  async findAll(): Promise<ExampleDocument[]> {
    return this.exampleModel.find().exec();
  }
}
```

### Module Configuration Example
```typescript
// In app.module.ts
@Module({
  imports: [
    MongodbModule.forRootAsync(
      ['/path/to/**/*.schema.ts'], // Schema glob pattern
      {
        authSource: 'admin',
        // Additional options
      }
    ),
    MongoProvidersModule,
  ],
})
export class AppModule {}
```

### Schema with Discriminators Example
```typescript
export class BaseDocumentSchema extends RemoBaseSchema {
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const schema = new Schema({
      type: String,
      // Common fields
    }, { 
      timestamps: true,
      discriminatorKey: 'type'
    });
    
    return { 
      schema, 
      options: { discriminatorKey: 'type' },
      discriminators: [TextDocumentSchema, ImageDocumentSchema]
    };
  };
}
```

## Critical Infrastructure Notes

As a P0 critical infrastructure component, this module:

- **Enables Document Storage**: Essential for announcements, documents, and file metadata
- **Supports Scalable Architecture**: Handles large document collections efficiently
- **Provides Data Integrity**: Custom validators ensure data quality
- **Enables Rapid Development**: Dynamic schema loading supports agile development
- **Maintains Performance**: Optimized connection pooling and timeout management

The MongoDB module is foundational to the dual-database architecture and any changes must be carefully coordinated with schema definitions and consuming services.

## Performance Considerations

### 1. Connection Management
- **Pool Size**: Optimized for typical load (10-20 connections)
- **Timeout Configuration**: Balanced for responsiveness and reliability
- **Connection Reuse**: Efficient connection sharing across requests
- **Error Handling**: Proper cleanup and recovery mechanisms

### 2. Schema Optimization
- **Index Management**: autoIndex enables automatic index creation
- **Dynamic Loading**: One-time schema discovery at startup
- **Model Caching**: Singleton pattern prevents duplicate model creation
- **Memory Management**: Efficient provider registration

### 3. Query Optimization
- **Discriminator Efficiency**: Optimized inheritance pattern queries
- **Validation Performance**: Efficient custom validators
- **Transaction Support**: Proper session management for transactions
- **Error Handling**: Comprehensive error management for reliability

## Security Considerations

### 1. Authentication and Authorization
- **Environment Variables**: Secure credential management
- **Connection Security**: Encrypted connections via MongoDB Atlas
- **Database Authentication**: Proper authSource configuration
- **Access Control**: MongoDB role-based access control

### 2. Data Validation
- **Input Validation**: Custom validators prevent malicious data
- **Schema Validation**: Mongoose schema validation at ODM level
- **Type Safety**: Strong typing prevents injection attacks
- **Error Messages**: Safe error messages without data exposure

### 3. Connection Security
- **TLS/SSL**: Encrypted connections to MongoDB
- **Network Security**: Proper firewall and network configuration
- **Credential Management**: Secure environment variable handling
- **Audit Logging**: MongoDB audit capabilities for compliance