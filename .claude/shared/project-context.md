```markdown
# 시공사 관리자 페이지 - 통합 개발 워크플로우

## 📋 일일 작업 프로세스

### 시작 (매일 오전)
```bash
# 1. 메인 Claude가 당일 작업 계획 수립
claude "오늘은 Day [N] 작업입니다.
CONTRACTOR_ADMIN_FRONTEND_GUIDE.md의 Day [N] 계획을 확인하고
각 에이전트에게 작업을 할당해주세요."

# 2. 작업 할당
/api-migration-developer Day [N] 작업 시작 - [구체적 작업 내용]
개발 진행 (오전-오후)
markdown## Developer 작업
1. 당일 API 함수 마이그레이션
2. 데이터 매핑 구현
3. 단위 테스트 작성
4. 진행 상황 문서화

## 작업 완료 시
/integration-reviewer [수정 파일] 호환성 검토 요청
검토 및 테스트 (오후)
markdown## Reviewer 검토
1. 코드 변경사항 분석
2. 기존 컴포넌트 호환성 확인
3. 데이터 형식 검증
4. 피드백 전달

## Test Engineer 테스트
1. E2E 시나리오 실행
2. 에러 케이스 테스트
3. 성능 측정
4. 결과 보고서 작성
일일 마감 (저녁)
markdown## 진행 상황 종합
/api-migration-developer 오늘 작업 정리 및 내일 계획
/integration-reviewer 검토 결과 요약
/e2e-test-engineer 테스트 결과 요약

## 문서 업데이트
- daily-progress.md 업데이트
- api-mapping-table.md 업데이트
- test-results.md 업데이트
📊 6일 개발 일정
mermaidgantt
    title 시공사 관리자 페이지 개발 일정
    dateFormat  YYYY-MM-DD
    
    section Day 1
    환경 설정           :a1, 2024-01-15, 2h
    인증 API 마이그레이션  :a2, after a1, 4h
    로그인 테스트         :a3, after a2, 2h
    
    section Day 2
    시공사 API          :b1, 2024-01-16, 4h
    현장 목록 API        :b2, after b1, 3h
    통합 테스트          :b3, after b2, 1h
    
    section Day 3
    출근 관리 API        :c1, 2024-01-17, 6h
    차트 데이터 변환      :c2, after c1, 2h
    
    section Day 4
    대시보드 API         :d1, 2024-01-18, 5h
    통계 데이터 매핑      :d2, after d1, 3h
    
    section Day 5
    문서 관리 API        :e1, 2024-01-19, 6h
    안전 관리 API        :e2, after e1, 2h
    
    section Day 6
    통합 테스트          :f1, 2024-01-20, 4h
    버그 수정           :f2, after f1, 2h
    배포 준비           :f3, after f2, 2h
🎯 성공 지표
기능 완성도

 모든 API 함수 마이그레이션 (100+개)
 기존 UI 100% 재활용
 모든 페이지 정상 동작

품질 지표

 E2E 테스트 통과율 > 95%
 페이지 로딩 시간 < 3초
 에러 발생률 < 1%

일정 준수

 6일 내 완료
 일일 목표 달성률 > 90%
 블로커 해결 시간 < 4시간

🚨 리스크 관리
예상 리스크

API 응답 구조 차이

대응: DataMapper 클래스 확장
우선순위: High


인증 방식 차이

대응: 인터셉터로 처리
우선순위: Critical


날짜/시간 형식

대응: 포맷 함수 통일
우선순위: Medium



에스컬레이션

4시간 이상 블로킹 → 팀 리더 보고
기능 누락 발견 → 즉시 백로그 추가
심각한 버그 → 전체 중단 및 수정


---

## 🚀 실행 명령어 예시

```bash
# 프로젝트 시작
cd /path/to/project
mkdir -p .claude/agents .claude/shared

# Day 1 작업 시작
claude "Day 1 작업을 시작합니다.
/api-migration-developer 환경 설정 및 인증 시스템 마이그레이션 시작
작업 내용은 CONTRACTOR_ADMIN_FRONTEND_GUIDE.md Day 1 섹션 참고"

# 검토 요청
claude "/integration-reviewer service/service.js의 login 함수 검토
기존 Login.js 컴포넌트와의 호환성 확인"

# 테스트 실행
claude "/e2e-test-engineer 로그인 플로우 E2E 테스트 실행
테스트 시나리오는 Day 1 인증 시스템 테스트 참고"

# 일일 종료
claude "오늘 작업을 정리해주세요.
모든 에이전트는 진행 상황을 daily-progress.md에 기록
내일 Day 2 작업 준비"