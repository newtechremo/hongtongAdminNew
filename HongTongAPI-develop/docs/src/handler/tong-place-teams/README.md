# TongPlace Teams 모듈 문서

## 개요

**TongPlace Teams** 모듈은 현장(TongPlace)과 팀(Team) 간의 연결 관계를 관리하는 P2 우선순위 지원 모듈입니다. 이 모듈은 현장에 소속된 팀들을 추적하고 관리하는 기능을 제공합니다.

## 기본 정보

- **모듈 경로**: `src/handler/tong-place-teams`
- **우선순위**: P2 (Supporting Module)
- **파일 수**: 8개 파일
- **주요 기능**: 현장-팀 연결 관리, 팀 수 집계
- **데이터베이스**: MySQL (TypeORM)

## 아키텍처

### 모듈 구조

```
tong-place-teams/
├── constants/
│   └── tong-place-team.relation-select.ts    # 관계 조회 선택 옵션
├── dto/
│   └── create-tong-place-team.dto.ts         # 생성 요청 DTO
├── entities/
│   └── tong-place-team.entity.ts             # TypeORM 엔티티
├── responses/
│   └── tong-place-team.success.response.ts   # 응답 타입
├── tong-place-teams.module.ts                # NestJS 모듈
├── tong-place-teams.provider.ts              # 의존성 주입 프로바이더
├── tong-place-teams.service.ts               # 비즈니스 로직
└── tong-place-teams.service.spec.ts          # 테스트 파일
```

### 데이터베이스 스키마

#### TongPlaceTeam Entity

```typescript
@Entity()
export class TongPlaceTeam extends RemoBaseParanoidEntity {
  @Column({ type: 'uuid', nullable: true })
  tongPlaceUUID: string;  // 현장 UUID
  
  @OneToOne(() => Team, { onDelete: 'CASCADE' })
  team: Team;  // 팀 엔티티 (일대일 관계)
  
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceTeamList, {
    onDelete: 'CASCADE',
  })
  tongPlace: Promise<TongPlace>;  // 현장 엔티티 (다대일 관계)
}
```

**주요 특징**:
- `RemoBaseParanoidEntity` 상속 (소프트 삭제 지원)
- 팀과 일대일 관계 (OneToOne)
- 현장과 다대일 관계 (ManyToOne)
- CASCADE 삭제 지원

### 관계 설계

```
TongPlace (1) ←→ (N) TongPlaceTeam (1) ←→ (1) Team
```

- 하나의 현장은 여러 팀을 가질 수 있음
- 하나의 팀은 하나의 현장에만 소속
- 현장이나 팀이 삭제되면 연결 관계도 함께 삭제

## 핵심 컴포넌트

### 1. TongPlaceTeamsService

**주요 메서드**:

#### `findRelation(teamUUID, tongPlaceUUID, queryRunner?)`
- 팀과 현장 엔티티를 조회하여 유효성 검증
- 트랜잭션 지원 (QueryRunner 옵션)
- 존재하지 않는 리소스에 대해 NotFoundException 발생

#### `createTongPlaceTeam(params, queryRunner?)`
- 현장-팀 연결 생성
- 트랜잭션 지원
- 관계 검증 후 TongPlaceTeam 엔티티 생성

#### `getTeamCount(tongPlaceUUID, queryRunner?)`
- 특정 현장의 팀 수 집계
- 소프트 삭제된 팀 제외 (`withDeleted: false`)

### 2. DTO 구조

#### CreateTongPlaceTeamDto
```typescript
export class CreateTongPlaceTeamDto {
  @IsUUID(4)
  @IsString()
  teamUUID: string;       // 팀 UUID
  
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;  // 현장 UUID
}
```

#### CreateTongPlaceTeamBodyDto
- `CreateTeamBodyDto`를 상속
- 팀 생성과 현장 연결을 동시에 수행할 때 사용

### 3. 응답 타입

#### TongPlaceTeamDefaultSuccessResponse
```typescript
export class TongPlaceTeamDefaultSuccessResponse extends BaseTeamResponse {
  tongPlace: TongPlaceDefaultSuccessResponse;  // 연결된 현장 정보
}
```

## 비즈니스 로직

### 현장-팀 연결 프로세스

1. **입력 검증**: teamUUID와 tongPlaceUUID 검증
2. **관계 조회**: 팀과 현장 엔티티 존재 확인
3. **연결 생성**: TongPlaceTeam 엔티티 생성 및 저장
4. **응답 반환**: 생성된 연결 정보 반환

### 트랜잭션 지원

모든 주요 메서드는 QueryRunner를 통한 트랜잭션 지원:

```typescript
// 트랜잭션 사용
await executeQueryWithTransaction(
  dataSource,
  async (queryRunner) => {
    return await service.createTongPlaceTeam(params, queryRunner);
  },
  getSerializedErrorHandler(logger),
);

// 일반 사용
const result = await service.createTongPlaceTeam(params);
```

## 기술 명세

### 의존성

**내부 모듈**:
- `teams` - Team 엔티티 및 서비스
- `tong-places` - TongPlace 엔티티 및 서비스
- `base` - 기본 엔티티 클래스
- `logger` - 로깅 시스템

**외부 라이브러리**:
- `typeorm` - ORM 및 데이터베이스 연결
- `class-validator` - DTO 검증
- `@nestjs/swagger` - API 문서화

### 에러 처리

**주요 예외**:
- `NotFoundException`: 팀 또는 현장이 존재하지 않을 때
- 표준 에러 메시지: `NOT_FOUND_RESPONSE_MESSAGE`

### 데이터 조회 최적화

```typescript
// 관계 데이터 선택적 조회
export const TongPlaceTeamWithTeamSelect: FindOptionsSelect<TongPlaceTeam> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  team: TeamDefaultSelect,  // 팀 정보만 선택적 로드
};
```

## 통합 포인트

### 다른 모듈과의 관계

1. **Teams 모듈**: 팀 정보 조회 및 관리
2. **TongPlaces 모듈**: 현장 정보 조회 및 관리
3. **Database 모듈**: MySQL 연결 및 트랜잭션 관리
4. **Logger 모듈**: 로깅 및 에러 처리

### API 엔드포인트

현재 컨트롤러가 없으므로 직접적인 REST API 엔드포인트는 없지만, 다른 모듈에서 서비스를 통해 사용됩니다.

## 테스트 전략

### 테스트 구조

```typescript
describe('TongPlaceTeamsService', () => {
  describe('createTongPlaceTeam spec', () => {
    describe('not queryRunner', () => {
      // 일반 트랜잭션 없는 테스트
    });
    describe('queryRunner', () => {
      // 트랜잭션 사용 테스트
    });
  });
});
```

### 테스트 시나리오

1. **정상 케이스**: 유효한 팀과 현장으로 연결 생성
2. **에러 케이스**: 
   - 존재하지 않는 팀 UUID
   - 존재하지 않는 현장 UUID
3. **트랜잭션 테스트**: QueryRunner 사용 시나리오

### 테스트 설정

- 이중 데이터베이스 (MySQL + MongoDB) 설정
- 테스트 후 데이터 정리
- Redis 캐시 초기화

## 재구성 가이드

### 새로운 환경에서 설정

1. **의존성 설치**:
```bash
yarn install
```

2. **데이터베이스 설정**:
```typescript
// MySQL 연결 설정
// TongPlaceTeam 테이블 자동 생성
```

3. **모듈 등록**:
```typescript
// app.module.ts에 TongPlaceTeamsModule 추가
imports: [
  TongPlaceTeamsModule,
  TeamsModule,
  TongPlacesModule,
]
```

### 확장 가능성

1. **컨트롤러 추가**: REST API 엔드포인트 제공
2. **팀 권한 관리**: 현장 내 팀별 권한 설정
3. **팀 상태 관리**: 활성/비활성 상태 추가
4. **통계 기능**: 현장별 팀 활동 분석

## 보안 고려사항

### 데이터 보호

- 소프트 삭제를 통한 데이터 보존
- CASCADE 삭제를 통한 일관성 유지
- UUID 기반 리소스 식별

### 접근 제어

- 현재는 서비스 레벨에서만 사용
- 향후 컨트롤러 추가 시 적절한 인증/인가 필요

## 성능 고려사항

### 최적화 포인트

1. **관계 로딩**: Promise 기반 지연 로딩 사용
2. **선택적 조회**: 필요한 필드만 조회
3. **트랜잭션 지원**: 일관성과 성능 균형

### 모니터링

- 쿼리 실행 시간 모니터링
- 관계 조회 성능 추적
- 트랜잭션 성공률 모니터링

---

*이 문서는 TongPlace Teams 모듈의 P2 우선순위 분석 결과입니다. 현장과 팀 간의 연결 관계를 관리하는 핵심 지원 기능을 제공합니다.*