# Files Entities 모듈 문서

## 개요
Files Entities 모듈은 파일 관리 시스템의 데이터 모델을 정의하는 모듈입니다. TypeORM을 활용한 파일 엔티티와 인터페이스를 제공하며, 현장통 시스템 전반에서 사용되는 파일 데이터의 구조와 관계를 정의합니다.

## 위치
- **경로**: `./src/handler/files/entities`
- **타입**: FOLDER (P2 - 지원 모듈)
- **파일 수**: 2개

## 구조
```
entities/
├── file.entity.ts          # 파일 엔티티 정의
└── file.interface.ts       # 파일 인터페이스 정의
```

## 기술 아키텍처

### 핵심 구성요소
1. **파일 엔티티** (`File`) - TypeORM 엔티티 클래스
2. **파일 인터페이스** (`IFile`) - 파일 데이터 구조 정의

### 엔티티 관계 구조
```
File (중심)
├── Profile (ManyToOne) - 파일 소유자 프로필
├── User (ManyToOne) - 파일 업로드 사용자
├── EmployeeFeedback (ManyToOne) - 종사자 의견청취
├── EmergencySirenSettings (ManyToOne) - 긴급 사이렌 설정
├── FileShareContractorPermissionProfile (OneToMany) - 근로자 권한 공유
├── FileSharePartnerCompanyPermissionProfile (OneToMany) - 협력사 권한 공유
└── FileShareTongPlacePermissionProfile (OneToMany) - 현장 권한 공유
```

## 종속성

### 내부 종속성
- `../../../base/remoBaseEntity` - 기본 엔티티 클래스
- `../enum/file.enum` - 파일 타입 정의
- `../../profiles/entities/profile.entity` - 프로필 엔티티
- `../../users/entities/user.entity` - 사용자 엔티티
- 권한 프로필 엔티티들 (3개)
- `../../employee-feedback/entities/employee-feedback.entity`
- `../../emergency-sirens/entities/emergency-siren-setting.entity`

### 외부 종속성
- **TypeORM**: 데이터베이스 ORM
- **NestJS**: `@ApiProperty` 문서화
- **MySQL**: 데이터베이스 저장소

## 핵심 구현 세부사항

### 1. 파일 엔티티 구조

#### 기본 속성
```typescript
@Entity()
export class File extends RemoBaseParanoidEntity implements IFile {
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;                    // 파일 이름
  
  @Column({ nullable: true })
  type: FileEnumType;              // 파일 타입 (17개 타입)
  
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  url: string;                     // 파일 원본 URL
  
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  thumbnail_url?: string;          // 썸네일 URL
}
```

#### 특수 용도 필드
```typescript
@Column({ nullable: true, type: 'uuid' })
employeeFeedBackUUID?: string;           // 종사자 의견청취 파일 식별자

@Column({ nullable: true, type: 'uuid' })
emergencySirenSettingContractorUUID?: string;  // 긴급 사이렌 근로자 식별자

@Column({ nullable: true, type: 'uuid' })
emergencySirenSettingTongPlaceUUID?: string;   // 긴급 사이렌 현장 식별자
```

### 2. 관계 정의

#### 기본 관계
```typescript
// 파일 소유자 프로필
@ManyToOne(() => Profile, (profile) => profile.fileList, {
  onDelete: 'CASCADE',
})
profile: Profile;

// 파일 업로드 사용자
@ManyToOne(() => User, (user) => user.fileList, {
  onDelete: 'CASCADE',
})
user: User;
```

#### 권한 공유 관계
```typescript
// 근로자 권한 프로필과의 파일 공유
@OneToMany(
  () => FileShareContractorPermissionProfile,
  (fileShareContractorPermissionProfile) => fileShareContractorPermissionProfile.file,
)
fileShareContractorPermissionProfileList: FileShareContractorPermissionProfile[];

// 협력사 권한 프로필과의 파일 공유
@OneToMany(
  () => FileSharePartnerCompanyPermissionProfile,
  (fileSharePartnerCompanyPermissionProfile) => fileSharePartnerCompanyPermissionProfile.file,
)
fileSharePartnerCompanyPermissionProfileList: FileSharePartnerCompanyPermissionProfile[];

// 현장 권한 프로필과의 파일 공유
@OneToMany(
  () => FileShareTongPlacePermissionProfile,
  (fileShareTongPlacePermissionProfile) => fileShareTongPlacePermissionProfile.file,
)
fileShareTongPlacePermissionProfileList: FileShareTongPlacePermissionProfile[];
```

#### 특수 목적 관계
```typescript
// 종사자 의견청취 파일
@ManyToOne(
  () => EmployeeFeedback,
  (employeeFeedBack) => employeeFeedBack.images,
  { onDelete: 'CASCADE' },
)
employeeFeedBack?: EmployeeFeedback;

// 긴급 사이렌 설정 파일 (복합 키)
@ManyToOne(
  () => EmergencySirenSettingsEntity,
  (emergencySirenSettingEntity) => emergencySirenSettingEntity.images,
  { onDelete: 'CASCADE' },
)
@JoinColumn([
  { referencedColumnName: 'tongPlaceUUID', name: 'emergencySirenSettingTongPlaceUUID' },
  { referencedColumnName: 'contractorUUID', name: 'emergencySirenSettingContractorUUID' },
])
emergencySirenSetting?: EmergencySirenSettingsEntity;
```

### 3. 파일 인터페이스

#### IFile 인터페이스
```typescript
export interface IFile {
  name: string;              // 파일 이름 (필수)
  type: FileEnumType;        // 파일 타입 (필수)
  url: string;               // 파일 URL (필수)
  thumbnail_url?: string;    // 썸네일 URL (옵션)
}
```

## 비즈니스 로직 및 규칙

### 1. 파일 생명주기 관리
- **생성**: Profile과 User 연결 필수
- **수정**: 메타데이터만 수정 가능
- **삭제**: Soft Delete 지원 (`RemoBaseParanoidEntity`)
- **CASCADE**: 상위 엔티티 삭제 시 파일도 삭제

### 2. 권한 기반 파일 공유
- **3단계 권한 체계**: 근로자 → 협력사 → 현장
- **다중 공유 지원**: 하나의 파일을 여러 권한 프로필에 공유 가능
- **권한 계층**: 현장 > 협력사 > 근로자 순의 포함 관계

### 3. 특수 용도 파일 관리
- **종사자 의견청취**: 의견청취 시스템과 연동
- **긴급 사이렌**: 복합 키 관계로 근로자/현장 동시 연결
- **프로필 이미지**: 프로필 시스템과 연동

### 4. 파일 타입 체계
17개 파일 타입을 통한 세밀한 분류:
- **기본 서류**: 기초안전보건교육증, 현장 등록 서류 4종
- **기타 서류**: 프로필별 기타 파일 (10개 제한)
- **특수 파일**: 근로자/협력사/현장 전용 파일

## 통합 포인트

### 1. 프로필 시스템 연동
```typescript
// 프로필과 연결된 파일 조회
const profileFiles = await profileRepository.findOne({
  where: { uuid: profileUUID },
  relations: ['fileList']
});
```

### 2. 권한 시스템 연동
```typescript
// 권한 프로필 기반 파일 공유
const sharedFiles = await fileRepository.find({
  where: { 
    fileShareTongPlacePermissionProfileList: {
      tongPlacePermissionProfile: { uuid: profileUUID }
    }
  }
});
```

### 3. 안전 시스템 연동
```typescript
// 긴급 사이렌 설정 파일 조회
const emergencyFiles = await fileRepository.find({
  where: {
    emergencySirenSettingTongPlaceUUID: tongPlaceUUID,
    emergencySirenSettingContractorUUID: contractorUUID
  }
});
```

## 기술 사양

### 1. 데이터베이스 설계
```sql
-- 파일 테이블 구조
CREATE TABLE `files` (
  `id` int NOT NULL AUTO_INCREMENT,
  `uuid` varchar(36) NOT NULL UNIQUE,
  `name` varchar(255) NOT NULL,
  `type` enum('OTHER_FILE', 'BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE', ...),
  `url` varchar(2048),
  `thumbnail_url` varchar(2048),
  `profileUUID` varchar(36),
  `userUUID` varchar(36),
  `employeeFeedBackUUID` varchar(36),
  `emergencySirenSettingContractorUUID` varchar(36),
  `emergencySirenSettingTongPlaceUUID` varchar(36),
  `createdAt` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deletedAt` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_files_uuid` (`uuid`),
  KEY `idx_files_profile` (`profileUUID`),
  KEY `idx_files_user` (`userUUID`),
  KEY `idx_files_type` (`type`)
);
```

### 2. 인덱스 전략
- **Primary Key**: `id` (Auto Increment)
- **Unique Key**: `uuid` (비즈니스 식별자)
- **Foreign Key**: `profileUUID`, `userUUID`
- **Composite Key**: 긴급 사이렌 설정 (복합 키)

### 3. 타입 안정성
```typescript
// TypeScript 타입 활용
type FileEnumType = keyof typeof FILE_ENUM;

// 인터페이스 구현
export class File extends RemoBaseParanoidEntity implements IFile {
  // 인터페이스 필드 구현 보장
}
```

## 재구성 가이드라인

### 1. 새로운 파일 타입 추가
```typescript
// 1. enum 업데이트
enum FILE_ENUM {
  NEW_FILE_TYPE = 'NEW_FILE_TYPE',
}

// 2. 필요시 특수 필드 추가
@Column({ nullable: true, type: 'uuid' })
newSpecialFieldUUID?: string;

// 3. 관계 정의
@ManyToOne(() => NewEntity, (entity) => entity.files)
newEntity?: NewEntity;
```

### 2. 권한 시스템 확장
```typescript
// 새로운 권한 프로필 관계 추가
@OneToMany(
  () => FileShareNewPermissionProfile,
  (fileShareNewPermissionProfile) => fileShareNewPermissionProfile.file,
)
fileShareNewPermissionProfileList: FileShareNewPermissionProfile[];
```

### 3. 관계 성능 최적화
```typescript
// 지연 로딩 설정
@OneToMany(/* ... */, { lazy: true })
fileShareList: Promise<FileShareEntity[]>;

// 선택적 관계 로딩
@ManyToOne(/* ... */, { eager: false })
optionalRelation?: RelatedEntity;
```

### 4. 유지보수 가이드
- 새로운 파일 타입 추가 시 인터페이스 업데이트
- 관계 추가 시 인덱스 성능 검토
- 특수 필드 추가 시 비즈니스 로직 검토
- 데이터베이스 마이그레이션 스크립트 작성

## 패턴 준수사항

### 1. 엔티티 명명 규칙
- 클래스명: PascalCase (`File`)
- 필드명: camelCase (`thumbnail_url`)
- 관계명: 복수형 (`fileList`, `fileShareList`)

### 2. 관계 정의 패턴
- **ManyToOne**: 소유 관계 (Profile, User)
- **OneToMany**: 공유 관계 (권한 프로필들)
- **Cascade**: 상위 엔티티 삭제 시 하위 삭제
- **Lazy Loading**: 성능 최적화

### 3. 타입 안정성 패턴
- 인터페이스 구현 (`implements IFile`)
- Enum 타입 활용 (`FileEnumType`)
- TypeORM 데코레이터 활용

### 4. 문서화 패턴
- 모든 필드/관계에 `@ApiProperty()` 적용
- 비즈니스 의미 설명 포함
- 필수/옵션 여부 명시

이 모듈은 Files 도메인의 핵심 데이터 모델을 제공하며, 현장통 시스템 전반의 파일 관리 기능을 지원하는 중요한 인프라 구성요소입니다.