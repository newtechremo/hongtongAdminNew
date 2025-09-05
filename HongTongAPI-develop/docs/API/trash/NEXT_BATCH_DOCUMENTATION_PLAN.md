# Next Batch API Documentation Plan
**Priority**: CRITICAL Authentication & User Management APIs  
**Target**: Complete 45 critical endpoints to enable basic system access  
**Timeline**: 2 weeks  

## Batch 1: Authentication & User Management APIs

### Immediate Focus Areas

#### 1. Core Authentication Endpoints (16 APIs)
**Business Impact**: Enable all user access patterns

| Method | Endpoint | Controller | Priority | Description |
|--------|----------|------------|----------|-------------|
| `POST` | `/v1/create-temporary-access-token` | users.controller.ts | CRITICAL | Temporary access token generation |
| `POST` | `/v1/create-account` | users.controller.ts | CRITICAL | User account creation |
| `POST` | `/v1/sign-in` | users.controller.ts | CRITICAL | Standard user authentication |
| `POST` | `/v1/sign-up/web` | users.controller.ts | CRITICAL | Web user registration |
| `POST` | `/v1/refresh-access-token` | users.controller.ts | CRITICAL | Token refresh mechanism |
| `POST` | `/v1/back-office/admins/create-account` | users.controller.ts | HIGH | Admin account creation |
| `POST` | `/v1/back-office/admins/sign-in` | users.controller.ts | HIGH | Admin authentication |
| `POST` | `/v1/back-office/sales-managers/sign-in` | users.controller.ts | HIGH | Sales manager authentication |
| `POST` | `/v1/back-office/admins/sales-managers/create-account` | users.controller.ts | HIGH | Sales manager account creation |
| `GET` | `/v1/permission` | users.controller.ts | HIGH | User permissions retrieval |
| `POST` | `/v1/sign-in-default` | users.controller.ts | MEDIUM | Default sign-in method |
| `POST` | `/v1/sign-out/:connectPlatform` | users.controller.ts | MEDIUM | Platform-specific sign-out |
| `POST` | `/v1/request-code/:purpose` | auth-temporary-authorization-code.controller.ts | HIGH | Temporary authorization code |
| `PATCH` | `/v1/certificate/:purpose` | auth-temporary-authorization-code.controller.ts | HIGH | Certificate verification |
| `POST` | `/v1/create-user-with-short-url` | users.controller.ts | MEDIUM | Short URL user creation |
| `POST` | `/v1/create-short-url-group` | users.controller.ts | MEDIUM | Group short URL creation |

#### 2. User Profile Management (12 APIs)
**Business Impact**: Complete user lifecycle management

| Method | Endpoint | Controller | Priority | Description |
|--------|----------|------------|----------|-------------|
| `POST` | `/v1/profile-initialize` | users.controller.ts | CRITICAL | User profile initialization |
| `PATCH` | `/v1/set-password` | users.controller.ts | CRITICAL | Password management |
| `PATCH` | `/v1/reset-password` | users.controller.ts | CRITICAL | Password reset |
| `PATCH` | `/v1/recover` | users.controller.ts | CRITICAL | Account recovery |
| `PATCH` | `/v1/terms-of-service-agreement` | users.controller.ts | HIGH | Terms acceptance |
| `PATCH` | `/v1/signature-initialize` | users.controller.ts | HIGH | Digital signature setup |
| `GET` | `/v1/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail` | users.controller.ts | HIGH | Sales manager profile |
| `PATCH` | `/v1/back-office/admins/:salesManagerUUID/sales-managers/profiles` | users.controller.ts | HIGH | Sales manager profile updates |
| `PATCH` | `/v1/back-office/admins/users/permissions` | users.controller.ts | HIGH | User permission management |
| `PATCH` | `/v1/file-share-other-file-into-tong-place` | profiles.controller.ts | MEDIUM | File sharing permissions |
| `DELETE` | `/v1/remove-profile-img` | profiles.controller.ts | MEDIUM | Profile image removal |
| `DELETE` | `/v1/remove-basic-safety-and-health-training-certificate/:userUUID` | profiles.controller.ts | MEDIUM | Safety certificate removal |

#### 3. Mobile & Device Integration (8 APIs)
**Business Impact**: Enable mobile application functionality

| Method | Endpoint | Controller | Priority | Description |
|--------|----------|------------|----------|-------------|
| `PATCH` | `/v1/update-device-token` | users.controller.ts | CRITICAL | Mobile device token updates |
| `POST` | `/v1/create-short-url` | users.controller.ts | HIGH | Short URL generation |
| `GET` | `/v1/app/search` | create-tong-places-transaction.controller.ts | HIGH | Mobile app search |
| `PATCH` | `/v1/:fileUUID` | files.controller.ts | HIGH | File metadata updates |
| `GET` | `/v1/contractors/:contractorUUID/permission-profiles/me` | employee-feedback.controller.ts | MEDIUM | Contractor permissions |
| `GET` | `/v1/partner-companies/:partnerCompanyUUID/permission-profiles/me` | employee-feedback.controller.ts | MEDIUM | Partner company permissions |
| `GET` | `/v1/tong-places/:tongPlaceUUID/permission-profiles/me` | employee-feedback.controller.ts | MEDIUM | TongPlace permissions |
| `POST` | `/v1/tong-places/:tongPlaceUUID/feed-back` | employee-feedback.controller.ts | MEDIUM | Feedback submission |

#### 4. System Administration (9 APIs)
**Business Impact**: Admin operations and system management

| Method | Endpoint | Controller | Priority | Description |
|--------|----------|------------|----------|-------------|
| `GET` | `/v1/back-office/search/list` | contractors.controller.ts | HIGH | Admin contractor search |
| `PATCH` | `/v1/contractors/:contractorUUID/business-register-number-image` | admins.controller.ts | HIGH | Business registration management |
| `POST` | `/v1/construction-types/add/:type/not-default/:uuid` | admins.controller.ts | HIGH | Construction type management |
| `GET` | `/v1/:id` | consent-links.controller.ts | MEDIUM | Consent link details |
| `PATCH` | `/v1/:id` | consent-links.controller.ts | MEDIUM | Consent link updates |
| `DELETE` | `/v1/:id` | consent-links.controller.ts | MEDIUM | Consent link removal |
| `GET` | `/v1/normal-announcements` | status.controller.ts | MEDIUM | System announcements |
| `PATCH` | `/v1/:creator` | job-titles.controller.ts | MEDIUM | Job title management |
| `GET` | `/v1/meta-data` | national-holidays.controller.ts | MEDIUM | Holiday metadata |

## Implementation Schedule

### Week 1: Core Authentication & Profile Management
**Days 1-3: Authentication Foundation**
- Document core authentication endpoints (sign-in, sign-up, tokens)
- Create comprehensive DTO schemas for authentication
- Add authentication error response patterns
- Include JWT token examples and refresh patterns

**Days 4-5: Profile Management** 
- Document profile initialization and management
- Add password management workflows
- Include account recovery procedures
- Document digital signature processes

### Week 2: Mobile Integration & Administration
**Days 1-2: Mobile & Device APIs**
- Document mobile device token management
- Add short URL generation and usage
- Include file management for mobile
- Document permission profile access patterns

**Days 3-5: System Administration**
- Document admin-specific operations
- Add consent and compliance management
- Include construction type and job title management
- Complete holiday and system status APIs

## Documentation Standards for This Batch

### Required Documentation Elements
1. **Endpoint Summary**: Clear purpose and business context
2. **Authentication Requirements**: Specific guard types and token requirements  
3. **Request Schema**: Complete DTO with validation rules
4. **Response Schema**: Success and error response formats
5. **Usage Examples**: Real-world implementation scenarios
6. **Error Handling**: Comprehensive error codes and messages

### Template Structure
```markdown
# [METHOD] [Endpoint Path]

## Overview
**Purpose**: [Business purpose and context]
**Authentication**: [Guard type and requirements]
**Rate Limiting**: [If applicable]

## Request
### Headers
### Path Parameters  
### Query Parameters
### Request Body

## Response
### Success Response (200/201/204)
### Error Responses (400/401/403/404/500)

## Examples
### cURL Example
### JavaScript/TypeScript Example
### Response Examples

## Notes
### Business Logic
### Integration Points
### Mobile Considerations
```

## Quality Checkpoints

### After Week 1 Completion
- [ ] All authentication flows documented and tested
- [ ] Profile management workflows verified
- [ ] DTO schemas validated against actual implementation
- [ ] Authentication error patterns consistent

### After Week 2 Completion  
- [ ] Mobile integration patterns documented
- [ ] Admin operations fully specified
- [ ] Cross-reference with existing documentation complete
- [ ] End-to-end authentication workflows validated

## Success Metrics

### Completion Criteria
1. **45 endpoints fully documented** with complete DTO schemas
2. **Authentication workflows tested** and verified
3. **Mobile integration patterns established** for future reference
4. **Admin operations documented** for system management

### Quality Standards
- All endpoints include working cURL examples
- Error responses match actual implementation  
- Authentication requirements clearly specified
- Mobile-specific considerations noted where applicable

## Next Steps After Completion

### Immediate Follow-up (Week 3)
Begin **Batch 2: Core Business Operations** focusing on:
- Attendance management workflows (25 endpoints)
- TongPlace operations (20 endpoints)
- Real-time attendance features

### Long-term Planning
- Continue with high-priority business operation APIs
- Maintain documentation consistency with established patterns
- Regular testing and validation of documented endpoints

---

**Ready to Begin**: This batch provides the foundation for all other API usage by establishing authentication and user management patterns. Success here enables confident documentation of remaining business operations.