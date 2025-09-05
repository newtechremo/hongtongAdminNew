# Contractor Attendance Infos Entities

## 개요

개인 근로자(Contractor)의 출석 정보를 종합적으로 관리하는 엔티티입니다. 근로자의 현장별 출석 이력, 승인 상태, 소속 정보 등을 저장하여 출석 관리 시스템의 핵심 데이터 모델 역할을 담당합니다.

## 아키텍처 위치

```
src/handler/contractor-attendance-infos/entities/
├── contractor-attendance-info.entity.ts  # 개인 근로자 출석 정보 엔티티
```

**우선순위**: P1 (핵심 비즈니스 기능)  
**도메인**: Attendance Management  
**레이어**: Entity Layer (데이터 모델)

## 핵심 구성 요소

### ContractorAttendanceInfo Entity

**파일**: `contractor-attendance-info.entity.ts`  
**기본 클래스**: `HongTongAttendanceInfoEntity`  
**목적**: 개인 근로자의 현장별 출석 정보 종합 관리

#### 주요 특징

1. **삼중 복합 기본 키 구조**
   - `userUUID`: 사용자 식별자
   - `contractorUUID`: 근로자 식별자  
   - `tongPlaceUUID`: 현장 식별자

2. **일대일 관계 설계**
   - 각 사용자-근로자-현장 조합당 하나의 출석 정보 레코드
   - 중복 방지 및 데이터 무결성 보장

3. **계층적 상속 구조**
   - `HongTongAttendanceInfoEntity` 상속으로 표준 출석 정보 필드 확보

#### 데이터 구조

```typescript
// 복합 기본 키
userUUID: string        // 사용자 UUID (PK)
contractorUUID: string  // 근로자 UUID (PK)
tongPlaceUUID: string   // 현장 UUID (PK)

// 관계 엔티티
user: User             // 사용자 정보 (OneToOne)
contractor: Contractor // 근로자 정보 (OneToOne)
tongPlace: TongPlace   // 현장 정보 (OneToOne)

// 출석 정보 (상속받은 필드들)
firstAttendanceTime: Date    // 첫 출근 시간
lastAttendanceTime: Date     // 마지막 출근 시간
affiliatedCompany: string    // 소속 회사
attendanceApproved: boolean  // 출근 승인 여부
isFirstAttendance: boolean   // 최초 출근 여부
role: TRole                  // 사용자 역할

// 관계 정보 (상속받은 필드들)
jobTitle: JobTitle          // 직책/직종
team: Team                  // 소속 팀
```

## 기술적 구현

### TypeORM 어노테이션

```typescript
@Entity()                                         // JPA 엔티티 선언
@Column({ name: 'userUUID', type: 'uuid', primary: true })     // UUID 타입 기본 키
@OneToOne(() => User)                            // 일대일 관계
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' }) // 조인 설정
```

### 관계 설정

1. **User 관계**
   - 타입: `OneToOne` (일대일)
   - 조인: `userUUID` 필드
   - 목적: 로그인 사용자와 출석 정보 연결

2. **Contractor 관계** 
   - 타입: `OneToOne` (일대일)
   - 조인: `contractorUUID` 필드
   - 목적: 근로자 정보와 출석 정보 연결

3. **TongPlace 관계**
   - 타입: `OneToOne` (일대일) 
   - 조인: `tongPlaceUUID` 필드
   - 목적: 현장 정보와 출석 정보 연결

### 유니온 타입 지원

```typescript
user: User | (User & string) | string;
contractor: Contractor | (Contractor & string) | string;
tongPlace: TongPlace | (TongPlace & string) | string;
```

- 엔티티 객체, 하이브리드 객체, 문자열 UUID 모두 지원
- 다양한 조회 시나리오와 성능 최적화 요구사항 대응

## 비즈니스 로직

### 데이터 라이프사이클

1. **출석 정보 생성**
   - 근로자가 현장에 첫 출근 시 자동 생성
   - User-Contractor-TongPlace 관계 확립

2. **출석 정보 업데이트**
   - 출근할 때마다 `lastAttendanceTime` 갱신
   - 승인 상태 변경 시 `attendanceApproved` 업데이트

3. **권한 및 역할 관리**
   - `role` 필드로 현장 내 권한 구분
   - `jobTitle`과 `team`으로 조직 구조 반영

### 상태 관리

1. **승인 프로세스**
   ```typescript
   // 신규 근로자 첫 출근
   isFirstAttendance: true
   attendanceApproved: false
   
   // 관리자 승인 후
   isFirstAttendance: false  
   attendanceApproved: true
   ```

2. **출석 기록 추적**
   ```typescript
   // 첫 출근 시
   firstAttendanceTime: "2024-01-15T08:00:00Z"
   lastAttendanceTime: "2024-01-15T08:00:00Z"
   
   // 이후 출근 시
   firstAttendanceTime: "2024-01-15T08:00:00Z"  // 유지
   lastAttendanceTime: "2024-01-16T07:30:00Z"   // 갱신
   ```

### 사용 시나리오

1. **출근 승인 관리**
   - 신규 근로자 출근 시 관리자 승인 대기 목록 생성
   - 승인 완료 후 정상 출입 권한 부여

2. **출석 이력 조회**
   - 근로자별 현장 출석 기간 및 빈도 분석
   - 마지막 출근일 기준 활성 상태 판단

3. **권한 관리**
   - 현장별 근로자 역할 및 소속 팀 관리
   - 직책에 따른 권한 차등 적용

## 연관 컴포넌트

### 상위 의존성
- `HongTongAttendanceInfoEntity` (기본 클래스)
- `User` (사용자 엔티티)
- `Contractor` (근로자 엔티티) 
- `TongPlace` (현장 엔티티)
- `JobTitle` (직책 엔티티)
- `Team` (팀 엔티티)

### 관련 모듈
- `contractor-attendances/` - 개별 출석 기록
- `contractor-attendance-counts/` - 근로자 출석 통계
- `users/` - 사용자 관리
- `contractors/` - 근로자 관리
- `tong-places/` - 현장 관리

### 사용 패턴

```typescript
// 출석 정보 조회
const attendanceInfo = await repository.findOne({
  where: {
    userUUID: '123e4567-e89b-12d3-a456-426614174000',
    contractorUUID: '987fcdeb-51a2-43d1-9012-34567890abcd',
    tongPlaceUUID: '456789ab-cdef-1234-5678-90abcdef1234'
  },
  relations: ['user', 'contractor', 'tongPlace', 'jobTitle', 'team']
});

// 신규 출석 정보 생성
const newInfo = new ContractorAttendanceInfo();
newInfo.userUUID = userId;
newInfo.contractorUUID = contractorId;
newInfo.tongPlaceUUID = tongPlaceId;
newInfo.firstAttendanceTime = new Date();
newInfo.lastAttendanceTime = new Date();
newInfo.isFirstAttendance = true;
newInfo.attendanceApproved = false;
newInfo.role = USER_TYPE.COMMON_MEMBER;

// 출석 시간 업데이트
await repository.update(
  { userUUID: userId, contractorUUID: contractorId, tongPlaceUUID: tongPlaceId },
  { lastAttendanceTime: new Date() }
);
```

## 데이터베이스 스키마

### 테이블명
`contractor_attendance_infos`

### 인덱스 전략
- **기본 키**: (`userUUID`, `contractorUUID`, `tongPlaceUUID`)
- **외래 키 인덱스**: 각 UUID 필드별 개별 인덱스
- **검색용 인덱스**: 
  - `attendanceApproved` (승인 상태 필터링)
  - `isFirstAttendance` (신규 근로자 조회)
  - `role` (역할별 필터링)

### 제약 조건
- 모든 UUID 필드는 NOT NULL
- `firstAttendanceTime`, `lastAttendanceTime`은 NOT NULL
- 외래 키 제약으로 참조 무결성 보장

## 성능 최적화

### 조회 최적화
1. **선택적 필드 로딩**
   - 상수 파일의 선택자 패턴 활용
   - 필요한 관계만 포함하여 조회

2. **인덱스 활용**
   - 복합 기본 키를 활용한 효율적 조회
   - 자주 사용되는 필터 조건에 대한 인덱스 최적화

3. **캐싱 전략**
   - 자주 조회되는 출석 정보 Redis 캐싱
   - 승인 상태 변경 시 캐시 무효화

### 배치 처리
```typescript
// 대량 출석 정보 업데이트
await repository
  .createQueryBuilder()
  .update(ContractorAttendanceInfo)
  .set({ lastAttendanceTime: () => 'NOW()' })
  .where('contractorUUID IN (:...contractorIds)', { contractorIds })
  .andWhere('tongPlaceUUID = :tongPlaceId', { tongPlaceId })
  .execute();
```

## 확장 고려사항

### 기능 확장
1. **다중 현장 지원**
   - 한 근로자가 여러 현장에서 작업하는 경우
   - 현장별 독립적인 출석 정보 관리

2. **이력 관리**
   - 승인 상태 변경 이력 추적
   - 역할 변경 이력 관리

3. **통계 연동**
   - 실시간 통계 업데이트 트리거
   - 집계 테이블 자동 갱신

### 데이터 확장
```typescript
// 추가 가능한 필드들
workingHours?: number;          // 총 근무 시간
attendanceDays?: number;        // 총 출근 일수
lastLoginTime?: Date;           // 마지막 로그인 시간
deviceInfo?: string;            // 출근 등록 디바이스 정보
gpsLocation?: string;           // GPS 위치 정보
```

## 트러블슈팅

### 일반적인 문제

1. **복합 키 관련 오류**
   ```typescript
   // 잘못된 방법
   const info = await repository.findOne({ where: { userUUID } });
   
   // 올바른 방법  
   const info = await repository.findOne({
     where: { userUUID, contractorUUID, tongPlaceUUID }
   });
   ```

2. **관계 로딩 오류**
   ```typescript
   // N+1 쿼리 문제 방지
   const infos = await repository.find({
     relations: ['user', 'contractor', 'tongPlace'],
     select: ContractorAttendanceInfoWithTeamAndJobTitleSelect
   });
   ```

3. **동시성 제어**
   ```typescript
   // 출석 시간 업데이트 시 동시성 문제 방지
   await queryRunner.manager.query(
     'UPDATE contractor_attendance_infos SET lastAttendanceTime = NOW() WHERE userUUID = ? AND contractorUUID = ? AND tongPlaceUUID = ?',
     [userUUID, contractorUUID, tongPlaceUUID]
   );
   ```

### 모니터링 포인트
- 복합 키 조회 성능 모니터링
- 승인 대기 상태 데이터 누적 방지
- 출석 정보 업데이트 빈도 분석
- 관계 엔티티 로딩 성능 추적

## 보안 고려사항

### 데이터 접근 제어
- 사용자는 자신의 출석 정보만 조회 가능
- 관리자는 해당 현장의 모든 출석 정보 조회 가능
- 역할별 데이터 접근 권한 차등 적용

### 개인정보 보호
- 출석 시간 등 민감 정보 암호화 저장 고려
- 로그 기록 시 개인식별정보 마스킹
- 데이터 보관 기간 정책 준수

---

*이 문서는 현장통 프로젝트의 개인 근로자 출석 정보 엔티티에 대한 기술 문서입니다. 코드 수정이나 확장 시 이 문서를 함께 업데이트해 주세요.*