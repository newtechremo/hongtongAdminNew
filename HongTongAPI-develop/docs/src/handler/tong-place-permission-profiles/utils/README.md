# TongPlace Permission Profiles Utils Module

## Component Overview

This module provides utility functions for the TongPlace permission profiles domain, focusing on search condition building and file management operations. As a P1 priority component, it handles core business functionality for TongPlace permission management and file sharing.

## Technical Architecture

### Module Structure
```
utils/
├── searchTongPlacePermissionByKeywordConditionBuilder.ts    # Query condition builders
└── tong-place-permission-profile-files-create.ts          # File creation utilities
```

### Dependencies

#### Internal Dependencies
- `../../../settings/QuotaManager` - Permission state type definitions
- `../../users/enum/user-state.enum` - User state enumeration
- `../../files/dto/create-file.dto` - File creation DTOs
- `../../files/enum/file.enum` - File type enumerations
- `../../files/files.service` - File management service
- `../entities/tong-place-permission-profile.entity` - Core entity
- `../../file-share-tong-place-permission-profiles/` - File sharing service

#### External Dependencies
- `typeorm` - Database query operators (Equal, LessThanOrEqual, Like)
- `date-fns` - Date manipulation utilities (addDays, addYears)
- `@nestjs/config` - Configuration service
- `../../../aws/multerStorageService` - AWS S3 file upload

## Core Implementation Details

### 1. SearchTongPlacePermissionByKeywordConditionBuilder Class

**Purpose**: Builds TypeORM WHERE conditions for TongPlace permission queries with keyword filtering.

#### Key Methods:
- `setTongPlaceCondition(tongPlaceUUID: string)` - Filters by specific TongPlace
- `setContractorCondition(contractorUUID: string)` - Filters by contractor (nullifies partner company)
- `setPartnerCompanyCondition(partnerCompanyUUID: string)` - Filters by partner company
- `setPermissionStateCondition(state: PermissionStateType)` - Filters by permission state
- `setKeywordFilterCondition(keyword: string)` - Applies LIKE search on name field
- `build()` - Returns constructed WHERE condition object

#### Implementation Pattern:
```typescript
// Builder pattern with fluent interface
const builder = new SearchTongPlacePermissionByKeywordConditionBuilder();
builder.setTongPlaceCondition(tongPlaceUUID)
       .setKeywordFilterCondition(keyword)
       .build();
```

### 2. SearchWorkerTongPlacePermissionByKeywordConditionBuilder Class

**Purpose**: Enhanced search builder for worker-specific TongPlace permissions with additional filtering capabilities.

#### Extended Features:
- **User State Filtering**: `setUserStateCondition(userState: UserStateType)`
- **Health Conditions**: `setUnderlyingDiseasesCondition(underlyingDiseases: boolean)`
- **Age-based Filtering**: `setElderlyCondition(elderly: boolean)` - filters for 65+ years old
- **Job Title Filtering**: `setJobTitleCondition(jobTitleUUID: string)`
- **Multi-field Keyword Search**: Searches both name and phone fields

#### Elderly Filter Implementation:
```typescript
setElderlyCondition(elderly: boolean) {
  if (elderly === true) {
    this.where['birthDay'] = LessThanOrEqual(addYears(new Date(), -65));
  }
}
```

### 3. createTongPlacePermissionProfileOtherFile Function

**Purpose**: Handles bulk file upload and association with TongPlace permission profiles.

#### Parameters:
- `otherFiles: Express.Multer.File[]` - Original files to upload
- `otherFile_thumbnails: Express.Multer.File[]` - Corresponding thumbnail files
- `userUUID: string` - User performing the upload
- Multiple service dependencies for file and S3 operations

#### Implementation Flow:
1. **File Preparation**: Creates upload parameters for original and thumbnail files
2. **S3 Upload**: Parallel upload to private S3 bucket with user-specific prefixes
3. **Database Creation**: Creates File entities with URLs and metadata
4. **Association**: Links files to TongPlace permission profile via FileShare entities

#### File Processing Logic:
```typescript
// Creates upload parameter pairs (original + thumbnail)
const url_set = Array.from({ length: otherFiles.length }, (k, v) => {
  const uploadOriginalParam = new UploadSingleFileParamsDto({
    bucket: configService.get('S3BUCKET_PRIVATE'),
    file: otherFiles[v],
    prefix: USER_PREFIX,
    resourceUUID: userUUID,
  });
  // Matches thumbnail by filename pattern
  const thumbnailFile = otherFile_thumbnails.filter((item) =>
    item.originalname.includes(`${uploadOriginalParam.file.originalname.split('.')[0]}`)
  );
  return { url, thumbnail_url, name };
});
```

## Business Logic and Rules

### Permission Search Rules
1. **Mutual Exclusivity**: Contractor and Partner Company conditions are mutually exclusive
2. **Keyword Flexibility**: Supports partial name matching for both basic and worker searches
3. **Age Calculation**: Elderly filter uses current date minus 65 years
4. **State Management**: Integrates with quota manager permission states

### File Management Rules
1. **Private Storage**: All files uploaded to private S3 bucket
2. **Thumbnail Matching**: Thumbnails matched by filename prefix pattern
3. **User Attribution**: All files associated with uploader UUID
4. **Transaction Support**: Optional QueryRunner support for transactional operations
5. **File Type Classification**: Files marked as `TONG_PLACE_OTHER_FILE` type

## Integration Points

### Database Integration
- **TypeORM Query Building**: Constructs complex WHERE conditions
- **Transaction Support**: Integrates with QueryRunner for ACID operations
- **Entity Relationships**: Links TongPlacePermissionProfile, File, and FileShare entities

### AWS S3 Integration
- **Private Bucket Storage**: Secure file storage with access controls
- **User-based Prefixes**: Organized file structure by user UUID
- **Parallel Uploads**: Efficient batch file processing

### Service Layer Integration
- **FilesService**: Creates file metadata records
- **FileShareTongPlacePermissionProfilesService**: Manages file associations
- **MulterService**: Handles S3 upload operations

## Technical Specifications

### Performance Characteristics
- **Parallel Processing**: File uploads and database operations run concurrently
- **Memory Efficient**: Streams file processing without loading all into memory
- **Query Optimization**: Uses TypeORM operators for efficient database queries

### Error Handling
- **Promise.all Usage**: Fail-fast behavior for batch operations
- **Filename Decoding**: Handles URI-encoded filenames with `decodeURI()`
- **Optional Parameters**: Graceful handling of missing thumbnails and query runners

### Security Features
- **Private Bucket Access**: Files not publicly accessible
- **User-based Isolation**: Files organized by user UUID prefix
- **Permission Validation**: Integrates with permission state management

## Reconstruction Guidelines

### Adding New Search Conditions
1. Add setter method to appropriate builder class
2. Follow naming pattern: `set{ConditionName}Condition(param)`
3. Use appropriate TypeORM operators (Equal, Like, LessThanOrEqual)
4. Test with existing build() method

### Extending File Upload Support
1. Add new file type to FILE_ENUM
2. Update createTongPlacePermissionProfileOtherFile parameters
3. Ensure thumbnail matching logic supports new file types
4. Update S3 bucket and prefix configuration

### Performance Optimization
1. Consider database indexing for new search fields
2. Implement file size limits and validation
3. Add progress tracking for large batch uploads
4. Consider chunked processing for very large file sets

## Domain Context

Within the TongPlace permission management system, this utilities module serves as:
- **Query Optimization Layer**: Provides efficient database query construction
- **File Processing Pipeline**: Handles secure file upload and association
- **Search Enhancement**: Enables complex filtering for permission management
- **Integration Bridge**: Connects multiple services in a cohesive workflow

The module follows established patterns from PATTERNS.md and uses terminology consistent with TERMS.md, particularly around TongPlace, permission profiles, and file management concepts.