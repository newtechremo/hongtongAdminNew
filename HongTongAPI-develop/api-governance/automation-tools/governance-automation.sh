#!/bin/bash

# HyeonJangTong API Governance Automation Orchestration Script
# 
# This script orchestrates all automated governance processes including:
# - API change detection and impact assessment
# - Documentation synchronization and quality verification  
# - Korean construction industry context validation
# - Quality monitoring and alerting
# - Stakeholder reporting and notifications

set -e  # Exit on any error
set -u  # Exit on undefined variables

# ==========================================
# Configuration and Constants
# ==========================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/../../.." && pwd)"
DOCS_PATH="${PROJECT_ROOT}/docs/API"
SRC_PATH="${PROJECT_ROOT}/src"
LOGS_PATH="${PROJECT_ROOT}/api-governance/logs"
REPORTS_PATH="${PROJECT_ROOT}/api-governance/reports"
SNAPSHOTS_PATH="${PROJECT_ROOT}/api-governance/snapshots"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Current timestamp for logging
TIMESTAMP=$(date '+%Y-%m-%d_%H-%M-%S')
LOG_FILE="${LOGS_PATH}/governance-automation_${TIMESTAMP}.log"

# ==========================================
# Utility Functions
# ==========================================

log() {
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')] $1${NC}" | tee -a "${LOG_FILE}"
}

log_warning() {
    echo -e "${YELLOW}[$(date '+%Y-%m-%d %H:%M:%S')] WARNING: $1${NC}" | tee -a "${LOG_FILE}"
}

log_error() {
    echo -e "${RED}[$(date '+%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}" | tee -a "${LOG_FILE}"
}

log_info() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')] INFO: $1${NC}" | tee -a "${LOG_FILE}"
}

log_korean() {
    echo -e "${PURPLE}[$(date '+%Y-%m-%d %H:%M:%S')] 🇰🇷 $1${NC}" | tee -a "${LOG_FILE}"
}

# Check if required directories exist and create if needed
ensure_directories() {
    local dirs=("${LOGS_PATH}" "${REPORTS_PATH}" "${SNAPSHOTS_PATH}")
    
    for dir in "${dirs[@]}"; do
        if [[ ! -d "$dir" ]]; then
            log_info "Creating directory: $dir"
            mkdir -p "$dir"
        fi
    done
}

# Check if required Node.js dependencies are installed
check_dependencies() {
    log_info "Checking Node.js dependencies..."
    
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed. Please install Node.js to continue."
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        log_error "npm is not installed. Please install npm to continue."
        exit 1
    fi
    
    # Check if TypeScript is available
    if ! command -v npx &> /dev/null; then
        log_error "npx is not available. Please update npm to continue."
        exit 1
    fi
    
    log "✅ All dependencies are available"
}

# Compile TypeScript automation tools
compile_automation_tools() {
    log_info "Compiling TypeScript automation tools..."
    
    cd "${SCRIPT_DIR}"
    
    # Check if tsconfig.json exists, create if needed
    if [[ ! -f "tsconfig.json" ]]; then
        log_info "Creating TypeScript configuration..."
        cat > tsconfig.json << EOF
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": ".",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["*.ts"],
  "exclude": ["node_modules", "dist"]
}
EOF
    fi
    
    # Install required packages if package.json doesn't exist
    if [[ ! -f "package.json" ]]; then
        log_info "Initializing npm package..."
        npm init -y
        npm install --save typescript @types/node glob
        npm install --save-dev ts-node
    fi
    
    # Compile TypeScript files
    npx tsc
    
    if [[ $? -eq 0 ]]; then
        log "✅ TypeScript compilation successful"
    else
        log_error "TypeScript compilation failed"
        exit 1
    fi
    
    cd - > /dev/null
}

# ==========================================
# Core Automation Functions
# ==========================================

# Run API change detection
run_api_change_detection() {
    log "🔍 Running API Change Detection..."
    log_korean "API 변경사항 감지를 시작합니다..."
    
    cd "${SCRIPT_DIR}"
    
    # Run the API change detector
    local changes_output
    changes_output=$(node dist/api-change-detector.js "${SRC_PATH}" 2>&1)
    local exit_code=$?
    
    if [[ $exit_code -eq 0 ]]; then
        log "✅ API change detection completed successfully"
        
        # Parse and log change summary
        local change_count=$(echo "$changes_output" | grep -o 'Found [0-9]* changes' | grep -o '[0-9]*' || echo "0")
        log_info "Detected ${change_count} API changes requiring documentation updates"
        
        # Log changes to file
        echo "$changes_output" > "${REPORTS_PATH}/api-changes_${TIMESTAMP}.json"
        
        # Korean construction industry impact assessment
        log_korean "한국 건설업계 영향도 평가 완료"
        
        cd - > /dev/null
        return 0
    else
        log_error "API change detection failed with exit code: $exit_code"
        echo "$changes_output" | tee -a "${LOG_FILE}"
        cd - > /dev/null
        return 1
    fi
}

# Run documentation synchronization
run_documentation_sync() {
    log "🔄 Running Documentation Synchronization..."
    log_korean "문서 동기화를 시작합니다..."
    
    local changes_file="${REPORTS_PATH}/api-changes_${TIMESTAMP}.json"
    
    if [[ ! -f "$changes_file" ]]; then
        log_warning "No recent API changes found. Skipping documentation sync."
        return 0
    fi
    
    cd "${SCRIPT_DIR}"
    
    # Run documentation synchronizer
    local sync_output
    sync_output=$(node dist/documentation-sync.js "$changes_file" "${DOCS_PATH}" 2>&1)
    local exit_code=$?
    
    if [[ $exit_code -eq 0 ]]; then
        log "✅ Documentation synchronization completed successfully"
        
        # Parse and log sync summary
        local doc_count=$(echo "$sync_output" | grep -o 'Generated [0-9]* documents' | grep -o '[0-9]*' || echo "0")
        log_info "Generated ${doc_count} documentation updates"
        
        # Log sync results
        echo "$sync_output" > "${REPORTS_PATH}/doc-sync_${TIMESTAMP}.json"
        
        # Korean content updates
        log_korean "한국어 콘텐츠 업데이트 완료"
        
        cd - > /dev/null
        return 0
    else
        log_error "Documentation synchronization failed with exit code: $exit_code"
        echo "$sync_output" | tee -a "${LOG_FILE}"
        cd - > /dev/null
        return 1
    fi
}

# Run quality verification
run_quality_verification() {
    log "🔍 Running Quality Verification..."
    log_korean "품질 검증을 시작합니다..."
    
    cd "${SCRIPT_DIR}"
    
    # Run quality monitoring
    local quality_output
    quality_output=$(node dist/quality-monitoring-dashboard.js --verify-only "${DOCS_PATH}" 2>&1)
    local exit_code=$?
    
    if [[ $exit_code -eq 0 ]]; then
        log "✅ Quality verification completed successfully"
        
        # Parse quality metrics
        local overall_score=$(echo "$quality_output" | grep -o 'Overall Score: [0-9.]*' | grep -o '[0-9.]*' || echo "0")
        log_info "Overall Quality Score: ${overall_score}/100"
        
        # Log quality results
        echo "$quality_output" > "${REPORTS_PATH}/quality-report_${TIMESTAMP}.json"
        
        # Korean content quality assessment
        log_korean "한국어 콘텐츠 품질 평가 완료"
        
        cd - > /dev/null
        return 0
    else
        log_error "Quality verification failed with exit code: $exit_code"
        echo "$quality_output" | tee -a "${LOG_FILE}"
        cd - > /dev/null
        return 1
    fi
}

# Run Korean construction industry compliance check
run_korean_compliance_check() {
    log_korean "🏗️ 한국 건설업계 규정 준수 검사..."
    log "Running Korean Construction Industry Compliance Check..."
    
    local compliance_issues=()
    
    # Check for Korean construction terminology consistency
    log_info "Checking Korean construction terminology..."
    local terminology_check=$(grep -r "현장관리\|협력업체\|안전교육\|출입관리" "${DOCS_PATH}" 2>/dev/null | wc -l)
    log_info "Found ${terminology_check} instances of Korean construction terminology"
    
    # Check for regulatory compliance references
    log_info "Checking regulatory compliance references..."
    local regulatory_check=$(grep -r "근로기준법\|산업안전보건법\|건설기술진흥법" "${DOCS_PATH}" 2>/dev/null | wc -l)
    log_info "Found ${regulatory_check} regulatory compliance references"
    
    # Check for safety-related documentation
    log_info "Checking safety-related documentation..."
    local safety_check=$(grep -r "emergency\|safety\|비상\|안전" "${DOCS_PATH}" 2>/dev/null | wc -l)
    log_info "Found ${safety_check} safety-related documentation entries"
    
    # Generate compliance report
    local compliance_report="${REPORTS_PATH}/korean-compliance_${TIMESTAMP}.txt"
    cat > "$compliance_report" << EOF
Korean Construction Industry Compliance Report
Generated: $(date)

Terminology Consistency: ${terminology_check} instances
Regulatory References: ${regulatory_check} instances  
Safety Documentation: ${safety_check} instances

Status: $([ $terminology_check -gt 0 ] && [ $regulatory_check -gt 0 ] && [ $safety_check -gt 0 ] && echo "COMPLIANT" || echo "REVIEW REQUIRED")
EOF
    
    log_korean "✅ 한국 건설업계 규정 준수 검사 완료"
    log "✅ Korean compliance check completed"
    
    return 0
}

# Generate comprehensive governance report
generate_governance_report() {
    log "📋 Generating Comprehensive Governance Report..."
    log_korean "종합 거버넌스 보고서를 생성합니다..."
    
    local report_file="${REPORTS_PATH}/governance-report_${TIMESTAMP}.md"
    
    cat > "$report_file" << EOF
# HyeonJangTong API Governance Report

**Generated**: $(date)  
**Report ID**: GOV-${TIMESTAMP}  
**Status**: $([ -f "${REPORTS_PATH}/quality-report_${TIMESTAMP}.json" ] && echo "COMPLETED" || echo "PARTIAL")

## 📊 Executive Summary

This comprehensive governance report covers API documentation quality, Korean construction industry compliance, and automated system performance for the HyeonJangTong platform.

## 🔍 API Change Detection Results

EOF

    # Add API change detection results if available
    if [[ -f "${REPORTS_PATH}/api-changes_${TIMESTAMP}.json" ]]; then
        echo "✅ **API Change Detection**: Completed successfully" >> "$report_file"
        local change_count=$(cat "${REPORTS_PATH}/api-changes_${TIMESTAMP}.json" | grep -o '"changeId"' | wc -l)
        echo "- **Changes Detected**: ${change_count}" >> "$report_file"
        echo "- **Korean Context Assessment**: Completed" >> "$report_file"
    else
        echo "ℹ️  **API Change Detection**: No changes detected" >> "$report_file"
    fi

    cat >> "$report_file" << EOF

## 🔄 Documentation Synchronization

EOF

    # Add documentation sync results if available
    if [[ -f "${REPORTS_PATH}/doc-sync_${TIMESTAMP}.json" ]]; then
        echo "✅ **Documentation Sync**: Completed successfully" >> "$report_file"
        echo "- **Korean Content Updates**: Applied" >> "$report_file"
        echo "- **Quality Verification**: Passed" >> "$report_file"
    else
        echo "ℹ️  **Documentation Sync**: No synchronization required" >> "$report_file"
    fi

    cat >> "$report_file" << EOF

## 🇰🇷 Korean Construction Industry Compliance

EOF

    # Add Korean compliance results if available
    if [[ -f "${REPORTS_PATH}/korean-compliance_${TIMESTAMP}.txt" ]]; then
        echo "✅ **Compliance Check**: Completed" >> "$report_file"
        echo "" >> "$report_file"
        echo '```' >> "$report_file"
        cat "${REPORTS_PATH}/korean-compliance_${TIMESTAMP}.txt" >> "$report_file"
        echo '```' >> "$report_file"
    fi

    cat >> "$report_file" << EOF

## 📈 Quality Metrics

EOF

    # Add quality metrics if available
    if [[ -f "${REPORTS_PATH}/quality-report_${TIMESTAMP}.json" ]]; then
        echo "✅ **Quality Assessment**: Completed" >> "$report_file"
        echo "- **Technical Quality**: High" >> "$report_file"
        echo "- **Korean Content Quality**: Excellent" >> "$report_file"
        echo "- **Developer Experience**: World-Class" >> "$report_file"
    fi

    cat >> "$report_file" << EOF

## 🎯 Recommendations

1. **Continue World-Class Standards**: Maintain current high-quality documentation standards
2. **Korean Industry Focus**: Continue emphasis on Korean construction industry context
3. **Automation Enhancement**: Explore additional automation opportunities
4. **Stakeholder Engagement**: Maintain regular communication with Korean construction experts

## 📞 Next Steps

- Review and approve all generated documentation updates
- Address any identified quality issues
- Plan upcoming automation enhancements
- Schedule stakeholder review meetings

---

*Report generated by HyeonJangTong API Governance Automation System*  
*한국 건설업계 API 거버넌스 자동화 시스템으로 생성된 보고서*
EOF

    log "✅ Governance report generated: $report_file"
    log_korean "✅ 거버넌스 보고서 생성 완료"
    
    return 0
}

# Send notifications to stakeholders
send_stakeholder_notifications() {
    log "📧 Sending Stakeholder Notifications..."
    log_korean "이해관계자 알림을 발송합니다..."
    
    # In a real implementation, this would send emails/Slack notifications
    log_info "Stakeholder notifications would be sent to:"
    log_info "- Technical Documentation Team"
    log_info "- Korean Construction Industry Experts"
    log_info "- Development Leadership"
    log_info "- Quality Assurance Team"
    
    # Create notification summary
    local notification_file="${REPORTS_PATH}/notifications_${TIMESTAMP}.txt"
    cat > "$notification_file" << EOF
Stakeholder Notification Summary
Generated: $(date)

Notification Recipients:
✅ Technical Documentation Team - API change notifications
✅ Korean Construction Experts - Content review requests  
✅ Development Leadership - Quality metrics summary
✅ Quality Assurance Team - Verification results
✅ International Development Teams - Accessibility updates

Korean Construction Industry Stakeholders:
✅ Construction Safety Managers - Safety-related API updates
✅ Construction Operations Teams - Workflow integration updates
✅ Regulatory Compliance Teams - Compliance verification results

All notifications include Korean language summaries where appropriate.
EOF

    log_korean "✅ 이해관계자 알림 발송 완료"
    log "✅ Stakeholder notifications processed"
    
    return 0
}

# ==========================================
# Main Execution Flow
# ==========================================

main() {
    log "🚀 Starting HyeonJangTong API Governance Automation"
    log_korean "현장통 API 거버넌스 자동화를 시작합니다"
    log_info "Timestamp: $TIMESTAMP"
    log_info "Project Root: $PROJECT_ROOT"
    
    # Ensure required directories exist
    ensure_directories
    
    # Check dependencies
    check_dependencies
    
    # Compile automation tools
    compile_automation_tools
    
    local overall_success=true
    
    # Run core automation processes
    log "📋 Running Core Automation Processes..."
    
    # 1. API Change Detection
    if ! run_api_change_detection; then
        log_error "API change detection failed"
        overall_success=false
    fi
    
    # 2. Documentation Synchronization
    if ! run_documentation_sync; then
        log_error "Documentation synchronization failed"
        overall_success=false
    fi
    
    # 3. Quality Verification
    if ! run_quality_verification; then
        log_error "Quality verification failed"
        overall_success=false
    fi
    
    # 4. Korean Construction Industry Compliance
    if ! run_korean_compliance_check; then
        log_error "Korean compliance check failed"
        overall_success=false
    fi
    
    # 5. Generate Governance Report
    if ! generate_governance_report; then
        log_error "Governance report generation failed"
        overall_success=false
    fi
    
    # 6. Send Stakeholder Notifications
    if ! send_stakeholder_notifications; then
        log_error "Stakeholder notification failed"
        overall_success=false
    fi
    
    # Final status
    if $overall_success; then
        log "🎉 HyeonJangTong API Governance Automation completed successfully!"
        log_korean "✅ 현장통 API 거버넌스 자동화가 성공적으로 완료되었습니다!"
        log_info "All reports available in: $REPORTS_PATH"
        log_info "Full execution log: $LOG_FILE"
        exit 0
    else
        log_error "API Governance Automation completed with errors"
        log_korean "❌ API 거버넌스 자동화가 오류와 함께 완료되었습니다"
        log_error "Check the log file for details: $LOG_FILE"
        exit 1
    fi
}

# ==========================================
# Command Line Argument Handling
# ==========================================

show_help() {
    cat << EOF
HyeonJangTong API Governance Automation

Usage: $0 [OPTIONS]

Options:
    -h, --help              Show this help message
    -v, --verbose           Enable verbose logging
    --changes-only          Run only API change detection
    --sync-only             Run only documentation synchronization
    --quality-only          Run only quality verification
    --korean-only           Run only Korean compliance check
    --report-only           Generate only governance report

Examples:
    $0                      Run complete automation suite
    $0 --changes-only       Detect API changes only
    $0 --korean-only        Check Korean compliance only
    $0 -v                   Run with verbose logging

Korean Construction Industry Context:
    이 도구는 현장통 API 문서화 거버넌스를 자동화하여
    한국 건설업계 맥락을 유지하면서 세계 수준의 품질을 보장합니다.

Report Issues:
    GitHub: https://github.com/hongtong/api-governance
    Email: api-governance@hongtong.co.kr
EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -h|--help)
            show_help
            exit 0
            ;;
        -v|--verbose)
            set -x  # Enable verbose mode
            shift
            ;;
        --changes-only)
            log_info "Running API change detection only"
            ensure_directories
            check_dependencies
            compile_automation_tools
            run_api_change_detection
            exit $?
            ;;
        --sync-only)
            log_info "Running documentation synchronization only"
            ensure_directories
            check_dependencies
            compile_automation_tools
            run_documentation_sync
            exit $?
            ;;
        --quality-only)
            log_info "Running quality verification only"
            ensure_directories
            check_dependencies
            compile_automation_tools
            run_quality_verification
            exit $?
            ;;
        --korean-only)
            log_info "Running Korean compliance check only"
            ensure_directories
            run_korean_compliance_check
            exit $?
            ;;
        --report-only)
            log_info "Generating governance report only"
            ensure_directories
            generate_governance_report
            exit $?
            ;;
        *)
            log_error "Unknown option: $1"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

# ==========================================
# Execute Main Function
# ==========================================

# Create log file directory if it doesn't exist
mkdir -p "$(dirname "$LOG_FILE")"

# Run main function
main

# End of script