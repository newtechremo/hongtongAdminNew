# Test Infrastructure Documentation

## Overview
The `test` directory contains end-to-end (E2E) testing infrastructure and specialized test utilities for the HongTong (현장통) construction site management system. This directory provides centralized testing configuration and database setup utilities for comprehensive system testing.

## Purpose
This folder provides essential testing infrastructure for:
- End-to-end API testing with Jest and Supertest
- Database integration testing with dual database setup (MySQL + MongoDB)
- Test environment configuration and setup
- Specialized testing utilities for complex business scenarios

## Technical Architecture

### Directory Structure
```
test/
├── announcement-mylist-migration.spec.ts  # Migration-specific test
├── app.e2e-spec.ts                        # Basic E2E application test
├── createTestUser.spec.ts                 # User creation test utilities
├── jest-e2e.json                          # E2E Jest configuration
└── setupJest.ts                           # Global test setup and teardown
```

### File Analysis

#### Core Test Files
- **app.e2e-spec.ts** (Priority: P1)
  - Basic end-to-end test for application health
  - Tests root endpoint (`/`) for "Hello World!" response
  - Uses NestJS testing module with full application context
  - Demonstrates minimal E2E test pattern

- **setupJest.ts** (Priority: P1)
  - Global test setup and teardown configuration
  - Manages dual database connections (MySQL + MongoDB)
  - Implements proper resource cleanup after tests
  - Provides test isolation and environment consistency

#### Specialized Test Files
- **announcement-mylist-migration.spec.ts** (Priority: P2)
  - Migration-specific test for announcement features
  - Tests data migration scenarios
  - Validates business logic changes

- **createTestUser.spec.ts** (Priority: P2)
  - User creation test utilities
  - Provides reusable test data generation
  - Supports test user management

#### Configuration Files
- **jest-e2e.json** (Priority: P3)
  - Jest configuration for E2E tests
  - TypeScript transformation settings
  - Test file pattern matching (`.e2e-spec.ts$`)

## Dependencies

### Testing Framework Dependencies
- **Jest**: v29.3.1 - Primary testing framework
- **Supertest**: v6.3.3 - HTTP assertion library
- **@nestjs/testing**: v9.2.1 - NestJS testing utilities
- **ts-jest**: v29.0.3 - TypeScript transformation

### Database Dependencies
- **TypeORM**: MySQL database testing
- **Mongoose**: MongoDB database testing
- **Test Database Utils**: Custom testing utilities from `src/utils/TestUtil`

### Application Dependencies
- **NestJS Core**: Full application context for integration tests
- **GlobalConfigModule**: Environment configuration for tests
- **AppModule**: Main application module under test

## Core Implementation Details

### Test Setup Pattern
```typescript
// Global setup for all tests
beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [GlobalConfigModule, getDynamicDBSyncModuleForTest()],
  }).compile();
  
  // Initialize and cleanup database connections
  const datasource = module.get<DataSource>(DataSource);
  await datasource.destroy();
  await module.close();
});

// Global teardown
afterAll(async () => {
  jest.clearAllMocks();
  await mongoose.disconnect();
});
```

### E2E Test Pattern
```typescript
// Standard E2E test structure
describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
});
```

### Database Testing Strategy
- **Dual Database Setup**: Both MySQL and MongoDB configured for tests
- **Transaction Isolation**: Each test runs in isolated environment
- **Dynamic Module Loading**: Test-specific database configuration
- **Proper Cleanup**: All connections properly closed after tests

## Business Logic and Rules

### Test Environment Rules
- **Isolation**: Each test runs in clean environment
- **Consistency**: Standardized setup across all test files
- **Performance**: Optimized for 10-minute test timeout
- **Reliability**: Comprehensive cleanup prevents test interference

### Data Management Rules
- **Test Data**: Temporary test data cleaned up after each test
- **Schema Sync**: Database schema synchronized for each test run
- **Migration Testing**: Special handling for data migration scenarios
- **User Management**: Test user creation and cleanup utilities

### Configuration Rules
- **Environment Variables**: Test-specific environment configuration
- **Module Loading**: Dynamic module loading for test scenarios
- **Timeout Management**: Extended timeouts for complex integration tests
- **Mock Management**: Proper mock cleanup between tests

## Integration Points

### Backend Integration
- **Full Application Context**: Tests run against complete NestJS application
- **All Modules**: Every business module included in test scope
- **Real Database**: Tests use actual database connections
- **Authentication**: Tests can simulate authenticated requests

### Database Integration
- **MySQL Integration**: TypeORM-based testing with real MySQL database
- **MongoDB Integration**: Mongoose-based testing with real MongoDB
- **Test Utilities**: Custom utilities for database setup and teardown
- **Data Seeding**: Utilities for creating test data

### External Service Integration
- **Mocked Services**: External services mocked for testing
- **API Testing**: Full REST API testing capabilities
- **WebSocket Testing**: Support for WebSocket integration tests
- **Payment Testing**: Payment service testing with mock providers

## Technical Specifications

### Jest Configuration
```json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": ".",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": {
    "^.+\\.(t|j)s$": "ts-jest"
  }
}
```

### Test Execution
- **Test Pattern**: `*.e2e-spec.ts` files
- **Environment**: Node.js environment
- **Transformation**: TypeScript to JavaScript via ts-jest
- **Timeout**: 600 seconds (10 minutes) for integration tests

### Performance Characteristics
- **Startup Time**: Database initialization overhead
- **Memory Usage**: Full application context in memory
- **Concurrent Execution**: Tests run sequentially for database safety
- **Resource Cleanup**: Comprehensive cleanup after each test

## Reconstruction Guidelines

### Development Environment Setup
1. **Database Setup**: Ensure test MySQL and MongoDB instances
2. **Environment Configuration**: Set up test environment variables
3. **Dependency Installation**: Install all testing dependencies
4. **Test Database**: Create isolated test database schemas

### Test Development Best Practices
1. **Test Isolation**: Each test should be independent
2. **Resource Cleanup**: Always clean up created resources
3. **Meaningful Assertions**: Use descriptive test expectations
4. **Error Handling**: Proper error handling in test setup

### Database Testing Guidelines
1. **Transaction Management**: Use transactions for test isolation
2. **Data Seeding**: Create minimal test data for each test
3. **Schema Management**: Keep test schemas in sync with production
4. **Performance**: Optimize database operations for test speed

### Maintenance Procedures
1. **Test Updates**: Keep tests updated with application changes
2. **Database Maintenance**: Regular cleanup of test databases
3. **Configuration Updates**: Update test configuration as needed
4. **Performance Monitoring**: Monitor test execution times

## Configuration Requirements

### Environment Variables
- Test database connection strings
- Test API keys and tokens
- Test service endpoints
- Debug and logging levels

### Database Configuration
- **MySQL Test Database**: Separate from production
- **MongoDB Test Database**: Isolated test collections
- **Connection Pooling**: Optimized for test scenarios
- **Schema Synchronization**: Automatic schema updates

### Jest Configuration
- **Test Timeout**: 600 seconds (10 minutes)
- **Module Resolution**: TypeScript module resolution
- **Test Environment**: Node.js testing environment
- **Setup Files**: Global setup and teardown

## Testing Patterns

### Integration Test Pattern
```typescript
describe('Feature (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeEach(async () => {
    // Setup application and database
  });

  afterEach(async () => {
    // Cleanup resources
  });

  it('should perform business operation', async () => {
    // Test implementation
  });
});
```

### Database Test Pattern
```typescript
describe('Database Operations', () => {
  beforeAll(async () => {
    // Initialize database connection
  });

  afterAll(async () => {
    // Close database connections
  });

  it('should handle data operations', async () => {
    // Database test implementation
  });
});
```

### Error Handling Pattern
```typescript
describe('Error Scenarios', () => {
  it('should handle invalid input', async () => {
    return request(app.getHttpServer())
      .post('/api/endpoint')
      .send(invalidData)
      .expect(400);
  });
});
```

## Monitoring and Debugging

### Test Execution Monitoring
- **Test Results**: Comprehensive test result reporting
- **Coverage Reports**: Code coverage analysis
- **Performance Metrics**: Test execution time tracking
- **Failure Analysis**: Detailed failure reporting

### Database Monitoring
- **Connection Health**: Database connection monitoring
- **Query Performance**: Database query optimization
- **Resource Usage**: Memory and CPU usage tracking
- **Data Integrity**: Test data validation

This documentation provides a comprehensive overview of the test infrastructure, emphasizing its role in ensuring system reliability and maintainability through comprehensive end-to-end testing capabilities.