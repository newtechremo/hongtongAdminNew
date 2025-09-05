#!/bin/bash
# quality_checker.sh
# HyeonJangTong API Documentation Quality Verification Script

ENDPOINTS_DIR="/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints"
REPORT_FILE="/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/quality_report.csv"

echo "=== HyeonJangTong API Documentation Quality Checker ==="
echo "Starting comprehensive quality analysis..."

check_file_quality() {
    local file="$1"
    local score=0
    local max_score=8
    local issues=()
    
    # Check header format (1 point)
    if head -1 "$file" | grep -q "^# (GET|POST|PATCH|DELETE|PUT)"; then
        score=$((score + 1))
    else
        issues+=("Missing proper HTTP method header")
    fi
    
    # Check Korean overview section (1 point)
    if grep -q "## 개요\|## Overview" "$file"; then 
        score=$((score + 1))
    else
        issues+=("Missing overview section")
    fi
    
    # Check technical specifications (1 point)
    if grep -q "## 기술 명세\|## Technical Specifications" "$file"; then 
        score=$((score + 1))
    else
        issues+=("Missing technical specifications")
    fi
    
    # Check request section (1 point)
    if grep -q "## 요청\|## Request" "$file"; then 
        score=$((score + 1))
    else
        issues+=("Missing request section")
    fi
    
    # Check response section (1 point)  
    if grep -q "## 응답\|## Response" "$file"; then 
        score=$((score + 1))
    else
        issues+=("Missing response section")
    fi
    
    # Check business logic (1 point)
    if grep -q "## 비즈니스 로직\|## Business Logic" "$file"; then 
        score=$((score + 1))
    else
        issues+=("Missing business logic section")
    fi
    
    # Check security considerations (1 point)
    if grep -q "## 보안\|## Security\|Guard\|인증\|권한" "$file"; then 
        score=$((score + 1))
    else
        issues+=("Missing security information")
    fi
    
    # Check content length (1 point - substantial content)
    local file_size=$(wc -c < "$file")
    if [ $file_size -gt 2000 ]; then
        score=$((score + 1))
    else
        issues+=("Content too brief (<2000 chars)")
    fi
    
    # Calculate percentage
    local percentage=$(( score * 100 / max_score ))
    
    # Assign quality level
    local quality_level=""
    local recommendation=""
    if [ $percentage -ge 85 ]; then
        quality_level="✅ EXCELLENT"
        recommendation="Ready for verification"
    elif [ $percentage -ge 70 ]; then
        quality_level="⚠️ NEEDS REVIEW"
        recommendation="Requires minor improvements"
    elif [ $percentage -ge 50 ]; then
        quality_level="❌ NEEDS WORK"  
        recommendation="Requires significant improvements"
    else
        quality_level="❌ REQUIRES REWRITE"
        recommendation="Complete rewrite needed"
    fi
    
    # Join issues with semicolon
    local issues_str=$(IFS=';'; echo "${issues[*]}")
    
    echo "\"$file\",$score,$max_score,$percentage,\"$quality_level\",\"$recommendation\",\"$issues_str\""
}

# Generate quality report header
echo "File,Score,MaxScore,Percentage,QualityLevel,Recommendation,Issues" > "$REPORT_FILE"

# Initialize counters
total_files=0
excellent_files=0
needs_review=0  
needs_work=0
requires_rewrite=0

echo "Processing API documentation files..."

# Process all API documentation files
find "$ENDPOINTS_DIR" -name "*.md" -type f | grep -E "(GET|POST|PATCH|DELETE|PUT)-" | sort | while read file; do
    result=$(check_file_quality "$file")
    echo "$result" >> "$REPORT_FILE"
    
    # Count quality levels for summary
    percentage=$(echo "$result" | cut -d',' -f4)
    
    total_files=$((total_files + 1))
    
    if [ "$percentage" -ge 85 ]; then
        excellent_files=$((excellent_files + 1))
    elif [ "$percentage" -ge 70 ]; then
        needs_review=$((needs_review + 1))
    elif [ "$percentage" -ge 50 ]; then
        needs_work=$((needs_work + 1))
    else
        requires_rewrite=$((requires_rewrite + 1))
    fi
    
    # Progress indicator
    if [ $((total_files % 50)) -eq 0 ]; then
        echo "Processed $total_files files..."
    fi
done

# Generate summary statistics
total_files=$(find "$ENDPOINTS_DIR" -name "*.md" -type f | grep -E "(GET|POST|PATCH|DELETE|PUT)-" | wc -l)
excellent_files=$(awk -F',' '$4 >= 85 {count++} END {print count+0}' "$REPORT_FILE")
needs_review=$(awk -F',' '$4 >= 70 && $4 < 85 {count++} END {print count+0}' "$REPORT_FILE")
needs_work=$(awk -F',' '$4 >= 50 && $4 < 70 {count++} END {print count+0}' "$REPORT_FILE")
requires_rewrite=$(awk -F',' '$4 < 50 {count++} END {print count+0}' "$REPORT_FILE")

# Calculate average quality score
avg_score=$(awk -F',' 'NR>1 {sum+=$2; count++} END {if(count>0) print sum/count; else print 0}' "$REPORT_FILE")
avg_percentage=$(awk -F',' 'NR>1 {sum+=$4; count++} END {if(count>0) print sum/count; else print 0}' "$REPORT_FILE")

echo ""
echo "=== QUALITY ANALYSIS SUMMARY ==="
echo "Total files analyzed: $total_files"
echo "✅ Excellent quality: $excellent_files ($(( excellent_files * 100 / total_files ))%)"
echo "⚠️ Needs review: $needs_review ($(( needs_review * 100 / total_files ))%)"  
echo "❌ Needs work: $needs_work ($(( needs_work * 100 / total_files ))%)"
echo "❌ Requires rewrite: $requires_rewrite ($(( requires_rewrite * 100 / total_files ))%)"
echo "📊 Average quality score: $(printf "%.1f" "$avg_score")/8 ($(printf "%.1f" "$avg_percentage")%)"
echo "📄 Detailed report: $REPORT_FILE"

# Generate recommendations
echo ""
echo "=== RECOMMENDATIONS ==="
if [ $excellent_files -ge $(( total_files * 80 / 100 )) ]; then
    echo "🎉 Excellent overall quality! Focus on verification process."
elif [ $needs_review -ge $(( total_files * 50 / 100 )) ]; then
    echo "⚠️ Many files need review. Prioritize content improvements."
else
    echo "❌ Significant quality issues. Implement comprehensive review process."
fi

# Top 10 files needing attention
echo ""
echo "=== TOP 10 FILES NEEDING ATTENTION ==="
tail -n +2 "$REPORT_FILE" | sort -t',' -k4 -n | head -10 | while IFS=',' read file score max_score percentage quality recommendation issues; do
    echo "📄 $(basename "$file"): $percentage% - $issues"
done