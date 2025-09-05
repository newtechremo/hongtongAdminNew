```markdown
# 홍통 시공사 관리자 페이지 개발 가이드

## 프로젝트 개요
- **목적**: 시공사 관리자용 새로운 API 서버 개발 및 관리 페이지 구축
- **접근 방식**: 기존 백엔드 API를 참고하여 읽기 전용 DB 접근 API 서버 구축

## 프로젝트 구조
```
.
├── HongTongAPI-develop/        # 기존 백엔드 API 서버 (참고용)
│   ├── SYSTEM_NAVIGATOR_INDEX.md
│   ├── docs/
│   │   └── API/
│   │       └── API_MASTER_INDEX.md
│   └── ...
├── hongtongAdmin/              # 프론트엔드 React 목업
│   ├── docs/
│   │   ├── README.md          # 전체 시스템 파악 문서
│   │   └── API/
│   │       └── API_MASTER_INDEX_V3.md
│   └── ...
└── CLAUDE.md                   # 이 문서
```

## 핵심 작업 지침

### 1. 시작 시 필수 확인 사항
1. **시스템 전체 파악**: `hongtongAdmin/docs/README.md` 먼저 읽기
2. **백엔드 구조 이해**: 
   - `HongTongAPI-develop/SYSTEM_NAVIGATOR_INDEX.md` 확인
   - `HongTongAPI-develop/docs/API/API_MASTER_INDEX.md`로 필요 API 인덱싱
3. **프론트엔드 API 요구사항**: `hongtongAdmin/docs/API/API_MASTER_INDEX_V3.md` 참조

### 2. 개발 원칙
- **DB 접근**: 조회(READ) 작업만 수행, 쓰기 작업 금지
- **코드 참조**: 기존 HongTongAPI-develop 코드 구조와 패턴 따르기
- **API 설계**: RESTful 원칙 준수, 기존 API 명명 규칙 유지

### 3. 작업 플로우
1. 요구사항 분석 → 관련 기존 코드 탐색
2. 인덱스 문서로 필요 모듈 위치 파악
3. 기존 코드 패턴 분석 후 새 API 작성
4. 테스트 코드 작성 및 검증

## 기술 스택
- **백엔드**: [기존 프로젝트와 동일한 스택 사용]
- **프론트엔드**: React
- **데이터베이스**: [기존 DB 스키마 활용]

## 주요 모듈 매핑
- 인증/권한: `HongTongAPI-develop/src/auth/`
- 시공사 관리: `HongTongAPI-develop/src/contractors/`
- API 라우팅: `HongTongAPI-develop/src/routes/`

## 코딩 컨벤션
[기존 프로젝트의 코딩 스타일 규칙 명시]

## 주의사항
- 민감한 정보나 비즈니스 로직은 기존 코드 그대로 참조
- 새로운 API는 `admin_` 접두사 사용 권장
- 모든 API에 적절한 권한 검증 추가 필수
```

## 2. Claude Code 자동 로드 설정 방법

### 방법 1: 프로젝트 레벨 설정 (권장)

프로젝트 루트에 `.claude` 폴더를 생성하고 설정:

```bash
# 디렉토리 구조
project-root/
├── .claude/
│   ├── CLAUDE.md           # 프로젝트 컨텍스트
│   └── commands/           # 커스텀 명령어
│       └── init.md        # 초기화 명령
├── CLAUDE.md              # 메인 가이드 문서
└── ...
```

### 방법 2: 사용자 레벨 설정

홈 디렉토리에 전역 설정:

```bash
# ~/.claude/CLAUDE.md 파일 생성
mkdir -p ~/.claude
cat > ~/.claude/CLAUDE.md << 'EOF'
# 개인 Claude Code 설정

## 기본 작업 패턴
- 항상 프로젝트 루트의 CLAUDE.md 확인
- 인덱스 문서로 네비게이션
- 테스트 우선 개발
EOF
```

## 3. Claude Code 실행 시 자동 컨텍스트 로드

### 초기 세션 시작 명령어

```bash
# Claude Code 시작 시 프로젝트 컨텍스트와 함께 실행
claude --project . --context "CLAUDE.md 파일과 인덱스 문서들을 먼저 읽어주세요"

# 또는 더 상세한 초기화 명령
claude "다음 순서로 문서를 읽고 시작해주세요:
1. ./CLAUDE.md - 프로젝트 개요
2. hongtongAdmin/docs/README.md - 시스템 전체 이해
3. HongTongAPI-develop/SYSTEM_NAVIGATOR_INDEX.md - 백엔드 구조
작업 시작 전 위 문서들의 핵심 내용을 요약해주세요."
```

### 슬래시 명령어 설정

`.claude/commands/` 폴더에 커스텀 명령 생성:

```bash
# .claude/commands/load-context.md
cat > .claude/commands/load-context.md << 'EOF'
---
name: load-context
description: 프로젝트 컨텍스트 로드
---

다음 문서들을 순서대로 읽어주세요:
1. CLAUDE.md 
2. hongtongAdmin/docs/README.md
3. 관련 인덱스 문서들

읽은 후 핵심 내용 요약을 제공해주세요.
EOF
```

사용 예시:
```bash
# Claude Code 내에서
/load-context
```

## 4. 효율적인 세션 관리 팁

### 세션 템플릿 생성

```bash
# session-template.sh 스크립트 생성
#!/bin/bash
cat << 'EOF'
claude "
# 시공사 관리자 페이지 개발 세션 시작

## 초기 설정
1. CLAUDE.md 파일 확인
2. 시스템 아키텍처 문서 검토
3. 현재 작업 범위 정의

## 오늘 작업할 내용
- [여기에 구체적인 작업 내용 입력]

## 참조할 기존 코드
- [관련 모듈 경로]

시작 전 위 내용을 확인하고 작업 계획을 제시해주세요.
"
EOF
```

### MCP (Model Context Protocol) 활용

프로젝트에 `.mcp.json` 파일 생성:

```json
{
  "name": "hongtong-admin",
  "version": "1.0.0",
  "resources": [
    {
      "type": "file",
      "path": "./CLAUDE.md",
      "priority": "high",
      "autoLoad": true
    },
    {
      "type": "directory", 
      "path": "./HongTongAPI-develop/docs/",
      "pattern": "*.md",
      "priority": "medium"
    }
  ],
  "tools": [
    {
      "name": "read_index",
      "description": "인덱스 문서 읽기",
      "command": "cat {file}"
    }
  ]
}
```

## 5. 실제 사용 워크플로우

```bash
# 1. 프로젝트 디렉토리로 이동
cd /path/to/project

# 2. Claude Code 시작 (초기 컨텍스트 로드)
claude "CLAUDE.md를 읽고 프로젝트 구조를 파악한 후, 오늘 작업할 '시공사 목록 조회 API' 구현을 시작해주세요"

# 3. 작업 중 필요시 추가 컨텍스트 제공
# Claude가 특정 모듈을 모를 때
"HongTongAPI-develop/docs/API/API_MASTER_INDEX.md에서 contractor 관련 API를 찾아 참고해주세요"

# 4. 세션 종료 전 진행 상황 저장
"오늘 작업한 내용을 정리하고 다음 세션을 위한 TODO를 CLAUDE.md에 추가해주세요"
```