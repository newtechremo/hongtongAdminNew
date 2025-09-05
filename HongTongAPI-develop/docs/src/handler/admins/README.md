# Admins Module Documentation

## Component Overview

**Path**: `./src/handler/admins`  
**Type**: Business Domain Module  
**Priority**: P1 (Core Business Functionality)  
**File Count**: 11 files across 4 subdirectories

The Admins module provides back-office administration capabilities for the HongTong construction site management platform. This module serves as the administrative control center, offering specialized functionality for system oversight, analytics, user management, and bulk data operations that are separate from regular user operations.

## Purpose and Business Context

In the HongTong construction management ecosystem, the Admins module serves as the **administrative backbone** that enables:

- **Analytics and Monitoring**: Comprehensive user activity analytics through Google Analytics integration
- **System Configuration**: Management of system-wide settings and construction type hierarchies
- **Data Administration**: Bulk operations for efficient data management via Excel uploads
- **Contractor Oversight**: Administrative control over contractor business registration and permissions
- **User Monitoring**: Tracking active users across daily, monthly, and yearly periods
- **Risk Management**: Administration of construction type and risk category relationships

This module is essential for platform governance, providing the tools needed for effective system administration and business intelligence.

## Technical Architecture

### Module Structure
```
admins/
├── dto/                                # Data Transfer Objects (3 files)
│   ├── admins.dto.ts                  # Analytics and user monitoring DTOs
│   ├── update-contractor.dto.ts       # Contractor management DTOs
│   └── upsert-construction-types.dto.ts # Construction type management DTOs
├── response/                           # API Response Types (2 files)
│   ├── admins.success.response.ts     # Analytics response types
│   └── insert-construction-types.success.response.ts # Construction type responses
├── templates/                          # Excel Templates (1 file)
│   └── admin-construction-type-test.xlsx # Construction type template
├── admins.controller.ts               # REST API endpoints
├── admins.module.ts                   # NestJS module configuration
├── admins.service.ts                  # Business logic implementation
└── [test files]                      # Test coverage
```

### Dependencies

#### Internal Dependencies
- `../users` - User entity and authentication
- `../contractors` - Contractor management integration
- `../tong-places` - Construction site management
- `../risk-categories` - Risk assessment and categorization
- `../../aws` - S3 file storage integration
- `../../redis` - Caching and session management
- `../../constants` - System-wide constants
- `../../guard` - Administrative authentication guards

#### External Dependencies
- `@nestjs/common` - NestJS core functionality
- `googleapis` - Google Analytics API integration
- `exceljs` - Excel file processing
- `typeorm` - Database operations with transaction support
- `class-validator` - DTO validation
- `multer` - File upload handling

## Core Implementation Details

### Administrative Authentication

The module uses enhanced security mechanisms specific to administrators:

```typescript
// Admin-specific guards
@UseGuards(HealthStatusCheckGuard, JWTBackOfficeAdminGuard)

// Role verification
// User entity must have: isAdmin: true, adminRole: ADMIN | SALES_MANAGER
```

### Analytics System

**File**: `dto/admins.dto.ts`  
**Purpose**: Comprehensive user activity monitoring

#### Analytics DTOs

1. **Daily Active Users (DAU)**
   ```typescript
   export class DAUQueryDto {
     @IsDateString()
     date: string;          // Single day query
   }
   
   export class DAUPeriodDto {
     @IsDateString()
     startDate: string;     // Period start
     
     @IsDateString()
     endDate: string;       // Period end
   }
   ```

2. **Monthly Active Users (MAU)**
   ```typescript
   export class MAUQueryDto {
     @Min(1)
     @Max(12)
     month: number;         // Target month
     
     @Min(2020)
     year: number;          // Target year
   }
   ```

3. **Yearly Active Users (YAU)**
   ```typescript
   export class YAUQueryDto {
     @Min(2020)
     year: number;          // Target year
   }
   ```

#### Google Analytics Integration
- Direct integration with Google Analytics API
- Real-time user activity monitoring
- Period-based analytics for business intelligence
- Comprehensive response validation

### Contractor Management System

**File**: `dto/update-contractor.dto.ts`  
**Purpose**: Administrative control over contractor data

#### Business Registration Management
```typescript
export class ReplaceContractorBusinessRegisterNumberImgParamsDto {
  @IsUUID(4)
  contractorUUID: string;    // Target contractor
}

export class ReplaceContractorBusinessRegisterNumberImgBodyDto {
  @IsNotEmpty()
  businessRegisterNumberImg: string;  // Updated registration image
}
```

This enables admins to update contractor business registration documents for compliance and verification purposes.

### Construction Type Administration

**File**: `dto/upsert-construction-types.dto.ts`  
**Purpose**: Bulk management of construction type hierarchies

#### Excel-Based Bulk Operations
```typescript
export class InsertConstructionTypesFromExcelDto {
  @ApiProperty({
    description: '건설업 종류 엑셀 파일',
    type: 'string',
    format: 'binary',
  })
  file: Express.Multer.File;
}
```

**Specialized Implementations**:
- `InsertConstructionTypesFromExcelToContractorDto` - Contractor-specific construction types
- `InsertConstructionTypesFromExcelToTongPlaceDto` - Construction site-specific types

### Response Architecture

**Directory**: `response/`  
**Pattern**: Comprehensive analytics and operation result responses

#### Analytics Responses

1. **DAU Response Types**
   ```typescript
   export class DAUOneDaySuccessResponse {
     date: string;
     count: number;         // Active users for single day
   }
   
   export class DAUSuccessResponse {
     startDate: string;
     endDate: string;
     data: DAUOneDaySuccessResponse[];  // Daily breakdown
   }
   ```

2. **MAU/YAU Response Types**
   ```typescript
   export class MAUSuccessResponse {
     month: number;
     year: number;
     count: number;         // Monthly active users
   }
   
   export class YAUSuccessResponse {
     year: number;
     count: number;         // Yearly active users
   }
   ```

#### System Overview Responses
```typescript
export class GetAllUsersSuccessResponse {
  allUsersCount: number;              // Total registered users
}

export class GetUniqueActiveUserSuccessResponse {
  startDate: string;
  endDate: string;
  count: number;                      // Unique active users in period
}
```

### Excel Template System

**File**: `templates/admin-construction-type-test.xlsx`  
**Purpose**: Standardized template for construction type management

#### Template Structure
- **Major Categories**: High-level construction classifications
- **Sub Categories**: Detailed construction type breakdowns
- **Risk Factor Categories**: Associated risk factors for each type
- **Counter Measures**: Safety and risk mitigation strategies

This enables efficient bulk management of construction type hierarchies across the platform.

## Business Logic and Rules

### Administrative Access Control
- **Admin Flag Requirement**: User must have `isAdmin: true` in database
- **Role-Based Operations**: Different capabilities for `ADMIN` vs `SALES_MANAGER` roles
- **Enhanced Security**: Uses `JWTBackOfficeAdminGuard` for all operations

### Analytics Business Rules
- **Real-Time Monitoring**: Live integration with Google Analytics API
- **Period Flexibility**: Support for daily, monthly, and yearly analytics
- **Data Validation**: Comprehensive validation of analytics API responses
- **Historical Analysis**: Support for multi-period comparisons

### Construction Type Management
- **Hierarchical Structure**: Support for multi-level construction type taxonomies
- **Risk Integration**: Automatic association with risk assessment categories
- **Bulk Operations**: Efficient processing of large construction type datasets
- **Entity Association**: Support for both contractor and TongPlace construction types

### Data Integrity Rules
- **Transaction Management**: All bulk operations use database transactions
- **Validation**: Comprehensive input validation for all operations
- **Error Handling**: Proper error handling for failed operations
- **Audit Trail**: Logging of all administrative operations

## Integration Points with Other Components

### User Management Integration
- **Shared Authentication**: Uses same JWT infrastructure as users module
- **Enhanced Guards**: Administrative guard checks `isAdmin` flag
- **User Analytics**: Monitors activity of all platform users
- **Account Management**: Administrative oversight of user accounts

### Construction Site Integration
- **TongPlace Management**: Administrative control over construction sites
- **Construction Type Assignment**: Bulk assignment of construction types to sites
- **Risk Assessment**: Integration with site-specific risk management

### Contractor Integration
- **Business Registration**: Administrative control over contractor documentation
- **Construction Type Management**: Bulk assignment of construction types to contractors
- **Permission Oversight**: Administrative modification of contractor permissions

### Risk Management Integration
- **Risk Category Association**: Links construction types with risk assessments
- **Safety Protocol Management**: Administration of safety measures by construction type
- **Compliance Monitoring**: Oversight of risk assessment compliance

### External Service Integration
- **Google Analytics**: Real-time user activity monitoring
- **AWS S3**: File storage for business registration documents and templates
- **Excel Processing**: Advanced Excel file parsing and processing capabilities

## Technical Specifications

### API Endpoints
- **Analytics**: `/api/v1/admins/analytics/*` - User activity monitoring
- **Contractor Management**: `/api/v1/admins/contractors/*` - Contractor administration
- **Construction Types**: `/api/v1/admins/construction-types/*` - Bulk type management
- **System Overview**: `/api/v1/admins/users/*` - User count and overview

### Authentication Requirements
- **Admin JWT Token**: Valid JWT with admin privileges
- **Role Verification**: Database check for `isAdmin: true`
- **Guard Integration**: `JWTBackOfficeAdminGuard` protection on all endpoints

### File Processing Capabilities
- **Excel Upload**: Support for .xlsx file uploads
- **Template Validation**: Validation against predefined Excel templates
- **Bulk Processing**: Efficient processing of large datasets
- **Error Reporting**: Detailed error reporting for failed operations

## Development Guidelines

### Adding New Admin Operations
1. **Create DTO**: Define input validation with appropriate admin-level constraints
2. **Update Service**: Implement business logic with proper transaction management
3. **Add Response Type**: Define structured API response
4. **Implement Controller**: Add endpoint with `JWTBackOfficeAdminGuard`
5. **Update Tests**: Comprehensive test coverage including edge cases

### Security Considerations
- Always use `JWTBackOfficeAdminGuard` for admin endpoints
- Validate admin privileges at both guard and service levels
- Implement proper audit logging for administrative operations
- Use transactions for operations affecting multiple entities

### Analytics Integration
- Follow Google Analytics API rate limiting guidelines
- Implement proper error handling for API failures
- Cache analytics results where appropriate
- Provide meaningful error messages for analytics failures

### Excel Processing Best Practices
- Validate Excel structure before processing
- Use transactions for bulk operations
- Provide detailed error reporting for failed rows
- Implement progress tracking for large files

## Reconstruction Guidelines

### Implementation Priority Order
1. **Core Module Structure**: Basic module, controller, and service setup
2. **Authentication System**: Admin guard integration
3. **Analytics System**: Google Analytics integration and basic metrics
4. **Contractor Management**: Administrative contractor operations
5. **Construction Type System**: Excel processing and bulk operations
6. **Advanced Analytics**: Complex period-based analytics
7. **Template Management**: Excel template system

### Critical Dependencies
1. **Admin Authentication**: `JWTBackOfficeAdminGuard` implementation
2. **Google Analytics**: Google APIs client configuration
3. **Excel Processing**: ExcelJS library integration
4. **Transaction Support**: Database transaction configuration
5. **File Upload**: Multer configuration for Excel files

### Configuration Requirements
- **Google Analytics API**: Service account credentials and project configuration
- **Admin Roles**: Proper enum definitions for admin roles
- **File Upload Limits**: Appropriate limits for Excel file uploads
- **Database Permissions**: Transaction capabilities for bulk operations

### Data Migration Considerations
- **Admin User Setup**: Ensure existing users can be promoted to admin status
- **Construction Type Data**: Migration of existing construction type hierarchies
- **Analytics History**: Historical analytics data preservation
- **Permission Migration**: Proper admin permission setup

This Admins module represents a sophisticated administrative control system that provides the oversight capabilities necessary for managing a complex construction industry platform. Its integration with analytics, bulk data management, and enhanced security makes it essential for platform governance and business intelligence operations.