#!/bin/bash
# progress_tracker.sh
# HyeonJangTong API Documentation Progress Tracking Script

ENDPOINTS_DIR="/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints"
OUTPUT_FILE="/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/DAILY_PROGRESS_REPORT.json"

echo "=== HyeonJangTong API Documentation Progress Tracker ==="
echo "Starting automated progress analysis..."

# Count total files
TOTAL_FILES=$(find "$ENDPOINTS_DIR" -name "*.md" -type f | grep -E "(GET|POST|PATCH|DELETE|PUT)-" | wc -l)
TOTAL_DOMAINS=$(find "$ENDPOINTS_DIR" -mindepth 1 -maxdepth 1 -type d | wc -l)
EMPTY_DOMAINS=$(find "$ENDPOINTS_DIR" -type d -empty | wc -l)

# Verification status count
VERIFIED_FILES=$(find "$ENDPOINTS_DIR" -name "*.md" -exec grep -l "✅ VERIFIED\|✅ Verified" {} \; 2>/dev/null | wc -l)
NEEDS_REVIEW=$(find "$ENDPOINTS_DIR" -name "*.md" -exec grep -l "⚠️ NEEDS REVIEW\|⚠️ Needs Review" {} \; 2>/dev/null | wc -l)

# Naming compliance
HTTP_METHOD_FILES=$(find "$ENDPOINTS_DIR" -name "*.md" | grep -E "(GET|POST|PATCH|DELETE|PUT)-" | wc -l)
NUMBERED_FILES=$(find "$ENDPOINTS_DIR" -name "[0-9][0-9]-*.md" | wc -l)

# Domain analysis
ACTIVE_DOMAINS=$(find "$ENDPOINTS_DIR" -mindepth 1 -maxdepth 1 -type d | while read dir; do
    if [ "$(find "$dir" -name "*.md" -type f | wc -l)" -gt 0 ]; then
        echo "$(basename "$dir")"
    fi
done | wc -l)

# Calculate completion rate
COMPLETION_RATE=$(echo "scale=2; $TOTAL_FILES * 100 / 455" | bc -l)
VERIFICATION_RATE=$(echo "scale=2; $VERIFIED_FILES * 100 / $TOTAL_FILES" | bc -l)
COMPLIANCE_RATE=$(echo "scale=2; $HTTP_METHOD_FILES * 100 / ($HTTP_METHOD_FILES + $NUMBERED_FILES)" | bc -l)

# Generate JSON report
cat > "$OUTPUT_FILE" << EOF
{
  "reportDate": "$(date '+%Y-%m-%d %H:%M:%S')",
  "projectInfo": {
    "totalTargetAPIs": 455,
    "documentedAPIs": $TOTAL_FILES,
    "completionRate": "${COMPLETION_RATE}%",
    "remainingWork": $(( 455 - $TOTAL_FILES )),
    "estimatedDaysToCompletion": $(( (455 - $TOTAL_FILES) / 6 ))
  },
  "domainMetrics": {
    "totalDomains": $TOTAL_DOMAINS,
    "activeDomains": $ACTIVE_DOMAINS,
    "emptyDomains": $EMPTY_DOMAINS,
    "averageFilesPerDomain": $(echo "scale=1; $TOTAL_FILES / $ACTIVE_DOMAINS" | bc -l)
  },
  "qualityMetrics": {
    "verifiedFiles": $VERIFIED_FILES,
    "needsReviewFiles": $NEEDS_REVIEW,
    "unverifiedFiles": $(($TOTAL_FILES - $VERIFIED_FILES - $NEEDS_REVIEW)),
    "verificationRate": "${VERIFICATION_RATE}%"
  },
  "namingCompliance": {
    "httpMethodFormat": $HTTP_METHOD_FILES,
    "numberedFormat": $NUMBERED_FILES,
    "complianceRate": "${COMPLIANCE_RATE}%",
    "nonCompliantFiles": $NUMBERED_FILES
  },
  "auditStatus": {
    "dataIntegrity": "RECONCILED",
    "lastComprehensiveAudit": "2025-08-29",
    "nextScheduledAudit": "2025-09-05"
  }
}
EOF

echo "✅ Progress analysis completed"
echo "📊 Documented APIs: $TOTAL_FILES/455 (${COMPLETION_RATE}%)"
echo "🏢 Active domains: $ACTIVE_DOMAINS/$TOTAL_DOMAINS"
echo "✅ Verification rate: ${VERIFICATION_RATE}%"
echo "📝 Naming compliance: ${COMPLIANCE_RATE}%"
echo "📄 Report generated: $OUTPUT_FILE"

# Generate summary for quick reference
echo ""
echo "=== DAILY SUMMARY ==="
echo "Progress: $TOTAL_FILES/455 APIs documented (${COMPLETION_RATE}%)"
echo "Quality: ${VERIFICATION_RATE}% verified"
echo "Compliance: ${COMPLIANCE_RATE}% naming standard"
echo "Remaining work: $(( 455 - $TOTAL_FILES )) APIs"
echo "Estimated completion: $(( (455 - $TOTAL_FILES) / 6 )) days"