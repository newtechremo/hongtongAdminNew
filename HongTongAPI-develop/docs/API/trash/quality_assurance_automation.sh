#!/bin/bash

# API 문서 품질 보증 자동화 스크립트
# Quality Assurance Automation Script for API Documentation
# 작성일: 2025-08-30
# 목적: 409개 API 문서의 체계적 품질 검증 자동화

set -e  # Exit on any error

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# 기본 설정
DOCS_ROOT="/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints"
REPORT_DIR="/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API"
TIMESTAMP=$(date '+%Y-%m-%d_%H-%M-%S')
QUALITY_REPORT="$REPORT_DIR/QUALITY_ASSURANCE_REPORT_$TIMESTAMP.md"
PROGRESS_JSON="$REPORT_DIR/API_DOCUMENTATION_PROGRESS.json"

# 로깅 함수
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_progress() {
    echo -e "${PURPLE}[PROGRESS]${NC} $1"
}

# 파일 존재 확인
check_prerequisites() {
    log_info "전제 조건 확인 중..."
    
    if [ ! -d "$DOCS_ROOT" ]; then
        log_error "문서 루트 디렉토리를 찾을 수 없습니다: $DOCS_ROOT"
        exit 1
    fi
    
    if [ ! -f "$PROGRESS_JSON" ]; then
        log_error "진행상황 JSON 파일을 찾을 수 없습니다: $PROGRESS_JSON"
        exit 1
    fi
    
    log_success "전제 조건 확인 완료"
}

# 품질 메트릭 초기화
init_quality_metrics() {
    TOTAL_FILES=0
    VERIFIED_FILES=0
    SUBSTANTIAL_FILES=0
    MINIMAL_FILES=0
    KOREAN_CONTEXT_FILES=0
    CONTROLLER_ALIGNED_FILES=0
    ENCODING_ERROR_FILES=0
    
    declare -A HTTP_METHOD_COUNT
    declare -A DOMAIN_STATS
    declare -A QUALITY_ISSUES
}

# 파일 크기 검사
check_file_size() {
    local file="$1"
    local size=$(stat -c%s "$file" 2>/dev/null || echo 0)
    
    if [ $size -lt 2048 ]; then
        echo "minimal"
    elif [ $size -lt 5120 ]; then
        echo "small"
    elif [ $size -lt 15360 ]; then
        echo "medium"
    else
        echo "substantial"
    fi
}

# 인코딩 검사
check_encoding() {
    local file="$1"
    
    if ! file "$file" | grep -q "UTF-8"; then
        return 1
    fi
    
    # 실제 파일을 읽어보기
    if ! head -n 1 "$file" >/dev/null 2>&1; then
        return 1
    fi
    
    return 0
}

# 검수 상태 확인
check_verification_status() {
    local file="$1"
    
    if grep -q "✅.*Verified.*[0-9]\{4\}-[0-9]\{2\}-[0-9]\{2\}" "$file"; then
        return 0
    fi
    
    return 1
}

# 한국 건설업 컨텍스트 확인
check_korean_context() {
    local file="$1"
    local context_score=0
    
    # KOSHA 관련 내용
    if grep -qi "kosha\|산업안전\|occupational safety" "$file"; then
        ((context_score++))
    fi
    
    # 건설업법 관련 내용
    if grep -qi "건설기술진흥법\|건설산업기본법\|construction.*act\|construction.*law" "$file"; then
        ((context_score++))
    fi
    
    # 개인정보보호법 관련 내용
    if grep -qi "개인정보보호\|personal.*data.*protection\|privacy" "$file"; then
        ((context_score++))
    fi
    
    # 건설업계 전문용어
    if grep -qi "현장\|시공\|협력사\|construction.*site\|contractor" "$file"; then
        ((context_score++))
    fi
    
    # 2개 이상이면 충분한 컨텍스트로 판단
    if [ $context_score -ge 2 ]; then
        return 0
    fi
    
    return 1
}

# Controller 코드 정렬 검사
check_controller_alignment() {
    local file="$1"
    local filename=$(basename "$file" .md)
    
    # HTTP 메서드와 경로 추출
    if [[ $filename =~ ^(GET|POST|PATCH|DELETE|PUT)-(.+)$ ]]; then
        local method="${BASH_REMATCH[1]}"
        local path_part="${BASH_REMATCH[2]}"
        
        # 컨트롤러 정보가 문서에 명시되어 있는지 확인
        if grep -qi "controller.*line\|@${method}\|${method}.*mapping" "$file"; then
            return 0
        fi
    fi
    
    return 1
}

# 개별 파일 품질 검사
analyze_file_quality() {
    local file="$1"
    local domain=$(basename $(dirname "$file"))
    local filename=$(basename "$file")
    
    ((TOTAL_FILES++))
    
    # HTTP 메서드 카운트
    if [[ $filename =~ ^(GET|POST|PATCH|DELETE|PUT)- ]]; then
        local method="${BASH_REMATCH[1]}"
        ((HTTP_METHOD_COUNT[$method]++))
    fi
    
    # 도메인별 통계
    ((DOMAIN_STATS[$domain]++))
    
    # 파일 크기 검사
    local size_category=$(check_file_size "$file")
    case $size_category in
        "minimal")
            ((MINIMAL_FILES++))
            QUALITY_ISSUES["$file"]="파일 크기 부족 (< 2KB)"
            ;;
        "substantial")
            ((SUBSTANTIAL_FILES++))
            ;;
    esac
    
    # 인코딩 검사
    if ! check_encoding "$file"; then
        ((ENCODING_ERROR_FILES++))
        QUALITY_ISSUES["$file"]="${QUALITY_ISSUES["$file"]} | 인코딩 오류"
    fi
    
    # 검수 상태 확인
    if check_verification_status "$file"; then
        ((VERIFIED_FILES++))
    fi
    
    # 한국 건설업 컨텍스트 확인
    if check_korean_context "$file"; then
        ((KOREAN_CONTEXT_FILES++))
    fi
    
    # Controller 정렬 확인
    if check_controller_alignment "$file"; then
        ((CONTROLLER_ALIGNED_FILES++))
    fi
}

# 전체 파일 스캔
scan_all_files() {
    log_info "전체 API 문서 파일 스캔 시작..."
    
    init_quality_metrics
    
    local file_count=0
    while IFS= read -r -d '' file; do
        if [[ $(basename "$file") =~ ^(GET|POST|PATCH|DELETE|PUT)-.+\.md$ ]]; then
            analyze_file_quality "$file"
            ((file_count++))
            
            if [ $((file_count % 50)) -eq 0 ]; then
                log_progress "처리 완료: $file_count 파일"
            fi
        fi
    done < <(find "$DOCS_ROOT" -name "*.md" -type f -print0)
    
    log_success "파일 스캔 완료: 총 $TOTAL_FILES 개 파일 분석"
}

# 품질 메트릭 계산
calculate_quality_metrics() {
    log_info "품질 메트릭 계산 중..."
    
    # 비율 계산 (소수점 1자리)
    VERIFICATION_RATE=$(echo "scale=1; $VERIFIED_FILES * 100 / $TOTAL_FILES" | bc -l 2>/dev/null || echo "0.0")
    SUBSTANTIAL_RATE=$(echo "scale=1; $SUBSTANTIAL_FILES * 100 / $TOTAL_FILES" | bc -l 2>/dev/null || echo "0.0")
    KOREAN_CONTEXT_RATE=$(echo "scale=1; $KOREAN_CONTEXT_FILES * 100 / $TOTAL_FILES" | bc -l 2>/dev/null || echo "0.0")
    CONTROLLER_ALIGNMENT_RATE=$(echo "scale=1; $CONTROLLER_ALIGNED_FILES * 100 / $TOTAL_FILES" | bc -l 2>/dev/null || echo "0.0")
    
    log_success "품질 메트릭 계산 완료"
}

# 품질 보고서 생성
generate_quality_report() {
    log_info "품질 보고서 생성 중..."
    
    cat > "$QUALITY_REPORT" << EOF
# API 문서 품질 보증 자동화 보고서

**생성일**: $(date '+%Y-%m-%d %H:%M:%S')  
**검사 범위**: $TOTAL_FILES개 API 엔드포인트 문서  
**검사 도구**: Quality Assurance Automation Script v1.0  
**기준**: Korean Construction Industry API Documentation Standards

---

## 📊 전체 품질 지표

### **핵심 지표 (Key Metrics)**
| 지표 | 값 | 비율 | 목표 | 상태 |
|------|----|----|------|------|
| **총 문서 수** | $TOTAL_FILES | 100% | - | ✅ |
| **검수 완료** | $VERIFIED_FILES | ${VERIFICATION_RATE}% | 90% | $([ $(echo "$VERIFICATION_RATE > 90" | bc -l) -eq 1 ] && echo "✅" || echo "⚠️") |
| **실질적 내용** | $SUBSTANTIAL_FILES | ${SUBSTANTIAL_RATE}% | 85% | $([ $(echo "$SUBSTANTIAL_RATE > 85" | bc -l) -eq 1 ] && echo "✅" || echo "⚠️") |
| **한국 건설업 컨텍스트** | $KOREAN_CONTEXT_FILES | ${KOREAN_CONTEXT_RATE}% | 80% | $([ $(echo "$KOREAN_CONTEXT_RATE > 80" | bc -l) -eq 1 ] && echo "✅" || echo "⚠️") |
| **Controller 정렬** | $CONTROLLER_ALIGNED_FILES | ${CONTROLLER_ALIGNMENT_RATE}% | 95% | $([ $(echo "$CONTROLLER_ALIGNMENT_RATE > 95" | bc -l) -eq 1 ] && echo "✅" || echo "⚠️") |

### **HTTP 메서드 분포**
| 메서드 | 문서 수 | 비율 |
|--------|---------|------|
EOF

    # HTTP 메서드 통계 추가
    for method in GET POST PATCH DELETE PUT; do
        local count=${HTTP_METHOD_COUNT[$method]:-0}
        local rate=$(echo "scale=1; $count * 100 / $TOTAL_FILES" | bc -l 2>/dev/null || echo "0.0")
        echo "| **$method** | $count | ${rate}% |" >> "$QUALITY_REPORT"
    done

    cat >> "$QUALITY_REPORT" << EOF

---

## ⚠️ 품질 이슈 분석

### **Critical Issues (즉시 수정 필요)**
EOF

    if [ $ENCODING_ERROR_FILES -gt 0 ]; then
        echo "- **인코딩 오류**: $ENCODING_ERROR_FILES 파일 (파일 접근 불가)" >> "$QUALITY_REPORT"
    fi

    cat >> "$QUALITY_REPORT" << EOF

### **High Priority Issues (우선 수정 필요)**
- **검수 미완료**: $(($TOTAL_FILES - $VERIFIED_FILES)) 파일 (${VERIFICATION_RATE}% 완료)
- **한국 건설업 컨텍스트 부족**: $(($TOTAL_FILES - $KOREAN_CONTEXT_FILES)) 파일 (${KOREAN_CONTEXT_RATE}% 포함)

### **Medium Priority Issues (개선 권장)**
EOF

    if [ $MINIMAL_FILES -gt 0 ]; then
        echo "- **내용 부족 파일**: $MINIMAL_FILES 파일 (< 2KB)" >> "$QUALITY_REPORT"
    fi

    cat >> "$QUALITY_REPORT" << EOF

---

## 🏆 Top 성과 도메인

EOF

    # 도메인별 파일 수 상위 5개
    echo "### **문서량 기준 Top 5**" >> "$QUALITY_REPORT"
    local rank=1
    for domain in $(for key in "${!DOMAIN_STATS[@]}"; do echo "${DOMAIN_STATS[$key]} $key"; done | sort -rn | head -5 | cut -d' ' -f2); do
        local count=${DOMAIN_STATS[$domain]}
        echo "$rank. **$domain**: $count 파일" >> "$QUALITY_REPORT"
        ((rank++))
    done

    cat >> "$QUALITY_REPORT" << EOF

---

## 📋 상세 품질 이슈 목록

### **개별 파일 이슈**
EOF

    if [ ${#QUALITY_ISSUES[@]} -gt 0 ]; then
        echo "| 파일 경로 | 이슈 내용 |" >> "$QUALITY_REPORT"
        echo "|----------|-----------|" >> "$QUALITY_REPORT"
        for file in "${!QUALITY_ISSUES[@]}"; do
            local relative_path=${file#$DOCS_ROOT/}
            echo "| \`$relative_path\` | ${QUALITY_ISSUES[$file]} |" >> "$QUALITY_REPORT"
        done
    else
        echo "✅ 심각한 품질 이슈가 발견되지 않았습니다." >> "$QUALITY_REPORT"
    fi

    cat >> "$QUALITY_REPORT" << EOF

---

## 🎯 개선 권장사항

### **즉시 실행 (Next 1 Week)**
1. **인코딩 오류 수정**: $ENCODING_ERROR_FILES 파일 UTF-8 변환
2. **최소 내용 기준 충족**: $MINIMAL_FILES 파일 내용 보강 (2KB 이상)
3. **Controller 정렬 확인**: 누락된 $(($TOTAL_FILES - $CONTROLLER_ALIGNED_FILES)) 파일 코드 대조

### **단기 목표 (Next 2 Weeks)**
1. **검수 프로세스 가속화**: 미검수 $(($TOTAL_FILES - $VERIFIED_FILES)) 파일 체계적 검수
2. **한국 건설업 컨텍스트 추가**: $(($TOTAL_FILES - $KOREAN_CONTEXT_FILES)) 파일에 특화 컨텍스트 적용

### **중장기 목표 (Next 1 Month)**
1. **자동화 확장**: 품질 검사 CI/CD 파이프라인 통합
2. **실시간 모니터링**: 문서 품질 대시보드 구축
3. **AI 지원**: 자동 컨텍스트 생성 시스템 도입

---

**보고서 생성**: $(date '+%Y-%m-%d %H:%M:%S')  
**다음 자동 검사**: $(date -d '+1 day' '+%Y-%m-%d %H:%M:%S')  
**담당자**: API Documentation Quality Assurance System
EOF

    log_success "품질 보고서 생성 완료: $QUALITY_REPORT"
}

# JSON 진행상황 업데이트
update_progress_json() {
    log_info "진행상황 JSON 업데이트 중..."
    
    # 백업 생성
    cp "$PROGRESS_JSON" "${PROGRESS_JSON}.backup.$(date +%s)"
    
    # jq를 사용하여 JSON 업데이트
    if command -v jq >/dev/null 2>&1; then
        local temp_file=$(mktemp)
        jq --argjson verified "$VERIFIED_FILES" \
           --argjson total "$TOTAL_FILES" \
           --argjson korean_rate "$KOREAN_CONTEXT_FILES" \
           --arg timestamp "$(date '+%Y-%m-%d %H:%M:%S')" \
           '.auditResults.verificationMarkedFiles = $verified |
            .auditResults.totalMarkdownFiles = $total |
            .qualityMetrics.verificationRate = ($verified * 100 / $total | . * 10 | round / 10) |
            .qualityMetrics.substantialContentRate = ('"$SUBSTANTIAL_RATE"') |
            .lastUpdated = $timestamp |
            .auditResults.koreanContextFiles = $korean_rate' \
           "$PROGRESS_JSON" > "$temp_file" && mv "$temp_file" "$PROGRESS_JSON"
        
        log_success "JSON 진행상황 업데이트 완료"
    else
        log_warning "jq 도구를 찾을 수 없어 JSON 업데이트를 건너뜁니다"
    fi
}

# 품질 개선 제안사항 생성
generate_improvement_suggestions() {
    log_info "품질 개선 제안사항 생성 중..."
    
    local suggestions_file="$REPORT_DIR/QUALITY_IMPROVEMENT_SUGGESTIONS_$TIMESTAMP.md"
    
    cat > "$suggestions_file" << EOF
# API 문서 품질 개선 제안사항

**생성일**: $(date '+%Y-%m-%d %H:%M:%S')  
**기준**: 자동 품질 검사 결과 분석

---

## 🚨 즉시 조치 필요 (Critical Priority)

EOF

    if [ $ENCODING_ERROR_FILES -gt 0 ]; then
        cat >> "$suggestions_file" << EOF
### **인코딩 오류 수정**
**대상**: $ENCODING_ERROR_FILES 파일  
**조치**: UTF-8 인코딩으로 변환 및 BOM 제거

\`\`\`bash
# 인코딩 수정 스크립트
find docs/API/endpoints -name "*.md" -exec file {} \; | grep -v UTF-8 | cut -d: -f1 | while read file; do
    iconv -f ISO-8859-1 -t UTF-8 "\$file" > "\$file.tmp" && mv "\$file.tmp" "\$file"
done
\`\`\`

EOF
    fi

    if [ $MINIMAL_FILES -gt 0 ]; then
        cat >> "$suggestions_file" << EOF
### **최소 내용 기준 미충족 파일**
**대상**: $MINIMAL_FILES 파일 (< 2KB)  
**조치**: 내용 보강을 통해 5KB 이상으로 확장

**개선 방향**:
1. 한국 건설업 컨텍스트 추가
2. 사용 예제 확장
3. 에러 처리 상세화
4. 비즈니스 로직 설명 보완

EOF
    fi

    cat >> "$suggestions_file" << EOF

## ⚡ 우선 개선 (High Priority)

### **검수 프로세스 가속화**
**현황**: $VERIFIED_FILES / $TOTAL_FILES 완료 (${VERIFICATION_RATE}%)  
**목표**: 90% 이상 달성

**권장 접근법**:
1. **일괄 검수 도구**: 체크리스트 기반 자동 검수
2. **우선순위 검수**: Critical → High → Medium 순서
3. **팀별 할당**: 도메인 전문가 배정

\`\`\`bash
# 검수 대상 파일 목록 생성
find docs/API/endpoints -name "*.md" ! -exec grep -l "✅.*Verified" {} \; > unverified_files.txt
\`\`\`

### **한국 건설업 컨텍스트 추가**
**현황**: $KOREAN_CONTEXT_FILES / $TOTAL_FILES 포함 (${KOREAN_CONTEXT_RATE}%)  
**목표**: 80% 이상 달성

**표준 템플릿 적용**:
- KOSHA 산업안전보건법 준수사항
- 건설기술진흥법 관련 요구사항  
- 개인정보보호법 건설업 적용사항
- 건설현장 디지털화 동향

---

## 🔧 지속적 개선 (Medium Priority)

### **Controller 코드 정렬 검증**
**현황**: $CONTROLLER_ALIGNED_FILES / $TOTAL_FILES 정렬 (${CONTROLLER_ALIGNMENT_RATE}%)  
**목표**: 95% 이상 달성

### **문서 구조 표준화**
**권장사항**:
1. 모든 문서에 동일한 섹션 구조 적용
2. 마크다운 스타일 가이드 준수
3. 코드 블록 언어 지정 통일
4. 테이블 형식 표준화

---

## 📊 자동화 도구 확장 제안

### **CI/CD 통합**
\`\`\`yaml
# .github/workflows/docs-quality.yml
name: Documentation Quality Check
on:
  push:
    paths: ['docs/API/endpoints/**/*.md']
  
jobs:
  quality-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Quality Check
        run: ./docs/API/quality_assurance_automation.sh
      - name: Upload Quality Report
        uses: actions/upload-artifact@v3
        with:
          name: quality-report
          path: docs/API/QUALITY_ASSURANCE_REPORT_*.md
\`\`\`

### **실시간 품질 대시보드**
- 문서 품질 지표 실시간 모니터링
- 도메인별 진행률 시각화
- 품질 이슈 알림 시스템

---

**제안자**: Quality Assurance Automation System  
**검토 요청**: API Documentation Team  
**적용 목표일**: $(date -d '+2 weeks' '+%Y-%m-%d')
EOF

    log_success "품질 개선 제안사항 생성 완료: $suggestions_file"
}

# 메인 실행 함수
main() {
    echo -e "${CYAN}"
    echo "================================================================"
    echo "     API 문서 품질 보증 자동화 시스템"
    echo "     Quality Assurance Automation for API Documentation"
    echo "================================================================"
    echo -e "${NC}"
    
    check_prerequisites
    scan_all_files
    calculate_quality_metrics
    generate_quality_report
    update_progress_json
    generate_improvement_suggestions
    
    echo -e "${GREEN}"
    echo "================================================================"
    echo "                    자동 품질 검사 완료!"
    echo "================================================================"
    echo -e "${NC}"
    
    log_success "품질 보고서: $QUALITY_REPORT"
    log_success "개선 제안서: $REPORT_DIR/QUALITY_IMPROVEMENT_SUGGESTIONS_$TIMESTAMP.md"
    
    # 요약 출력
    echo -e "\n${YELLOW}=== 품질 검사 요약 ===${NC}"
    echo -e "총 문서 수: ${CYAN}$TOTAL_FILES${NC}"
    echo -e "검수 완료: ${GREEN}$VERIFIED_FILES${NC} (${VERIFICATION_RATE}%)"
    echo -e "실질 내용: ${GREEN}$SUBSTANTIAL_FILES${NC} (${SUBSTANTIAL_RATE}%)"
    echo -e "한국 컨텍스트: ${GREEN}$KOREAN_CONTEXT_FILES${NC} (${KOREAN_CONTEXT_RATE}%)"
    echo -e "Controller 정렬: ${GREEN}$CONTROLLER_ALIGNED_FILES${NC} (${CONTROLLER_ALIGNMENT_RATE}%)"
    
    if [ $ENCODING_ERROR_FILES -gt 0 ]; then
        echo -e "인코딩 오류: ${RED}$ENCODING_ERROR_FILES${NC} 파일"
    fi
}

# 스크립트 실행
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi