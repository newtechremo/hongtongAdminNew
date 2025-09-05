# .github - GitHub Repository Configuration

## Component Overview
The `.github` folder contains GitHub-specific configuration files that define CI/CD workflows, issue templates, and branch management automation for the HongTong API project. This configuration ensures consistent development practices and automated quality assurance.

## Purpose
- Automate code quality checks and testing in CI/CD pipeline
- Provide standardized issue templates for bug reports and feature requests
- Manage branch lifecycle through automated cleanup
- Integrate with external tools (Notion for issue tracking)

## Technical Architecture

### Directory Structure
```
.github/
├── workflows/                    # GitHub Actions workflows
│   ├── ci.yml                   # Continuous Integration pipeline
│   ├── sync-issue.yml           # Notion integration for issues
│   └── delete.yml               # Branch cleanup automation
├── ISSUE_TEMPLATE/              # Issue templates
│   ├── bug_report.md           # Bug report template
│   ├── work-plan.md            # Feature request template
│   ├── docs-plan.md            # Documentation request template
│   └── qc_report.md            # Quality control template
└── delete-merged-branch-config.yml  # Branch cleanup configuration
```

## Core Implementation Details

### 1. Continuous Integration Pipeline (ci.yml)

#### Pipeline Overview
```yaml
name: CI
on:
  pull_request:
    branches: [develop]
```

**Trigger:** Pull requests to develop branch
**Purpose:** Automated code quality and testing

#### Job Structure
```yaml
jobs:
  run-lint:
    runs-on: [self-hosted, macOS, ARM64]
    timeout-minutes: 30
    strategy:
      matrix:
        node-version: [20.x]
    steps:
      - uses: actions/checkout@v4
      - name: Use Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v1
        with:
          node-version: ${{ matrix.node-version }}
      - name: Run Lint
        run: |
          yarn install
          yarn lint
```

**Lint Job:**
- **Environment:** Self-hosted macOS ARM64 runner
- **Node Version:** 20.x
- **Timeout:** 30 minutes
- **Commands:** `yarn install` → `yarn lint`

#### Test Environment Setup
```yaml
run-test:
  runs-on: ubuntu-latest
  timeout-minutes: 30
  strategy:
    matrix:
      node-version: [20.x]
      mongodb-version: ['latest']
```

**Database Services:**
- **MySQL 8.0:** Database `hongtong`, user `root`, password `root1234`
- **MongoDB latest:** Replica set `test-rs`, database `hongtong`
- **Redis latest:** Password `root1234`, port 6379

**Environment Variables:**
```yaml
env:
  DB_HOST: 127.0.0.1
  DB_USERNAME: "root"
  DB_PASSWORD: root1234
  DB_DATABASE: "hongtong"
  DB_PORT: 3306
  REDIS_HOST: localhost
  REDIS_PORT: 6379
  REDIS_USERNAME: default
  REDIS_PASSWORD: root1234
  REDIS_DATABASE: 0
```

### 2. Notion Issue Sync (sync-issue.yml)

#### Integration Purpose
```yaml
name: Sync GitHub Issues to Notion
on:
  issues:
    types: [opened, edited, deleted, closed, assigned, unassigned]
```

**Trigger:** All issue lifecycle events
**Purpose:** Bidirectional synchronization between GitHub Issues and Notion database

#### Configuration
```yaml
env:
  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  NOTION_TOKEN: ${{ secrets.NOTION_TOKEN }}
  NOTION_DATABASE_ID: ${{ secrets.NOTION_DATABASE_ID }}
  REPOSITORY_OWNER: 'remo-web-dev'
  REPOSITORY: 'HongTongAPI'
run: |
  yarn install
  ts-node sync-issues.ts
```

**Required Secrets:**
- `GITHUB_TOKEN`: GitHub API access
- `NOTION_TOKEN`: Notion API access
- `NOTION_DATABASE_ID`: Target Notion database

### 3. Branch Management (delete.yml)

#### Automated Cleanup
```yaml
name: delete branch on close pr
on:
  pull_request:
    types: [closed]
jobs:
  delete-branch:
    runs-on: ubuntu-latest
    steps:
      - name: delete branch
        uses: SvanBoxel/delete-merged-branch@main
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

**Purpose:** Automatically delete merged branches after PR closure

#### Branch Protection Configuration
```yaml
# delete-merged-branch-config.yml
exclude:
  - main
  - master
  - release
  - develop
  - hotfix
  - Feature-sub*
delete_closed_pr: true
```

**Protected Branches:**
- `main`, `master`, `release`, `develop`, `hotfix`
- Any branch starting with `Feature-sub`

## Dependencies

### Internal Dependencies
- **package.json**: Node.js dependencies and scripts
- **yarn.lock**: Dependency version lockfile
- **sync-issues.ts**: Custom Notion integration script
- **Test Environment**: MySQL, MongoDB, Redis services

### External Dependencies
- **GitHub Actions**: CI/CD platform
- **Self-hosted Runner**: macOS ARM64 runner for linting
- **Notion API**: Issue tracking integration
- **Docker Services**: Database containers for testing

## Integration Points

### 1. CI/CD Integration
- **Branch Protection**: Requires CI checks to pass before merge
- **Code Quality**: ESLint enforcement on all pull requests
- **Test Environment**: Automated setup of required services
- **Deployment**: Connects to AWS deployment pipeline

### 2. Issue Management Integration
- **GitHub Issues**: Primary issue tracking
- **Notion Database**: Project management and planning
- **Automated Sync**: Real-time synchronization of issue states
- **Template-based Creation**: Standardized issue formats

### 3. Branch Workflow Integration
- **Git Flow**: Supports feature branch workflow
- **Automated Cleanup**: Prevents branch proliferation
- **Protected Branches**: Maintains stable main branches
- **PR Lifecycle**: Integrated with merge and delete operations

## Business Logic and Rules

### 1. Code Quality Standards
- **Linting Required**: All code must pass ESLint checks
- **Node Version**: Standardized on Node.js 20.x
- **Package Manager**: Yarn required for consistency
- **Timeout Limits**: 30-minute maximum for all jobs

### 2. Issue Management Standards
- **Template Categories**: Bug, Feature, Documentation, QC
- **Automatic Labeling**: Based on issue template selection
- **Notion Integration**: All issues synchronized to project database
- **Structured Format**: Consistent issue format across all types

### 3. Branch Management Rules
- **Protection**: Core branches cannot be deleted
- **Cleanup**: Feature branches auto-deleted after merge
- **Naming Convention**: Feature-sub* branches have special handling
- **PR Workflow**: Deletion only after successful merge

## Issue Templates

### 1. Bug Report Template
```markdown
---
name: Bug report
about: Create a report to help us improve
title: 'fix: '
labels: 'bug'
assignees: ""
---
```

**Sections:**
- Bug description
- Reproduction steps
- Expected behavior
- Screenshots
- Environment details (Desktop/Mobile)
- Additional context

### 2. Work Plan Template
```markdown
---
name: Work Plan
about: 작업계획 용 issue template
title: 'feat: '
labels: 'enhancement'
assignees: ''
---
```

**Sections:**
- Problem statement
- Desired solution
- Alternative considerations
- Additional context

### 3. Documentation Plan Template
```markdown
---
name: Docs Plan
about: 문서화 용 issue template
title: 'docs: '
labels: ''
assignees: ""
---
```

**Sections:**
- Documentation format (markdown, OpenAPI, etc.)
- Solution description
- Content description
- Additional information

### 4. QC Report Template
```markdown
---
name: QC report
about: Create a report to help us improve
title: 'chore: '
labels: 'qc'
assignees: ""
---
```

**Sections:**
- QC requirements
- Reproduction steps
- Expected behavior
- Environment details
- Additional context

## Technical Specifications

### CI/CD Environment
- **Lint Runner**: Self-hosted macOS ARM64
- **Test Runner**: Ubuntu latest
- **Node Version**: 20.x
- **Timeout**: 30 minutes per job
- **Database Setup**: MySQL 8.0, MongoDB latest, Redis latest

### GitHub Actions Configuration
- **Workflow Triggers**: Pull requests, issue events, PR closure
- **Secret Management**: GitHub Secrets for API tokens
- **Service Dependencies**: Docker containers for databases
- **Artifact Management**: Node modules caching

### Branch Management
- **Protection Rules**: Core branches preserved
- **Cleanup Automation**: Merged branches auto-deleted
- **Naming Conventions**: Feature-sub* pattern handling
- **PR Integration**: Deletion on successful merge

## Reconstruction Guidelines

### Workflow Recreation
1. **Create .github/workflows directory**
2. **Configure ci.yml** with lint and test jobs
3. **Set up database services** in test environment
4. **Configure sync-issue.yml** with Notion integration
5. **Add delete.yml** for branch cleanup automation

### Issue Template Setup
1. **Create ISSUE_TEMPLATE directory**
2. **Add template files** with frontmatter metadata
3. **Configure labels and assignees**
4. **Test template rendering** in GitHub interface

### Secret Configuration
Required GitHub repository secrets:
- `GITHUB_TOKEN`: Repository access token
- `NOTION_TOKEN`: Notion API integration token
- `NOTION_DATABASE_ID`: Target Notion database ID
- `AWS_CONFIG_KEY`: AWS configuration for testing

### Runner Configuration
- **Self-hosted Runner**: macOS ARM64 for linting
- **Ubuntu Runner**: For testing and branch management
- **Service Containers**: MySQL, MongoDB, Redis setup

## Related Components
- **package.json**: Defines lint and test scripts
- **yarn.lock**: Dependency management
- **sync-issues.ts**: Custom Notion integration
- **AWS Configuration**: Deployment pipeline integration
- **Database Migrations**: Test environment setup

## Security Considerations
- **Secret Management**: Sensitive tokens stored in GitHub Secrets
- **Branch Protection**: Core branches protected from deletion
- **Access Control**: Repository permissions for runners
- **Environment Isolation**: Test databases isolated from production

## Performance Impact
- **CI Time**: 30-minute timeout prevents runaway processes
- **Parallel Execution**: Lint and test jobs run independently
- **Caching**: Node modules cached between runs
- **Resource Usage**: Self-hosted runner for faster linting

## Troubleshooting

### Common Issues
1. **Test Failures**: Check database service startup
2. **Lint Errors**: Verify ESLint configuration
3. **Branch Deletion**: Check protection rules
4. **Notion Sync**: Verify API tokens and database ID

### Debugging Steps
1. **Check Action Logs**: Review GitHub Actions output
2. **Verify Secrets**: Ensure all required secrets are set
3. **Test Locally**: Run lint and test commands locally
4. **Database Connectivity**: Verify service container health

---

*This documentation covers the GitHub repository configuration for the HongTong API project. These configurations are essential for maintaining code quality, automating workflows, and ensuring consistent development practices.*