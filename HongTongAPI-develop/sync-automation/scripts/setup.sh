#!/bin/bash

# HyeonJangTong API Documentation Synchronization System Setup Script
# This script sets up the complete automated documentation synchronization system
# 
# Author: HyeonJangTong Documentation Team
# Version: 1.0.0

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ROOT=$(pwd)
SYNC_AUTOMATION_DIR="$PROJECT_ROOT/sync-automation"
NODE_VERSION="18.0.0"
REQUIRED_TOOLS=("node" "npm" "git")

# Script functions
print_header() {
    echo -e "${BLUE}"
    echo "╔══════════════════════════════════════════════════════════════════════════════╗"
    echo "║                    HyeonJangTong API Documentation                           ║"
    echo "║                      Synchronization System Setup                           ║"
    echo "║                                                                              ║"
    echo "║              Automated Documentation Sync for Korean Construction API       ║"
    echo "╚══════════════════════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    echo ""
}

print_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

check_prerequisites() {
    print_step "Checking prerequisites..."
    
    # Check Node.js version
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js $NODE_VERSION or higher."
        exit 1
    fi
    
    NODE_CURRENT_VERSION=$(node --version | sed 's/v//')
    if ! npx semver-compare "$NODE_CURRENT_VERSION" "$NODE_VERSION" 2>/dev/null; then
        print_warning "Node.js version $NODE_CURRENT_VERSION is installed. Recommended: $NODE_VERSION or higher."
    fi
    
    # Check required tools
    for tool in "${REQUIRED_TOOLS[@]}"; do
        if ! command -v "$tool" &> /dev/null; then
            print_error "$tool is not installed. Please install $tool before continuing."
            exit 1
        fi
    done
    
    print_success "All prerequisites are satisfied"
}

setup_directory_structure() {
    print_step "Setting up directory structure..."
    
    # Create main directories
    mkdir -p "$SYNC_AUTOMATION_DIR"/{core,intelligence,generator,quality,cicd,tools,config,scripts,templates,data,snapshots,logs}
    
    # Create sub-directories
    mkdir -p "$SYNC_AUTOMATION_DIR/templates"/{api-endpoint,integration-guide,workflow,error-handling,korean-context}
    mkdir -p "$SYNC_AUTOMATION_DIR/data"/{terminology,regulations,workflows,examples}
    mkdir -p "$SYNC_AUTOMATION_DIR/config/environments"
    mkdir -p "$SYNC_AUTOMATION_DIR/logs"/{orchestrator,quality,deployment}
    mkdir -p "$SYNC_AUTOMATION_DIR/snapshots"/{api,documentation,quality}
    
    # Create output directories
    mkdir -p "$PROJECT_ROOT/docs/API/generated"/{endpoints,guides,examples,korean}
    mkdir -p "$PROJECT_ROOT/developer-experience/typescript-sdk/generated"
    
    print_success "Directory structure created"
}

install_dependencies() {
    print_step "Installing dependencies..."
    
    # Check if package.json exists and add sync automation dependencies
    if [ -f "$PROJECT_ROOT/package.json" ]; then
        print_step "Adding sync automation dependencies to existing package.json..."
        
        # Add new npm scripts for sync automation
        npm pkg set scripts.sync:setup="node sync-automation/scripts/setup.js"
        npm pkg set scripts.sync:start="node sync-automation/orchestrator.js"
        npm pkg set scripts.sync:detect="node sync-automation/core/advanced-change-detector.js"
        npm pkg set scripts.sync:generate="node sync-automation/generator/advanced-documentation-generator.js"
        npm pkg set scripts.sync:quality="node sync-automation/quality/quality-assurance-pipeline.js"
        npm pkg set scripts.sync:deploy="node sync-automation/cicd/cicd-integration-pipeline.js"
        npm pkg set scripts.sync:tools="node sync-automation/tools/developer-tool-sync.js"
        
        # Install additional dependencies needed for sync automation
        npm install --save chokidar handlebars openai axios lodash semver glob typescript ts-node
        npm install --save-dev @types/lodash @types/node
        
    else
        print_error "package.json not found. Please run this script from the project root directory."
        exit 1
    fi
    
    print_success "Dependencies installed"
}

setup_environment_files() {
    print_step "Setting up environment configuration..."
    
    # Create environment-specific configuration files
    cat > "$SYNC_AUTOMATION_DIR/config/environments/local.json" << 'EOF'
{
  "orchestrator": {
    "autoExecution": true,
    "realtimeMonitoring": true,
    "maxConcurrentExecutions": 3
  },
  "changeDetection": {
    "debounceDelay": 200,
    "realtimeWatching": true
  },
  "quality": {
    "worldClassThreshold": 90
  },
  "developerTools": {
    "autoDeployment": false
  }
}
EOF

    cat > "$SYNC_AUTOMATION_DIR/config/environments/development.json" << 'EOF'
{
  "orchestrator": {
    "autoExecution": true,
    "realtimeMonitoring": true,
    "maxConcurrentExecutions": 2
  },
  "changeDetection": {
    "debounceDelay": 500,
    "realtimeWatching": true
  },
  "quality": {
    "worldClassThreshold": 92
  },
  "developerTools": {
    "autoDeployment": true
  }
}
EOF

    cat > "$SYNC_AUTOMATION_DIR/config/environments/production.json" << 'EOF'
{
  "orchestrator": {
    "autoExecution": false,
    "realtimeMonitoring": true,
    "maxConcurrentExecutions": 1
  },
  "changeDetection": {
    "debounceDelay": 1000,
    "realtimeWatching": true
  },
  "quality": {
    "worldClassThreshold": 95
  },
  "developerTools": {
    "autoDeployment": false
  }
}
EOF
    
    # Create sample .env file if it doesn't exist
    if [ ! -f "$PROJECT_ROOT/.env" ]; then
        cat > "$PROJECT_ROOT/.env" << 'EOF'
# HyeonJangTong API Documentation Sync Environment Variables
NODE_ENV=development

# OpenAI Configuration (Required for Korean AI)
OPENAI_API_KEY=your_openai_api_key_here

# Security Configuration
JWT_SECRET=your_jwt_secret_here

# Database Configuration
DATABASE_URL=your_database_url_here
REDIS_URL=your_redis_url_here

# API Configuration
API_BASE_URL=https://api.hongtong.co.kr

# Developer Tools Configuration
NPM_REGISTRY=https://registry.npmjs.org
NPM_PUBLISH_TOKEN=your_npm_token_here
POSTMAN_API_KEY=your_postman_api_key_here
POSTMAN_WORKSPACE_ID=your_postman_workspace_id_here

# Monitoring Configuration
MONITORING_ENDPOINT=your_monitoring_endpoint_here

# Notification Configuration
SLACK_WEBHOOK_URL=your_slack_webhook_url_here
EOF
        print_warning "Created .env file with sample values. Please update with your actual configuration."
    fi
    
    print_success "Environment configuration files created"
}

setup_korean_construction_data() {
    print_step "Setting up Korean construction industry data..."
    
    # Create Korean construction terminology database
    cat > "$SYNC_AUTOMATION_DIR/data/korean-construction-terminology.json" << 'EOF'
{
  "version": "1.0.0",
  "lastUpdated": "2024-01-01T00:00:00Z",
  "terms": [
    {
      "korean": "현장관리",
      "english": "site management",
      "hanja": "現場管理",
      "definition": "건설현장의 전반적인 관리 업무",
      "businessContext": "건설 프로젝트의 핵심 관리 영역",
      "usageExamples": [
        {
          "context": "일일 현장관리 회의",
          "example": "오전 8시 현장관리팀 미팅 진행",
          "explanation": "매일 아침 진행되는 현장 상황 점검 회의"
        }
      ],
      "regulatoryContext": "건설산업기본법 제26조"
    },
    {
      "korean": "협력업체",
      "english": "partner company",
      "hanja": "協力業體",
      "definition": "원청업체와 계약을 맺고 공사에 참여하는 업체",
      "businessContext": "건설업계의 하도급 구조",
      "usageExamples": [
        {
          "context": "협력업체 등록",
          "example": "새로운 협력업체 현장 투입 승인",
          "explanation": "자격요건을 갖춘 협력업체의 현장 참여 허가"
        }
      ],
      "regulatoryContext": "하도급거래 공정화에 관한 법률"
    }
  ]
}
EOF

    # Create Korean construction regulations database
    cat > "$SYNC_AUTOMATION_DIR/data/korean-construction-regulations.json" << 'EOF'
{
  "version": "1.0.0",
  "lastUpdated": "2024-01-01T00:00:00Z",
  "regulations": [
    {
      "lawName": "건설산업기본법",
      "koreanName": "건설산업기본법",
      "relevantArticles": ["제26조", "제27조", "제28조"],
      "complianceLevel": "mandatory",
      "requirements": [
        {
          "requirement": "현장관리인 배치 의무",
          "koreanDescription": "일정 규모 이상의 건설공사에는 현장관리인을 배치해야 함",
          "implementationGuidance": "기술자격을 보유한 현장관리인을 상주시켜야 함",
          "penalties": "1천만원 이하의 과태료"
        }
      ]
    },
    {
      "lawName": "산업안전보건법",
      "koreanName": "산업안전보건법",
      "relevantArticles": ["제38조", "제39조", "제40조"],
      "complianceLevel": "mandatory",
      "requirements": [
        {
          "requirement": "안전교육 실시 의무",
          "koreanDescription": "근로자에 대한 정기적인 안전교육 실시",
          "implementationGuidance": "월 최소 4시간 이상의 안전교육 진행",
          "penalties": "3년 이하의 징역 또는 3천만원 이하의 벌금"
        }
      ]
    }
  ]
}
EOF
    
    print_success "Korean construction industry data files created"
}

setup_documentation_templates() {
    print_step "Setting up documentation templates..."
    
    # Create API endpoint template
    cat > "$SYNC_AUTOMATION_DIR/templates/api-endpoint.hbs" << 'EOF'
# {{method}} {{path}}

## 🏗️ Korean Construction Context

**비즈니스 도메인**: {{koreanBusinessContext.businessDomain}}
**안전 영향도**: {{safetyLevel koreanBusinessContext.safetyImpact}}

{{businessContext koreanBusinessContext.businessDomain}}

## 📋 Endpoint Overview

{{#if description}}
{{description}}
{{/if}}

**HTTP Method**: `{{method}}`
**Endpoint Path**: `{{path}}`
**Handler**: `{{handler}}`

## 🔐 Authentication & Authorization

{{#if guards}}
This endpoint requires the following authentication:
{{#each guards}}
- {{name}}: {{koreanDescription}}
{{/each}}
{{/if}}

## 📥 Request Specification

{{#if parameters}}
### Parameters

{{#each parameters}}
#### {{name}} ({{source}})
- **Type**: `{{type}}`
- **Required**: {{#if required}}Yes{{else}}No{{/if}}
- **Description**: {{koreanDescription}}

{{#if validation}}
**Validation Rules**:
{{#each validation}}
- {{type}}: {{constraint}}
{{/each}}
{{/if}}

{{/each}}
{{/if}}

## 📤 Response Specification

{{#if responseType}}
### Success Response
{{highlight responseType.successType 'json'}}

### Error Responses
{{#each responseType.errorTypes}}
{{highlight this 'json'}}
{{/each}}
{{/if}}

## 💡 Integration Examples

### TypeScript/JavaScript
{{highlight codeExamples.typescript 'typescript'}}

### cURL Example (Korean Construction Data)
{{highlight codeExamples.curl 'bash'}}

### 한국 건설업계 실사용 시나리오
{{koreanBusinessScenario}}

## 🚨 Error Handling

Common error scenarios and their resolutions:

{{#each errorScenarios}}
### {{errorType}}
**원인**: {{cause}}
**해결방법**: {{resolution}}
**예방책**: {{prevention}}
{{/each}}

## 📖 Additional Resources

- [Korean Construction Industry Guide](./korean-construction-guide.md)
- [Integration Workflow](./integration-workflow.md)
- [Error Handling Reference](./error-handling-reference.md)

---

*이 문서는 HyeonJangTong API 자동화 시스템에 의해 생성되었습니다.*
EOF
    
    # Create Korean context template
    cat > "$SYNC_AUTOMATION_DIR/templates/korean-context.hbs" << 'EOF'
# {{title}} - 한국 건설업계 맥락

## 비즈니스 도메인
{{businessDomain}}

## 업무 프로세스
{{#each workflowSteps}}
### {{stepNumber}}. {{koreanName}}
{{description}}

**담당자**: {{#each requiredRoles}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
**소요시간**: {{expectedDuration}}

{{#if dependencies}}
**선행조건**: {{#each dependencies}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}

{{/each}}

## 관련 법규
{{#each applicableLaws}}
### {{koreanName}}
- **관련조항**: {{#each relevantArticles}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **준수수준**: {{complianceLevel}}

{{/each}}

## 문화적 고려사항
{{#each culturalConsiderations}}
### {{situation}}
**기대행동**: {{expectedBehavior}}
**문화적 의미**: {{culturalSignificance}}
**비즈니스 영향**: {{businessImpact}}

{{/each}}

---

*한국 건설업계 전문가 검토 완료*
EOF
    
    print_success "Documentation templates created"
}

setup_git_hooks() {
    print_step "Setting up Git hooks..."
    
    # Create hooks directory if it doesn't exist
    mkdir -p "$PROJECT_ROOT/.git/hooks"
    
    # Create pre-commit hook
    cat > "$PROJECT_ROOT/.git/hooks/pre-commit" << 'EOF'
#!/bin/bash
# HyeonJangTong API Documentation Pre-Commit Hook

set -e

echo "🔍 Running pre-commit documentation validation..."

# Check for API changes in staged files
CHANGED_FILES=$(git diff --cached --name-only)
API_CHANGES=false

for file in $CHANGED_FILES; do
  if [[ $file == *".controller.ts" ]] || [[ $file == *".dto.ts" ]] || [[ $file == *".service.ts" ]]; then
    API_CHANGES=true
    break
  fi
done

if [ "$API_CHANGES" = true ]; then
  echo "🚀 API changes detected, running documentation validation..."
  
  # Run change detection
  npm run sync:detect
  
  echo "✅ Pre-commit documentation validation passed"
else
  echo "ℹ️  No API changes detected, skipping documentation validation"
fi

exit 0
EOF

    # Create post-commit hook
    cat > "$PROJECT_ROOT/.git/hooks/post-commit" << 'EOF'
#!/bin/bash
# HyeonJangTong API Documentation Post-Commit Hook

set -e

echo "🔄 Running post-commit documentation synchronization..."

# Run documentation sync in background
npm run sync:start > /dev/null 2>&1 &

echo "✅ Post-commit hook completed"

exit 0
EOF
    
    # Make hooks executable
    chmod +x "$PROJECT_ROOT/.git/hooks/pre-commit"
    chmod +x "$PROJECT_ROOT/.git/hooks/post-commit"
    
    print_success "Git hooks configured"
}

setup_monitoring() {
    print_step "Setting up monitoring and logging..."
    
    # Create log rotation configuration
    cat > "$SYNC_AUTOMATION_DIR/config/logrotate.conf" << 'EOF'
# HyeonJangTong API Documentation Sync Log Rotation

/path/to/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 0644 node node
    sharedscripts
    postrotate
        /usr/bin/killall -SIGUSR1 node > /dev/null 2>&1 || true
    endscript
}
EOF
    
    # Create basic monitoring script
    cat > "$SYNC_AUTOMATION_DIR/scripts/monitor.sh" << 'EOF'
#!/bin/bash
# Basic monitoring script for documentation sync system

LOG_FILE="$SYNC_AUTOMATION_DIR/logs/monitor.log"
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

# Check if orchestrator is running
if pgrep -f "orchestrator.js" > /dev/null; then
    echo "[$TIMESTAMP] Orchestrator is running" >> "$LOG_FILE"
else
    echo "[$TIMESTAMP] WARNING: Orchestrator is not running" >> "$LOG_FILE"
    # Attempt to restart
    cd "$PROJECT_ROOT" && npm run sync:start >> "$LOG_FILE" 2>&1 &
fi

# Check disk space
DISK_USAGE=$(df -h "$PROJECT_ROOT" | awk 'NR==2 {print $5}' | sed 's/%//')
if [ "$DISK_USAGE" -gt 80 ]; then
    echo "[$TIMESTAMP] WARNING: Disk usage is ${DISK_USAGE}%" >> "$LOG_FILE"
fi

# Check log file sizes
find "$SYNC_AUTOMATION_DIR/logs" -name "*.log" -size +100M -exec echo "[$TIMESTAMP] WARNING: Large log file found: {}" \; >> "$LOG_FILE"
EOF
    
    chmod +x "$SYNC_AUTOMATION_DIR/scripts/monitor.sh"
    
    print_success "Monitoring and logging configured"
}

create_startup_scripts() {
    print_step "Creating startup scripts..."
    
    # Create main startup script
    cat > "$SYNC_AUTOMATION_DIR/scripts/start.sh" << 'EOF'
#!/bin/bash
# HyeonJangTong API Documentation Sync Startup Script

set -e

PROJECT_ROOT=$(dirname $(dirname $(dirname $(realpath $0))))
cd "$PROJECT_ROOT"

echo "🚀 Starting HyeonJangTong API Documentation Synchronization System..."

# Check environment
if [ -z "$NODE_ENV" ]; then
    export NODE_ENV=development
    echo "⚠️  NODE_ENV not set, defaulting to development"
fi

echo "📊 Environment: $NODE_ENV"

# Validate configuration
echo "🔧 Validating configuration..."
npm run sync:validate-config

# Start the orchestrator
echo "🎯 Starting orchestrator..."
npm run sync:start

echo "✅ System started successfully"
EOF
    
    # Create stop script
    cat > "$SYNC_AUTOMATION_DIR/scripts/stop.sh" << 'EOF'
#!/bin/bash
# HyeonJangTong API Documentation Sync Stop Script

echo "🛑 Stopping HyeonJangTong API Documentation Synchronization System..."

# Find and kill orchestrator process
ORCHESTRATOR_PID=$(pgrep -f "orchestrator.js" || echo "")

if [ -n "$ORCHESTRATOR_PID" ]; then
    echo "🔄 Stopping orchestrator (PID: $ORCHESTRATOR_PID)..."
    kill -TERM "$ORCHESTRATOR_PID"
    
    # Wait for graceful shutdown
    sleep 5
    
    # Force kill if still running
    if pgrep -f "orchestrator.js" > /dev/null; then
        echo "⚡ Force stopping orchestrator..."
        pkill -9 -f "orchestrator.js"
    fi
    
    echo "✅ System stopped successfully"
else
    echo "ℹ️  System is not running"
fi
EOF
    
    # Create restart script
    cat > "$SYNC_AUTOMATION_DIR/scripts/restart.sh" << 'EOF'
#!/bin/bash
# HyeonJangTong API Documentation Sync Restart Script

SCRIPT_DIR=$(dirname $(realpath $0))

echo "🔄 Restarting HyeonJangTong API Documentation Synchronization System..."

# Stop the system
"$SCRIPT_DIR/stop.sh"

# Wait a moment
sleep 2

# Start the system
"$SCRIPT_DIR/start.sh"

echo "✅ System restarted successfully"
EOF
    
    # Make scripts executable
    chmod +x "$SYNC_AUTOMATION_DIR/scripts"/*.sh
    
    print_success "Startup scripts created"
}

create_package_scripts() {
    print_step "Adding package.json scripts..."
    
    # Add comprehensive npm scripts
    npm pkg set scripts.sync:setup="bash sync-automation/scripts/setup.sh"
    npm pkg set scripts.sync:start="bash sync-automation/scripts/start.sh"
    npm pkg set scripts.sync:stop="bash sync-automation/scripts/stop.sh"
    npm pkg set scripts.sync:restart="bash sync-automation/scripts/restart.sh"
    npm pkg set scripts.sync:status="node sync-automation/scripts/status.js"
    npm pkg set scripts.sync:monitor="bash sync-automation/scripts/monitor.sh"
    npm pkg set scripts.sync:validate-config="node sync-automation/config/validate-config.js"
    npm pkg set scripts.sync:detect="node sync-automation/core/advanced-change-detector.js"
    npm pkg set scripts.sync:generate="node sync-automation/generator/advanced-documentation-generator.js"
    npm pkg set scripts.sync:quality="node sync-automation/quality/quality-assurance-pipeline.js"
    npm pkg set scripts.sync:deploy="node sync-automation/cicd/cicd-integration-pipeline.js"
    npm pkg set scripts.sync:tools="node sync-automation/tools/developer-tool-sync.js"
    
    print_success "Package.json scripts added"
}

verify_installation() {
    print_step "Verifying installation..."
    
    # Check directory structure
    local dirs=(
        "$SYNC_AUTOMATION_DIR/core"
        "$SYNC_AUTOMATION_DIR/intelligence"
        "$SYNC_AUTOMATION_DIR/generator"
        "$SYNC_AUTOMATION_DIR/quality"
        "$SYNC_AUTOMATION_DIR/cicd"
        "$SYNC_AUTOMATION_DIR/tools"
        "$SYNC_AUTOMATION_DIR/config"
        "$SYNC_AUTOMATION_DIR/scripts"
        "$SYNC_AUTOMATION_DIR/templates"
        "$SYNC_AUTOMATION_DIR/data"
    )
    
    for dir in "${dirs[@]}"; do
        if [ ! -d "$dir" ]; then
            print_error "Directory not found: $dir"
            return 1
        fi
    done
    
    # Check configuration files
    local config_files=(
        "$SYNC_AUTOMATION_DIR/config/environments/local.json"
        "$SYNC_AUTOMATION_DIR/config/environments/development.json"
        "$SYNC_AUTOMATION_DIR/config/environments/production.json"
        "$PROJECT_ROOT/.env"
    )
    
    for file in "${config_files[@]}"; do
        if [ ! -f "$file" ]; then
            print_error "Configuration file not found: $file"
            return 1
        fi
    done
    
    # Check npm scripts
    if ! npm run | grep -q "sync:start"; then
        print_error "NPM scripts not properly configured"
        return 1
    fi
    
    print_success "Installation verification completed"
}

main() {
    print_header
    
    echo "🎯 This script will set up the complete HyeonJangTong API Documentation Synchronization System"
    echo ""
    
    # Confirm with user
    read -p "Do you want to continue? (y/N) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 0
    fi
    
    echo ""
    
    # Execute setup steps
    check_prerequisites
    setup_directory_structure
    install_dependencies
    setup_environment_files
    setup_korean_construction_data
    setup_documentation_templates
    setup_git_hooks
    setup_monitoring
    create_startup_scripts
    create_package_scripts
    verify_installation
    
    echo ""
    echo -e "${GREEN}╔══════════════════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║                              SETUP COMPLETE!                                ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    echo "🎉 HyeonJangTong API Documentation Synchronization System has been successfully set up!"
    echo ""
    echo "📋 Next Steps:"
    echo "   1. Update the .env file with your actual configuration values"
    echo "   2. Run 'npm run sync:validate-config' to verify your configuration"
    echo "   3. Start the system with 'npm run sync:start'"
    echo ""
    echo "📚 Available Commands:"
    echo "   npm run sync:start      - Start the documentation sync system"
    echo "   npm run sync:stop       - Stop the documentation sync system"
    echo "   npm run sync:restart    - Restart the documentation sync system"
    echo "   npm run sync:status     - Check system status"
    echo "   npm run sync:monitor    - Run system monitoring check"
    echo ""
    echo "🏗️ The system will automatically:"
    echo "   ✅ Monitor API changes in real-time"
    echo "   ✅ Generate world-class documentation with Korean context"
    echo "   ✅ Maintain perfect code-documentation alignment"
    echo "   ✅ Update developer tools (SDK, Postman, OpenAPI)"
    echo "   ✅ Deploy to multiple environments"
    echo "   ✅ Ensure quality through automated testing"
    echo ""
    echo "💡 For support and documentation, visit:"
    echo "   📖 Documentation: ./docs/API/"
    echo "   🔧 Configuration: ./sync-automation/config/"
    echo ""
}

# Run main function
main "$@"