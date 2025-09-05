# CSV Modify Utilities Documentation

## Overview
The `src/utils/csv-modify` directory contains specialized utility test files for data migration and modification operations within the HongTong API system. This P3 priority module provides tools for handling CSV-based data transformations and database cleanup operations.

## Purpose
This module contains test utilities for:
- CSV data processing and migration
- Database data format transformations
- Team structure modifications
- Attendance data cleanup operations

## Files

### csv-modify.spec.ts
**Location**: `src/utils/csv-modify/csv-modify.spec.ts`
**Purpose**: Test utilities for CSV data processing and attendance data migration
**Size**: 521 lines

#### Core Functionality

1. **Attendance Data Migration**
   - Converts date/timestamp formats in attendance data
   - Processes CSV files for attendance counts and attendance records
   - Handles timezone conversions (UTC to local time)
   - Supports batch processing of CSV files

2. **Data Format Transformation**
   - Converts string dates to Date objects
   - Handles NULL value processing
   - Processes numeric data type conversions
   - Applies timezone adjustments (UTC+0 to UTC-9)

#### Key Test Cases

**Test: `attendance count`**
- Processes attendance count CSV files
- Converts date formats from string to timestamp
- Handles three entity types: contractor, partner_company, tong_place
- Performs bulk database operations

**Test: `attendance`**
- Processes attendance record CSV files
- Converts attendance and leave work times
- Handles user, job title, and team relationships
- Supports three attendance types: contractor, partner_company, tong_place

#### Data Processing Logic

```typescript
// Date format conversion example
item.createdAt = item.createdAt.replaceAll('"', '') !== '0000-00-00 00:00:00.000000'
  ? new Date(item.createdAt.replaceAll('"', ''))
  : new Date(item.targetDayUTC);

// Timezone adjustment
item.targetDayUTC = new Date(moment(item.createdAt).startOf('day').toDate());
item.targetDay = addHours(
  new Date(moment(item.createdAt).startOf('day').toDate()),
  -9
);
```

### team-modify.spec.ts
**Location**: `src/utils/csv-modify/team-modify.spec.ts`
**Purpose**: Test utilities for team structure modifications and cleanup
**Size**: 479 lines

#### Core Functionality

1. **Team Structure Cleanup**
   - Removes contractor teams except for "근로자" (worker) and "안전팀" (safety team)
   - Updates attendance records to use default worker team
   - Modifies permission records to align with new team structure

2. **Database Relationship Updates**
   - Updates contractor attendance records
   - Updates partner company attendance records
   - Updates TongPlace attendance records
   - Updates permission and permission profile records

#### Key Test Case

**Test: `contractor team delete (근로자, 안전팀 제외)`**
- Identifies and removes non-essential contractor teams
- Updates attendance records to use "근로자" team
- Updates permission records to maintain data integrity
- Performs transactional operations to ensure consistency

#### Business Logic

```typescript
// Team filtering logic
const contractorTeamFilter = contractorTeam.filter(
  (item) => item.team.name !== '안전팀' && item.team.name !== '근로자'
);

// Attendance record updates
await queryRunner.manager.update<TongPlaceAttendance>(
  TongPlaceAttendance,
  { uuid: tongPlaceAttendanceContractorFilter[v].uuid },
  { team: tongPlaceAttendanceContractorTeamList[v].team }
);
```

## Dependencies

### Internal Dependencies
- **Constants**: `src/constants/ProvideConstants` - Repository injection tokens
- **Entities**: Multiple entity imports from handler modules
- **Providers**: Group providers for database connections
- **Modules**: DatabaseModule, MongodbModule, RemoLoggerModule
- **Utils**: `findRelations` utilities, transaction utilities

### External Dependencies
- **NestJS Testing**: `@nestjs/testing` for test module setup
- **TypeORM**: Database operations and repository management
- **Date Libraries**: `date-fns`, `moment-timezone` for date processing
- **File System**: `fs`, `path` for file operations
- **Jest**: Testing framework

## Technical Architecture

### Data Migration Pattern
1. **CSV File Reading**: Parse CSV files with custom delimiter handling
2. **Data Transformation**: Convert string data to appropriate types
3. **Database Operations**: Batch insert/update operations
4. **Relationship Management**: Handle entity relationships during migration

### Test Structure Pattern
- **Module Setup**: Create testing module with all required providers
- **Repository Injection**: Get repository instances for database operations
- **Transaction Management**: Use transaction utilities for data consistency
- **Cleanup**: Proper teardown of database connections

## Usage Examples

### CSV Data Processing
```typescript
// CSV parsing pattern
const rows = file.split('\n');
let results = [];
let columnTitle = [];

for (const i in rows) {
  const row = rows[i];
  const data = row.split(',');
  
  if (i === '0') {
    columnTitle = data;
  } else {
    let row_data = {};
    for (const index in columnTitle) {
      const title = columnTitle[index];
      row_data[title] = data[index];
    }
    results.push(row_data);
  }
}
```

### Database Transaction Pattern
```typescript
const result = await executeQueryWithTransaction(
  dataSource,
  async (queryRunner) => {
    // Perform database operations
    return await queryRunner.manager.save(EntityClass, data);
  },
  getSerializedErrorHandler(logger)
);
```

## Integration Points

### Connected Modules
1. **Database Module** (`src/database/`)
   - Provides database connection and transaction support
   - TypeORM configuration and repository management

2. **Handler Modules** (`src/handler/*/`)
   - Entities for attendances, permissions, teams
   - Business logic for data validation

3. **Utils Module** (`src/utils/`)
   - `findRelations` utilities for entity lookups
   - Transaction and error handling utilities

4. **Logger Module** (`src/logger/`)
   - Structured logging for migration operations
   - Error reporting and debugging

## Business Logic

### Data Migration Operations
- **Historical Data Cleanup**: Removes obsolete team structures
- **Format Standardization**: Converts legacy date formats
- **Relationship Integrity**: Maintains foreign key relationships
- **Performance Optimization**: Batch operations for large datasets

### Team Management
- **Team Consolidation**: Reduces team complexity to essential teams
- **Permission Alignment**: Ensures permissions match simplified team structure
- **Attendance Consistency**: Updates attendance records to use standard teams

## Technical Specifications

### File Structure
```
src/utils/csv-modify/
├── csv-modify.spec.ts    (521 lines)
└── team-modify.spec.ts   (479 lines)
```

### Code Characteristics
- **Lines of Code**: 1,000+ total
- **Complexity**: High (database operations, file processing)
- **Test Coverage**: Comprehensive integration tests
- **Dependencies**: 20+ internal/external dependencies

### Performance Considerations
- **Batch Processing**: Processes large CSV files efficiently
- **Transaction Management**: Ensures data consistency
- **Memory Usage**: Handles large datasets with streaming
- **Connection Pooling**: Optimizes database connections

## Development Guidelines

### Running Migration Tests
1. Ensure test database is available
2. Configure environment variables for test database
3. Run tests with extended timeout (10 minutes)
4. Verify data integrity after migration

### Adding New Migrations
1. Follow existing test structure pattern
2. Use transaction utilities for consistency
3. Implement proper error handling
4. Add comprehensive logging for debugging

## Security Considerations

### Data Protection
- **Transaction Isolation**: Prevents data corruption
- **Rollback Capability**: Ensures data can be restored
- **Audit Logging**: Tracks migration operations
- **Access Control**: Restricts migration operations to authorized users

### Testing Safety
- **Separate Test Database**: Prevents production data modification
- **Data Backup**: Ensures recovery capabilities
- **Validation Checks**: Verifies data integrity post-migration

## Reconstruction Guidelines

### Prerequisites
1. Set up test database with appropriate schema
2. Configure TypeORM connections for testing
3. Ensure CSV files are properly formatted
4. Verify all required entities and providers are available

### Recreation Steps
1. Create test module with all necessary providers
2. Set up repository injections for required entities
3. Implement CSV parsing logic with proper error handling
4. Add transaction management for database operations
5. Include comprehensive logging and error reporting

### Testing Migration Scripts
1. Prepare test CSV files with known data
2. Run migration tests in isolated environment
3. Verify data transformation accuracy
4. Check database consistency after operations

## Related Documentation
- [Database Module](../../database/README.md)
- [Utils Module](../README.md)
- [System Architecture](../../../0.%20SYSTEM_ARCHITECTURE.md)
- [Patterns Guide](../../../2.%20PATTERNS.md)

---

*This documentation covers the CSV modify utilities within the HongTong API system. These utilities provide essential data migration and cleanup capabilities for maintaining system data integrity.*