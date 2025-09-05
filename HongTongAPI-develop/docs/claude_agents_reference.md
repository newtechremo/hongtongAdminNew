# Claude Code Agents Reference

## Agent Selection Guide
| Agent Name | Primary Use | Specialization |
|------------|-------------|----------------|
| nestjs-architecture-analyzer | System architecture analysis | Module structure, dependencies, design patterns |
| database-schema-analyzer | Database structure analysis | TypeORM entities, migrations, dual-database systems |
| nestjs-api-documenter | API endpoint documentation | REST APIs, controllers, DTOs, authentication |
| business-logic-documenter | Business logic analysis | Service workflows, domain rules, business processes |
| bullmq-queue-analyzer | Queue system analysis | Background jobs, BullMQ processors, asynchronous workflows |
| external-service-integration-analyzer | Third-party integrations | AWS services, Redis, Firebase, external APIs |
| api-refactoring-specialist | API improvement & standardization | Code quality, consistency, performance optimization |

## Agent Details

### nestjs-architecture-analyzer
**Purpose:** Reverse engineer and document complex NestJS application architectures
**Best for:** 
- Understanding existing codebase structure and module interactions
- Creating architectural documentation for new team members
- Mapping dependencies before major refactoring
- Analyzing system design patterns and identifying architectural issues

**Key capabilities:**
- Module dependency analysis and visualization
- Business domain boundary identification
- Cross-cutting concerns documentation (auth, logging, validation)
- Architectural pattern recognition
- Integration point mapping
- Recommendations for architectural improvements

### database-schema-analyzer
**Purpose:** Analyze and document dual-database architectures (MySQL + MongoDB)
**Best for:**
- Understanding data models and entity relationships
- Analyzing custom migration patterns and template data
- Documenting data flow between databases
- Creating new migrations following existing patterns

**Key capabilities:**
- TypeORM entity relationship mapping
- MongoDB schema analysis
- Custom per-resource migration system documentation
- Data consistency strategy analysis
- Template data initialization patterns
- Cross-database synchronization understanding

### nestjs-api-documenter
**Purpose:** Generate comprehensive REST API documentation
**Best for:**
- Documenting new API endpoints with full specifications
- Analyzing API consistency across the application
- Creating developer-friendly API references
- Ensuring proper authentication and validation documentation

**Key capabilities:**
- Complete endpoint specification (methods, paths, params, responses)
- Authentication requirement mapping
- DTO and validation rule documentation
- Guard and middleware analysis
- Response format standardization
- API pattern consistency checking

### business-logic-documenter
**Purpose:** Translate complex business logic into clear documentation
**Best for:**
- Understanding service-layer business rules and workflows
- Onboarding new team members to business domains
- Code review and business logic clarification
- Documenting domain-driven design implementations

**Key capabilities:**
- Business process workflow mapping
- Decision point and rule identification
- Service interaction documentation
- Business value and outcome explanation
- Domain-specific calculation analysis
- Non-technical stakeholder communication

### bullmq-queue-analyzer
**Purpose:** Analyze and document Redis-based background job processing
**Best for:**
- Understanding queue architectures and job workflows
- Performance bottleneck identification in asynchronous processing
- Documenting job dependencies and failure handling
- Optimizing background job performance

**Key capabilities:**
- Queue architecture mapping
- Job lifecycle documentation
- Performance bottleneck analysis
- Error handling and retry strategy review
- Integration pattern analysis
- Monitoring and debugging guidance

### external-service-integration-analyzer
**Purpose:** Document and analyze third-party service integrations
**Best for:**
- Understanding AWS service configurations and usage
- Analyzing Redis caching and session management
- Documenting WebSocket and Firebase integrations
- Creating integration troubleshooting guides

**Key capabilities:**
- Service integration pattern analysis
- Configuration requirement documentation
- Dependency mapping and data flow analysis
- Error handling and reliability assessment
- Performance optimization recommendations
- Integration architecture documentation

### api-refactoring-specialist
**Purpose:** Improve and standardize existing API endpoints
**Best for:**
- Refactoring controllers and services for consistency
- Standardizing error handling and response patterns
- Optimizing API performance while maintaining compatibility
- Implementing best practices across endpoint implementations

**Key capabilities:**
- API consistency analysis and improvement
- Response pattern standardization
- Error handling unification
- Performance optimization
- Naming convention enforcement
- Backward compatibility maintenance

## Usage Examples

**Architecture & Design Understanding:**
- For overall system architecture analysis → use **nestjs-architecture-analyzer**
- For database schema and migration analysis → use **database-schema-analyzer**
- For business logic understanding → use **business-logic-documenter**

**API & Documentation:**
- For API endpoint documentation → use **nestjs-api-documenter**
- For API improvement and standardization → use **api-refactoring-specialist**

**System Integration & Performance:**
- For background job analysis → use **bullmq-queue-analyzer**
- For external service integration → use **external-service-integration-analyzer**

**Team Onboarding & Knowledge Transfer:**
- For system overview → use **nestjs-architecture-analyzer**
- For business domain understanding → use **business-logic-documenter**
- For API usage guides → use **nestjs-api-documenter**

**Development & Maintenance:**
- For code quality improvement → use **api-refactoring-specialist**
- For performance optimization → use **bullmq-queue-analyzer** or **external-service-integration-analyzer**
- For migration planning → use **database-schema-analyzer**