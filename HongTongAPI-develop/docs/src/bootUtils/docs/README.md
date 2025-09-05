# BootUtils Documentation Module

## Component Overview

**Path**: `./src/bootUtils/docs/`  
**Type**: FOLDER (API Documentation Utilities)  
**Priority**: P3 (Configuration/Utilities)  
**Files**: 4 files  

This folder contains utilities for generating and managing API documentation during the application bootstrap process in the HongTong construction site management system.

## Technical Architecture

### Structure
```
src/bootUtils/docs/
├── ApiDocumentAppDescriptionItems.ts    # App screen API mappings
├── ApiDocumentAppItems.ts               # App-web API component mappings  
├── ApiDocumentWebDescriptionItems.ts    # Web screen API mappings
└── mergeDocs.ts                         # Documentation merging utilities
```

### Purpose
- **API Documentation Generation**: Provides utilities for creating comprehensive API documentation
- **Screen-API Mapping**: Maps API endpoints to mobile app screens and web pages
- **Documentation Merging**: Combines multiple API documentation sources into unified documentation
- **Mermaid Visualization**: Generates flowcharts and diagrams for API relationships

## Core Implementation Details

### Key Files Analysis

#### ApiDocumentAppDescriptionItems.ts
- **Purpose**: Maps API endpoints to mobile app screens with Korean descriptions
- **Content**: 100+ app screen folders with corresponding API endpoints
- **Structure**: Organized by functional areas (Agreement, Profile, Attendance, Safety, etc.)
- **Key Features**:
  - Korean language descriptions for each API endpoint
  - Grouped by app screen functionality
  - Comprehensive coverage of all business flows

#### ApiDocumentAppItems.ts  
- **Purpose**: Maps API endpoints to both app screens and web pages
- **Content**: Cross-platform API endpoint mappings
- **Structure**: Organized by API modules (users, contractors, documents, etc.)
- **Key Features**:
  - Dual mapping (app and web components)
  - Systematic organization by business domain
  - Complete API coverage across both platforms

#### ApiDocumentWebDescriptionItems.ts
- **Purpose**: Maps API endpoints to web interface components
- **Content**: Web-specific API endpoint mappings
- **Note**: File content exceeds 25,000 tokens, indicating extensive web interface coverage

#### mergeDocs.ts
- **Purpose**: Utility functions for merging and visualizing API documentation
- **Key Functions**:
  - `mergeAPIMaps()`: Combines component, web, and app relation maps
  - `generateMermaidVisualization()`: Creates Mermaid.js flowcharts
  - `generateMarkdownWithMermaid()`: Generates markdown documentation
  - `buildAPIAndClientMapDocs()`: Main documentation builder function

## Business Logic and Rules

### API Documentation Categories

#### App Screen Categories
1. **Authentication Flow**: Login, Password, CertiNumber, Signature
2. **Profile Management**: Info, MyInfo, RegisterDoc, PlaceProfile
3. **Attendance Management**: AttendApply, WorkOut, CheckParticipant
4. **Safety Management**: DangerList, SafeEduList, TbmList, EduMake
5. **Site Management**: MakeSite, FindSite, MyWork, SiteList
6. **Communication**: PlaceAnnouncement, EmergencySiren, ListeningOption

#### Web Interface Categories
1. **Management Folders**: contractorManagementFolder, siteManagementFolder
2. **Operational Folders**: commuteManagementFolder, workerManagementFolder
3. **Safety Folders**: riskAssessmentFolder, safetyEducationManagementFolder
4. **Communication Folders**: announcementsFolder, tbmFolder
5. **System Folders**: paymentManagementFolder, commonFolder

#### API Endpoint Patterns
- **Resource-based**: `/v1/{resource}/{action}`
- **Nested Resources**: `/v1/{parent}/{parentUUID}/{child}`
- **Action-based**: `/v1/{resource}/{action}/{parameter}`
- **Search APIs**: `/v1/{resource}/search-{criteria}`

## Dependencies

### Internal Dependencies
- `../../types/docs/docs-types`: TypeScript type definitions for API documentation
- Type definitions: `APIPathAppRelationMapItemType`, `APIPathComponentMapItemType`, `APIPathWebRelationMapItemType`

### External Dependencies
- `fs`: File system operations for documentation generation
- `path`: Path utilities for file operations
- `util`: Promisify utilities for async file operations

## Integration Points

### System Integration
- **Bootstrap Process**: Integrated into application startup for documentation generation
- **API Documentation**: Provides comprehensive API-client mapping
- **Development Tools**: Supports developer onboarding and API understanding

### Documentation Generation Flow
1. **Collection**: Gathers API mappings from all source files
2. **Merging**: Combines app, web, and description mappings
3. **Visualization**: Generates Mermaid.js diagrams
4. **Output**: Creates markdown documentation files

## Technical Specifications

### Documentation Structure
```typescript
interface APIAndClientMap {
  [apiPath: string]: {
    path: string;
    app?: {
      name: string;
      description: string;
    };
    web?: {
      name: string;
      description: string;
    };
  };
}
```

### Supported Operations
- API endpoint mapping
- Cross-platform documentation generation
- Mermaid.js visualization
- Markdown output generation

## Usage Examples

### API Screen Mapping
```typescript
const AgreeFolder: APIPathAppRelationMapItemType = {
  '/v1/users/terms-of-service-agreement': {
    path: '/v1/users/terms-of-service-agreement',
    description: '유저 이용약관 동의여부 변경',
  },
};
```

### Cross-Platform Mapping
```typescript
const usersApiPlain: APIPathComponentMapItemType = {
  '/v1/users/sign-in': {
    path: '/v1/users/sign-in',
    app: 'Login',
    web: 'Login, Register',
  },
};
```

### Documentation Generation
```typescript
// Build complete API documentation
await buildAPIAndClientMapDocs();

// Generate Mermaid visualization
const mermaidGraph = generateMermaidVisualization(mergedMap);

// Create markdown output
await generateMarkdownWithMermaid(mermaidGraph);
```

## Reconstruction Guidelines

### Setup Requirements
1. **Type Definitions**: Ensure `../../types/docs/docs-types` is properly defined
2. **File Structure**: Maintain the four-file structure for organized documentation
3. **Output Directory**: Configure `client/APIAndClientMap.md` as output location

### Adding New API Mappings
1. **App Mappings**: Add to `ApiDocumentAppDescriptionItems.ts` with Korean descriptions
2. **Web Mappings**: Add to `ApiDocumentWebDescriptionItems.ts` with web component names
3. **Cross-Platform**: Add to `ApiDocumentAppItems.ts` for both platforms
4. **Regeneration**: Run `buildAPIAndClientMapDocs()` to update documentation

### Maintenance Best Practices
- **Consistency**: Ensure API paths match actual endpoint implementations
- **Descriptions**: Keep Korean descriptions clear and business-focused
- **Organization**: Group related endpoints by functional area
- **Validation**: Verify generated documentation matches actual API behavior

### Key Mapping Categories
1. **Authentication**: Login, registration, password management
2. **User Management**: Profiles, permissions, teams
3. **Attendance**: Check-in/out, approvals, statistics
4. **Safety**: Risk assessments, TBM, safety education
5. **Documents**: File management, approvals, signatures
6. **Communication**: Announcements, feedback, emergency alerts

---

**Note**: This documentation utility is part of the P3 priority level components, providing essential support for API documentation and developer tooling. The comprehensive mapping system ensures complete coverage of all API endpoints across both mobile and web platforms, supporting both Korean and international development teams.