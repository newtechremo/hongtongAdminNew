# Partner Company Attendances Responses Documentation

## Overview

이 폴더는 협력업체 출석 관리 API의 **응답 구조** 정의를 포함하고 있습니다. 클라이언트에게 반환되는 출석 데이터의 형태를 표준화하고, Swagger API 문서화를 위한 타입 정보를 제공합니다.

## Component Information

- **Path**: `./src/handler/partner-company-attendances/responses`
- **Type**: API Response Types
- **Priority**: P1 (Core Business Functionality)
- **Domain**: 협력업체 출석 관리 (Partner Company Attendance Management)

## Architecture

### Response 클래스 계층구조
```
BaseResponseWithOutPKParanoid
└── PartnerCompanyAttendanceDefaultSuccessResponse
    └── SearchPartnerCompanyAttendance (관계 데이터 포함)
        └── SearchPartnerCompanyAttendanceSuccessResponse (컬렉션)
```

### 상속 관계
```typescript
BaseResponseWithOutPKParanoid
├── uuid: string                    # 고유 식별자
├── createdAt: Date                 # 생성 시간
├── updatedAt: Date                 # 수정 시간
└── deletedAt: Date                 # 삭제 시간 (Soft Delete)
```

## Core Implementation

### 1. 기본 응답 구조

**파일**: `partner-company-attendance.success.response.ts`

#### `PartnerCompanyAttendanceDefaultSuccessResponse`
협력업체 출석 데이터의 기본 응답 구조입니다.

```typescript
class PartnerCompanyAttendanceDefaultSuccessResponse {
  // 시간 관련 필드
  attendanceDateLocal: string;        # 로컬 시간대 출근 날짜
  attendanceTime: Date;               # 출근 시간
  attendanceDateUTC: string;          # UTC 출근 날짜 (검색용)
  leaveWorkTime: Date;                # 퇴근 시간
  leaveWorkDateUTC: string;           # UTC 퇴근 날짜 (검색용)
  
  // 비즈니스 데이터
  affiliatedCompany: string;          # 소속 회사
  note: ATTENDANCE_NOTE;              # 출석 비고 (무사고, 시스템 퇴근 등)
  attendanceApproved: boolean;        # 출근 승인 여부
  isFirstAttendance: boolean;         # 최초 출근 여부
  role: TRole;                        # 출근 필터용 역할
}
```

### 2. 검색 응답 구조

#### `SearchPartnerCompanyAttendance`
출석 검색 시 관계 엔티티 정보를 포함하는 확장 응답입니다.

```typescript
class SearchPartnerCompanyAttendance extends TongPlaceAttendanceDefaultSuccessResponse {
  userUUID: string;                   # 사용자 고유 식별자
  team: TeamDefaultSuccessResponse;   # 소속 팀 정보
  jobTitle: JobTitleDefaultSuccessResponse;  # 직책/직종 정보
  profile: ProfileDefaultSuccessResponse;    # 사용자 프로필 정보
}
```

#### `SearchPartnerCompanyAttendanceSuccessResponse`
출석 검색 결과의 최상위 응답 컨테이너입니다.

```typescript
class SearchPartnerCompanyAttendanceSuccessResponse {
  partnerCompanyAttendance: SearchPartnerCompanyAttendance[];  # 출석 기록 배열
  count: number;                      # 검색된 총 개수
}
```

## Business Logic & Rules

### 시간 데이터 처리
1. **이중 시간 저장**: 로컬 시간과 UTC 시간 모두 제공
   - `attendanceDateLocal`: 사용자 친화적 로컬 시간
   - `attendanceDateUTC`: 검색 및 정렬용 표준 시간

2. **시간대 고려**: `timeZoneLocale`을 받아 변환하여 저장
   - 글로벌 서비스를 위한 시간대 지원
   - 정확한 근무시간 계산

### 출석 비고 시스템
```typescript
// ATTENDANCE_NOTE enum 활용
note: ATTENDANCE_NOTE {
  - 무사고 확인
  - 시스템 퇴근
  - 기타 특이사항
}
```

### 승인 시스템
- `attendanceApproved`: boolean - 관리자 승인 필요한 출근 기록
- `isFirstAttendance`: boolean - 신규 직원 첫 출근 추적

### 역할 기반 필터링
- `role`: TRole - 출근 기록 조회 시 권한별 필터링 지원

## Integration Points

### Swagger Documentation
각 필드는 `@ApiProperty` 데코레이터로 문서화됩니다:

```typescript
@ApiProperty({
  description: `무사고 확인, 시스템 퇴근 비고 ${generateGFMTable([
    ['키', '값'],
    ...getKenAndValueArrayFromEnum(ATTENDANCE_SWAGGER),
  ])}`,
  required: false,
  nullable: true,
})
note: ATTENDANCE_NOTE;
```

### 관계 엔티티 통합
- **TeamDefaultSuccessResponse**: 팀 정보 포함
- **JobTitleDefaultSuccessResponse**: 직책 정보 포함  
- **ProfileDefaultSuccessResponse**: 사용자 프로필 포함
- **TongPlaceAttendanceDefaultSuccessResponse**: 현장 출석 기본 정보 상속

### API Endpoint 연동
```typescript
// 단일 출석 조회
GET /api/v1/partner-company-attendances/{uuid}
→ PartnerCompanyAttendanceDefaultSuccessResponse

// 출석 검색
GET /api/v1/partner-company-attendances/search
→ SearchPartnerCompanyAttendanceSuccessResponse
```

## Technical Specifications

### TypeScript 타입 시스템
```typescript
// Union Types 지원
note: ATTENDANCE_NOTE;              # Enum 타입
role: TRole;                        # Guard 시스템과 연동
attendanceApproved: boolean;        # 명시적 boolean

// Date vs String 구분
attendanceTime: Date;               # 정확한 시각
attendanceDateLocal: string;        # 날짜 문자열 (로컬)
```

### 응답 데이터 최적화
1. **필드 선택적 로딩**: 필요한 관계 데이터만 포함
2. **페이지네이션 지원**: `count` 필드로 총 개수 제공
3. **검색 최적화**: UTC 날짜 필드로 빠른 검색 지원

### 문서화 패턴
- **GFM 테이블**: Enum 값 문서화에 GitHub Flavored Markdown 활용
- **상세 설명**: 각 필드의 비즈니스 의미 명시
- **필수/선택 구분**: `required`, `nullable` 속성 명확히 지정

## Reconstruction Guidelines

### 새로운 응답 타입 추가
1. **상속 구조 활용**: 기존 기본 응답 클래스 확장
2. **일관된 명명**: `[목적][Entity]SuccessResponse` 패턴
3. **Swagger 문서화**: 모든 필드에 `@ApiProperty` 추가
4. **타입 안전성**: TypeScript 타입 시스템 적극 활용

### API 응답 최적화
1. **선택적 필드**: 옵셔널 관계 데이터 처리
2. **성능 고려**: 불필요한 데이터 제외
3. **버전 관리**: API 버전별 응답 구조 호환성
4. **에러 처리**: 실패 응답 구조 일관성

### 문서화 개선
```typescript
// 문서화 베스트 프랙티스
@ApiProperty({
  description: '명확한 필드 설명',
  example: '구체적인 예시 값',
  required: true/false,
  nullable: true/false,
  enum: EnumType,                   # Enum 타입인 경우
  type: () => RelatedResponse       # 관계 타입인 경우
})
```

### 데이터 변환 로직
1. **Entity to DTO**: 엔티티 데이터를 응답 형태로 변환
2. **시간 포맷팅**: 적절한 시간대 및 형식 적용
3. **NULL 처리**: 옵셔널 필드의 안전한 처리
4. **관계 데이터**: 필요한 깊이만큼 관계 데이터 포함

## API Response Patterns

### 성공 응답 패턴
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "attendanceDateLocal": "2024-01-15",
  "attendanceTime": "2024-01-15T08:30:00Z",
  "attendanceApproved": true,
  "isFirstAttendance": false,
  "note": "NO_ACCIDENT",
  "affiliatedCompany": "ABC건설",
  "role": "WORKER"
}
```

### 검색 응답 패턴
```json
{
  "partnerCompanyAttendance": [
    {
      "userUUID": "user-uuid-here",
      "attendanceDateLocal": "2024-01-15",
      "team": {
        "uuid": "team-uuid",
        "name": "현장 1팀"
      },
      "profile": {
        "name": "홍길동",
        "phone": "010-1234-5678"
      }
    }
  ],
  "count": 1
}
```

## Domain Context

이 응답 구조들은 **협력업체 출석 관리 도메인**의 API 계층을 구성하며, 클라이언트 애플리케이션에서 출석 데이터를 효과적으로 활용할 수 있도록 설계되었습니다.

### 비즈니스 가치
- **일관된 인터페이스**: 표준화된 응답 구조로 개발 효율성 향상
- **풍부한 메타데이터**: Swagger 문서화로 API 사용성 개선
- **성능 최적화**: 필요한 데이터만 선택적으로 전송
- **시간대 지원**: 글로벌 서비스를 위한 다중 시간대 대응
- **검색 기능**: 효율적인 출석 기록 검색 및 필터링

### 클라이언트 활용도
- **웹 대시보드**: 관리자용 출석 현황 대시보드
- **모바일 앱**: 현장 근로자용 출퇴근 앱
- **보고서 시스템**: 출석 통계 및 보고서 생성
- **알림 시스템**: 출근 승인, 미출근 알림 등