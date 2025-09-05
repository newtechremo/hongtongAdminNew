# GitHub Actions Workflows 문서

## 개요

**GitHub Actions Workflows**는 현장통 프로젝트의 CI/CD 파이프라인과 자동화된 개발 워크플로우를 관리하는 P3 우선순위 설정 컴포넌트입니다. 이 워크플로우들은 코드 품질 관리, 자동화된 테스트, 브랜치 관리, 이슈 동기화 등을 담당합니다.

## 기본 정보

- **컴포넌트 경로**: `.github/workflows`
- **우선순위**: P3 (Configuration/Utility)
- **파일 수**: 3개 워크플로우 파일
- **주요 기능**: CI/CD 파이프라인, 자동화된 개발 프로세스
- **사용 기술**: GitHub Actions, YAML, Node.js

## 아키텍처

### 워크플로우 구조

```
.github/workflows/
├── ci.yml           # 지속적 통합 (CI) 파이프라인
├── delete.yml       # 브랜치 자동 삭제 워크플로우
└── sync-issue.yml   # GitHub-Notion 이슈 동기화
```

### 워크플로우 매트릭스

| 워크플로우 | 트리거 | 실행 환경 | 주요 기능 |
|-----------|--------|----------|-----------|
| CI | Pull Request → develop | macOS ARM64 + Ubuntu | 린트, 테스트 실행 |
| Delete | PR 닫힘 | Ubuntu | 머지된 브랜치 삭제 |
| Sync Issue | 이슈 이벤트 | macOS ARM64 | Notion 동기화 |

## 워크플로우 상세 분석

### 1. CI Workflow (`ci.yml`)

**목적**: 지속적 통합을 통한 코드 품질 보장

**트리거 조건**:
```yaml
on:
  pull_request:
    branches:
      - develop
```

**환경 설정**:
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

#### Job 1: run-lint
- **실행 환경**: Self-hosted macOS ARM64
- **타임아웃**: 30분
- **Node.js 버전**: 20.x
- **주요 작업**:
  1. 코드 체크아웃
  2. Node.js 환경 설정
  3. 의존성 설치 (`yarn install`)
  4. ESLint 실행 (`yarn lint`)

#### Job 2: run-test
- **실행 환경**: Ubuntu Latest
- **타임아웃**: 30분
- **Node.js 버전**: 20.x
- **MongoDB 버전**: Latest
- **주요 작업**:
  1. 코드 체크아웃
  2. Node.js 환경 설정
  3. Redis 서버 설정
  4. MySQL 서버 설정
  5. MongoDB 서버 설정 (Replica Set)
  6. 테스트 실행 (현재 주석 처리)

**기술적 특징**:
- **이중 데이터베이스 지원**: MySQL + MongoDB + Redis
- **레플리카 셋**: MongoDB 테스트 환경에서 레플리카 셋 구성
- **Self-hosted Runner**: macOS ARM64 환경에서 린트 실행
- **매트릭스 전략**: 다중 버전 지원 준비

### 2. Delete Workflow (`delete.yml`)

**목적**: PR 머지 후 브랜치 자동 정리

**트리거 조건**:
```yaml
on:
  pull_request:
    types: [closed]
```

**Job 구성**:
- **실행 환경**: Ubuntu Latest
- **주요 작업**:
  1. 머지된 브랜치 감지
  2. 자동 브랜치 삭제 (`SvanBoxel/delete-merged-branch@main`)

**기술적 특징**:
- **간단한 구조**: 단일 Job, 단일 Step
- **서드파티 액션**: 검증된 브랜치 삭제 액션 사용
- **토큰 기반 인증**: GitHub 토큰으로 API 접근

### 3. Sync Issue Workflow (`sync-issue.yml`)

**목적**: GitHub 이슈를 Notion 데이터베이스와 동기화

**트리거 조건**:
```yaml
on:
  issues:
    types: [opened, edited, deleted, closed, assigned, unassigned]
```

**환경 설정**:
```yaml
env:
  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  NOTION_TOKEN: ${{ secrets.NOTION_TOKEN }}
  NOTION_DATABASE_ID: ${{ secrets.NOTION_DATABASE_ID }}
  REPOSITORY_OWNER: 'remo-web-dev'
  REPOSITORY: 'HongTongAPI'
```

**Job 구성**:
- **실행 환경**: Self-hosted macOS ARM64
- **타임아웃**: 30분
- **Node.js 버전**: 20.x
- **주요 작업**:
  1. 코드 체크아웃
  2. Node.js 환경 설정
  3. 의존성 설치
  4. TypeScript 동기화 스크립트 실행

**기술적 특징**:
- **실시간 동기화**: 모든 이슈 이벤트에 반응
- **TypeScript 스크립트**: `sync-issues.ts` 파일 실행
- **시크릿 관리**: 민감한 토큰 정보 보호

## 비즈니스 로직

### CI/CD 파이프라인

```
Developer → PR Creation → CI Workflow → Code Review → 
PR Merge → Branch Deletion → Issue Sync
```

### 품질 관리 프로세스

1. **코드 품질 검사**:
   - ESLint를 통한 코드 스타일 검증
   - TypeScript 타입 체크
   - 포맷팅 규칙 준수

2. **테스트 환경 구성**:
   - 이중 데이터베이스 설정
   - 캐시 서버 구성
   - 테스트 데이터 초기화

3. **브랜치 관리**:
   - 머지된 브랜치 자동 삭제
   - 깨끗한 레포지토리 상태 유지

### 프로젝트 관리 통합

**Notion 동기화 기능**:
- 이슈 상태 변경 추적
- 담당자 할당 동기화
- 프로젝트 진행 상황 시각화

## 기술 명세

### 사용 기술 스택

**CI/CD 도구**:
- GitHub Actions (워크플로우 엔진)
- YAML (설정 파일 형식)
- Node.js 20.x (런타임 환경)

**테스트 인프라**:
- MySQL 8.0+ (관계형 데이터베이스)
- MongoDB Latest (문서 데이터베이스)
- Redis Latest (캐시 서버)

**개발 도구**:
- TypeScript (정적 타입 검사)
- ESLint (코드 품질 검사)
- Yarn (패키지 관리)

### 실행 환경

**Self-hosted Runners**:
- macOS ARM64 (린트, 이슈 동기화)
- 성능 최적화된 환경
- 프로젝트 특화 설정

**GitHub-hosted Runners**:
- Ubuntu Latest (테스트, 브랜치 삭제)
- 표준 환경 제공
- 비용 효율적인 운영

### 보안 설정

**시크릿 관리**:
```yaml
secrets:
  GITHUB_TOKEN: # GitHub API 접근
  NOTION_TOKEN: # Notion API 접근
  NOTION_DATABASE_ID: # Notion 데이터베이스 식별자
  AWS_CONFIG_KEY: # AWS 설정 (주석 처리)
```

**권한 관리**:
- 최소 권한 원칙
- 토큰 기반 인증
- 환경별 권한 분리

## 통합 포인트

### 개발 워크플로우 연계

1. **Issue Templates** → **GitHub Issues** → **Notion Sync**
2. **Pull Request** → **CI Pipeline** → **Code Review**
3. **Merge** → **Branch Cleanup** → **Issue Update**

### 외부 서비스 연동

1. **GitHub**: 
   - 이슈 관리
   - PR 관리
   - 브랜치 관리

2. **Notion**:
   - 프로젝트 추적
   - 팀 협업
   - 진행 상황 시각화

3. **AWS** (준비 중):
   - 배포 자동화
   - 환경 관리

## 성능 최적화

### 실행 시간 최적화

**타임아웃 설정**:
- CI 작업: 30분
- 이슈 동기화: 30분
- 브랜치 삭제: 기본값

**캐싱 전략**:
- Node.js 모듈 캐싱
- 의존성 설치 최적화
- 빌드 아티팩트 재사용

### 리소스 관리

**매트릭스 전략**:
```yaml
strategy:
  matrix:
    node-version: [20.x]
    mongodb-version: ['latest']
```

**병렬 실행**:
- 린트와 테스트 병렬 수행
- 독립적인 Job 분리

## 모니터링 및 디버깅

### 로그 관리

**워크플로우 로그**:
- 각 스텝별 실행 로그
- 에러 메시지 추적
- 성능 메트릭 수집

**디버깅 지원**:
- 환경 변수 로깅
- 단계별 상태 확인
- 실패 시 아티팩트 수집

### 알림 시스템

**실패 알림**:
- GitHub 알림
- 이메일 알림
- Slack 연동 (향후)

## 확장 가능성

### 추가 워크플로우

1. **배포 자동화**:
   - 스테이징 환경 배포
   - 프로덕션 환경 배포
   - 롤백 기능

2. **보안 검사**:
   - 의존성 취약점 검사
   - 코드 보안 스캔
   - 라이선스 검증

3. **성능 모니터링**:
   - 빌드 시간 추적
   - 테스트 성능 분석
   - 메모리 사용량 모니터링

### 플랫폼 확장

**멀티 플랫폼 지원**:
- Windows Runner 추가
- Linux ARM64 지원
- Docker 컨테이너 환경

**클라우드 서비스 연동**:
- AWS CodePipeline
- Azure DevOps
- Google Cloud Build

## 재구성 가이드

### 새로운 환경 설정

1. **Self-hosted Runner 설정**:
```bash
# macOS ARM64 환경
./config.sh --url https://github.com/remo-web-dev/HongTongAPI --token TOKEN
./run.sh
```

2. **환경 변수 설정**:
```yaml
env:
  DB_HOST: your-db-host
  DB_USERNAME: your-username
  DB_PASSWORD: your-password
```

3. **시크릿 등록**:
- GitHub Repository Settings
- Secrets and Variables
- Actions Secrets

### 워크플로우 수정

1. **트리거 조건 변경**:
```yaml
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]
```

2. **Job 추가**:
```yaml
jobs:
  new-job:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: New Step
        run: echo "New workflow step"
```

3. **환경별 설정**:
```yaml
jobs:
  deploy:
    if: github.ref == 'refs/heads/main'
    environment: production
```

### 문제 해결

**일반적인 문제**:
1. **의존성 설치 실패**: `yarn install --frozen-lockfile`
2. **타임아웃 에러**: `timeout-minutes` 증가
3. **권한 문제**: 토큰 권한 확인
4. **환경 변수 오류**: 시크릿 설정 확인

**디버깅 팁**:
1. **로그 활성화**: `set -x` 추가
2. **환경 확인**: `env` 명령어 사용
3. **단계별 테스트**: Job 분리 실행

---

*이 문서는 GitHub Actions Workflows의 P3 우선순위 분석 결과입니다. 현장통 프로젝트의 CI/CD 파이프라인과 자동화된 개발 프로세스를 관리하는 핵심 설정 컴포넌트입니다.*