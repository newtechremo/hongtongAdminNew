# Utils Module Documentation

## Overview
The utils module provides a comprehensive collection of utility functions, validators, and helper tools for the HongTong API system. It includes transaction management, authentication utilities, data validation, error handling, and specialized business logic helpers.

## Module Structure

### Core Utility Files
- **executeQueryWithTransaction.ts**: Database transaction management for MySQL and MongoDB
- **getSerializedErrorHandler.ts**: Centralized error handling and transformation
- **JWTUtil.ts**: JWT token generation, validation, and refresh utilities
- **PasswordUtil.ts**: Password encryption, hashing, and generation utilities
- **DateUtil.ts**: Date comparison and manipulation utilities
- **CoordinateUtil.ts**: Geographic coordinate processing and MySQL spatial data handling

### Business Logic Utilities
- **ManageRoleRestrictChecker.ts**: Role hierarchy and permission checking
- **EnumUtil.ts**: Enum manipulation and validation utilities
- **UUIDUtils.ts**: UUID generation and validation
- **StringUtil.ts**: String manipulation and formatting
- **PageNationUtils.ts**: Pagination helpers for API responses

### Data Processing Utilities
- **EncryptDecryptUtils.ts**: Encryption/decryption for sensitive data
- **MarkDownUtils.ts**: Markdown processing and conversion
- **calculateUtil.ts**: Mathematical and statistical calculations
- **fileNameConverter.ts**: File name standardization and conversion
- **mongo-document-to-json.ts**: MongoDB document serialization

### Specialized Utility Categories
- **csv-modify/**: CSV file processing and team data modification
- **findRelations/**: Database relation finding utilities (12 files)
- **validators/**: Custom validation decorators and functions (13 files)

## Technical Architecture

### Transaction Management System
```typescript
// MySQL transaction wrapper
export async function executeQueryWithTransaction<T extends BaseEntity>(
  dataSource: DataSource,
  task: IExecuteQueryWithTransactionTaskFunction<T>,
  errorThrower: IExecuteQueryWithTransactionErrorFormatFunction,
  isolationLevel?: IsolationLevel,
)

// MongoDB transaction wrapper
export async function executeOperationWithTransaction<T extends RemoBaseSchema>(
  task: IExecuteOperationWithTransactionTaskFunction<T>,
  errorThrower: IExecuteQueryWithTransactionErrorFormatFunction,
  options?: TransactionOptions,
)

// Dual database transaction (MySQL + MongoDB)
export async function executeQueryAndOperationWithTransaction<T extends BaseEntity>(
  dataSource: DataSource,
  task: IExecuteQueryAndOperationWithTransactionTaskFunction<T>,
  errorThrower: IExecuteQueryWithTransactionErrorFormatFunction,
  isolationLevel?: IsolationLevel,
  options?: TransactionOptions,
)
```

### JWT Token Management
```typescript
// Token creation with options
export const createJsonWebToken = (
  payload: any,
  options: TTokenOptions,
): string

// Token refresh with expiration handling
export const refreshJWT = async (
  accessToken: string,
  refreshToken: JwtPayload,
): Promise<{ newAccessToken }>

// Token validation with graceful error handling
export const verifyJWTIgnoreExpired = (
  accessToken: string, 
  secret: string
)
```

### Password Security System
```typescript
// Password encryption with configurable salt rounds
export const encryptPassword = async (
  password: string,
  saltRoundCount = 14,
): Promise<string>

// Secure password comparison
export const comparePassword = async (
  password: string, 
  hashedPassword: string
): Promise<boolean>

// Random password generation with complexity options
export const generateRandomPassword = async (options: {
  minLength: number;
  minUppercase: number;
  minLowercase: number;
  minNumbers: number;
  minSymbols: number;
}): Promise<GenerateRandomPasswordReturnType>
```

### Error Handling Framework
```typescript
// MySQL error transformation
export const MYSQLErrorHandler = (
  e: Error | any,
  mode: MYSQL_ERROR_HANDLER_MODE = 'throw',
) => {
  // Handles specific MySQL error codes:
  // - MYSQL_DUPLICATED_ERROR_NO → ConflictException
  // - MYSQL_LOCKED_ERROR_NO → BadRequestException
  // - MYSQL_CAN_NOT_NULL_ERROR_NO → BadRequestException
  // - Default → InternalServerErrorException
}

// Centralized error serialization
export const getSerializedErrorHandler = (logger: RemoLogger) => {
  return (e: Error | HttpException | any) => {
    // Logs error and transforms to appropriate HTTP exception
    // Handles MySQL, MongoDB, and generic errors
  }
}
```

## Implementation Details

### Geographic Coordinate Processing
```typescript
// MySQL POINT format conversion
export const transFormMYSQLPointToPointDto = (
  mySQLPointString: string,
): PointBaseDto

export const transFormPointDtoToMYSQLPoint = (
  pointDto: PointBaseDto,
): string

// TypeORM value transformer for coordinate data
export class MYSQLColumnCoordinatesPointTransformer implements ValueTransformer {
  to(pointBaseDto?: PointBaseDto): string | null
  from(wkt?: string): PointBaseDto | null
}
```

### Custom Validation System
The validators directory contains specialized validation decorators:
- **IsHongTongPassword**: Validates passwords as either 6-digit numeric or strong password
- **IsBusinessRegistrationNumber**: Validates Korean business registration numbers
- **IsCustomerIdentityNumber**: Validates Korean resident registration numbers
- **IsCardExpirationYear**: Validates credit card expiration years
- **IsLocaleMobile**: Validates Korean mobile phone numbers

### Database Relation Finders
The findRelations directory provides standardized entity lookup utilities:
- **find-user.ts**: User entity retrieval with security filtering
- **find-contractor.ts**: Contractor entity with permission context
- **find-tong-place.ts**: TongPlace entity with attendance context
- **find-document.ts**: Document entity with approval workflow
- **find-team.ts**: Team entity with member relationships

Each finder follows the pattern:
```typescript
export const findEntity = async (
  entityUUID: string,
  repository: Repository<Entity>,
  queryRunner?: QueryRunner,
): Promise<Entity>
```

## Business Logic Integration

### Role-Based Access Control
```typescript
// Role hierarchy validation
export const ManageRoleRestrictChecker = {
  canManageRole: (managerRole: TRole, targetRole: TRole) => boolean,
  getRoleHierarchy: () => TRole[],
  validateRolePermission: (userRole: TRole, requiredRole: TRole) => boolean
}
```

### Date and Time Utilities
```typescript
// Enhanced date comparison functions
export const isBeforeOrEqual = (date: Date, dateToCompare: Date): boolean
export const isAfterOrEqual = (date: Date, dateToCompare: Date): boolean
```

### Query Builder Enhancements
```typescript
// TypeORM query builder helpers
export const generateAddSelectTasksForTypeORM = (
  args: Array<generateAddSelectTasksForTypeORMParam>,
)

export function addSelectWithPreparedAddSelectTasks<T>(
  qb: SelectQueryBuilder<T>,
  tasks: SelectTask[],
): SelectQueryBuilder<T>
```

## Core Dependencies

### External Dependencies
- **bcrypt**: Password hashing and comparison
- **jsonwebtoken**: JWT token operations
- **class-validator**: DTO validation framework
- **class-transformer**: Object transformation
- **typeorm**: Database ORM operations
- **mongoose**: MongoDB ODM operations
- **date-fns**: Date manipulation utilities

### Internal Dependencies
- **../base/**: Base entity and schema classes
- **../constants/**: Error constants and configuration
- **../enums/**: System-wide enumerations
- **../handler/**: Business domain entities and DTOs
- **../logger/**: Logging system integration

## Integration Points

### Transaction Management
- Used by all service layers for database operations
- Supports both MySQL and MongoDB transactions
- Provides rollback capabilities for complex operations
- Integrates with error handling framework

### Authentication Flow
- JWT utilities used by authentication guards
- Password utilities used by user management
- Token refresh integrated with API endpoints
- Error handling for authentication failures

### Data Validation
- Custom validators used in DTO classes
- Business rule validation in service layers
- Geographic data validation for location features
- Input sanitization and transformation

### Error Handling
- Centralized error transformation across all modules
- Consistent error response formatting
- Logging integration for debugging
- Environment-specific error handling

## Technical Specifications

### Performance Optimizations
- **Connection Pooling**: Efficient database connection management
- **Transaction Isolation**: Configurable isolation levels
- **Caching**: Password hash caching where appropriate
- **Lazy Loading**: Deferred entity loading in finders

### Security Features
- **Password Hashing**: bcrypt with configurable salt rounds
- **JWT Security**: Secure token generation and validation
- **Input Validation**: Comprehensive input sanitization
- **SQL Injection Prevention**: Parameterized queries

### Error Handling Strategy
- **Typed Exceptions**: Specific exception types for different scenarios
- **Error Logging**: Structured logging with context
- **User-Friendly Messages**: Sanitized error messages for clients
- **Debug Information**: Detailed error context for development

## Usage Examples

### Database Transactions
```typescript
// Single database transaction
const result = await executeQueryWithTransaction(
  dataSource,
  async (queryRunner) => {
    return await someService.performDatabaseOperation(queryRunner);
  },
  getSerializedErrorHandler(logger),
);

// Dual database transaction
const result = await executeQueryAndOperationWithTransaction(
  dataSource,
  async (queryRunner, session) => {
    await mysqlOperation(queryRunner);
    await mongoOperation(session);
  },
  getSerializedErrorHandler(logger),
);
```

### JWT Operations
```typescript
// Create access token
const accessToken = createJsonWebToken(payload, {
  subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
  expiresIn: AccessTokenExpiresInEnum.ACCESS_TOKEN
});

// Refresh token
const { newAccessToken } = await refreshJWT(expiredToken, refreshToken);
```

### Password Operations
```typescript
// Encrypt password
const hashedPassword = await encryptPassword(plainPassword);

// Verify password
const isValid = await comparePassword(plainPassword, hashedPassword);

// Generate random password
const { password, encryptedPassword } = await generateRandomPassword({
  minLength: 12,
  minUppercase: 1,
  minLowercase: 1,
  minNumbers: 1,
  minSymbols: 1
});
```

### Custom Validation
```typescript
// In DTO classes
export class CreateUserDto {
  @IsHongTongPassword()
  password: string;

  @IsBusinessRegistrationNumber()
  businessNumber: string;

  @IsLocaleMobile()
  phone: string;
}
```

## Reconstruction Guidelines

### Adding New Utilities
1. Create new utility file in appropriate subdirectory
2. Follow existing naming conventions (PascalCase for classes, camelCase for functions)
3. Add comprehensive JSDoc documentation
4. Include unit tests in corresponding .spec.ts file
5. Update this documentation with new utility descriptions

### Extending Transaction Management
1. Add new transaction type to interfaces
2. Implement transaction wrapper following existing patterns
3. Add error handling for new transaction scenarios
4. Test with both MySQL and MongoDB operations

### Adding Custom Validators
1. Create validator file in validators/ directory
2. Implement both function and decorator versions
3. Add comprehensive test coverage
4. Document validation rules and use cases
5. Export from main validators index

### Enhancing Error Handling
1. Add new error types to constants
2. Update MYSQLErrorHandler for new MySQL error codes
3. Add MongoDB error handling patterns
4. Ensure consistent error message formatting
5. Update error logging integration

### Performance Optimization
1. Profile utility functions for bottlenecks
2. Implement caching where appropriate
3. Optimize database query patterns
4. Consider async/await patterns for better performance
5. Monitor memory usage for large data operations

This utils module provides the foundational utilities that enable robust, secure, and efficient operation of the HongTong API system across all business domains and technical layers.