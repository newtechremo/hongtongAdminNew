# Translates Constants Module

## Overview
The **translates/constants** module provides internationalization support for the HongTong API system, specifically focused on AI-powered translation services. This P2 priority supporting module manages multilingual content translation using GPT-based safety managers for construction site safety communications.

## Component Information
- **Path**: `./src/handler/translates/constants`
- **Priority**: P2 (Supporting functionality)
- **Module Type**: Constants/Configuration
- **Domain**: Internationalization & Translation

## File Structure
```
src/handler/translates/constants/
├── gpt-safety-managers.ts      # GPT role definitions for safety translation
└── language-name-from-code.ts  # Language mapping and type definitions
```

## Technical Architecture

### Core Components

#### 1. Language Mapping System (`language-name-from-code.ts`)
**Purpose**: Provides bidirectional mapping between language codes and language names.

**Key Exports**:
- `languageNameFromCode`: Maps language codes to language names
- `NationalNameFromCode`: Maps language names to nationality descriptors
- `codeFromLanguage`: Reverse mapping from language names to codes
- `gptRole`: GPT role definitions for chat completions

**Supported Languages**:
- English (en-US)
- Korean (ko-KR)
- Vietnamese (vi-VN)
- Chinese (zh-CN)
- Russian (ru-RU)
- Uzbek (uz-UZ)
- Thai (th-TH)
- Indonesian (id-ID)
- Tagalog (tl-PH)
- Lao (lo-LA)

**Type System**:
```typescript
export type LanguageCodeType = keyof typeof languageNameFromCode;
export type LanguageNameType = keyof typeof codeFromLanguage;
export type gptRoleType = keyof typeof gptRole;
```

#### 2. GPT Safety Managers (`gpt-safety-managers.ts`)
**Purpose**: Generates role-based prompts for AI translation services focused on construction safety.

**Key Features**:
- Dynamic role description generation
- Safety-focused translation context
- UUID/ObjectId preservation during translation
- Multi-language safety manager personas

**Core Functions**:
- `createCommonPrefixRoleDescription()`: Creates safety manager role prefix
- `generateRoleDescription()`: Generates complete role descriptions
- Error handling for invalid language parameters

**Generated Managers**:
- EnglishSafetyManager, KoreanSafetyManager, VietnameseSafetyManager
- ChineseSafetyManager, RussianSafetyManager, UzbekSafetyManager
- ThaiSafetyManager, IndonesianSafetyManager, TagalogSafetyManager
- LaoSafetyManager

## Dependencies

### Internal Dependencies
- `../../../constants/ErrorDescriptionConstants` - Error message constants
- `@nestjs/common` - NestJS exception handling

### External Dependencies
- None (pure configuration module)

## Core Implementation Details

### Language Code Validation
The module includes validation for language codes to ensure only supported languages are used:
```typescript
if (!NationalNameFromCode[srcLanguageName])
  throw new InternalServerErrorException({
    message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} invalid gpt safety manager initialize parameter`,
  });
```

### Role Description Pattern
GPT safety managers follow a consistent pattern:
```
"You are a {Nationality} safety manager who can speak {Language}. Translate only the value of the JSON format provided below into {Language}, and include values that are of type UUID or MongoDB ObjectId without translating them"
```

### Dynamic Manager Generation
The module dynamically generates translation managers for all language pairs:
```typescript
Object.keys(languageNameFromCode).forEach((srcKey) => {
  const safetyManagerKey = `${languageNameFromCode[srcKey]}SafetyManager`;
  EachSafetyManagers[safetyManagerKey] = {};
  Object.keys(languageNameFromCode).forEach((targetKey) => {
    if (srcKey === targetKey) return;
    EachSafetyManagers[safetyManagerKey][targetKey] = generateRoleDescription(
      languageNameFromCode[srcKey],
      languageNameFromCode[targetKey],
    );
  });
});
```

## Business Logic and Rules

### Translation Preservation Rules
1. **UUID Preservation**: UUIDs must not be translated
2. **ObjectId Preservation**: MongoDB ObjectIds must remain unchanged
3. **JSON Format Preservation**: Only JSON values are translated, not keys
4. **Safety Context**: All translations maintain construction safety context

### Language Support Rules
1. **Bidirectional Support**: All supported languages can translate to/from each other
2. **Self-Translation Exclusion**: Languages cannot translate to themselves
3. **Nationality Mapping**: Each language has a corresponding nationality descriptor

## Integration Points

### With Translation Services
- Used by translation services to generate appropriate GPT prompts
- Provides consistent role definitions across translation workflows
- Ensures safety-focused translation context

### With Error Handling
- Integrates with global error handling system
- Provides structured error responses for invalid language parameters
- Uses standard error message constants

## Technical Specifications

### Constants Structure
```typescript
export const gptSafetyManagers: Readonly<
  Record<LanguageCodeType, Record<LanguageCodeType, string>>
> = {
  'en-US': EnglishSafetyManager,
  'ko-KR': KoreanSafetyManager,
  // ... other language managers
} as const;
```

### Type Safety
- All language codes are strictly typed
- Immutable constants using `as const`
- Type-safe language mappings

### Memory Efficiency
- Constants are computed once at module load
- No runtime computation for role descriptions
- Readonly exports prevent accidental modification

## Reconstruction Guidelines

### Adding New Languages
1. Add language code to `languageNameFromCode` object
2. Add corresponding nationality to `NationalNameFromCode`
3. Add reverse mapping to `codeFromLanguage`
4. Language managers will be automatically generated

### Modifying Role Descriptions
1. Update `createCommonPrefixRoleDescription()` for role prefix changes
2. Modify `commonPrefixActionDescription` for action instruction changes
3. Update `commonExcludeConditionDescription` for exclusion rule changes

### Error Handling Customization
1. Import appropriate error constants
2. Ensure consistent error message formatting
3. Add validation for new language parameters

## Performance Considerations

### Initialization
- All managers are pre-computed at module load time
- No runtime role description generation
- Minimal memory footprint with shared string constants

### Usage Patterns
- Direct constant access for role descriptions
- Type-safe language code validation
- Zero runtime overhead for language mapping

## Security Considerations

### Input Validation
- Language codes are validated against supported languages
- Error thrown for invalid language parameters
- Type safety prevents runtime language code errors

### Translation Safety
- UUID and ObjectId preservation prevents data corruption
- Consistent safety context maintains domain integrity
- Readonly exports prevent accidental modification

## Domain Context

### Construction Safety Focus
The module is specifically designed for construction site safety communications, ensuring that translated content maintains safety-critical context and terminology.

### Multilingual Workforce Support
Supports the diverse workforce common in construction projects, with particular emphasis on Asian languages reflecting the target market demographics.

### AI Integration Pattern
Follows established patterns for AI service integration, providing structured prompts that ensure consistent translation quality and safety context preservation.