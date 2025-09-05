# Profiles Responses Documentation

## Component Overview

**Path**: `./src/handler/profiles/responses`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: User Management - Profile Management  

This folder contains API response type definitions for the Profile domain within the HongTong construction site management system. It provides structured response schemas for profile-related API endpoints.

## Technical Architecture

### File Structure
```
responses/
└── profile.success.response.ts    # Main response type definitions
```

### Dependencies

#### Internal Dependencies
- `../../../base/responseBaseClass` - BaseParanoidResponse (base response class)
- `../../../settings/QuotaManager` - GENDER_ENUM (gender enumeration)
- `../../files/responses/file.success.response` - FileDefaultSuccessResponse (file response type)
- `../enum/profile.enum` - Profile-specific enumerations
- `../../users/responses/user.success.response` - UserDefaultSuccessResponse (user response type)

#### External Dependencies
- `@nestjs/swagger` - ApiProperty decorator for API documentation

## Core Implementation Details

### Response Classes

#### 1. ProfileDefaultSuccessResponse
**Purpose**: Primary response schema for profile data retrieval and updates

**Key Features**:
- Extends `BaseParanoidResponse` (includes base fields like uuid, timestamps, deletion status)
- Comprehensive profile information including personal, contact, and health data
- Swagger API documentation for all fields

**Field Categories**:

**Basic Information**:
- `phone: string` - Phone number (required)
- `locale: string` - Locale setting (required, nullable)
- `name: string` - Full name (required)
- `birthDay: Date` - Birth date (required)
- `gender: GENDER_ENUM` - Gender (required)

**Address Information**:
- `nationality?: string` - Nationality (optional)
- `address?: string` - Primary address (optional)
- `addressDetail?: string` - Detailed address (optional)

**Professional Information**:
- `representativeIndustry?: string` - Primary industry (optional)
- `career?: number` - Years of experience (optional)
- `careerDisclosureStatus?: boolean` - Career disclosure preference (optional)

**Emergency Contact**:
- `emergencyContactName?: string` - Emergency contact name (optional)
- `emergencyContactGender?: GENDER_ENUM` - Emergency contact gender (optional)
- `emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM` - Relationship type (optional)
- `emergencyContactPhone?: string` - Emergency contact phone (optional)
- `emergencyContactLocale?: string` - Emergency contact locale (optional)

**Health Information**:
- `bloodType: BLOOD_TYPE_ENUM` - Blood type (optional)
- `dailySmoking?: DAILY_SMOKING_ENUM` - Daily smoking amount (optional)
- `weeklyDrinking?: WEEKLY_DRINKING_ENUM` - Weekly drinking frequency (optional)
- `oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM` - Alcohol consumption per session (optional)
- `highestBloodPressure?: number` - Systolic blood pressure (optional)
- `lowestBloodPressure?: number` - Diastolic blood pressure (optional)
- `underlyingDiseases?: boolean` - Underlying health conditions flag (optional)

**Digital Assets**:
- `profileImg?: string` - Profile image URL (optional)
- `profileImg_thumbnail?: string` - Thumbnail profile image URL (optional)
- `signature?: string` - Digital signature URL (optional)
- `signature_thumbnail?: string` - Thumbnail signature URL (optional)

#### 2. UpdateProfileSuccessResponse
**Purpose**: Enhanced response schema for profile update operations

**Features**:
- Extends `ProfileDefaultSuccessResponse`
- Includes additional file list information
- `fileList: FileDefaultSuccessResponse[]` - Array of associated files

#### 3. ProfileWithOwnerSuccessResponse
**Purpose**: Response schema for profile data with owner information

**Features**:
- Extends `ProfileDefaultSuccessResponse`
- Includes user owner information
- `owner: UserDefaultSuccessResponse` - User who owns this profile

## Business Logic and Rules

### Data Validation Rules
1. **Required Fields**: phone, locale, name, birthDay, gender must be provided
2. **Optional Fields**: All other fields are optional to accommodate incomplete profiles
3. **Type Safety**: Enumerations ensure data consistency for categorical fields
4. **Null Handling**: Explicit nullable/non-nullable field definitions

### Health Data Privacy
- Health-related fields are optional to protect privacy
- Blood pressure values stored as numbers for easy calculations
- Smoking and drinking data uses enumerated values for consistency

### Digital Asset Management
- Separate fields for original and thumbnail versions of images
- Signature fields for digital document signing capabilities
- Image URLs stored as strings (likely S3 URLs based on AWS integration)

## Integration Points

### With Other Components

#### Files Module
- Integrates with file management system through `FileDefaultSuccessResponse`
- Supports profile image and signature file handling

#### Users Module
- Links profiles to user accounts through `UserDefaultSuccessResponse`
- Maintains user-profile relationship

#### Settings Module
- Uses global gender enumeration from `QuotaManager`
- Ensures consistency across the system

#### Profile Enums
- Utilizes domain-specific enumerations for data validation
- Health-related categorical data management

## Technical Specifications

### API Documentation
- All fields documented with Swagger `@ApiProperty` decorator
- Includes field descriptions in Korean for business users
- Specifies required/optional status and nullable properties
- Provides enum references for categorical fields

### Response Inheritance
- Leverages inheritance pattern for code reuse
- Base response class provides common fields (uuid, timestamps, soft delete)
- Specialized responses extend base functionality

### Type Safety
- TypeScript interfaces ensure compile-time type checking
- Enum usage prevents invalid categorical data
- Optional chaining support through TypeScript optional properties

## Reconstruction Guidelines

### Adding New Response Types
1. Extend appropriate base class (`ProfileDefaultSuccessResponse` or `BaseParanoidResponse`)
2. Add Swagger documentation for all new fields
3. Follow naming conventions (camelCase for fields, PascalCase for classes)
4. Include proper type annotations and optional markers

### Modifying Existing Responses
1. Consider backward compatibility when adding/removing fields
2. Update Swagger documentation for any changes
3. Verify enum imports are correct
4. Test with actual API responses

### Best Practices
1. Use descriptive Korean descriptions for business fields
2. Maintain consistent nullable/required field patterns
3. Group related fields logically
4. Consider performance implications of large response objects

## System Context

### Domain Placement
- Located in `src/handler/profiles/` following domain-driven design
- Part of User Management domain within the larger HongTong system
- Supports profile management for construction site workers

### Priority Classification
- P1 priority as core business functionality
- Essential for user identity and safety compliance in construction sites
- Critical for emergency contact and health monitoring features

### Technology Alignment
- Follows NestJS patterns with decorator-based API documentation
- Aligns with TypeScript best practices for type safety
- Integrates with broader system architecture (dual database, AWS S3)

---

**Created**: Analysis of ProfileDefaultSuccessResponse, UpdateProfileSuccessResponse, and ProfileWithOwnerSuccessResponse classes

**Key Insights**: This component provides comprehensive profile response schemas that balance user privacy with construction site safety requirements, including detailed health information for emergency situations and professional data for site management.