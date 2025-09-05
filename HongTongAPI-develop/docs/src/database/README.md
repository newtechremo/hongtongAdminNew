# Database Module - Complete Documentation

## Overview

The Database module is the **P0 critical infrastructure** component that provides MySQL database connectivity and configuration for the HongTong API system. This module implements TypeORM-based database integration with sophisticated migration management and connection pooling.

## Component Purpose

- **Primary Function**: MySQL database connectivity and configuration management
- **Secondary Function**: Resource-specific migration DataSource configurations 
- **Integration Role**: Global database provider for all business modules
- **Architecture Position**: Core infrastructure layer providing data persistence

## Technical Architecture

### Core Module Structure

```typescript
@Global()
@Module({
  providers: [...databaseProviders, ...entitiesProviders],
  exports: [...databaseProviders, ...entitiesProviders],
})
export class DatabaseModule {}
```

The module follows NestJS Global Module pattern:
- **Global Scope**: Available to all modules without explicit import
- **Provider Pattern**: Uses factory providers for DataSource initialization
- **Entity Integration**: Automatically includes all TypeORM entities via `entitiesProviders`

### Database Configuration Architecture

#### Primary Configuration (`database.config.ts`)

```typescript
const config: DataSourceOptions = {
  type: 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: process.env.NODE_ENV === Environment.Local,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  poolSize: 20,
  maxQueryExecutionTime: 1000 * 15,
  timezone: '+00:00',
  legacySpatialSupport: false,
};
```

**Key Configuration Features:**
- **MySQL 8.0+ Optimization**: `legacySpatialSupport: false` for modern spatial functions
- **Connection Pooling**: 20 connections for high concurrency
- **Query Timeout**: 15-second maximum execution time
- **UTC Timezone**: Standardized time handling
- **Auto-synchronization**: Only in local development environment
- **Entity Discovery**: Automatic scanning of `*.entity.{ts,js}` files

#### Migration-Specific DataSources

The system implements **resource-segregated migration management** with dedicated DataSource configurations:

1. **Job Titles Migration** (`database-migration-job-title.datasource.ts`)
   - Migration Pattern: `*job-title.migration{.ts,.js}`
   - Table: `job_title_migrations`

2. **Risk Categories Migration** (`database-migration-risk-category.datasource.ts`)
   - Migration Pattern: `*risk-category.migration{.ts,.js}`
   - Table: `risk_category_migrations`

3. **Safety Education Migration** (`database-migration-safety-education-meta-data.datasource.ts`)
   - Migration Pattern: `*safety-education-meta-data.migration{.ts,.js}`
   - Table: `safety_education_meta_data_migrations`

4. **Subscribe Plans Migration** (`database-migration-subscribe-plan.datasource.ts`)
   - Migration Pattern: `*subscribe-plan.migration{.ts,.js}`
   - Table: `subscribe_plan_migrations`

5. **Teams Migration** (`database-migration-team.datasource.ts`)
   - Migration Pattern: `*team.migration{.ts,.js}`
   - Table: `team_migrations`

6. **ERD Generation** (`database-for-erd.datasource.ts`)
   - Dedicated DataSource for Entity Relationship Diagram generation
   - Same configuration as primary but separate instance

## Dependencies

### Internal Dependencies

- **Constants**: `DATA_SOURCE` from `../constants/ProvideConstants`
- **Configuration**: Environment validation from `../utils/EnvValidator`
- **Entity Providers**: All TypeORM entities via `../group-providers/entities.providers`

### External Dependencies

- **TypeORM**: `DataSource`, `DataSourceOptions` for database abstraction
- **dotenv**: Environment variable loading for database credentials
- **NestJS**: `@Global()`, `@Module()` decorators for module definition

### Environment Dependencies

Required environment variables:
- `NODE_ENV`: Environment type (Local, Development, Production)
- `DB_HOST`: MySQL server hostname
- `DB_PORT`: MySQL server port (default: 3306)
- `DB_USERNAME`: Database user credentials
- `DB_PASSWORD`: Database password
- `DB_DATABASE`: Target database name

## Core Implementation Details

### DataSource Provider Factory

```typescript
export const databaseProviders = [
  {
    provide: DATA_SOURCE,
    useFactory: async () => {
      const dataSource = new DataSource(config);
      return dataSource.initialize();
    },
  },
];
```

**Implementation Features:**
- **Async Initialization**: DataSource connection established at startup
- **Factory Pattern**: Enables dependency injection throughout application
- **Single Instance**: Ensures consistent database connection across services
- **Error Handling**: Initialization failures will prevent application startup

### Migration Architecture Pattern

Each migration DataSource follows identical configuration with domain-specific overrides:

```typescript
const config: DataSourceOptions = {
  // ... base configuration
  migrations: [__dirname + '/../**/*{resource}.migration{.ts,.js}'],
  migrationsTableName: '{resource}_migrations',
};
export default new DataSource(config);
```

**Benefits:**
- **Isolation**: Each business domain manages its own migrations
- **Tracking**: Separate migration tables prevent conflicts
- **Selective Execution**: Can run migrations per resource
- **Version Control**: Independent migration versioning per domain

## Business Logic and Rules

### Connection Management Rules

1. **Pool Size Limit**: Maximum 20 concurrent connections
2. **Query Timeout**: 15-second execution limit for all queries
3. **Timezone Standardization**: All timestamps stored in UTC
4. **Environment Synchronization**: 
   - Local: `synchronize: true` (auto-schema updates)
   - Production: `synchronize: false` (migration-based schema updates)

### Migration Management Rules

1. **Resource Segregation**: Each business domain maintains separate migrations
2. **Naming Convention**: Migration files must match `*{resource}.migration{.ts,.js}`
3. **Table Isolation**: Each resource uses dedicated migration tracking table
4. **Pattern Consistency**: All migration DataSources use identical base configuration

### Spatial Data Handling

- **MySQL 8.0+ Compliance**: Uses `ST_AsText` instead of deprecated `AsText`
- **GeoSpatial Support**: Disabled legacy functions for modern MySQL compatibility
- **Performance Optimization**: Leverages MySQL 8.0 spatial indexing improvements

## Integration Points

### Application Integration

1. **Global Module**: Automatically available to all NestJS modules
2. **Service Injection**: Services inject DataSource via `DATA_SOURCE` token
3. **Repository Pattern**: TypeORM repositories use the configured DataSource
4. **Transaction Support**: Provides QueryRunner for transaction management

### External System Integration

1. **MySQL Database**: Primary relational data storage
2. **Migration Tools**: CLI tools use specific migration DataSources
3. **ERD Generation**: Dedicated DataSource for documentation generation
4. **Monitoring**: Connection pool metrics available for health checks

## Technical Specifications

### Performance Characteristics

- **Connection Pool**: 20 concurrent connections
- **Query Timeout**: 15,000ms maximum execution time
- **Memory Usage**: Optimized for TypeORM entity caching
- **Throughput**: Designed for high-concurrency web application workload

### Security Features

- **Environment Isolation**: Database credentials via environment variables
- **Connection Security**: MySQL 8.0 authentication support
- **Query Parameterization**: TypeORM provides SQL injection protection
- **Access Control**: Database-level user permissions

### Monitoring and Observability

- **Connection Health**: DataSource initialization status
- **Query Performance**: 15-second timeout threshold
- **Pool Utilization**: Connection count monitoring capability
- **Migration Status**: Per-resource migration tracking

## Error Handling

### Connection Failures

- **Startup Failure**: Application won't start if DataSource initialization fails
- **Runtime Errors**: TypeORM provides connection retry mechanisms
- **Timeout Handling**: Queries exceeding 15 seconds are terminated

### Migration Errors

- **Isolation**: Migration failures in one resource don't affect others
- **Rollback**: Each migration DataSource supports independent rollback
- **Validation**: Migration file pattern matching prevents execution errors

## Reconstruction Guidelines

### Complete Module Recreation

1. **Environment Setup**:
   ```bash
   # Required environment variables
   export NODE_ENV=development
   export DB_HOST=localhost
   export DB_PORT=3306
   export DB_USERNAME=root
   export DB_PASSWORD=password
   export DB_DATABASE=hongtong
   ```

2. **Core Module Structure**:
   ```typescript
   // database.module.ts
   @Global()
   @Module({
     providers: [...databaseProviders, ...entitiesProviders],
     exports: [...databaseProviders, ...entitiesProviders],
   })
   export class DatabaseModule {}
   ```

3. **Configuration Setup**:
   ```typescript
   // database.config.ts
   const config: DataSourceOptions = {
     type: 'mysql',
     host: process.env.DB_HOST,
     port: parseInt(process.env.DB_PORT, 10),
     username: process.env.DB_USERNAME,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_DATABASE,
     synchronize: process.env.NODE_ENV === 'local',
     entities: [__dirname + '/../**/*.entity{.ts,.js}'],
     poolSize: 20,
     maxQueryExecutionTime: 15000,
     timezone: '+00:00',
     legacySpatialSupport: false,
   };
   ```

4. **Provider Registration**:
   ```typescript
   // database.providers.ts
   export const databaseProviders = [
     {
       provide: DATA_SOURCE,
       useFactory: async () => {
         const dataSource = new DataSource(config);
         return dataSource.initialize();
       },
     },
   ];
   ```

### Migration DataSource Recreation

For each business domain requiring migrations:

```typescript
// database-migration-{resource}.datasource.ts
const config: DataSourceOptions = {
  // ... base configuration
  migrations: [__dirname + '/../**/*{resource}.migration{.ts,.js}'],
  migrationsTableName: '{resource}_migrations',
};
export default new DataSource(config);
```

### Integration Requirements

1. **Constants Definition**:
   - Ensure `DATA_SOURCE` constant is defined in `ProvideConstants`
   - Import path: `../constants/ProvideConstants`

2. **Entity Providers**:
   - Include `entitiesProviders` from `../group-providers/entities.providers`
   - Provides all TypeORM entities to the DataSource

3. **Environment Validation**:
   - Use `Environment` enum from `../utils/EnvValidator`
   - Validate required database environment variables

### Testing Considerations

1. **Test Database**: Use separate database for testing environment
2. **Migration Testing**: Test each migration DataSource independently
3. **Connection Testing**: Verify DataSource initialization in unit tests
4. **Performance Testing**: Monitor query execution times against 15-second limit

## Domain Context

In the context of the HongTong construction site management system:

- **Core Infrastructure**: Provides data persistence for all business domains
- **Multi-tenant Support**: Single database with organizational data separation
- **Audit Trail**: Migration tables provide schema change history
- **Performance Requirements**: Supports concurrent access from multiple construction sites
- **Data Integrity**: Ensures ACID compliance for critical business transactions

This database module serves as the foundation for all data operations in the construction site management system, supporting user management, attendance tracking, document management, safety compliance, and financial transactions.