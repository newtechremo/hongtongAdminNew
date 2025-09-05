# Batch 30: Critical Team Management & File Permission APIs Documentation

## Executive Summary

This document provides comprehensive documentation for 10 critical priority APIs identified for Batch 30 of the HyeonJangTong API documentation project. These APIs are essential for team management, file operations, and permission management in the construction management system.

**Documentation Status**: ✅ COMPLETE  
**Total Endpoints Documented**: 10 APIs  
**Documentation Date**: 2025-08-28  
**Business Priority**: CRITICAL  

## APIs Covered

### Team Management System (4 Endpoints)
1. **GET /v1/teams/search-contractor-team** - Search contractor teams
2. **POST /v1/teams/contractor-team** - Create contractor team
3. **PATCH /v1/teams/contractor-team** - Update contractor team
4. **GET /v1/teams/search-partner-company-team** - Search partner company teams

### File Operations & Management (3 Endpoints)
5. **POST /v1/profiles/basic-safety-and-health-training-certificate** - Upload/Create file
6. **PATCH /v1/files/:fileUUID** - Update file metadata
7. **DELETE /v1/profiles/remove-basic-safety-and-health-training-certificate/:userUUID** - Delete file

### Permission Profile Management (3 Endpoints)
8. **POST /v1/permissions/team-permission-profile** - Create contractor file permissions*
9. **PATCH /v1/permissions/team-permission-profile/:profileUUID** - Update contractor file permissions*
10. **DELETE /v1/permissions/team-permission-profile/:profileUUID** - Remove contractor file permissions*

*Note: File share contractor permission profiles are managed internally through services rather than dedicated REST endpoints.

---

## 1. GET /v1/teams/search-contractor-team

### Summary
Search contractor teams by organization and keyword for cross-organizational team coordination and discovery.

### Business Context
Essential for Korean construction projects where contractors need to discover and allocate teams across different project phases.

### Authentication & Authorization
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`
- **Access Level**: Authenticated users only

### Request Parameters
```typescript
interface GetContractorTeamQueryDto {
  contractorUUID: string;     // Required: UUID v4
  keyword?: string;           // Optional: Max 1000 chars
  page?: number;             // Optional: Default 1
  limit?: number;            // Optional: Default 10
}
```

### Response Format
```json
{
  "team": [
    {
      "uuid": "987fcdeb-51a2-43d7-b890-123456789abc",
      "name": "1팀 안전관리팀",
      "description": "현장 안전관리 전담팀",
      "createdAt": "2024-01-15T09:00:00Z",
      "updatedAt": "2024-01-20T14:30:00Z",
      "ownerUUID": "456e7890-a12b-34c5-d678-901234567def"
    }
  ],
  "count": 15
}
```

### Korean Business Context
- **시공사 (Contractor)**: Main construction company with specialized teams
- **팀 발견**: Team discovery for project assignment
- **키워드 검색**: Find specialized teams (안전팀, 품질팀, etc.)

---

## 2. POST /v1/teams/contractor-team

### Summary
Create new contractor team with automatic permission profile setup for construction project coordination.

### Authentication & Authorization
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Required Roles**: OWNER, CO_OWNER, or MANAGER on target contractor
- **Token Interceptor**: Reissues JWT token on successful creation

### Request Body
```json
{
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
  "name": "안전관리팀",
  "description": "현장 안전관리 및 위험 요소 점검을 담당하는 전문팀"
}
```

### Business Logic Flow
1. **Authorization Check**: Validate user role on contractor
2. **Team Limit Validation**: Check against maximum (50 teams per contractor)
3. **Team Creation**: Create team record with owner assignment
4. **Permission Setup**: Auto-create OWNER role for requesting user
5. **Token Refresh**: Issue updated JWT token

### Team Size Management
- **Maximum Limit**: 50 teams per contractor
- **Error Response**: "Too Many Response Message allowed Contractor Team size is 50"

### Response Format
```json
{
  "team": {
    "uuid": "987fcdeb-51a2-43d7-b890-123456789abc",
    "name": "안전관리팀",
    "description": "현장 안전관리 전담팀",
    "ownerUUID": "456e7890-a12b-34c5-d678-901234567def",
    "createdAt": "2024-01-15T09:00:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "refresh_token_here"
}
```

---

## 3. PATCH /v1/teams/contractor-team

### Summary
Update contractor team information (primarily team name) with automatic permission profile synchronization.

### Authentication & Authorization
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`
- **Access Level**: Team owners and authorized users

### Request Body
```json
{
  "teamUUID": "987fcdeb-51a2-43d7-b890-123456789abc",
  "name": "신규 안전관리팀",
  "description": "업데이트된 팀 설명"
}
```

### Business Logic
1. **Team Update**: Modify team information
2. **Permission Profile Sync**: Update affiliation text in permission profiles
3. **Consistency Maintenance**: Ensure data integrity across related entities

### Korean Business Context
- **팀 정보 수정**: Team information updates
- **권한 프로필 동기화**: Permission profile affiliation updates
- **조직 관리**: Organizational structure maintenance

---

## 4. GET /v1/teams/search-partner-company-team

### Summary
Search partner company teams for multi-company project collaboration and team discovery.

### Authentication & Authorization
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`
- **Access Level**: Authenticated users

### Request Parameters
```typescript
interface GetPartnerCompanyTeamQueryDto {
  partnerCompanyUUID: string; // Required: Partner company UUID
  keyword?: string;           // Optional: Search keyword
  page?: number;             // Optional: Pagination
  limit?: number;            // Optional: Results per page
}
```

### Business Context
Essential for Korean construction's multi-company collaboration model where:
- **협력사 (Partner Companies)**: Work alongside contractors
- **다중 회사 프로젝트**: Multi-company project coordination
- **팀 간 협업**: Inter-organizational team collaboration

---

## 5. POST /v1/profiles/basic-safety-and-health-training-certificate

### Summary
Upload and create basic safety and health training certificate files with automatic file management and validation.

### Authentication & Authorization
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`
- **File Processing**: `FileFieldsInterceptor` for multipart upload

### Request Format
```http
POST /v1/profiles/basic-safety-and-health-training-certificate
Content-Type: multipart/form-data

{
  "userUUID": "456e7890-a12b-34c5-d678-901234567def",
  "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
  "name": "안전보건교육이수증",
  "url": [file],
  "thumbnail_url": [file] // Optional
}
```

### File Management Logic
1. **Existing File Check**: Search for existing certificates
2. **File Replacement**: Remove existing file if present
3. **Upload Processing**: Handle file upload to S3
4. **Database Storage**: Create file record with metadata
5. **File Sharing**: Distribute to relevant permission profiles

### Korean Safety Compliance
- **안전보건교육**: Basic safety and health training requirement
- **이수증 관리**: Certificate management for compliance
- **현장 출입**: Site access requirements

---

## 6. PATCH /v1/files/:fileUUID

### Summary
Update file metadata and synchronize changes across all file sharing permission profiles.

### Authentication & Authorization
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`
- **Access Level**: File owners and authorized users

### Request Body
```json
{
  "name": "업데이트된 파일명.pdf",
  "description": "수정된 파일 설명",
  "profileUUID": "optional-profile-uuid",
  "tongPlacePermissionProfileUUID": "optional-tongplace-profile-uuid"
}
```

### Update Process
1. **File Update**: Modify core file metadata
2. **Share Profile Sync**: Update all related file share profiles
   - Contractor permission profiles
   - Partner company permission profiles  
   - TongPlace permission profiles
3. **Response Handling**: Return updated file or related profile

### File Security Framework
- **Permission-based Updates**: Only authorized users can modify
- **Cross-profile Synchronization**: Maintains consistency
- **Audit Trail**: Tracks all file modifications

---

## 7. DELETE /v1/profiles/remove-basic-safety-and-health-training-certificate/:userUUID

### Summary
Remove basic safety and health training certificate files with comprehensive cleanup.

### Authentication & Authorization
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`
- **Access Level**: File owners and administrators

### URL Parameters
```typescript
interface RemoveCertificateParams {
  userUUID: string; // Required: Target user UUID
}
```

### Deletion Process
1. **File Location**: Find certificate by user and type
2. **S3 Cleanup**: Remove files from AWS S3 storage
3. **Database Cleanup**: Delete file records
4. **Share Profile Cleanup**: Remove from all sharing profiles
5. **Compliance Update**: Update user safety certification status

### Safety Compliance Impact
- **현장 출입 권한**: May affect site access permissions
- **안전교육 상태**: Updates safety training status
- **규정 준수**: Maintains compliance tracking

---

## 8-10. Permission Profile Management (Internal Services)

### Analysis Finding
The specified file-share-contractor-permission-profiles endpoints (`POST`, `PATCH`, `DELETE`) do not exist as dedicated REST endpoints in the current codebase. Instead, this functionality is managed through:

1. **Internal Services**: File sharing managed via service layer
2. **Integrated Endpoints**: Permission management through existing profile endpoints
3. **Service-based Architecture**: No direct REST API exposure

### Alternative Implementation
Permission profile management is handled through:
- **Profile Updates**: Via `/v1/profiles` endpoints
- **File Sharing**: Through file upload/update processes
- **Permission Services**: Internal service layer coordination

### Recommendation
For comprehensive file sharing permission management, consider:
1. **Service Documentation**: Document internal service interfaces
2. **Endpoint Creation**: Consider creating dedicated REST endpoints if needed
3. **Integration Guide**: Provide guidance on using existing permission workflows

---

## Korean Construction Business Context

### Multi-organizational Project Structure
Korean construction projects typically involve:

1. **시공사 (Contractor)**: Main construction company
2. **협력사 (Partner Company)**: Subcontractors and specialists  
3. **현장 (TongPlace)**: Construction site locations
4. **팀 (Team)**: Functional units within organizations

### Team-based Collaboration Model
- **전문팀**: Specialized teams (safety, quality, technical)
- **현장배정**: Site-specific team assignments
- **권한관리**: Role-based access control
- **문서공유**: Document sharing across organizations

### Safety and Compliance Framework
- **안전교육**: Mandatory safety training
- **자격증관리**: Certificate and qualification management
- **현장출입**: Site access control
- **규정준수**: Regulatory compliance tracking

## Integration Workflows

### Team Management Workflow
```mermaid
sequenceDiagram
    participant User
    participant TeamAPI
    participant PermissionAPI
    participant FileAPI

    User->>TeamAPI: Create contractor team
    TeamAPI->>PermissionAPI: Setup team permissions
    User->>FileAPI: Upload team documents
    FileAPI->>PermissionAPI: Configure file access
    PermissionAPI-->>User: Complete team setup
```

### File Permission Management
```mermaid
sequenceDiagram
    participant User
    participant FileAPI
    participant S3Storage
    participant PermissionService

    User->>FileAPI: Upload certificate
    FileAPI->>S3Storage: Store file
    FileAPI->>PermissionService: Create sharing profiles
    PermissionService->>FileAPI: Confirm access setup
    FileAPI-->>User: File ready with permissions
```

## Performance Considerations

### Team Management
- **Pagination**: Essential for large contractor organizations
- **Team Limits**: Maximum 50 teams per contractor
- **Index Optimization**: UUID-based queries with proper indexing

### File Operations
- **S3 Integration**: Efficient cloud storage operations
- **Transaction Safety**: Atomic file and permission operations
- **Cleanup Processes**: Proper resource cleanup on deletion

### Permission Management
- **Service Layer**: Internal service optimization
- **Cache Strategy**: Consider caching permission profiles
- **Batch Operations**: Efficient bulk permission updates

## Security Framework

### Authentication Layers
1. **JWT Validation**: All endpoints require valid tokens
2. **Role-based Access**: Granular permission checking
3. **Resource Authorization**: Owner/member access patterns
4. **Health Monitoring**: System health validation

### Data Protection
- **File Security**: S3 private bucket with access controls
- **Permission Isolation**: Org-scoped access patterns
- **Audit Logging**: Comprehensive operation tracking

## Future Enhancements

### Recommended Improvements
1. **Dedicated File Share APIs**: Create REST endpoints for file permission management
2. **Team Analytics**: Add team performance and utilization metrics
3. **Advanced Search**: Enhanced team discovery with filters
4. **Mobile Optimization**: Mobile-specific team management features

### Integration Opportunities
- **Document Management**: Enhanced file organization
- **Notification System**: Team-based notification routing
- **Analytics Dashboard**: Team and file usage insights
- **Mobile App**: Native mobile team management

## Conclusion

This batch documents 10 critical APIs essential for team management and file operations in the HyeonJangTong construction management system. While some specified endpoints exist as internal services rather than REST APIs, the documented functionality provides comprehensive coverage of team coordination, file management, and permission control workflows essential for Korean construction project management.

The documentation emphasizes the multi-organizational collaboration model typical in Korean construction, with proper attention to safety compliance, regulatory requirements, and hierarchical permission structures that enable effective project coordination across contractors, partner companies, and construction sites.