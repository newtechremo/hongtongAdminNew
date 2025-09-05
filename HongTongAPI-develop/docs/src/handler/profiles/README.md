# Profiles Module Documentation

## Overview

The `profiles` module manages comprehensive user profiles within the 현장통 (HongTong) system. This module serves as the central repository for detailed personal information, health data, emergency contacts, professional credentials, and digital signatures for all system users. It handles both basic profile information and specialized data required for construction workplace management and safety compliance.

## Technical Architecture

### Module Structure
```
profiles/
├── profiles.module.ts                 # NestJS module definition
├── profiles.controller.ts             # REST API endpoints (100+ lines)
├── profiles.service.ts                # Business logic layer (extensive)
├── profiles.provider.ts               # Database repository provider
├── profiles.controller.spec.ts        # Controller test suite
├── profiles.service.spec.ts           # Service test suite
├── entities/
│   ├── profile.entity.ts             # TypeORM entity (249 lines)
│   └── profile.interface.ts          # TypeScript interfaces
├── dto/
│   ├── profile-initialize.dto.ts     # Profile initialization DTO
│   ├── update-profile.dto.ts         # Profile update DTO
│   ├── signature-initialize.dto.ts   # Digital signature DTO
│   └── file-share-other-tong-place.dto.ts  # File sharing DTO
├── enum/
│   └── profile.enum.ts               # Profile-specific enumerations
├── constants/
│   ├── profile.default-select.ts     # Default query selections
│   └── profile.relation-select.ts    # Relational query selections
├── responses/
│   └── profile.success.response.ts   # API response types
└── utils/
    ├── profile-files-create.ts       # File creation utilities
    ├── profile-utils.spec.ts         # Utility test suite
    └── update-profile-param-check.ts # Update validation utilities
```

### Database Architecture

#### Entity Definition (`Profile`)
```typescript
@Entity()
export class Profile extends RemoBaseParanoidEntity implements IProfile {
  // Core Identity Information
  @Column({ nullable: false })
  phone: string;                       // Primary contact phone number

  @Column({ nullable: false, default: 'ko-KR' })
  locale: string;                      // Localization setting

  @Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name?: string;                       // Full name

  @Column({ nullable: true })
  birthDay?: Date;                     // Date of birth

  @Column({ nullable: true })
  gender?: GENDER_ENUM;                // Gender classification

  @Column({ nullable: true })
  nationality?: string;                // Nationality/citizenship

  // Address Information
  @Column({ nullable: true })
  address?: string;                    // Primary address

  @Column({ nullable: true })
  addressDetail?: string;              // Detailed address

  // Professional Information
  @Column({ nullable: true })
  representativeIndustry?: string;     // Primary industry/field

  @Column({ nullable: true })
  career?: number;                     // Years of experience

  @Column({ nullable: true, default: true })
  careerDisclosureStatus?: boolean;    // Career information visibility

  // Emergency Contact Information
  @Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  emergencyContactName?: string;       // Emergency contact name

  @Column({ nullable: true })
  emergencyContactGender?: GENDER_ENUM; // Emergency contact gender

  @Column({ nullable: true })
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM; // Relationship

  @Column({ nullable: true })
  emergencyContactPhone?: string;      // Emergency contact phone

  @Column({ nullable: true })
  emergencyContactLocale?: string;     // Emergency contact locale

  // Health and Safety Information
  @Column({ nullable: true })
  bloodType?: BLOOD_TYPE_ENUM;         // Blood type classification

  @Column({ nullable: true })
  dailySmoking?: DAILY_SMOKING_ENUM;   // Daily smoking habits

  @Column({ nullable: true })
  weeklyDrinking?: WEEKLY_DRINKING_ENUM; // Weekly drinking frequency

  @Column({ nullable: true })
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM; // Alcohol consumption per session

  @Column({ nullable: true })
  highestBloodPressure?: number;       // Systolic blood pressure

  @Column({ nullable: true })
  lowestBloodPressure?: number;        // Diastolic blood pressure

  @Column({ nullable: true, default: false })
  underlyingDiseases?: boolean;        // Underlying medical conditions

  // Digital Assets
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  profileImg?: string;                 // Profile image URL

  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  profileImg_thumbnail?: string;       // Profile image thumbnail

  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  signature?: string;                  // Digital signature URL

  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  signature_thumbnail?: string;        // Digital signature thumbnail

  // Relationships
  @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  owner: User;                         // Associated user account

  @OneToMany(() => ApprovalItem, (approvalItem) => approvalItem.profile)
  approvalItemList: ApprovalItem[];    // Associated approval items

  @OneToMany(() => File, (file) => file.profile)
  fileList: File[];                    // Personal document files
}
```

#### Inheritance and Relationships
- **RemoBaseParanoidEntity** → Provides UUID, timestamps, and soft delete functionality
- **One-to-One with User** → Each profile belongs to exactly one user account
- **One-to-Many with ApprovalItem** → Profiles can have multiple approval items
- **One-to-Many with File** → Profiles can have multiple personal documents

### Enumeration System

#### Health and Lifestyle Enums
```typescript
// Blood Type Classification
export enum BLOOD_TYPE_ENUM {
  'A' = 0,
  'B' = 1,
  'AB' = 2,
  'O' = 3,
}

// Smoking Habits Classification
export enum DAILY_SMOKING_ENUM {
  '비흡연' = 0,           // Non-smoker
  '반갑 이하' = 1,         // Less than half pack
  '한갑 이하' = 2,         // Less than one pack
  '2갑 이상' = 3,          // Two or more packs
}

// Drinking Frequency Classification
export enum WEEKLY_DRINKING_ENUM {
  '마시지 않음' = 0,       // Does not drink
  '주 1~2회' = 1,         // 1-2 times per week
  '주 3~5회' = 2,         // 3-5 times per week
  '매일' = 3,             // Daily
}

// Alcohol Consumption per Session
export enum ONE_TIME_ALCOHOL_DRINK_ENUM {
  '마시지 않음' = 0,       // Does not drink
  '반 병' = 1,            // Half bottle
  '1병' = 2,              // One bottle
  '2병 이상' = 3,          // Two or more bottles
}

// Emergency Contact Relationship
export enum EMERGENCY_CONTACT_RELATION_ENUM {
  '본인(나)' = 0,          // Self
  '배우자' = 1,            // Spouse
  '딸' = 2,               // Daughter
  '아들' = 3,             // Son
  '어머니' = 4,            // Mother
  '아버지' = 5,            // Father
  '할머니' = 6,            // Grandmother
  '할아버지' = 7,          // Grandfather
  '친척' = 8,             // Relative
  '지인' = 9,             // Acquaintance
}
```

### Data Transfer Objects (DTOs)

#### Profile Initialization DTO
```typescript
export class ProfileInitializeDto {
  phone: string;                       // Required contact phone
  locale: ValidatorJS.MobilePhoneLocale; // Required locale setting
  name: string;                        // Required full name
  birthDay: Date;                      // Required birth date
  gender: GENDER_ENUM;                 // Required gender
  nationality: string;                 // Required nationality
  linkUser?: boolean;                  // Optional link user flag
}
```

#### Profile Update DTO
```typescript
export class UpdateProfileDto {
  // Basic Information (All Optional)
  name?: string;                       // Name updates
  birthDay?: Date;                     // Birth date updates
  gender?: GENDER_ENUM;                // Gender updates
  nationality?: string;                // Nationality updates
  address?: string;                    // Address updates
  addressDetail?: string;              // Address detail updates
  representativeIndustry?: string;     // Industry updates
  career?: number;                     // Career years updates
  careerDisclosureStatus?: boolean;    // Career visibility updates

  // Emergency Contact Information
  emergencyContactName?: string;       // Emergency contact name
  emergencyContactGender?: GENDER_ENUM; // Emergency contact gender
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM; // Relationship
  emergencyContactPhone?: string;      // Emergency contact phone
  emergencyContactLocale?: string;     // Emergency contact locale

  // Health Information
  bloodType?: BLOOD_TYPE_ENUM;         // Blood type
  dailySmoking?: DAILY_SMOKING_ENUM;   // Smoking habits
  weeklyDrinking?: WEEKLY_DRINKING_ENUM; // Drinking frequency
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM; // Alcohol per session
  highestBloodPressure?: number;       // Systolic pressure
  lowestBloodPressure?: number;        // Diastolic pressure
  underlyingDiseases?: boolean;        // Medical conditions

  // Account Integration
  user?: CreateAccountDto;             // Associated user account data
  tongPlaceUUIDs?: string[];           // Associated workplace UUIDs
  tongPlaceFileShareUUIDs?: string[];  // File sharing workplace UUIDs
}
```

#### Digital Signature DTO
```typescript
export class SignatureInitializeDto {
  // Signature management for digital document signing
  signature?: string;                  // Digital signature data
  signature_thumbnail?: string;        // Signature thumbnail
}
```

### Business Logic Layer

#### Core Service Methods (`ProfilesService`)

**User and Profile Management**
```typescript
// Enhanced user search with profile context
async findUser(params: FindUserDto, queryRunner?: QueryRunner): Promise<User>
// Validates user existence and state, throws appropriate exceptions

// User search with keyword filtering
async searchUserList(params: SearchUserListByKeyWordDto, queryRunner?: QueryRunner)
// Supports phone and name search with pagination

// Profile-specific user search
async searchContractorsList(params: SearchUserListByKeyWordDto, queryRunner?: QueryRunner)
// Searches users with contractor context and profile information
```

**File and Document Management**
```typescript
// Profile image management
async updateProfileImage(files, userUUID: string, queryRunner?: QueryRunner)
// Handles profile image upload, thumbnail generation, and URL storage

// Digital signature management
async updateSignature(files, userUUID: string, queryRunner?: QueryRunner)
// Manages digital signature upload and processing

// Document file management
async updateOtherFiles(files, userUUID: string, queryRunner?: QueryRunner)
// Handles personal document uploads and file management

// File sharing across workplaces
async updateProfileFileShareOtherTongPlace(params: FileShareOtherTongPlaceDto, queryRunner?: QueryRunner)
// Manages file sharing permissions across multiple workplaces
```

**Profile Updates and Initialization**
```typescript
// Complete profile initialization
async profileInitialize(params: ProfileInitializeDto, userUUID: string, queryRunner?: QueryRunner)
// Sets up initial profile data for new users

// Profile information updates
async updateProfile(params: UpdateProfileDto, userUUID: string, queryRunner?: QueryRunner)
// Handles comprehensive profile updates with validation

// Profile deletion
async deleteProfile(userUUID: string, queryRunner?: QueryRunner)
// Performs cascading profile deletion with file cleanup
```

### API Response Types

#### Profile Success Response
```typescript
export class ProfileDefaultSuccessResponse extends BaseParanoidResponse {
  phone: string;                       // Contact phone
  locale: string;                      // Locale setting
  name: string;                        // Full name
  birthDay: Date;                      // Birth date
  gender: GENDER_ENUM;                 // Gender
  nationality?: string;                // Nationality
  address?: string;                    // Address
  addressDetail?: string;              // Detailed address
  representativeIndustry?: string;     // Industry
  career?: number;                     // Career years
  careerDisclosureStatus?: boolean;    // Career visibility

  // Emergency Contact
  emergencyContactName?: string;       // Emergency contact name
  emergencyContactGender?: GENDER_ENUM; // Emergency contact gender
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM; // Relationship
  emergencyContactPhone?: string;      // Emergency contact phone
  emergencyContactLocale?: string;     // Emergency contact locale

  // Health Information
  bloodType?: BLOOD_TYPE_ENUM;         // Blood type
  dailySmoking?: DAILY_SMOKING_ENUM;   // Smoking habits
  weeklyDrinking?: WEEKLY_DRINKING_ENUM; // Drinking frequency
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM; // Alcohol consumption
  highestBloodPressure?: number;       // Systolic pressure
  lowestBloodPressure?: number;        // Diastolic pressure
  underlyingDiseases?: boolean;        // Medical conditions

  // Digital Assets
  profileImg?: string;                 // Profile image URL
  profileImg_thumbnail?: string;       // Profile thumbnail URL
  signature?: string;                  // Digital signature URL
  signature_thumbnail?: string;        // Signature thumbnail URL
}

// Extended response with relationships
export class ProfileWithUserResponse extends ProfileDefaultSuccessResponse {
  owner?: UserDefaultSuccessResponse;  // Associated user
  fileList?: FileDefaultSuccessResponse[]; // Personal files
}

// Update-specific response
export class UpdateProfileSuccessResponse extends ProfileDefaultSuccessResponse {
  // Includes validation results and update confirmations
}
```

## Dependencies

### Internal Dependencies
- **RemoLoggerModule**: Comprehensive logging and audit trail
- **DatabaseModule**: MySQL/TypeORM database connectivity (implicit)
- **AwsModule**: S3 file storage for images and signatures
- **FilesModule**: Personal document management integration
- **UsersModule**: User account management and validation
- **PermissionModule**: Cross-module permission profile management
- **MulterService**: File upload and processing services

### External Dependencies
- **@nestjs/common**: Core NestJS framework
- **@nestjs/swagger**: API documentation and validation
- **@nestjs/platform-express**: Express platform integration for file uploads
- **TypeORM**: Database ORM and advanced querying
- **class-validator**: Comprehensive DTO validation
- **class-transformer**: Object transformation and serialization
- **multer**: File upload middleware
- **validator**: Phone number and locale validation

## Core Implementation Details

### File Management System
The profiles module integrates with AWS S3 for comprehensive file management:

```typescript
// File upload patterns
FILE_KEY_PROFILE_IMG               # Profile image original
FILE_KEY_PROFILE_THUMBNAIL_IMG     # Profile image thumbnail
FILE_KEY_SIGNATURE_IMG             # Digital signature original
FILE_KEY_SIGNATURE_THUMBNAIL_IMG   # Digital signature thumbnail
FILE_KEY_OTHER_FILES               # Personal documents
FILE_KEY_OTHER_FILE_THUMBNAILS     # Document thumbnails
```

### Health and Safety Compliance
The module supports construction industry safety requirements:
- **Blood Type**: Critical for emergency medical response
- **Medical Conditions**: Risk assessment for workplace safety
- **Emergency Contacts**: Required for safety protocols
- **Health Metrics**: Blood pressure monitoring for high-risk work

### Digital Signature System
Supports legal document signing workflows:
- **Original Signature Storage**: High-resolution signature images
- **Thumbnail Generation**: Optimized signatures for UI display
- **Signature Validation**: Ensures signature integrity and authenticity

### Multi-Workplace File Sharing
```typescript
// File sharing across multiple workplaces
async updateProfileFileShareOtherTongPlace(params: FileShareOtherTongPlaceDto)
// Enables cross-workplace document access for contractors
// Supports bulk file sharing operations
// Maintains access control and audit trails
```

### Profile Initialization Workflow
```typescript
// Complete profile setup for new users
async profileInitialize(params: ProfileInitializeDto, userUUID: string)
// 1. Validates user account status
// 2. Creates comprehensive profile record
// 3. Sets up default file permissions
// 4. Initializes emergency contact data
// 5. Establishes health baseline information
```

## Business Logic and Rules

### Profile Creation Rules
1. **User Association**: Each profile must be linked to a valid, active User entity
2. **Required Fields**: Phone, locale, name, birthDay, gender, and nationality are mandatory for initialization
3. **Data Validation**: All health and contact information must pass enum validation
4. **File Constraints**: Profile images and signatures must meet size and format requirements

### Profile Update Rules
1. **Incremental Updates**: All fields are optional in update operations
2. **File Management**: Image and signature updates trigger thumbnail regeneration
3. **Emergency Contact Validation**: Emergency contact phone numbers must include locale validation
4. **Health Data Integrity**: Blood pressure values must be within reasonable medical ranges

### Career Information Management
1. **Disclosure Control**: Users can control career information visibility
2. **Industry Classification**: Representative industry must align with system-defined categories
3. **Experience Validation**: Career years must be reasonable and age-appropriate

### File Sharing Rules
1. **Workplace Context**: File sharing operates within workplace permissions
2. **Access Control**: Shared files maintain original owner permissions
3. **Audit Trail**: All file sharing activities are logged and trackable

## Integration Points with Other Components

### User Management Integration
- **One-to-One Relationship**: Each profile belongs to exactly one user account
- **Cascade Operations**: Profile deletion cascades from user deletion
- **State Synchronization**: Profile updates may trigger user state changes

### File Management Integration
- **Personal Documents**: Profiles serve as the container for personal files
- **S3 Storage**: All profile assets are stored in AWS S3 with proper organization
- **Thumbnail Generation**: Automatic thumbnail creation for images and signatures

### Workplace Management Integration
- **Multi-Workplace Support**: Profiles can be associated with multiple workplaces
- **Permission Inheritance**: Profile permissions inherit from workplace settings
- **Cross-Workplace Sharing**: Documents can be shared across workplaces

### Approval Workflow Integration
- **Approval Items**: Profiles can have associated approval workflows
- **Document Approval**: Personal documents may require approval processes
- **Status Tracking**: Approval status affects profile completeness

## Technical Specifications

### Performance Characteristics
- **Optimized Queries**: Uses selective field loading with constants
- **File Upload Optimization**: Supports concurrent file uploads with proper error handling
- **Thumbnail Generation**: Asynchronous thumbnail processing to avoid blocking
- **Relationship Loading**: Configurable eager/lazy loading for associated entities

### Security Features
- **Input Validation**: Comprehensive validation for all health and personal data
- **File Security**: Secure file upload validation and virus scanning
- **Access Control**: Role-based access to sensitive health information
- **Data Encryption**: Sensitive personal data encrypted at rest

### Scalability Considerations
- **File Storage**: Leverages AWS S3 for virtually unlimited file storage
- **Database Optimization**: Proper indexing for phone, name, and UUID searches
- **Connection Pooling**: Efficient database connection management
- **Caching Strategy**: Profile data suitable for Redis caching implementation

### Audit and Compliance
- **Data Retention**: Complies with personal data retention requirements
- **Access Logging**: All profile access and modifications are logged
- **Privacy Controls**: Supports user privacy preferences and data export
- **Medical Data Compliance**: Adheres to healthcare data protection standards

## Reconstruction Guidelines

### Module Setup
1. **Install Dependencies**: Ensure TypeORM, multer, AWS SDK, and validation dependencies
2. **Database Schema**: Create `profile` table with proper indexes and constraints
3. **File Storage**: Configure AWS S3 buckets for profile assets
4. **Provider Registration**: Register all required providers in module

### Database Migration
```sql
-- Essential indexes for performance
CREATE INDEX idx_profile_user_uuid ON profile(userUUID);
CREATE INDEX idx_profile_phone ON profile(phone);
CREATE INDEX idx_profile_name ON profile(name);
CREATE INDEX idx_profile_nationality ON profile(nationality);
CREATE INDEX idx_profile_created_at ON profile(createdAt);

-- Constraints for data integrity
ALTER TABLE profile ADD CONSTRAINT chk_blood_pressure 
  CHECK (highestBloodPressure IS NULL OR highestBloodPressure BETWEEN 60 AND 300);
ALTER TABLE profile ADD CONSTRAINT chk_career 
  CHECK (career IS NULL OR career BETWEEN 0 AND 80);
```

### File Storage Configuration
```typescript
// AWS S3 bucket organization
/profiles/{userUUID}/
  ├── images/
  │   ├── profile/original/
  │   └── profile/thumbnails/
  ├── signatures/
  │   ├── original/
  │   └── thumbnails/
  └── documents/
      ├── personal/
      └── shared/
```

### Testing Strategy
- **Unit Tests**: Mock all external dependencies and services
- **Integration Tests**: Database and file upload integration testing
- **API Tests**: End-to-end profile management workflow testing
- **Security Tests**: File upload security and validation testing
- **Performance Tests**: Large file upload and concurrent user testing

---

**Module Classification**: P1 (Core Business Functionality)  
**Dependencies**: User Management, File Management, Workplace Management, Permission System  
**Domain**: Personal Information Management  
**Last Updated**: Current analysis based on codebase examination