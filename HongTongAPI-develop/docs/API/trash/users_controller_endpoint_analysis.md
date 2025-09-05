# Users Controller Endpoint Analysis

## All Endpoints Found in users.controller.ts

### Documented Endpoints (14)
Based on existing files in `/docs/API/endpoints/user-management/`:

1. **POST** `/users/create-temporary-access-token` → POST-users-create-temporary-access-token.md
2. **POST** `/users/back-office/admins/create-account` → POST-users-back-office-admins-create-account.md
3. **POST** `/users/back-office/admins/sales-managers/create-account` → POST-users-back-office-admins-sales-managers-create-account.md
4. **POST** `/users/back-office/admins/sign-in` → POST-users-back-office-admins-sign-in.md
5. **POST** `/users/back-office/sales-managers/sign-in` → POST-users-back-office-sales-managers-sign-in.md
6. **GET** `/users/back-office/admins/users/search` → GET-back-office-admins-users-search.md
7. **PATCH** `/users/back-office/admins/users/permissions` → PATCH-users-back-office-admins-users-permissions.md
8. **POST** `/users/sign-up/web` → POST-users-sign-up-web.md
9. **POST** `/users/sign-in` → POST-users-sign-in.md
10. **POST** `/users/refresh-access-token` → POST-users-refresh-token.md (file name doesn't match)
11. **GET** `/users/profiles` → GET-users-profiles.md (likely profile-management)
12. **GET** `/sales-manager/profile/detail` → GET-sales-manager-profile-detail.md
13. **PATCH** `/auth-temporary-authorization-code/certificate` → PATCH-auth-temporary-authorization-code-certificate.md
14. **POST** `/auth-temporary-authorization-code/request-code` → POST-auth-temporary-authorization-code-request-code.md

### Undocumented Endpoints (16+ Advanced Features)

#### Sales Manager Management (4 endpoints)
1. **GET** `/users/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail` - Get specific sales manager profile by admin
2. **PATCH** `/users/back-office/admins/:salesManagerUUID/sales-managers/profiles` - Update sales manager profile by admin
3. **GET** `/users/back-office/sales-managers/profiles/detail` - Get sales manager's own profile
4. **PATCH** `/users/back-office/sales-managers/profiles` - Update sales manager's own profile

#### Password Management (2 endpoints)  
5. **PATCH** `/users/back-office/sales-managers/password` - Update sales manager password
6. **POST** `/users/back-office/sales-managers/reset-password/email` - Request password reset email
7. **GET** `/users/back-office/sales-managers/reset-password/email` - Process password reset from email

#### Advanced Search & User Management (2 endpoints)
8. **GET** `/users/back-office/admins/sales-managers/search` - Search sales managers by admin
9. **GET** `/users/back-office/admins/users/search/permissions` - Get user permissions details

#### User Lifecycle Management (3 endpoints)
10. **POST** `/users/create-account` - Standard user account creation
11. **PATCH** `/users/set-password` - Set user password after account creation
12. **POST** `/users/profile-initialize` - Initialize user profile data

#### Agreement & Signature Management (2 endpoints)
13. **PATCH** `/users/terms-of-service-agreement` - Accept terms of service
14. **PATCH** `/users/signature-initialize` - Initialize user signature (file upload)

#### Authentication & Token Management (3 endpoints)  
15. **POST** `/users/sign-in-default` - Default sign-in method
16. **GET** `/users/access-tokens/cognito` - Get Cognito access token
17. **GET** `/users/permission` - Get user permissions

#### User Account Management (2 endpoints)
18. **PATCH** `/users/reset-password` - Reset user password
19. **DELETE** `/users/` - Remove/delete user account
20. **PATCH** `/users/recover` - Recover deleted user account

#### Bulk Operations & Short URLs (3 endpoints)
21. **POST** `/users/create-short-url` - Create short URL for user registration
22. **POST** `/users/create-short-url-group` - Bulk create short URLs
23. **POST** `/users/create-user-with-short-url` - Create user via short URL

#### Device & Session Management (2 endpoints)
24. **PATCH** `/users/update-device-token` - Update device token for push notifications
25. **POST** `/users/sign-out/:connectPlatform` - Sign out user with platform specification

## Total Endpoint Count: ~30 endpoints
- **Documented**: 14 endpoints
- **Undocumented**: 16+ endpoints (advanced features)

## Priority Categories for Documentation

### High Priority - Core Advanced Features (8 endpoints)
- Sales Manager Management (4)
- Password Management (3) 
- User Account Management (DELETE, PATCH recover)

### Medium Priority - User Experience Features (7 endpoints)
- User Lifecycle Management (3)
- Agreement & Signature Management (2)
- Advanced Search & Permissions (2)

### Medium Priority - Integration Features (5 endpoints)
- Authentication & Token Management (3)
- Device & Session Management (2)

### Lower Priority - Bulk Operations (3 endpoints)
- Short URL creation and bulk operations
