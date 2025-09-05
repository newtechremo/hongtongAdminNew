# Schedule Queue Utils Documentation

## Component Overview

**Path**: `./src/handler/scehdule-queue/utils`  
**Type**: Utility Folder  
**Priority**: P2 (Supporting Functionality)  
**File Count**: 1 file

### Purpose
Queue job options generator utilities for TongPlace and Contractor initialization processes in the BullMQ system.

## Technical Architecture

### Structure
```
utils/
└── generate-options.ts     # Job option generation utilities
```

### Dependencies

#### Internal Dependencies
- `../../contractors/entities/contractor.entity` - Contractor entity
- `../../tong-places/entities/tong-place.entity` - TongPlace entity
- `../initialization.processor` - Initialization types and interfaces
- `../../../utils/StringUtil` - String generation utilities
- `../../../utils/UUIDUtils` - UUID generation utilities

#### External Dependencies
- BullMQ job system (implicit)

## Core Implementation

### Main Functions

#### `generateTongPlaceInitializationOption`
**Location**: `generate-options.ts:16`

```typescript
export const generateTongPlaceInitializationOption = (
  resource: TongPlace,
  initializationType: keyof typeof InitializationTypeEnum,
)
```

**Parameters**:
- `resource: TongPlace` - TongPlace entity to initialize
- `initializationType: keyof typeof InitializationTypeEnum` - Type of initialization

**Returns**:
```typescript
{
  jobName: string,
  jobId: string,
  jobData: InitializationJobDataType,
  jobOptions: object
}
```

**Job Configuration**:
- **removeOnComplete**: Keep completed jobs for 1 day or up to 1000 jobs
- **removeOnFail**: Keep failed jobs for 30 days or up to 1000 jobs
- **jobId**: Generated using `generateTongPlaceInitializationJobId`
- **jobName**: Generated using `generateTongPLaceInitializationJobName`

#### `generateContractorInitializationOption`
**Location**: `generate-options.ts:55`

```typescript
export const generateContractorInitializationOption = (
  resource: Contractor,
  initializationType: keyof typeof InitializationTypeEnum,
)
```

**Parameters**:
- `resource: Contractor` - Contractor entity to initialize
- `initializationType: keyof typeof InitializationTypeEnum` - Type of initialization

**Returns**: Same structure as TongPlace function

**Job Configuration**: Identical to TongPlace configuration

## Business Logic

### Job Options Structure

Both functions generate standardized job options with:

1. **Job Retention Policy**:
   - Successful jobs: 24 hours or 1000 jobs maximum
   - Failed jobs: 30 days or 1000 jobs maximum

2. **Job Data Structure**:
   - TongPlace: `{ tongPlaceInitParam: { tongPlace: resource }, initializationType }`
   - Contractor: `{ contractorInitParam: { contractor: resource }, initializationType }`

3. **Unique Job Identification**:
   - JobId generated using UUID utilities
   - JobName generated using string utilities
   - Both include resource and initialization type for uniqueness

### Initialization Types
Referenced from `InitializationTypeEnum` in the initialization processor, supporting various initialization scenarios.

## Integration Points

### Queue System Integration
- Designed for BullMQ job queue system
- Provides standardized job options for consistent queue behavior
- Supports job deduplication through unique job IDs

### Utility Dependencies
- **StringUtil**: For human-readable job names
- **UUIDUtils**: For unique job identification
- **InitializationProcessor**: For type definitions and data structures

### Entity Integration
- **TongPlace Entity**: Workplace initialization jobs
- **Contractor Entity**: Individual contractor initialization jobs

## Technical Specifications

### Job Option Schema
```typescript
interface JobOptions {
  jobId: string;              // Unique identifier
  removeOnComplete: {
    age: number;              // Retention time in seconds
    count: number;            // Maximum job count
  };
  removeOnFail: {
    age: number;              // Retention time in seconds
    count: number;            // Maximum job count
  };
}
```

### Job Data Schema
```typescript
interface InitializationJobDataType {
  tongPlaceInitParam?: {
    tongPlace: TongPlace;
  };
  contractorInitParam?: {
    contractor: Contractor;
  };
  initializationType: keyof typeof InitializationTypeEnum;
}
```

## Usage Patterns

### TongPlace Initialization
```typescript
const tongPlaceOptions = generateTongPlaceInitializationOption(
  tongPlaceEntity,
  'INITIALIZATION_TYPE'
);

// Use with BullMQ
await queue.add(
  tongPlaceOptions.jobName,
  tongPlaceOptions.jobData,
  tongPlaceOptions.jobOptions
);
```

### Contractor Initialization
```typescript
const contractorOptions = generateContractorInitializationOption(
  contractorEntity,
  'INITIALIZATION_TYPE'
);

// Use with BullMQ
await queue.add(
  contractorOptions.jobName,
  contractorOptions.jobData,
  contractorOptions.jobOptions
);
```

## Performance Considerations

### Job Retention Strategy
- **Completed Jobs**: Short retention (1 day) to prevent storage bloat
- **Failed Jobs**: Longer retention (30 days) for debugging and analysis
- **Count Limits**: Maximum 1000 jobs per category to prevent memory issues

### Job Deduplication
- Unique job IDs prevent duplicate initialization jobs
- Based on resource UUID and initialization type
- Ensures idempotent initialization processes

## Error Handling

### Input Validation
- Relies on TypeScript type system for parameter validation
- Assumes valid TongPlace/Contractor entities
- Requires valid InitializationTypeEnum values

### Job Failure Management
- Failed jobs retained for 30 days for analysis
- Count limit prevents unbounded growth
- Supports manual retry through queue management

## Maintenance Guidelines

### Configuration Updates
- Job retention policies can be adjusted by modifying the age/count values
- Consider system storage capacity when changing retention settings
- Monitor queue performance with different retention policies

### Extension Points
- Add new initialization types by extending InitializationTypeEnum
- Create additional resource-specific option generators following same pattern
- Implement custom job options for specific use cases

## Dependencies on System Components

### Required Services
- **BullMQ**: Job queue system
- **StringUtil**: Job name generation
- **UUIDUtils**: Job ID generation
- **InitializationProcessor**: Type definitions

### Entity Dependencies
- **TongPlace**: Workplace entity
- **Contractor**: Individual contractor entity

## Reconstruction Guidelines

### File Recreation
1. Create `generate-options.ts` with two main functions
2. Import required entities and utilities
3. Implement standardized job option generation
4. Configure retention policies for completed and failed jobs
5. Ensure unique job identification through UUID and string utilities

### Testing Considerations
- Test job option generation with various initialization types
- Verify job ID uniqueness across different resources
- Validate job data structure consistency
- Test retention policy configurations

### Integration Testing
- Verify integration with BullMQ queue system
- Test job name and ID generation utilities
- Validate initialization processor compatibility
- Ensure proper entity serialization in job data

---

**System Context**: This utility is part of the Schedule Queue system, providing standardized job configuration for TongPlace and Contractor initialization processes in the current workplace management platform.