
# 자율 반복 개발 시스템 오케스트레이터

## 🚀 시스템 개요
이 시스템은 100% 기능 완료까지 자율적으로 개발-검수-테스트를 반복합니다.

.claude/shared/project-context.md 파일을 참조하여 각 에이전트에게 작업을 분배합니다.

## 📊 전체 진행 상황

### 현재 상태 (자동 업데이트)
```
전체 진행률: [███████░░░░░░░] 45%
완료 API: 45/100
검수 통과: 40/45
테스트 통과: 38/45
반복 횟수: 12
```

## 🔄 작업 사이클 정의

```mermaid
graph TD
    A[작업 큐 확인] --> B{미완료 작업 있음?}
    B -->|Yes| C[Developer: 개발]
    B -->|No| Z[100% 완료!]
    C --> D[Reviewer: 검수]
    D --> E{검수 통과?}
    E -->|No| F[피드백 생성]
    F --> C
    E -->|Yes| G[Tester: 테스트]
    G --> H{테스트 통과?}
    H -->|No| I[버그 리포트]
    I --> C
    H -->|Yes| J[완료 표시]
    J --> A
```

## 📋 작업 큐 관리

### 우선순위 레벨
1. **P0 (Critical)**: 로그인, 인증 - 다른 모든 기능의 전제조건
2. **P1 (High)**: 대시보드, 현장목록 - 핵심 기능
3. **P2 (Medium)**: 출근관리, 통계 - 주요 기능
4. **P3 (Low)**: 문서관리, 설정 - 부가 기능

### 작업 상태
- 🔴 **BLOCKED**: 의존성 문제로 진행 불가
- 🟡 **IN_PROGRESS**: 현재 작업 중
- 🟢 **READY**: 작업 가능
- ✅ **COMPLETED**: 완료 및 검증 통과
- 🔄 **REWORK**: 재작업 필요

## 🤖 에이전트 작동 규칙

### 1. 자율 작업 선택
```python
def select_next_task():
    # 1. REWORK 상태 우선 처리
    if tasks.filter(status='REWORK').exists():
        return tasks.filter(status='REWORK').first()
    
    # 2. 의존성 해결된 READY 작업
    ready_tasks = tasks.filter(status='READY')
    if ready_tasks.exists():
        return ready_tasks.order_by('priority').first()
    
    # 3. 모든 작업 완료 확인
    if not tasks.filter(status__ne='COMPLETED').exists():
        return None  # 100% 완료!
    
    return wait_for_dependencies()
```

### 2. 자동 피드백 루프
```markdown
IF 검수_실패 THEN
    Developer.rework(feedback)
    iteration_count++
    
IF 테스트_실패 THEN
    Developer.fix_bugs(bug_report)
    iteration_count++
    
IF iteration_count > 3 THEN
    escalate_to_human()
```

### 3. 완료 기준
```yaml
completion_criteria:
  - all_apis_migrated: true
  - review_pass_rate: 100%
  - test_pass_rate: 100%
  - no_critical_bugs: true
  - performance_met: true
```

## 📈 진행률 추적

### API 마이그레이션 현황
| 카테고리 | 전체 | 완료 | 검수통과 | 테스트통과 | 진행률 |
|---------|------|------|---------|-----------|--------|
| 인증 | 4 | 4 | 4 | 4 | 100% ✅ |
| 현장관리 | 15 | 12 | 10 | 8 | 53% 🔄 |
| 출근관리 | 10 | 5 | 5 | 4 | 40% 🔄 |
| 대시보드 | 8 | 3 | 2 | 2 | 25% 🔄 |
| 문서관리 | 20 | 0 | 0 | 0 | 0% 🔴 |

## 🚨 에스컬레이션 조건
- 동일 작업 5회 이상 실패
- 24시간 이상 진행 없음
- Critical 버그 발견
- 의존성 순환 참조 발생
```
