# 시공사 관리자 페이지 개발 프로젝트

## 🎯 프로젝트 목표
기존 hongtongAdmin UI/UX를 100% 재활용하여 API 연결만 변경하는 최소 개발 전략

## 📁 프로젝트 구조project-root/
├── hongtongAdmin/              # 기존 프론트엔드 (UI/UX 소스)
│   ├── src/
│   │   ├── service/service.js # 수정 대상 (100+ API 함수)
│   │   ├── utils/request.js   # HTTP 클라이언트 수정
│   │   └── pages/             # 페이지 컴포넌트 (수정 최소화)
│   └── docs/
├── HongTongAPI-develop/        # 새로운 백엔드 API (참조용)
│   ├── SYSTEM_NAVIGATOR_INDEX.md
│   └── docs/API/API_MASTER_INDEX.md
└── .claude/                   # Claude 에이전트 설정

## 🔧 기술 스택
- **Frontend**: React 18, React Router 6 (기존 유지)
- **API**: PHP → NestJS 마이그레이션
- **State**: Class Components, LocalStorage (기존 유지)
- **Charts**: Highcharts (기존 유지)

## 📅 개발 일정 (6일)
- Day 1: 환경 설정 및 인증 시스템
- Day 2: 시공사/현장 정보 API
- Day 3: 출근 관리 API  
- Day 4: 대시보드 및 통계
- Day 5: 문서/안전 관리
- Day 6: 통합 테스트 및 배포

## ⚠️ 핵심 원칙
1. **UI 변경 금지**: 기존 컴포넌트 구조와 스타일 100% 유지하되 필요한 에러처리, 로딩처리등은 추가해야함.
2. **최소 수정**: service.js와 request.js만 수정
3. **데이터 매핑**: API 응답을 기존 컴포넌트 형식으로 변환
4. **기능 우선순위**: 로그인 → 대시보드 → 현장목록 → 출근관리

## 📊 진행 상황 추적
- 일일 진행 상황: `.claude/shared/daily-progress.md`
- API 매핑 현황: `.claude/shared/api-mapping-table.md`
- 테스트 결과: `.claude/shared/test-results.md`