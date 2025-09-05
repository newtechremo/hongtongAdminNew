# SYSTEM_NAVIGATOR

## 📊 분석 진행 상황
| 항목 | 수치 | 상태 |
|------|------|------|
| 전체 문서 | 447개 | - |
| 분석 완료 | 240개 | 53.7% |
| 도메인 수 | 33개 | 확장 중 |
| 마지막 업데이트 | 2025-07-16 12:07 | - |

## 🗂️ 도메인 구조 (자율 발견)

### D01: Development Tools & Configuration
**책임**: 개발 도구 설정 및 프로젝트 관리 도구
**문서 수**: 3개
- Claude Code 설정 (.claude)
- GitHub 설정 (Issue Templates, Workflows)
- 개발 프로세스 자동화

### D02: Infrastructure & Deployment
**책임**: AWS 배포 인프라 및 서버 설정
**문서 수**: 7개
- AWS Elastic Beanstalk 설정 (.ebextensions, .platform)
- Nginx 설정 및 최적화
- 배포 프로세스 자동화

### D03: Project Management
**책임**: 이슈 관리 및 프로젝트 워크플로우
**문서 수**: 1개
- GitHub Issue Templates
- 프로젝트 추적 시스템

### D04: Mobile & Client Integration
**책임**: 모바일 앱 및 클라이언트 통합
**문서 수**: 3개
- 모바일 딥링킹 (.well-known)
- 정적 클라이언트 파일 관리
- 결제 프로세스 통합

### D05: Core Application Infrastructure
**책임**: 핵심 애플리케이션 인프라 및 서비스
**문서 수**: 23개
- 소스 코드 전체 구조
- WebSocket 스케일링 어댑터
- AWS 서비스 통합 (S3, SES, Cognito)
- 중앙 집중식 파일 관리 시스템 (17개 파일 타입 지원)
- 파일 업로드/관리 시스템 (S3/CloudFront 통합)
- 다중 권한 프로필 파일 공유 시스템
- 이메일 템플릿 시스템
- 데이터베이스 연결 관리
- 파일 메타데이터 및 썸네일 관리
- 건설업 안전 서류 타입 시스템
- 파일 검증 및 수량 제한 관리
- 표준화된 API 응답

### D06: Foundation Framework
**책임**: 애플리케이션 기초 프레임워크 및 유틸리티
**문서 수**: 9개
- TypeORM 엔티티 기반 클래스
- API 응답 표준화
- 시스템 상수 관리
- 부트스트랩 유틸리티
- 문서화 도구
- 사용자 정의 데코레이터
- 시스템 열거형 정의
- 데이터베이스 연결 관리

### D07: Security & Error Handling
**책임**: 보안, 인증, 권한 및 오류 처리
**문서 수**: 13개
- JWT 기반 인증 시스템
- 역할 기반 접근 제어 (RBAC)
- HTTP 예외 처리
- WebSocket 예외 필터
- 문서별 사용자 정의 예외
- 종합적인 보안 가드 시스템
- SMS 기반 임시 인증 코드 시스템
- 2단계 인증 (전화번호/이메일)
- 네이버 클라우드 SENS SMS 통합
- 코드 생성 및 검증 워크플로우
- Redis 기반 코드 캐싱
- 다국어 SMS 템플릿 지원
- 사용자 등록 및 비밀번호 재설정 인증

### D08: Application Architecture
**책임**: 애플리케이션 의존성 주입 및 비즈니스 도메인 관리
**문서 수**: 2개
- 중앙 집중식 provider 관리
- 67개 비즈니스 도메인 조정
- MySQL 및 MongoDB 이중 데이터베이스 지원
- 크로스 도메인 서비스 통합

### D09: User Management & Administration
**책임**: 사용자 관리, 관리자 기능, 시스템 분석 및 법적 동의서 관리
**문서 수**: 17개
- 관리자 프로필 관리 (생성, 수정, 조회)
- 백오피스 관리 기능 (분석, 건설업종 관리)
- Google Analytics 통합 및 사용자 활동 분석
- 계약자 비즈니스 등록증 관리
- Excel 기반 대량 데이터 처리
- 디지털 동의서 및 법적 문서 관리
- 다국어 템플릿 시스템 (현재 한국어)
- Excel 기반 동의서 템플릿 처리 시스템
- 사용자 온보딩 동의 링크 관리
- SMS 기반 신규 사용자 초대 시스템
- 단축 URL 생성 및 추적
- 대량 사용자 등록 지원
- 메시지 전송 상태 추적

### D10: Communication & Notifications
**책임**: 공지사항, 알림, 실시간 커뮤니케이션 시스템
**문서 수**: 5개
- 다중 조직 대상 공지사항 시스템
- 역할 기반 메시지 타겟팅
- 파일 첨부 및 댓글 시스템
- FCM 푸시 알림 통합
- MongoDB 기반 실시간 메시징

### D11: Approval Workflow Management
**책임**: 문서 승인 워크플로우 및 결재 라인 관리
**문서 수**: 14개
- 결재 라인 생성 및 관리 (위험성평가, TBM, 안전교육, 작업계획서)
- 결재 아이템 (개별 승인자) 관리 시스템
- 순차적 승인 프로세스 및 상태 관리
- 디지털 서명 및 핀 상태 관리
- 이중 데이터베이스 (MySQL + MongoDB) 지원
- 역할 기반 승인 권한 및 근로자 대표 시스템
- 카테고리별 승인자 수 제한 (TBM/안전교육: 3명, 위험성평가/작업계획서: 7명)
- 한국어 지역화 및 비즈니스 규칙 검증

### D12: Resource Management & Quotas
**책임**: 시스템 리소스 할당량 관리 및 구독 플랜 지원
**문서 수**: 4개
- 원자적 할당량 정의 (사용자, SMS, 스토리지, Excel/PDF)
- 유연한 단위 시스템 (TB/GB/MB/KB/B, COUNT, LENGTH)
- 구독 플랜별 리소스 제한 설정
- 다중 리소스 타입 지원 및 사용량 제한

### D13: Safety & Incident Management
**책임**: 현장 안전 관리 및 사고 대응 시스템
**문서 수**: 7개
- 출근 중 사고 발생 및 대응 관리
- 다층 응답자 시스템 (시공사/협력사/현장)
- 사고 발생부터 조치 완료까지 전체 라이프사이클 관리
- 실시간 사고 대응 및 출근 기록 연동
- 종합적인 사고 데이터베이스 엔티티 및 관계 모델링
- 다국어 지원 및 API 문서화
- 복잡한 조건부 쿼리 빌더 시스템

### D14: Attendance Analytics & Statistics
**책임**: 출근 통계 집계, 분석 및 리포팅 시스템
**문서 수**: 3개
- 다중 조직(시공사/협력사/현장) 통계 통합
- 역할별 출근 분석 (관리자/일반직원)
- 고령자 추적 및 안전 메트릭
- 기간별 집계 및 성과 분석
- 실시간 출근 카운트 업데이트

### D15: Attendance Management Core
**책임**: 출근 관리 핵심 시스템 및 워크플로우 조정
**문서 수**: 3개
- 다중 엔티티 출근 시스템 통합 조정
- 복잡한 승인 워크플로우 관리
- 권한 기반 출근 처리
- 첫 출근 감지 및 관리
- 크로스 엔티티 출근 데이터 조정
- 출근 승인 프로세스 열거형 (신규/기존 출근)
- 출근 노트 분류 (안전퇴근/사고퇴근/시스템퇴근/조치완료)
- 사용자 타입별 출근 검색 필터링
- 이중 언어 지원 (비즈니스 로직/UI 표시)
- 안전 관리 및 사고 대응 통합

### D16: Business Partnership Management
**책임**: 컨소시엄 및 사업자 간 파트너십 관리
**문서 수**: 3개
- 컨소시엄(공동수급체) 엔티티 관리
- 시공사 간 협력 관계 정의
- 복합 기본키 기반 파트너십 식별
- 권한 상태 기반 승인 워크플로우
- 현장별 접근 권한 관리
- 양방향 시공사 관계 (요청/수락)
- 빈 구현체 구조 (향후 확장 예정)
- TypeORM 엔티티 완전 정의
- 데이터 전송 객체 플레이스홀더

### D17: Contractor-Specific Attendance Management
**책임**: 개별 시공사 출근 통계 및 정보 관리
**문서 수**: 13개
- 시공사별 일별 출근 통계 집계
- 역할별/연령별/사고별 세분화 통계
- 복합 기본키 기반 통계 레코드 관리
- 타임존 정규화 및 UTC 변환
- 실시간 통계 증가/업데이트 로직
- 출근 정보 승인 상태 관리
- 최초 출근자 추적 시스템
- 고령자 안전 관리 통계
- 성능 최적화된 필드 선택자
- 트랜잭션 기반 데이터 일관성
- 복잡한 다층 출근 시스템 (시공사-협력사-현장)
- FCM 푸시 알림 및 문서 연동
- 실시간 키워드 검색 및 필터링

### D18: Contractor Job Title Management
**책임**: 시공사 직책 할당 및 관리 시스템
**문서 수**: 5개
- 다대다 시공사-직책 관계 관리
- 직책 기반 권한 제어 및 인증
- 키워드 검색 기반 직책 조회
- 직책 할당 이력 추적
- 페이지네이션 지원 직책 목록
- Promise 기반 지연 로딩
- 케스케이드 삭제로 데이터 무결성 보장
- UUID 기반 보안 식별자
- Builder 패턴 기반 검색 조건 구성
- TypeORM LIKE 연산자 활용한 키워드 검색

### D19: Contractor Permission Profiles Management
**책임**: 시공사별 개별 작업자 권한 프로필 종합 관리
**문서 수**: 6개
- 사용자-시공사 복합 권한 프로필 관리
- 개인정보, 건강정보, 비상연락처 종합 관리
- 인구통계학적 분석 (연령대별, 성별 통계)
- 파일 공유 권한 프로필 통합
- 응급상황 대응용 최적화된 쿼리
- TypeORM 선택적 필드 로딩 최적화
- 복합 기본키 기반 엔티티 설계
- API 응답 타입 안전성 보장

### D20: Contractor Permission Management
**책임**: 시공사 작업자 개별 권한 및 역할 관리 시스템
**문서 수**: 5개
- 개별 시공사 작업자 권한 생성, 수정, 삭제
- 역할 기반 접근 제어 (OWNER/CO_OWNER/MANAGER/USER)
- 권한 상태 관리 (REQUESTED/ALLOWED/DISALLOWED)
- 출근 통계 포함/제외 제어 (Viewer 역할)
- 권한 제한 정책 (최대 2개 권한/사용자)
- 소유자 권한 이전 로직
- 실시간 출근 기록 역할 업데이트
- 팀 및 직책 할당 관리
- 복합 기본키 기반 권한 엔티티 구조
- 인증 토큰 갱신 및 프로필 동기화 응답

### D21: Contractor Team Management  
**책임**: 시공사 팀 조직 구조 및 관계 관리 시스템
**문서 수**: 5개
- 시공사-팀 간 다대일 관계 관리
- 팀 소유권 및 멤버십 구조
- 캐스케이드 삭제를 통한 데이터 무결성
- 트랜잭션 기반 팀 생성 및 연결
- Promise 기반 지연 로딩 최적화
- TypeORM 선택적 필드 로딩
- 팀 생성과 시공사 연결 통합 워크플로우

### D22: Partner Company Management
**책임**: 협력사 관리 시스템 (MySQL + MongoDB 이중 DB, 출근 관리, 권한 시스템)
**문서 수**: 17개
- 이중 데이터베이스 아키텍처 (MySQL 트랜잭션 + MongoDB 지리공간)
- 협력사 생명주기 관리 (등록→승인→초기화→운영)
- 고정밀도 지리적 좌표 저장 및 2dsphere 인덱싱
- 출근 관리 시스템 (출근 기록, 정보, 통계 집계)
- 복합 승인 워크플로우 (25개 메소드, 문서 통합, FCM 알림)
- 역할 기반 권한 관리 및 팀 연동
- Promise 기반 지연 로딩을 통한 복잡한 관계 최적화
- 파일 관리 (로고, 사업자등록증) 및 S3 통합
- 키워드 검색 및 고급 필터링 시스템 (Builder 패턴)
- 권한, 출근, 위험관리 등 다중 도메인 통합
- 종합적인 API 응답 구조 및 관리자/사용자별 차별화
- MongoDB 지리공간 스키마 및 2dsphere 인덱싱
- Builder 패턴 기반 검색 조건 구성 유틸리티

### D23: Workplace Creation Workflow Management
**책임**: 현장(TongPlace) 생성 승인 워크플로우 및 트랜잭션 관리
**문서 수**: 5개
- 현장 생성 요청 및 승인 프로세스 전체 관리
- 지연 실행 패턴 (Deferred Execution) 구현
- 승인 상태 머신 (REQUESTED → ALLOWED/DISALLOWED)
- 매개변수 직렬화/역직렬화 시스템 (instanceToPlain/plainToInstance)
- 복합 승인 워크플로우 (시공사/관리자 승인)
- 완전한 감사 추적 및 책임자 추적
- 파일 관리 및 AWS S3 통합
- 백그라운드 작업 큐 통합 (BullMQ)
- 권한 시스템 및 초기화 프로세스 통합
- TypeORM 트랜잭션 관리 및 상태 기반 정렬

### D24: Document Management System
**책임**: 건설 현장 안전 문서 관리 및 승인 워크플로우 시스템
**문서 수**: 9개
- 건설 안전 규정 준수 문서 관리 (위험성평가, TBM, 작업계획서, 회의록)
- 이중 데이터베이스 아키텍처 (MySQL + MongoDB) 활용
- 포괄적인 승인 워크플로우 및 확인 추적 시스템
- 45개 DTO 파일을 포함한 대규모 API 인터페이스
- 26개 MongoDB 스키마로 구성된 복잡한 문서 구조
- Excel 템플릿 기반 작업계획서 생성 시스템
- 다중 조직 지원 (시공사/협력사/현장) 문서 관리
- FCM 푸시 알림 및 실시간 문서 상태 업데이트
- 파일 업로드/관리 및 AWS S3 통합
- 지리공간 데이터 지원 및 시간대별 문서 처리
- 계층적 위험 분류 체계 (대분류→중분류→위험요인→대책)
- 문서 확인 추적 및 필수 읽기 시스템
- 디지털 서명 및 결재 라인 관리

### D25: Emergency Response Management
**책임**: 건설 현장 비상사태 대응 및 대피 관리 시스템
**문서 수**: 10개
- 긴급 상황 경보 방송 및 대피 관리 시스템
- 실시간 위치 추적 및 대피 상태 모니터링
- 다중 플랫폼 푸시 알림 (Android/iOS/Web FCM)
- WebSocket 기반 실시간 통신 및 상태 브로드캐스트
- 지리공간 데이터 관리 (WGS84, MongoDB 2dsphere 인덱스)
- 출근 시스템 연동 대피 대상자 자동 생성
- 시간대별 긴급상황 활성화 제어 (평일/전체요일 모드)
- 국경일 및 휴일 검증을 통한 활성화 제한
- 조직별 대피 통계 집계 (시공사/협력사별)
- AWS S3 기반 비상 계획 이미지 관리
- 복합 인증 시스템 (JWT + 비상사태 가드)
- 배치 처리 최적화 (1000건 단위 대피 목록 생성)
- MySQL 및 MongoDB 이중 데이터베이스 아키텍처
- 커서 기반 페이지네이션으로 효율적인 대규모 대피자 목록 관리
- TypeScript 인터페이스를 통한 타입 안전성 및 FCM 메시지 표준화
- Swagger API 문서화 및 다국어 지원 (한국어/영어)
- 지리공간 좌표 변환 시스템 (WGS84 SRID 4326)
- 실시간 집계 및 통계 처리
- MongoDB Discriminator 패턴을 활용한 FCM 트랜잭션 관리

### D26: Employee Feedback Management
**책임**: 직원 피드백 수집 및 추적 시스템
**문서 수**: 6개
- 피드백 생명주기 관리 (제출 전/후 처리 상태)
- 위험 평가 및 분류 시스템 (11가지 위험 유형)
- 이미지 첨부 및 AWS S3 통합
- 권한 기반 접근 제어 (역할별 계층 구조)
- 공개/비공개 가시성 제어
- 자체 참조 피드백 체인 (이전/이후 피드백 연결)
- 다중 엔티티 지원 (시공사/협력사/현장별)
- TypeORM 선택적 필드 로딩 최적화
- 연쇄 삭제 처리 및 소프트 삭제
- 종합적인 REST API 엔드포인트 (15개 이상)
- 트랜잭션 기반 데이터 일관성 보장
- 안전 관리 도메인 내 연속 개선 프로세스 지원
- 포괄적인 DTO 시스템 (생성, 업데이트, 쿼리, 삭제)
- 전/후 처리 워크플로우 및 검증 로직
- 위험 유형 다국어 지원 (한국어 건설업 용어)
- 복합 엔티티 관계 (Self-referencing OneToOne, ManyToOne)
- 한국 건설업 안전 규정 준수 위험 분류 체계

### D27: File Sharing for Contractor Permissions
**책임**: 시공사 권한 프로필 기반 파일 공유 시스템
**문서 수**: 3개
- 파일-시공사 권한 프로필 다대다 관계 관리
- 복합 기본키 기반 Junction 테이블 (fileUUID, contractorPermissionProfileUUID)
- HongTongFileShareEntity 상속 구조
- CASCADE 삭제를 통한 참조 무결성 유지
- 트랜잭션 지원 CRUD 작업
- TypeORM 선택적 필드 로딩 최적화
- 데이터 필터링 로직 (contractor 전용 데이터만 처리)
- 감사 추적 지원 (생성자, 타임스탬프, 소프트 삭제)
- 성능 최적화된 쿼리 선택 상수

### D28: File Sharing for Partner Company Permissions  
**책임**: 협력사 권한 프로필 기반 파일 공유 시스템
**문서 수**: 3개
- 파일-협력사 권한 프로필 다대다 관계 관리
- 복합 기본키 기반 Junction 테이블 (fileUUID, partnerCompanyPermissionProfileUUID)  
- HongTongFileShareEntity 상속 구조
- CASCADE 삭제를 통한 참조 무결성 유지
- 트랜잭션 지원 CRUD 작업
- TypeORM 선택적 필드 로딩 최적화
- 데이터 필터링 로직 (partnerCompany 전용 데이터만 처리)
- 감사 추적 지원 (생성자, 타임스탬프, 소프트 삭제)
- 성능 최적화된 쿼리 선택 상수

### D29: File Sharing for TongPlace Permissions
**책임**: 현장(TongPlace) 권한 프로필 기반 파일 공유 시스템
**문서 수**: 4개
- 파일-현장 권한 프로필 다대다 관계 관리
- 복합 기본키 기반 Junction 테이블 (fileUUID, tongPlacePermissionProfileUUID)
- HongTongFileShareEntity 상속 구조 
- CASCADE 삭제를 통한 참조 무결성 유지
- 트랜잭션 지원 CRUD 작업
- TypeORM 선택적 필드 로딩 최적화
- 현장별 파일 공유 권한 제어
- 건설 현장 문서 관리 시스템과 통합
- 성능 최적화된 쿼리 선택 상수
- API 응답 구조 (기본/PK 포함 버전)

### D30: Job Title & Occupation Management
**책임**: 건설업 직책/직종 통합 관리 시스템
**문서 수**: 9개
- 4개 카테고리 분류 (직책, 건축직종, 토목직종, 플랜트직종)
- 기본 템플릿 시스템 (신규 조직 생성 시 자동 할당)
- Excel 템플릿 기반 대량 직책 데이터 처리 (v1.0)
- 시공사/현장별 직책 생성 컨텍스트 추적
- MongoDB 스키마 및 MySQL 엔티티 이중 데이터베이스 지원
- TypeORM 최적화 필드 선택 상수 (성능 최적화)
- 한국어 건설업 전문 용어 및 지역화 지원
- 권한 시스템과 연동한 역할 기반 접근 제어
- 안전교육 및 출석 시스템과 통합
- Unicode NFC 정규화 지원 (한글 텍스트 처리)
- 소프트 삭제 패턴 (감사 추적 지원)
- API 문서 자동 생성 (GFM 테이블 포함)
- 비즈니스 규칙 검증 유틸리티 (생성자 타입, 카테고리별 필드 검증)

### D31: Real-time Communication & WebSocket Management
**책임**: 실시간 메시징, 비상 대응, 위치 추적 WebSocket 시스템
**문서 수**: 14개
- 포괄적인 WebSocket 게이트웨이 (NestJS + Socket.IO)
- 3단계 인증 시스템 (none/login/permission/attendance 스코프)
- 다중 네임스페이스 지원 (/messages, /tong-places, /tong-places/approved-attendances)
- 네임스페이스 기반 라우팅 및 접근 제어 시스템
- 표준화된 WebSocket 경로 관리 (/v1, /messages)
- 실시간 비상 경보 및 대피 관리 시스템
- 실시간 위치 추적 및 사용자 위치 동기화
- 출석 승인 워크플로우 실시간 알림
- MongoDB 프로젝션 최적화 (페이로드 크기 최소화)
- 구조화된 Action DTO 패턴 (단방향/양방향 통신)
- WebSocket 연결 생명주기 관리
- 이벤트 기반 아키텍처 (송신/수신/생명주기 이벤트)
- Redis 어댑터를 통한 수평 확장
- 타입 안전 이벤트 정의 시스템
- 사용자-소켓 매핑 및 다중 디바이스 지원
- 실시간 메시지 라우팅 및 타겟팅
- 플랫폼별 룸 관리 (web/android/ios)
- 안전한 acknowledgment 처리 시스템
- AsyncAPI 문서화 통합 및 게이트웨이별 문서 분리
- 응답 표준화 및 트랜잭션 기반 중복 방지

### D32: Calendar & Holiday Management
**책임**: 국가별 공휴일 관리 및 Google Calendar 통합 시스템
**문서 수**: 5개
- Google Calendar API 통합 및 공휴일 데이터 동기화
- 다국가 지원 및 타임존 인식 공휴일 관리
- ISO 표준 국가 코드 및 타임존 처리
- 복합 기본키 기반 공휴일 데이터 모델 (날짜+국가+이름)
- 자동화된 크론 작업을 통한 데이터 동기화
- UTC 및 로컬 타임존 이중 저장 구조
- 배치 처리 및 트랜잭션 기반 대량 데이터 업서트
- TypeORM 최적화된 쿼리 선택자 시스템
- 종합적인 DTO 검증 (국가 코드, 날짜, 타임존)
- Swagger 기반 API 문서화 (한국어 설명 포함)
- Google Calendar 메타데이터 관리
- 출석 관리 및 일정 시스템과의 통합 지원

### D33: Organization Resource Quota Management
**책임**: 조직 리소스 할당량 관리 및 구독 플랜 연동 시스템
**문서 수**: 4개
- 조직별 리소스 타입 할당량 정의 (Contractor, PartnerCompany, TongPlace)
- 구독 플랜과 서비스 할당량 연결 관리
- 리소스 제한 설정 및 추적 구조
- TypeORM 엔티티 기반 할당량 데이터 모델
- 하위 서비스 할당량 관계 관리
- 구독 기반 리소스 제한 시스템
- 할당량 템플릿 및 정책 관리
- 사용량 추적 및 제한 시행 기반 구조

## 📝 세부 문서 인덱스

### ✅ 분석 완료 문서
| ID | 경로 | 요약 | 도메인 | 관련 코드 | 연관 문서 |
|----|------|------|--------|-----------|-----------|
| 001 | docs/.claude/README.md | Claude Code CLI 설정 및 권한 관리 | D01 | .claude/settings.local.json | 002, 003 |
| 002 | docs/.ebextensions/README.md | AWS Elastic Beanstalk 배포 설정 | D02 | .ebextensions/*.config | 006, 007 |
| 003 | docs/.github/ISSUE_TEMPLATE/README.md | GitHub 이슈 템플릿 관리 | D03 | .github/ISSUE_TEMPLATE/*.md | 004, 005 |
| 004 | docs/.github/README.md | GitHub 레포지토리 설정 전반 | D01 | .github/workflows/*.yml | 003, 005 |
| 005 | docs/.github/workflows/README.md | CI/CD 파이프라인 및 자동화 | D01 | .github/workflows/*.yml | 004 |
| 006 | docs/.platform/README.md | AWS Platform 설정 전반 | D02 | .platform/**/* | 002, 007-010 |
| 007 | docs/.platform/hooks/README.md | 배포 훅 시스템 | D02 | .platform/hooks/**/*.sh | 006, 008, 009 |
| 008 | docs/.platform/hooks/prebuild/README.md | 빌드 전 환경 설정 | D02 | .platform/hooks/prebuild/00-yarn.sh | 007, 009 |
| 009 | docs/.platform/hooks/predeploy/README.md | 배포 전 의존성 설치 | D02 | .platform/hooks/predeploy/00-yarn.sh | 007, 008 |
| 010 | docs/.platform/nginx/README.md | Nginx 웹서버 설정 | D02 | .platform/nginx/conf.d/*.conf | 006, 007 |
| 011 | docs/.platform/nginx/conf.d/README.md | Nginx 상세 설정 파일 | D02 | .platform/nginx/conf.d/proxy.conf | 010 |
| 012 | docs/analysis_progress.md | 전체 시스템 분석 진행 상황 | D01 | - | 모든 문서 |
| 013 | docs/client/.well-known/README.md | 모바일 딥링킹 설정 | D04 | client/.well-known/* | 014, 015 |
| 014 | docs/client/README.md | 클라이언트 정적 파일 관리 | D04 | client/* | 013, 015 |
| 015 | docs/client/images/README.md | 클라이언트 이미지 애셋 | D04 | client/images/* | 013, 014 |
| 016 | docs/src/README.md | 핵심 소스 코드 전체 구조 | D05 | src/* | 017-020 |
| 017 | docs/src/adapters/README.md | Redis WebSocket 스케일링 어댑터 | D05 | src/adapters/* | 016, 018 |
| 018 | docs/src/aws/README.md | AWS 서비스 통합 (S3, SES, Cognito) | D05 | src/aws/* | 016, 019, 020 |
| 019 | docs/src/aws/dto/README.md | AWS 서비스 DTO 정의 | D05 | src/aws/dto/* | 018, 020 |
| 020 | docs/src/aws/email-templates/README.md | 이메일 템플릿 생성 시스템 | D05 | src/aws/email-templates/* | 018, 019 |
| 021 | docs/src/aws/multerStorageService/README.md | AWS S3 파일 업로드/관리 핵심 서비스 | D05 | src/aws/multerStorageService/* | 022, 023, 024 |
| 022 | docs/src/aws/multerStorageService/constants/README.md | S3 파일 조직화 도메인 접두사 상수 | D05 | src/aws/multerStorageService/constants/* | 021, 023 |
| 023 | docs/src/aws/multerStorageService/dto/README.md | 파일 작업 DTO 정의 (업로드/복사/삭제) | D05 | src/aws/multerStorageService/dto/* | 021, 022 |
| 024 | docs/src/aws/responses/README.md | AWS SES 이메일 전송 응답 타입 | D05 | src/aws/responses/* | 018, 019, 020 |
| 025 | docs/src/base/README.md | TypeORM 엔티티 계층 및 기초 인터페이스 | D06 | src/base/* | 026, 027 |
| 026 | docs/src/baseResponse/README.md | 표준화된 API 에러 응답 DTO | D06 | src/baseResponse/* | 025 |
| 027 | docs/src/bootUtils/README.md | 애플리케이션 부트스트랩 유틸리티 | D06 | src/bootUtils/* | 028 |
| 028 | docs/src/bootUtils/docs/README.md | API 문서화 및 매핑 유틸리티 | D06 | src/bootUtils/docs/* | 027 |
| 029 | docs/src/constants/README.md | 애플리케이션 전체 상수 정의 | D06 | src/constants/* | 025, 030 |
| 030 | docs/src/database/README.md | MySQL 데이터베이스 연결 및 설정 | D05 | src/database/* | 029 |
| 031 | docs/src/decorators/README.md | NestJS 사용자 정의 데코레이터 시스템 | D06 | src/decorators/* | 032, 033 |
| 032 | docs/src/enums/README.md | 시스템 전체 열거형 정의 | D06 | src/enums/* | 031, 033 |
| 033 | docs/src/exceptionFilters/README.md | WebSocket 예외 필터 | D07 | src/exceptionFilters/* | 034, 035 |
| 034 | docs/src/exceptions/README.md | 사용자 정의 예외 클래스 | D07 | src/exceptions/* | 033, 035 |
| 035 | docs/src/exceptions/documents/README.md | 문서 관련 특수 예외 처리 | D07 | src/exceptions/documents/* | 034, 036 |
| 036 | docs/src/exceptions/http/README.md | HTTP 속도 제한 예외 처리 | D07 | src/exceptions/http/* | 035, 037 |
| 037 | docs/src/group-providers/README.md | 중앙 집중식 의존성 주입 관리 | D08 | src/group-providers/* | 038, 039 |
| 038 | docs/src/guard/README.md | 종합적인 보안 가드 시스템 | D07 | src/guard/* | 037, 039 |
| 039 | docs/src/guard/dto/README.md | 역할 기반 권한 검증 DTO | D07 | src/guard/dto/* | 038, 040 |
| 040 | docs/src/handler/README.md | 핵심 비즈니스 로직 레이어 | D08 | src/handler/* | 037, 039 |
| 041 | docs/src/handler/admin-profiles/README.md | 관리자 프로필 관리 시스템 (Root Admin, Sales Manager) | D09 | src/handler/admin-profiles/* | 042-045 |
| 042 | docs/src/handler/admin-profiles/constants/README.md | 관리자 프로필 쿼리 필드 선택 상수 | D09 | src/handler/admin-profiles/constants/* | 041, 043 |
| 043 | docs/src/handler/admin-profiles/dto/README.md | 관리자 프로필 생성/수정 DTO 및 검증 | D09 | src/handler/admin-profiles/dto/* | 041, 042, 044 |
| 044 | docs/src/handler/admin-profiles/entities/README.md | 관리자 프로필 엔티티 및 인터페이스 정의 | D09 | src/handler/admin-profiles/entities/* | 041, 043, 045 |
| 045 | docs/src/handler/admin-profiles/responses/README.md | 관리자 프로필 API 응답 타입 정의 | D09 | src/handler/admin-profiles/responses/* | 041, 044 |
| 046 | docs/src/handler/admins/README.md | 백오피스 관리 시스템 (분석, 계약자 관리, 건설업종) | D09 | src/handler/admins/* | 047-049 |
| 047 | docs/src/handler/admins/dto/README.md | 관리자 작업용 DTO (분석, 계약자 관리, Excel 업로드) | D09 | src/handler/admins/dto/* | 046, 048 |
| 048 | docs/src/handler/admins/response/README.md | 관리자 분석 및 건설업종 관리 응답 타입 | D09 | src/handler/admins/response/* | 046, 047, 049 |
| 049 | docs/src/handler/admins/templates/README.md | 건설업종 위험 카테고리 Excel 템플릿 | D09 | src/handler/admins/templates/* | 046, 048 |
| 050 | docs/src/handler/agreements/README.md | 디지털 동의서 및 법적 문서 관리 시스템 | D09 | src/handler/agreements/* | 041, 046 |
| 051 | docs/src/handler/agreements/constants/README.md | 동의서 엔티티 기본 필드 선택 상수 | D09 | src/handler/agreements/constants/* | 050, 052 |
| 052 | docs/src/handler/agreements/dto/README.md | 동의서 DTO 시스템 (템플릿, 섹터, 결과) | D09 | src/handler/agreements/dto/* | 050, 051, 053 |
| 053 | docs/src/handler/agreements/entities/README.md | 동의서 엔티티 및 JSON 저장 구조 | D09 | src/handler/agreements/entities/* | 050, 052, 054 |
| 054 | docs/src/handler/agreements/responses/README.md | 동의서 API 응답 타입 정의 | D09 | src/handler/agreements/responses/* | 050, 053, 055 |
| 055 | docs/src/handler/agreements/templates/README.md | Excel 기반 동의서 템플릿 처리 엔진 | D09 | src/handler/agreements/templates/* | 050, 054 |
| 056 | docs/src/handler/announcements/README.md | 건설현장 공지사항 및 알림 관리 시스템 | D10 | src/handler/announcements/* | 057-060 |
| 057 | docs/src/handler/announcements/dto/README.md | 공지사항 DTO (생성, 검색, 타겟팅, 댓글) | D10 | src/handler/announcements/dto/* | 056, 058 |
| 058 | docs/src/handler/announcements/enum/README.md | 공지사항 타입 및 대상 청중 열거형 | D10 | src/handler/announcements/enum/* | 056, 057, 059 |
| 059 | docs/src/handler/announcements/responses/README.md | 공지사항 API 응답 구조 (댓글, 검색) | D10 | src/handler/announcements/responses/* | 056, 058, 060 |
| 060 | docs/src/handler/announcements/schemas/README.md | MongoDB 공지사항 스키마 (댓글 시스템) | D10 | src/handler/announcements/schemas/* | 056, 059 |
| 061 | docs/src/handler/approval-items/README.md | 결재 아이템 관리 (개별 승인자 시스템) | D11 | src/handler/approval-items/* | 062-066, 067-070 |
| 062 | docs/src/handler/approval-items/constants/README.md | 결재 아이템 쿼리 선택 상수 | D11 | src/handler/approval-items/constants/* | 061, 063 |
| 063 | docs/src/handler/approval-items/dto/README.md | 결재 아이템 DTO (생성, 조회, 문서) | D11 | src/handler/approval-items/dto/* | 061, 062, 064 |
| 064 | docs/src/handler/approval-items/entities/README.md | 결재 아이템 엔티티 및 인터페이스 | D11 | src/handler/approval-items/entities/* | 061, 063, 065 |
| 065 | docs/src/handler/approval-items/responses/README.md | 결재 아이템 API 응답 타입 | D11 | src/handler/approval-items/responses/* | 061, 064, 066 |
| 066 | docs/src/handler/approval-items/schemas/README.md | MongoDB 결재 아이템 스키마 (디지털 서명) | D11 | src/handler/approval-items/schemas/* | 061, 065 |
| 067 | docs/src/handler/approval-lines/README.md | 결재 라인 관리 (승인 워크플로우 중앙 오케스트레이터) | D11 | src/handler/approval-lines/* | 061-066, 068-070 |
| 068 | docs/src/handler/approval-lines/constants/README.md | 결재 라인 쿼리 최적화 상수 | D11 | src/handler/approval-lines/constants/* | 067, 069 |
| 069 | docs/src/handler/approval-lines/dto/README.md | 결재 라인 DTO (생성, 검색, 핀 상태) | D11 | src/handler/approval-lines/dto/* | 067, 068, 070 |
| 070 | docs/src/handler/approval-lines/entities/README.md | 결재 라인 엔티티 및 데이터베이스 스키마 | D11 | src/handler/approval-lines/entities/* | 067, 069 |
| 071 | docs/src/handler/approval-lines/enum/README.md | 결재 라인 카테고리 열거형 및 한국어 지역화 | D11 | src/handler/approval-lines/enum/* | 067, 072 |
| 072 | docs/src/handler/approval-lines/responses/README.md | 결재 라인 API 응답 타입 및 검색 응답 | D11 | src/handler/approval-lines/responses/* | 071, 073 |
| 073 | docs/src/handler/approval-lines/schemas/README.md | MongoDB 결재 라인 스키마 (이중 DB 지원) | D11 | src/handler/approval-lines/schemas/* | 072, 074 |
| 074 | docs/src/handler/approval-lines/utils/README.md | 결재 라인 생성 검증 유틸리티 | D11 | src/handler/approval-lines/utils/* | 073, 075 |
| 075 | docs/src/handler/atomic-quota/README.md | 원자적 할당량 관리 시스템 (리소스 제한) | D12 | src/handler/atomic-quota/* | 076-078 |
| 076 | docs/src/handler/atomic-quota/dto/README.md | 원자적 할당량 DTO (생성/삭제) | D12 | src/handler/atomic-quota/dto/* | 075, 077 |
| 077 | docs/src/handler/atomic-quota/entities/README.md | 원자적 할당량 엔티티 및 데이터베이스 스키마 | D12 | src/handler/atomic-quota/entities/* | 076, 078 |
| 078 | docs/src/handler/atomic-quota/enums/README.md | 리소스 할당량 타입 및 단위 열거형 | D12 | src/handler/atomic-quota/enums/* | 077, 079 |
| 079 | docs/src/handler/attendance-accidents/README.md | 현장 사고 관리 및 대응 시스템 | D13 | src/handler/attendance-accidents/* | 080 |
| 080 | docs/src/handler/attendance-accidents/constants/README.md | 출근 사고 쿼리 선택 상수 및 성능 최적화 | D13 | src/handler/attendance-accidents/constants/* | 079 |
| 081 | docs/src/handler/attendance-accidents/dto/README.md | 출근 사고 DTO 시스템 (생성, 수정, 응답 워크플로우) | D13 | src/handler/attendance-accidents/dto/* | 082, 083, 084, 085 |
| 082 | docs/src/handler/attendance-accidents/entities/README.md | 출근 사고 엔티티 및 데이터베이스 모델링 | D13 | src/handler/attendance-accidents/entities/* | 081, 083 |
| 083 | docs/src/handler/attendance-accidents/enum/README.md | 사고 응답자 타입 열거형 및 다국어 지원 | D13 | src/handler/attendance-accidents/enum/* | 081, 082, 084 |
| 084 | docs/src/handler/attendance-accidents/responses/README.md | 사고 API 응답 구조 및 권한 프로필 통합 | D13 | src/handler/attendance-accidents/responses/* | 081, 083, 085 |
| 085 | docs/src/handler/attendance-accidents/utils/README.md | 사고 쿼리 조건 빌더 및 복잡한 필터링 시스템 | D13 | src/handler/attendance-accidents/utils/* | 081, 084 |
| 086 | docs/src/handler/attendance-counts/README.md | 출근 통계 중앙 오케스트레이터 및 다중 조직 집계 | D14 | src/handler/attendance-counts/* | 087, 088 |
| 087 | docs/src/handler/attendance-counts/dto/README.md | 출근 통계 DTO (생성, 조회, 업데이트, 집계) | D14 | src/handler/attendance-counts/dto/* | 086, 088 |
| 088 | docs/src/handler/attendance-counts/responses/README.md | 출근 통계 API 응답 및 페이지네이션 지원 | D14 | src/handler/attendance-counts/responses/* | 086, 087, 089, 090 |
| 089 | docs/src/handler/attendances/README.md | 출근 시스템 중앙 조정자 및 다중 엔티티 워크플로우 | D15 | src/handler/attendances/* | 090 |
| 090 | docs/src/handler/attendances/dto/README.md | 출근 관리 DTO 시스템 (생성, 조회, 승인, 역할 관리) | D15 | src/handler/attendances/dto/* | 089 |
| 091 | docs/src/handler/attendances/enum/README.md | 출근 워크플로우 상태 및 분류 열거형 시스템 | D15 | src/handler/attendances/enum/* | 089, 090 |
| 092 | docs/src/handler/auth-temporary-authorization-code/README.md | SMS 기반 임시 인증 코드 관리 시스템 | D07 | src/handler/auth-temporary-authorization-code/* | 093-098 |
| 093 | docs/src/handler/auth-temporary-authorization-code/dto/README.md | 임시 인증 코드 DTO 시스템 (SMS/이메일 인증) | D07 | src/handler/auth-temporary-authorization-code/dto/* | 092, 094 |
| 094 | docs/src/handler/auth-temporary-authorization-code/entities/README.md | 임시 인증 코드 엔티티 및 데이터베이스 스키마 | D07 | src/handler/auth-temporary-authorization-code/entities/* | 092, 093, 095 |
| 095 | docs/src/handler/auth-temporary-authorization-code/enum/README.md | 인증 목적 열거형 (회원가입/비밀번호재설정) | D07 | src/handler/auth-temporary-authorization-code/enum/* | 094, 096 |
| 096 | docs/src/handler/auth-temporary-authorization-code/interfaces/README.md | 임시 인증 서비스 인터페이스 및 SMS 통합 타입 | D07 | src/handler/auth-temporary-authorization-code/interfaces/* | 095, 097 |
| 097 | docs/src/handler/auth-temporary-authorization-code/responses/README.md | 임시 인증 API 응답 타입 정의 | D07 | src/handler/auth-temporary-authorization-code/responses/* | 096, 098 |
| 098 | docs/src/handler/auth-temporary-authorization-code/types/README.md | 네이버 SENS SMS API 타입 정의 시스템 | D07 | src/handler/auth-temporary-authorization-code/types/* | 097 |
| 099 | docs/src/handler/consent-links/README.md | 사용자 온보딩 동의 링크 관리 시스템 | D09 | src/handler/consent-links/* | 100 |
| 100 | docs/src/handler/consent-links/dto/README.md | 동의 링크 DTO (대량 생성, 상태 추적) | D09 | src/handler/consent-links/dto/* | 099 |
| 101 | docs/src/handler/consent-links/entities/README.md | 동의 링크 엔티티 및 데이터베이스 구조 | D09 | src/handler/consent-links/entities/* | 099, 100, 102 |
| 102 | docs/src/handler/consent-links/enum/README.md | 동의 링크 상태 열거형 및 지역화 | D09 | src/handler/consent-links/enum/* | 101 |
| 103 | docs/src/handler/consortiums/README.md | 컨소시엄 관리 모듈 (시공사 협력체계) | D16 | src/handler/consortiums/* | 104, 105 |
| 104 | docs/src/handler/consortiums/dto/README.md | 컨소시엄 데이터 전송 객체 (플레이스홀더) | D16 | src/handler/consortiums/dto/* | 103, 105 |
| 105 | docs/src/handler/consortiums/entities/README.md | 컨소시엄 엔티티 및 복합 기본키 구조 | D16 | src/handler/consortiums/entities/* | 103, 104 |
| 106 | docs/src/handler/contractor-attendance-counts/README.md | 시공사별 출근 통계 관리 시스템 | D17 | src/handler/contractor-attendance-counts/* | 107, 108 |
| 107 | docs/src/handler/contractor-attendance-counts/constants/README.md | 시공사 출근 통계 필드 선택자 | D17 | src/handler/contractor-attendance-counts/constants/* | 106, 108 |
| 108 | docs/src/handler/contractor-attendance-counts/entities/README.md | 시공사 출근 통계 엔티티 및 집계 구조 | D17 | src/handler/contractor-attendance-counts/entities/* | 106, 107, 109 |
| 109 | docs/src/handler/contractor-attendance-infos/README.md | 시공사 출근 정보 관리 및 승인 시스템 | D17 | src/handler/contractor-attendance-infos/* | 108, 110 |
| 110 | docs/src/handler/contractor-attendance-infos/constants/README.md | 시공사 출근 정보 성능 최적화 선택자 | D17 | src/handler/contractor-attendance-infos/constants/* | 109 |
| 111 | docs/src/handler/contractor-attendance-infos/entities/README.md | 시공사 출근 정보 엔티티 및 복합 기본키 구조 | D17 | src/handler/contractor-attendance-infos/entities/* | 109, 110, 112 |
| 112 | docs/src/handler/contractor-attendances/README.md | 시공사 출근 관리 핵심 모듈 (다층 승인 시스템) | D17 | src/handler/contractor-attendances/* | 111, 113-116 |
| 113 | docs/src/handler/contractor-attendances/constants/README.md | 시공사 출근 TypeORM 필드 선택 구성 | D17 | src/handler/contractor-attendances/constants/* | 112, 114 |
| 114 | docs/src/handler/contractor-attendances/entities/README.md | 시공사 출근 엔티티 및 복합 기본키 정의 | D17 | src/handler/contractor-attendances/entities/* | 112, 113, 115 |
| 115 | docs/src/handler/contractor-attendances/responses/README.md | 시공사 출근 API 응답 타입 정의 | D17 | src/handler/contractor-attendances/responses/* | 114, 116 |
| 116 | docs/src/handler/contractor-attendances/utils/README.md | 시공사 출근 검색 조건 빌더 패턴 | D17 | src/handler/contractor-attendances/utils/* | 115, 117 |
| 117 | docs/src/handler/contractor-job-titles/README.md | 시공사 직책 관리 및 다대다 관계 처리 | D18 | src/handler/contractor-job-titles/* | 116, 118-120 |
| 118 | docs/src/handler/contractor-job-titles/constants/README.md | 시공사 직책 TypeORM 필드 선택 상수 | D18 | src/handler/contractor-job-titles/constants/* | 117, 119 |
| 119 | docs/src/handler/contractor-job-titles/dto/README.md | 시공사 직책 API DTO 및 페이지네이션 | D18 | src/handler/contractor-job-titles/dto/* | 117, 118, 120 |
| 120 | docs/src/handler/contractor-job-titles/entities/README.md | 시공사 직책 엔티티 및 관계 매핑 | D18 | src/handler/contractor-job-titles/entities/* | 117, 119 |
| 121 | docs/src/handler/contractor-job-titles/utils/README.md | 시공사 직책 검색 조건 빌더 패턴 및 키워드 검색 | D18 | src/handler/contractor-job-titles/utils/* | 116, 117 |
| 122 | docs/src/handler/contractor-permission-profiles/README.md | 시공사 권한 프로필 종합 관리 모듈 (사용자-시공사 복합 엔티티) | D19 | src/handler/contractor-permission-profiles/* | 123-127 |
| 123 | docs/src/handler/contractor-permission-profiles/constants/README.md | 시공사 권한 프로필 TypeORM 선택 최적화 상수 | D19 | src/handler/contractor-permission-profiles/constants/* | 122, 124 |
| 124 | docs/src/handler/contractor-permission-profiles/entities/README.md | 시공사 권한 프로필 엔티티 및 복합 기본키 구조 | D19 | src/handler/contractor-permission-profiles/entities/* | 122, 123, 125 |
| 125 | docs/src/handler/contractor-permission-profiles/responses/README.md | 시공사 권한 프로필 API 응답 타입 정의 | D19 | src/handler/contractor-permission-profiles/responses/* | 124, 126 |
| 126 | docs/src/handler/contractor-permission-profiles/types/README.md | 연령대별 인구통계 분석 타입 정의 (teenager~overSixties) | D19 | src/handler/contractor-permission-profiles/types/* | 125, 127 |
| 127 | docs/src/handler/contractor-permission-profiles/utils/README.md | 시공사 권한 프로필 검색 조건 빌더 유틸리티 | D19 | src/handler/contractor-permission-profiles/utils/* | 126, 128 |
| 128 | docs/src/handler/contractor-permissions/README.md | 시공사 작업자 개별 권한 관리 모듈 (RBAC 및 역할 제어) | D20 | src/handler/contractor-permissions/* | 127, 129, 130 |
| 129 | docs/src/handler/contractor-permissions/constants/README.md | 시공사 권한 쿼리 최적화 SELECT 상수 모음 | D20 | src/handler/contractor-permissions/constants/* | 128, 130 |
| 130 | docs/src/handler/contractor-permissions/dto/README.md | 시공사 권한 관리 DTO (찾기, 관리, 업서트) | D20 | src/handler/contractor-permissions/dto/* | 128, 129 |
| 131 | docs/src/handler/contractor-permissions/entities/README.md | 시공사 권한 엔티티 및 복합 기본키 구조 (사용자-시공사 관계) | D20 | src/handler/contractor-permissions/entities/* | 130, 132 |
| 132 | docs/src/handler/contractor-permissions/responses/README.md | 시공사 권한 API 응답 구조 (토큰 갱신, 프로필 동기화) | D20 | src/handler/contractor-permissions/responses/* | 131, 133 |
| 133 | docs/src/handler/contractor-teams/README.md | 시공사 팀 관리 핵심 모듈 (다대일 관계, 팀 소유권) | D21 | src/handler/contractor-teams/* | 132, 134-137 |
| 134 | docs/src/handler/contractor-teams/constants/README.md | 시공사 팀 TypeORM 선택적 필드 로딩 최적화 상수 | D21 | src/handler/contractor-teams/constants/* | 133, 135 |
| 135 | docs/src/handler/contractor-teams/dto/README.md | 시공사 팀 생성 및 연결 DTO (상속 패턴, 검증) | D21 | src/handler/contractor-teams/dto/* | 133, 134, 136 |
| 136 | docs/src/handler/contractor-teams/entities/README.md | 시공사 팀 엔티티 및 관계 매핑 (원투원, 다대일) | D21 | src/handler/contractor-teams/entities/* | 135, 137 |
| 137 | docs/src/handler/contractor-teams/responses/README.md | 시공사 팀 API 응답 타입 (BaseTeamResponse 확장) | D21 | src/handler/contractor-teams/responses/* | 136, 138 |
| 138 | docs/src/handler/contractors/README.md | 개별 시공사 핵심 관리 (이중 DB, 생명주기, 지리공간) | D22 | src/handler/contractors/* | 137, 139-140 |
| 139 | docs/src/handler/contractors/constants/README.md | 시공사 엔티티 선택적 필드 로딩 패턴 (성능 최적화) | D22 | src/handler/contractors/constants/* | 138, 140 |
| 140 | docs/src/handler/contractors/dto/README.md | 시공사 DTO 시스템 (생성, 검증, 파일 업로드, 검색) | D22 | src/handler/contractors/dto/* | 138, 139 |
| 141 | docs/src/handler/contractors/entities/README.md | 시공사 엔티티 정의 및 관계 매핑 (14개 관계, 지리공간 데이터) | D22 | src/handler/contractors/entities/* | 140, 142 |
| 142 | docs/src/handler/contractors/responses/README.md | 시공사 API 응답 구조 (관리자/사용자별, 권한 통합) | D22 | src/handler/contractors/responses/* | 141, 143 |
| 143 | docs/src/handler/contractors/schemas/README.md | 시공사 MongoDB 스키마 (지리공간 데이터, 2dsphere 인덱스) | D22 | src/handler/contractors/schemas/* | 142, 144 |
| 144 | docs/src/handler/contractors/utils/README.md | 시공사 검색 조건 빌더 패턴 (키워드, 권한 상태) | D22 | src/handler/contractors/utils/* | 143, 145 |
| 145 | docs/src/handler/create-tong-places-transaction/README.md | 현장 생성 승인 워크플로우 전체 시스템 | D23 | src/handler/create-tong-places-transaction/* | 146-149 |
| 146 | docs/src/handler/create-tong-places-transaction/constants/README.md | 현장 생성 트랜잭션 기본 선택 필드 구성 | D23 | src/handler/create-tong-places-transaction/constants/* | 145, 147 |
| 147 | docs/src/handler/create-tong-places-transaction/dto/README.md | 트랜잭션 DTO (생성, 검색, 승인, 상태 변경) | D23 | src/handler/create-tong-places-transaction/dto/* | 145, 146, 148 |
| 148 | docs/src/handler/create-tong-places-transaction/entities/README.md | 트랜잭션 엔티티 (승인 워크플로우, 감사 추적) | D23 | src/handler/create-tong-places-transaction/entities/* | 147, 149 |
| 149 | docs/src/handler/create-tong-places-transaction/responses/README.md | 트랜잭션 응답 구조 (관리자/사용자별 차별화) | D23 | src/handler/create-tong-places-transaction/responses/* | 148, 150 |
| 150 | docs/src/handler/create-tong-places-transaction/utils/README.md | 트랜잭션 검색 빌더 및 상태 정렬 유틸리티 | D23 | src/handler/create-tong-places-transaction/utils/* | 149 |
| 151 | docs/src/handler/documents/README.md | 핵심 문서 관리 시스템 (위험성평가, TBM, 작업계획서, 승인워크플로우) | D24 | src/handler/documents/* | 152-159 |
| 152 | docs/src/handler/documents/constants/README.md | 문서 쿼리 최적화 상수 (MySQL/MongoDB 프로젝션) | D24 | src/handler/documents/constants/* | 151, 153 |
| 153 | docs/src/handler/documents/dto/README.md | 대규모 문서 DTO 시스템 (45개 파일, 5000+ 라인 검증) | D24 | src/handler/documents/dto/* | 151, 152, 154 |
| 154 | docs/src/handler/documents/entities/README.md | 문서 엔티티 및 인터페이스 정의 (TypeORM) | D24 | src/handler/documents/entities/* | 153, 155 |
| 155 | docs/src/handler/documents/enum/README.md | 문서 타입 및 작업계획서 분류 열거형 시스템 | D24 | src/handler/documents/enum/* | 154, 156 |
| 156 | docs/src/handler/documents/responses/README.md | 문서 API 응답 구조 (14개 파일, 다형성 지원) | D24 | src/handler/documents/responses/* | 155, 157 |
| 157 | docs/src/handler/documents/schemas/README.md | MongoDB 문서 스키마 (26개 파일, 판별자 패턴) | D24 | src/handler/documents/schemas/* | 156, 158 |
| 158 | docs/src/handler/documents/templates/README.md | Excel 템플릿 처리 엔진 (작업계획서 가이드) | D24 | src/handler/documents/templates/* | 157, 159 |
| 159 | docs/src/handler/documents/utils/README.md | 문서 처리 유틸리티 (템플릿 파싱, 쿼리 빌더, 파일 검증) | D24 | src/handler/documents/utils/* | 158, 160 |
| 160 | docs/src/handler/emergency-sirens/README.md | 비상사태 대응 시스템 (경보, 대피, 실시간 추적, FCM 알림) | D25 | src/handler/emergency-sirens/* | 151, 161-169 |
| 161 | docs/src/handler/emergency-sirens/constants/README.md | 비상사이렌 쿼리 최적화 상수 (MySQL/MongoDB 프로젝션) | D25 | src/handler/emergency-sirens/constants/* | 160, 162 |
| 162 | docs/src/handler/emergency-sirens/dto/README.md | 비상사이렌 DTO 시스템 (생성, FCM, 대피자 추적, 플랫폼별 알림) | D25 | src/handler/emergency-sirens/dto/* | 161, 163 |
| 163 | docs/src/handler/emergency-sirens/entities/README.md | 비상사이렌 TypeORM 엔티티 (설정, FCM 트랜잭션, 지리공간 데이터) | D25 | src/handler/emergency-sirens/entities/* | 162, 164 |
| 164 | docs/src/handler/emergency-sirens/enum/README.md | 비상사이렌 열거형 (상태, 설정 모드, FCM 구성, 다국어 지원) | D25 | src/handler/emergency-sirens/enum/* | 163, 165 |
| 165 | docs/src/handler/emergency-sirens/filter-query-generators/README.md | MongoDB 대피자 커서 페이지네이션 필터 쿼리 생성기 | D25 | src/handler/emergency-sirens/filter-query-generators/* | 164, 166 |
| 166 | docs/src/handler/emergency-sirens/interface/README.md | TypeScript 인터페이스 (FCM 메시지, 대피 통계 집계 타입) | D25 | src/handler/emergency-sirens/interface/* | 165, 167 |
| 167 | docs/src/handler/emergency-sirens/responses/README.md | 비상사이렌 API 응답 구조 (REST/WebSocket, 최적화된 뷰별 응답) | D25 | src/handler/emergency-sirens/responses/* | 166, 168 |
| 168 | docs/src/handler/emergency-sirens/schemas/README.md | MongoDB 스키마 (비상사이렌, 대피자, FCM 트랜잭션, 지리공간 인덱싱) | D25 | src/handler/emergency-sirens/schemas/* | 167, 169 |
| 169 | docs/src/handler/employee-feedback/README.md | 직원 피드백 관리 모듈 (생명주기, 위험 평가, 권한 제어, 파일 첨부) | D26 | src/handler/employee-feedback/* | 168, 170 |
| 170 | docs/src/handler/employee-feedback/constants/README.md | 직원 피드백 TypeORM 선택 상수 (기본/관계 필드 최적화) | D26 | src/handler/employee-feedback/constants/* | 169 |
| 171 | docs/src/handler/employee-feedback/dto/README.md | 직원 피드백 DTO 시스템 (생성, 업데이트, 쿼리, 삭제, 전후 처리) | D26 | src/handler/employee-feedback/dto/* | 169, 170, 172 |
| 172 | docs/src/handler/employee-feedback/entities/README.md | 직원 피드백 엔티티 (자체 참조, 위험 분류, 복합 관계) | D26 | src/handler/employee-feedback/entities/* | 171, 173 |
| 173 | docs/src/handler/employee-feedback/enum/README.md | 위험 유형 열거형 (한국어 건설업 용어, 0-10 분류) | D26 | src/handler/employee-feedback/enum/* | 172, 174 |
| 174 | docs/src/handler/employee-feedback/responses/README.md | 직원 피드백 API 응답 구조 (다형성, 권한 프로필 통합) | D26 | src/handler/employee-feedback/responses/* | 173, 175 |
| 175 | docs/src/handler/file-share-contractor-permission-profiles/README.md | 시공사 권한 프로필 파일 공유 Junction 테이블 모듈 | D27 | src/handler/file-share-contractor-permission-profiles/* | 174, 176-177 |
| 176 | docs/src/handler/file-share-contractor-permission-profiles/constants/README.md | 시공사 파일 공유 TypeORM 선택 상수 (기본/PK 포함) | D27 | src/handler/file-share-contractor-permission-profiles/constants/* | 175, 177 |
| 177 | docs/src/handler/file-share-contractor-permission-profiles/entities/README.md | 시공사 파일 공유 엔티티 (복합 기본키, CASCADE 삭제) | D27 | src/handler/file-share-contractor-permission-profiles/entities/* | 175, 176, 178 |
| 178 | docs/src/handler/file-share-partner-company-permission-profiles/README.md | 협력사 권한 프로필 파일 공유 Junction 테이블 모듈 | D28 | src/handler/file-share-partner-company-permission-profiles/* | 177, 179-180 |
| 179 | docs/src/handler/file-share-partner-company-permission-profiles/constants/README.md | 협력사 파일 공유 TypeORM 선택 상수 (기본/PK 포함) | D28 | src/handler/file-share-partner-company-permission-profiles/constants/* | 178, 180 |
| 180 | docs/src/handler/file-share-partner-company-permission-profiles/entities/README.md | 협력사 파일 공유 엔티티 (복합 기본키, CASCADE 삭제) | D28 | src/handler/file-share-partner-company-permission-profiles/entities/* | 178, 179 |
| 181 | docs/src/handler/file-share-tong-place-permission-profiles/README.md | 현장 권한 프로필 파일 공유 Junction 테이블 모듈 | D29 | src/handler/file-share-tong-place-permission-profiles/* | 182-184, 185 |
| 182 | docs/src/handler/file-share-tong-place-permission-profiles/constants/README.md | 현장 파일 공유 TypeORM 선택 상수 (기본/PK 포함) | D29 | src/handler/file-share-tong-place-permission-profiles/constants/* | 181, 183 |
| 183 | docs/src/handler/file-share-tong-place-permission-profiles/entities/README.md | 현장 파일 공유 엔티티 (복합 기본키, CASCADE 삭제) | D29 | src/handler/file-share-tong-place-permission-profiles/entities/* | 181, 182, 184 |
| 184 | docs/src/handler/file-share-tong-place-permission-profiles/responses/README.md | 현장 파일 공유 API 응답 구조 (기본/PK 포함 버전) | D29 | src/handler/file-share-tong-place-permission-profiles/responses/* | 181, 183, 185 |
| 185 | docs/src/handler/files/README.md | 중앙 집중식 파일 관리 시스템 (17개 타입, S3/CloudFront 통합) | D05 | src/handler/files/* | 186-190 |
| 186 | docs/src/handler/files/constants/README.md | 파일 엔티티 TypeORM 쿼리 최적화 선택 상수 | D05 | src/handler/files/constants/* | 185, 187 |
| 187 | docs/src/handler/files/dto/README.md | 파일 관리 DTO 시스템 (생성, 조회, 수정, 권한 공유) | D05 | src/handler/files/dto/* | 185, 186, 188 |
| 188 | docs/src/handler/files/entities/README.md | 파일 엔티티 및 인터페이스 (다중 권한 공유, 특수 용도) | D05 | src/handler/files/entities/* | 185, 187, 189 |
| 189 | docs/src/handler/files/enum/README.md | 파일 타입 열거형 시스템 (17개 타입, 건설업 서류 분류) | D05 | src/handler/files/enum/* | 185, 188, 190 |
| 190 | docs/src/handler/files/responses/README.md | 파일 API 응답 구조 (기본, MongoDB, 긴급사이렌 특화) | D05 | src/handler/files/responses/* | 185, 189 |
| 191 | docs/src/handler/files/schemas/README.md | MongoDB 파일 스키마 (메타데이터, S3/CloudFront URL) | D05 | src/handler/files/schemas/* | 185, 192 |
| 192 | docs/src/handler/files/utils/README.md | 현장 권한 프로필 파일 검증 유틸리티 | D05 | src/handler/files/utils/* | 191, 193 |
| 193 | docs/src/handler/job-titles/README.md | 건설업 직책/직종 통합 관리 모듈 (4개 카테고리, 기본 템플릿) | D30 | src/handler/job-titles/* | 194-200 |
| 194 | docs/src/handler/job-titles/constants/README.md | 직책 엔티티 TypeORM 선택 상수 (성능 최적화) | D30 | src/handler/job-titles/constants/* | 193, 195 |
| 195 | docs/src/handler/job-titles/dto/README.md | 직책 관리 DTO (생성, 조회, 수정, 카테고리 검증) | D30 | src/handler/job-titles/dto/* | 193, 194, 196 |
| 196 | docs/src/handler/job-titles/entities/README.md | 직책 엔티티 및 인터페이스 (4개 카테고리, 소프트 삭제) | D30 | src/handler/job-titles/entities/* | 195, 197 |
| 197 | docs/src/handler/job-titles/enum/README.md | 직책 카테고리 및 생성 컨텍스트 열거형 | D30 | src/handler/job-titles/enum/* | 196, 198 |
| 198 | docs/src/handler/job-titles/migrations/README.md | 직책 데이터 초기화 마이그레이션 (Excel 템플릿 처리) | D30 | src/handler/job-titles/migrations/* | 197, 199 |
| 199 | docs/src/handler/job-titles/responses/README.md | 직책 API 응답 구조 (검색, 페이지네이션) | D30 | src/handler/job-titles/responses/* | 198, 200 |
| 200 | docs/src/handler/job-titles/templates/README.md | Excel 템플릿 처리 (직책 데이터 파싱, 한글 정규화) | D30 | src/handler/job-titles/templates/* | 199, 201 |
| 201 | docs/src/handler/job-titles/utils/README.md | 직책 생성 매개변수 검증 유틸리티 (비즈니스 규칙 검증) | D30 | src/handler/job-titles/utils/* | 200, 202 |
| 202 | docs/src/handler/message-gate-way/README.md | 포괄적인 WebSocket 게이트웨이 시스템 (실시간 메시징, 비상 대응) | D31 | src/handler/message-gate-way/* | 201, 203-210 |
| 203 | docs/src/handler/message-gate-way/constants/README.md | MongoDB 프로젝션 필터 (대피 대상 문서, WebSocket 최적화) | D31 | src/handler/message-gate-way/constants/* | 202, 204 |
| 204 | docs/src/handler/message-gate-way/dto/README.md | WebSocket DTO 시스템 (메시지 구조, 토큰 새로고침) | D31 | src/handler/message-gate-way/dto/* | 202, 203, 205 |
| 205 | docs/src/handler/message-gate-way/dto/actions/README.md | Action DTO 패턴 (단방향/양방향 통신, 비상/위치/출석 액션) | D31 | src/handler/message-gate-way/dto/actions/* | 204, 206 |
| 206 | docs/src/handler/message-gate-way/events/README.md | WebSocket 이벤트 관리 시스템 (생명주기, 송수신 이벤트) | D31 | src/handler/message-gate-way/events/* | 205, 207-209 |
| 207 | docs/src/handler/message-gate-way/events/life-cycles/README.md | WebSocket 연결 생명주기 이벤트 (연결/해제 알림) | D31 | src/handler/message-gate-way/events/life-cycles/* | 206, 208 |
| 208 | docs/src/handler/message-gate-way/events/receive/README.md | 클라이언트→서버 이벤트 정의 (위치, 메시지, 타입 안전) | D31 | src/handler/message-gate-way/events/receive/* | 206, 207, 209 |
| 209 | docs/src/handler/message-gate-way/events/send/README.md | 서버→클라이언트 이벤트 정의 (알림, 비상 경보, 출석 상태) | D31 | src/handler/message-gate-way/events/send/* | 206, 208, 210 |
| 210 | docs/src/handler/message-gate-way/interface/README.md | WebSocket 게이트웨이 인터페이스 (생명주기, 소켓 유틸리티) | D31 | src/handler/message-gate-way/interface/* | 209 |
| 211 | docs/src/handler/message-gate-way/namespaces/README.md | WebSocket 네임스페이스 라우팅 설정 (/guest, /tong-places, /approved-attendances) | D31 | src/handler/message-gate-way/namespaces/* | 212, 213 |
| 212 | docs/src/handler/message-gate-way/paths/README.md | WebSocket 경로 설정 (/v1, /messages) 및 버전 관리 | D31 | src/handler/message-gate-way/paths/* | 211, 213 |
| 213 | docs/src/handler/message-gate-way/responses/README.md | WebSocket 표준 응답 구조 (성공 응답, 트랜잭션 UUID) | D31 | src/handler/message-gate-way/responses/* | 211, 212, 214 |
| 214 | docs/src/handler/message-gate-way/utils/README.md | WebSocket 유틸리티 (acknowledgment, 플랫폼별 룸 생성) | D31 | src/handler/message-gate-way/utils/* | 213, 215 |
| 215 | docs/src/handler/message-gate-way/utils/async-api/README.md | AsyncAPI 문서화 유틸리티 (게이트웨이별 채널 경로 생성) | D31 | src/handler/message-gate-way/utils/async-api/* | 214 |
| 216 | docs/src/handler/national-holidays/README.md | 국가별 공휴일 관리 모듈 (Google Calendar API 통합) | D32 | src/handler/national-holidays/* | 217-220 |
| 217 | docs/src/handler/national-holidays/constants/README.md | 공휴일 TypeORM 쿼리 최적화 선택자 (기본/목록 뷰용) | D32 | src/handler/national-holidays/constants/* | 216, 218 |
| 218 | docs/src/handler/national-holidays/dto/README.md | 공휴일 DTO (생성, 조회, 타임존 처리, Google Calendar 통합) | D32 | src/handler/national-holidays/dto/* | 216, 217, 219 |
| 219 | docs/src/handler/national-holidays/entities/README.md | 공휴일 엔티티 (복합 기본키, 타임존 처리, 소프트 삭제) | D32 | src/handler/national-holidays/entities/* | 216, 218, 220 |
| 220 | docs/src/handler/national-holidays/responses/README.md | 공휴일 API 응답 구조 (Google Calendar, 메타데이터, CRUD) | D32 | src/handler/national-holidays/responses/* | 216, 219 |
| 221 | docs/src/handler/organization-quota/README.md | 조직 리소스 할당량 관리 모듈 (구독 플랜 연동, 리소스 제한) | D33 | src/handler/organization-quota/* | 222-224 |
| 222 | docs/src/handler/organization-quota/dto/README.md | 조직 할당량 DTO (생성, PickType 패턴, 원자적 할당량 연결) | D33 | src/handler/organization-quota/dto/* | 221, 223 |
| 223 | docs/src/handler/organization-quota/entities/README.md | 조직 할당량 엔티티 (구독-서비스 할당량 관계, 리소스 타입) | D33 | src/handler/organization-quota/entities/* | 221, 222, 224 |
| 224 | docs/src/handler/organization-quota/enums/README.md | 조직 리소스 타입 열거형 (Contractor, PartnerCompany, TongPlace) | D33 | src/handler/organization-quota/enums/* | 223, 225 |
| 225 | docs/src/handler/partner-companies/README.md | 협력사 핵심 관리 모듈 (이중 DB, 파일 관리, TongPlace 연동) | D22 | src/handler/partner-companies/* | 224, 226-230 |
| 226 | docs/src/handler/partner-companies/constants/README.md | 협력사 TypeORM 선택 상수 (기본/관계 필드 최적화) | D22 | src/handler/partner-companies/constants/* | 225, 227 |
| 227 | docs/src/handler/partner-companies/dto/README.md | 협력사 DTO 시스템 (생성, 업데이트, 검색, 이중 DB 지원) | D22 | src/handler/partner-companies/dto/* | 225, 226, 228 |
| 228 | docs/src/handler/partner-companies/entities/README.md | 협력사 엔티티 (지리공간 데이터, 관계 매핑, 파일 저장) | D22 | src/handler/partner-companies/entities/* | 225, 227, 229 |
| 229 | docs/src/handler/partner-companies/responses/README.md | 협력사 API 응답 구조 (권한 관리, 검색, 업데이트 응답) | D22 | src/handler/partner-companies/responses/* | 225, 228, 230 |
| 230 | docs/src/handler/partner-companies/schemas/README.md | 협력사 MongoDB 스키마 (지리공간 인덱싱, 2dsphere) | D22 | src/handler/partner-companies/schemas/* | 225, 229 |

| 231 | docs/src/handler/partner-companies/utils/README.md | 협력사 검색 쿼리 빌더 (Builder 패턴, TypeORM 조건 구성) | D22 | src/handler/partner-companies/utils/* | 225, 232 |
| 232 | docs/src/handler/partner-company-attendance-counts/README.md | 협력사 출근 통계 집계 관리 (일별 집계, 역할별 분류, 시간대 지원) | D22 | src/handler/partner-company-attendance-counts/* | 231, 233-237 |
| 233 | docs/src/handler/partner-company-attendance-counts/constants/README.md | 협력사 출근 통계 TypeORM 필드 선택 상수 | D22 | src/handler/partner-company-attendance-counts/constants/* | 232, 234 |
| 234 | docs/src/handler/partner-company-attendance-counts/entities/README.md | 협력사 출근 통계 엔티티 (복합키, 집계 데이터, 시간대 지원) | D22 | src/handler/partner-company-attendance-counts/entities/* | 232, 233, 235 |
| 235 | docs/src/handler/partner-company-attendance-infos/README.md | 협력사 출근 정보 관리 (P1 모듈, 승인 워크플로우, 역할 관리) | D22 | src/handler/partner-company-attendance-infos/* | 232, 236-240 |
| 236 | docs/src/handler/partner-company-attendance-infos/constants/README.md | 협력사 출근 정보 TypeORM 선택 상수 (기본/관계 포함) | D22 | src/handler/partner-company-attendance-infos/constants/* | 235, 237 |
| 237 | docs/src/handler/partner-company-attendance-infos/entities/README.md | 협력사 출근 정보 엔티티 (복합키, 관계 정의, 승인 워크플로우) | D22 | src/handler/partner-company-attendance-infos/entities/* | 235, 236, 238 |
| 238 | docs/src/handler/partner-company-attendances/README.md | 협력사 출근 기록 관리 (P1 대형 모듈, 25개 메소드, 복합 승인 시스템) | D22 | src/handler/partner-company-attendances/* | 235, 239-240 |
| 239 | docs/src/handler/partner-company-attendances/constants/README.md | 협력사 출근 기록 TypeORM 선택 상수 (다층 관계 지원) | D22 | src/handler/partner-company-attendances/constants/* | 238, 240 |
| 240 | docs/src/handler/partner-company-attendances/entities/README.md | 협력사 출근 기록 엔티티 (복합키, 시간 추적, 관계 매핑) | D22 | src/handler/partner-company-attendances/entities/* | 238, 239 |
### ⏳ 분석 대기 문서
- 총 207개 문서 대기 중 (document_inventory.txt 참조)

## 🔍 검증 이슈
<!-- 발견된 문제점 기록 -->

## 📈 도메인 진화 기록
<!-- 도메인 구조 변경 이력 -->