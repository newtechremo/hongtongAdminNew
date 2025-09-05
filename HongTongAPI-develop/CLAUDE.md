# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Building and Running
- `yarn build` - Build the NestJS application
- `yarn start:dev` - Start development server with watch mode
- `yarn start:local` - Start local environment with debug mode
- `yarn start:prod` - Start production server

### Testing and Code Quality
- `yarn test` - Run unit tests with coverage
- `yarn test:watch` - Run tests in watch mode
- `yarn test:e2e` - Run end-to-end tests
- `yarn lint` - Run ESLint with auto-fix
- `yarn format` - Format code with Prettier

### Database Operations
- TypeORM migrations are managed per resource with custom commands
- Migration patterns:
  - `yarn {resource}:create{Env}` - Create new migration
  - `yarn {resource}:save{Env}` - Run migration (up)
  - `yarn {resource}:revert{Env}` - Revert migration (down)
- MongoDB utilities:
  - `yarn dumpMongo:{env}` - Export MongoDB data
  - `yarn restoreMongo:{env}` - Restore MongoDB data

### Environment Setup
- Uses cross-env for environment variables
- Environment files: `.local.env`, `.test.env`, `.development.env`, `.production.env`
- Environment scripts: `yarn env:{environment}`

### ERD Generation
- `yarn drawErd:{env}` - Generate Entity Relationship Diagrams using erdia
- Output: `client/erd/` directory with HTML and SVG files

## Architecture Overview

### Core Framework
- **NestJS** with TypeScript
- **TypeORM** for MySQL database operations
- **Mongoose** for MongoDB operations
- **Redis** for caching and session management
- **WebSocket** support with Socket.IO and Redis adapter

### Project Structure
- `src/handler/` - Main application modules (controllers, services, entities)
- `src/database/` - Database configuration and providers
- `src/mongo-database/` - MongoDB specific modules
- `src/aws/` - AWS services integration (S3, SES, Cognito)
- `src/utils/` - Utility functions and helpers
- `src/base/` - Base classes and interfaces
- `src/guard/` - Authentication and authorization guards

### Key Components

#### Handler Structure
Each business domain follows a consistent module pattern:
- `{domain}.module.ts` - NestJS module definition
- `{domain}.controller.ts` - REST API endpoints
- `{domain}.service.ts` - Business logic
- `{domain}.provider.ts` - Database repository providers
- `entities/` - TypeORM entities
- `dto/` - Data transfer objects
- `responses/` - API response types

#### Authentication System
- JWT-based authentication with multiple guard types:
  - `JWTUserGuard` - Regular user authentication
  - `JWTBackOfficeAdminGuard` - Admin authentication
  - `JWTTemporaryAuthGuard` - Temporary access
- Role-based access control with `RoleGuard`
- Throttling with Redis storage

#### Database Architecture
- **Dual Database**: MySQL (primary) + MongoDB (documents/schemas)
- **Migration System**: Custom TypeORM migration setup per resource
- **Template Data**: Managed through migration scripts for consistent initialization

### Important Business Domains
- **TongPlaces** - Main workplace/construction site management
- **Contractors** - Individual contractor management
- **PartnerCompanies** - Company-level management
- **Attendances** - Time tracking and attendance management
- **Documents** - Document management with risk assessment
- **Permissions** - Role-based access control system
- **Quotas** - Resource and usage quota management

### External Integrations
- **AWS Services**: S3 (file storage), SES (email), Cognito (user management)
- **Firebase**: Push notifications via FCM
- **Redis**: Caching, session management, WebSocket scaling
- **Toss Payments**: Payment processing
- **Google APIs**: Calendar integration for holidays

### Queue System
- **BullMQ** for background job processing
- Queue processors for:
  - Attendance processing
  - Payment processing
  - FCM notifications
  - User removal
  - TongPlace state management

### File Management
- S3-based file storage with multer integration
- File permission profiles for different user types
- Template file processing (Excel/XLSX parsing)

## Development Notes

### Database Considerations
- Long-running transactions require increased timeout settings
- Template data operations can take several minutes
- Use `executeQueryWithTransaction` utility for complex operations

### Testing
- Jest with coverage reporting
- Test timeout set to 10 minutes for integration tests
- Specific test ignore patterns for manual migrations

### Migration Best Practices
- Each resource has its own migration DataSource
- Migration table names are explicitly set (not default 'migrations')
- Environment-specific migration commands available
- Template data managed through migration scripts, not runtime initialization

### Performance Optimizations
- Redis caching for frequently accessed data
- Connection pooling for both MySQL and MongoDB
- WebSocket scaling with Redis adapter
- Throttling mechanisms for API rate limiting