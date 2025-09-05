# Profiles Entities - 사용자 프로필 데이터 모델

## 📋 개요

사용자 프로필 관리 시스템의 핵심 데이터 모델입니다. TypeORM을 사용한 MySQL 데이터베이스 엔티티와 타입 인터페이스를 포함하여 사용자의 개인 정보, 건강 정보, 비상연락처, 파일 등을 체계적으로 관리합니다.

**위치**: `./src/handler/profiles/entities/`  
**우선순위**: P1 (핵심 비즈니스 기능)  
**모듈**: Profiles Domain  
**데이터베이스**: MySQL (TypeORM)

## 🗃️ 파일 구조

```
entities/
├── profile.entity.ts      # Profile TypeORM 엔티티
└── profile.interface.ts   # IProfile 타입 인터페이스
```

## 🏗️ 엔티티 상세 분석

### 1. Profile Entity
**파일**: `profile.entity.ts`  
**테이블**: `profiles`  
**상속**: `RemoBaseParanoidEntity` (UUID, timestamps, soft delete)

#### 기본 식별 정보
```typescript
@Entity()
export class Profile extends RemoBaseParanoidEntity implements IProfile {
  @Column({ nullable: false })
  phone: string;                    // 전화번호 (필수)
  
  @Column({ nullable: false, default: 'ko-KR' })
  locale: string;                   // 언어/지역 설정 (기본: 한국어)
}
```

#### 개인 기본 정보
```typescript
@Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
name?: string;                      // 이름

@Column({ nullable: true })
birthDay?: Date;                    // 생일

@Column({ nullable: true })
gender?: GENDER_ENUM;               // 성별 (MALE, FEMALE)

@Column({ nullable: true })
nationality?: string;               // 국적

@Column({ nullable: true })
address?: string;                   // 주소

@Column({ nullable: true })
addressDetail?: string;             // 상세 주소
```

#### 직업 관련 정보
```typescript
@Column({ nullable: true })
representativeIndustry?: string;    // 대표 업종

@Column({ nullable: true })
career?: number;                    // 경력 (연수)

@Column({ nullable: true, default: true })
careerDisclosureStatus?: boolean;   // 경력사항 공개 여부
```

#### 비상연락처 정보
```typescript
@Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
emergencyContactName?: string;                    // 비상연락처 이름

@Column({ nullable: true })
emergencyContactGender?: GENDER_ENUM;             // 비상연락처 성별

@Column({ nullable: true })
emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM;  // 관계

@Column({ nullable: true })
emergencyContactPhone?: string;                   // 비상연락처 번호

@Column({ nullable: true })
emergencyContactLocale?: string;                  // 비상연락처 지역코드
```

#### 건강 정보
```typescript
@Column({ nullable: true })
bloodType?: BLOOD_TYPE_ENUM;                     // 혈액형 (A, B, AB, O)

@Column({ nullable: true })
dailySmoking?: DAILY_SMOKING_ENUM;               // 하루 흡연량

@Column({ nullable: true })
weeklyDrinking?: WEEKLY_DRINKING_ENUM;           // 주간 음주횟수

@Column({ nullable: true })
oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM;  // 1회 음주량

@Column({ nullable: true })
highestBloodPressure?: number;                   // 최고혈압

@Column({ nullable: true })
lowestBloodPressure?: number;                    // 최저혈압

@Column({ nullable: true, default: false })
underlyingDiseases?: boolean;                    // 기저질환 여부
```

#### 이미지/파일 정보
```typescript
@Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
profileImg?: string;                             // 프로필 이미지 원본 URL

@Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
profileImg_thumbnail?: string;                   // 프로필 이미지 썸네일 URL

@Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
signature?: string;                              // 전자서명 원본 URL

@Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
signature_thumbnail?: string;                    // 전자서명 썸네일 URL
```

#### 관계(Relations)
```typescript
@OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
owner: User;                                     // 프로필 소유자 (1:1)

@OneToMany(() => ApprovalItem, (approvalItem) => approvalItem.profile)
approvalItemList: ApprovalItem[];                // 결재 아이템 목록 (1:N)

@OneToMany(() => File, (file) => file.profile)
fileList: File[];                                // 개인 서류 목록 (1:N)
```

### 2. IProfile Interface
**파일**: `profile.interface.ts`  
**용도**: 타입 안전성과 추상화를 위한 인터페이스

```typescript
export interface IProfile {
  // 필수 정보
  phone: string;
  locale: string;
  
  // 개인 기본 정보
  name?: string;
  birthDay?: Date;
  gender?: GENDER_ENUM;
  nationality?: string;
  address?: string;
  addressDetail?: string;
  
  // 직업 정보
  representativeIndustry?: string;
  career?: number;
  careerDisclosureStatus?: boolean;
  
  // 비상연락처
  emergencyContactName?: string;
  emergencyContactGender?: GENDER_ENUM;
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM;
  emergencyContactPhone?: string;
  emergencyContactPhoneLocale?: string;  // 주의: 엔티티와 필드명 차이
  
  // 건강 정보
  bloodType?: BLOOD_TYPE_ENUM;
  dailySmoking?: DAILY_SMOKING_ENUM;
  weeklyDrinking?: WEEKLY_DRINKING_ENUM;
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM;
  highestBloodPressure?: number;
  lowestBloodPressure?: number;
  underlyingDiseases?: boolean;
  
  // 파일/이미지
  profileImg?: string;
  profileImg_thumbnail?: string;
  signature?: string;
  signature_thumbnail?: string;
}
```

## 🔧 기술적 특징

### 상속 구조
```typescript
RemoBaseParanoidEntity
├── id: number (PK)
├── uuid: string (unique)
├── createdAt: Date
├── updatedAt: Date
└── deletedAt?: Date (soft delete)
    ↓
Profile (extends)
├── 개인 정보 필드들
└── 관계 정의
```

### 데이터 타입 전략
1. **문자열 길이 제한**:
   ```typescript
   // 이름 필드
   type: 'varchar', length: NAME_LENGTH_CONSTANT
   
   // URL 필드
   type: 'varchar', length: URL_LENGTH_CONSTANT
   ```

2. **Enum 타입 활용**:
   ```typescript
   gender?: GENDER_ENUM;              // 성별
   bloodType?: BLOOD_TYPE_ENUM;       // 혈액형
   dailySmoking?: DAILY_SMOKING_ENUM; // 흡연량
   ```

3. **기본값 설정**:
   ```typescript
   @Column({ nullable: false, default: 'ko-KR' })
   locale: string;
   
   @Column({ nullable: true, default: true })
   careerDisclosureStatus?: boolean;
   
   @Column({ nullable: true, default: false })
   underlyingDiseases?: boolean;
   ```

### 관계 설정 패턴
1. **1:1 관계 (User)**:
   ```typescript
   @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
   @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
   owner: User;
   ```

2. **1:N 관계 (Files, ApprovalItems)**:
   ```typescript
   @OneToMany(() => File, (file) => file.profile)
   fileList: File[];
   ```

### API 문서화 패턴
```typescript
@ApiProperty({
  description: `유저 성별 ${generateGFMTable([
    ['키', '설명 '],
    ...getKenAndValueArrayFromEnum(GENDER_ENUM),
  ])}`,
  required: false,
  nullable: true,
  enum: GENDER_ENUM,
})
```

## 🔄 데이터 생명주기

### 프로필 생성
```sql
INSERT INTO profiles (
  uuid, phone, locale, name, birthDay, gender, nationality,
  createdAt, updatedAt, userUUID
) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?);
```

### 프로필 수정
```sql
UPDATE profiles 
SET name = ?, address = ?, career = ?, updatedAt = NOW()
WHERE uuid = ? AND deletedAt IS NULL;
```

### 소프트 삭제
```sql
UPDATE profiles 
SET deletedAt = NOW() 
WHERE uuid = ?;
```

## 🎯 비즈니스 로직

### 필수 정보 정책
- **전화번호**: 사용자 식별의 핵심 (NOT NULL)
- **언어 설정**: 기본 'ko-KR', 국제화 지원
- **나머지 정보**: 모두 선택사항 (nullable: true)

### 건강 정보 관리
- **혈액형**: 4가지 주요 타입 (A, B, AB, O)
- **생활습관**: 흡연/음주 단계별 관리
- **혈압**: 최고/최저 분리 기록
- **기저질환**: 단순 Boolean (상세 정보는 별도 관리)

### 파일 관리 전략
- **이중 해상도**: 원본과 썸네일 분리
- **URL 저장**: 실제 파일은 S3, URL만 DB 저장
- **개인 서류**: File 엔티티와 1:N 관계

### 비상연락처 정책
- **관계 정의**: 10가지 관계 타입 (본인, 가족, 친척, 지인)
- **국제 전화**: 지역코드 별도 관리
- **성별 구분**: 의료 응급상황 대비

## 🔒 보안 및 개인정보 보호

### 민감정보 관리
```typescript
// 건강 정보 (민감정보)
bloodType?: BLOOD_TYPE_ENUM;
dailySmoking?: DAILY_SMOKING_ENUM;
weeklyDrinking?: WEEKLY_DRINKING_ENUM;
highestBloodPressure?: number;
lowestBloodPressure?: number;
underlyingDiseases?: boolean;
```

### 접근 제어
- **소유자 검증**: User와 1:1 관계로 소유권 명확
- **Soft Delete**: 물리적 삭제 대신 논리적 삭제
- **CASCADE 삭제**: User 삭제 시 Profile 자동 삭제

### 개인정보 처리
- **최소 수집**: 필수 정보 최소화 (전화번호, 언어설정만)
- **선택적 제공**: 나머지 정보는 사용자 선택
- **경력 공개**: 사용자가 공개 여부 제어

## 🚀 성능 최적화

### 인덱스 전략
```sql
-- 기본 인덱스 (상속)
PRIMARY KEY (id)
UNIQUE KEY (uuid)

-- 검색 최적화 인덱스
INDEX idx_profiles_phone (phone)
INDEX idx_profiles_user_uuid (userUUID)
INDEX idx_profiles_deleted_at (deletedAt)
```

### 쿼리 최적화
```typescript
// User와 조인 최적화
const profile = await profileRepository
  .createQueryBuilder('profile')
  .leftJoinAndSelect('profile.owner', 'user')
  .where('profile.uuid = :uuid', { uuid })
  .andWhere('profile.deletedAt IS NULL')
  .getOne();
```

### 파일 관리 최적화
- **Lazy Loading**: 파일 리스트는 필요시에만 로드
- **URL 캐싱**: S3 URL 캐싱으로 성능 향상
- **썸네일**: 작은 이미지로 로딩 속도 개선

## 📊 데이터 무결성

### 제약 조건
```sql
-- NOT NULL 제약
phone NOT NULL
locale NOT NULL (default 'ko-KR')

-- 외래키 제약
userUUID REFERENCES users(uuid) ON DELETE CASCADE

-- 길이 제약
name VARCHAR(NAME_LENGTH_CONSTANT)
profileImg VARCHAR(URL_LENGTH_CONSTANT)
```

### 비즈니스 규칙 검증
- **전화번호 형식**: 국제 표준 검증
- **혈압 범위**: 의료적으로 유효한 범위
- **날짜 검증**: 생일은 현재 날짜 이전
- **파일 URL**: 유효한 URL 형식

## 🔄 마이그레이션 가이드

### 테이블 생성
```sql
CREATE TABLE profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  locale VARCHAR(10) NOT NULL DEFAULT 'ko-KR',
  name VARCHAR(50) NULL,
  birthDay DATE NULL,
  gender TINYINT NULL,
  nationality VARCHAR(50) NULL,
  address TEXT NULL,
  addressDetail TEXT NULL,
  representativeIndustry VARCHAR(100) NULL,
  career INT NULL,
  -- ... 나머지 필드들
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  userUUID VARCHAR(36) NOT NULL,
  FOREIGN KEY (userUUID) REFERENCES users(uuid) ON DELETE CASCADE
);
```

### 데이터 마이그레이션
```typescript
// 기존 데이터 정리
await queryRunner.query(`
  UPDATE profiles 
  SET locale = 'ko-KR' 
  WHERE locale IS NULL OR locale = ''
`);

// 새 컬럼 추가
await queryRunner.query(`
  ALTER TABLE profiles 
  ADD COLUMN careerDisclosureStatus BOOLEAN DEFAULT TRUE
`);
```

## 📝 재구성 가이드라인

### 새로운 필드 추가
1. **nullable: true**: 기본적으로 선택 필드
2. **default 값**: 합리적인 기본값 설정
3. **Enum 사용**: 정해진 값들은 Enum으로
4. **길이 제한**: 문자열은 적절한 길이 설정

### 인터페이스 동기화
```typescript
// 엔티티 필드 추가 시 인터페이스도 업데이트
export interface IProfile {
  // 새 필드 추가
  newField?: NEW_FIELD_ENUM;
}
```

### API 문서화 업데이트
```typescript
@ApiProperty({
  description: `새 필드 설명 ${generateGFMTable([
    ['키', '값'],
    ...getKenAndValueArrayFromEnum(NEW_FIELD_ENUM),
  ])}`,
  required: false,
  nullable: true,
  enum: NEW_FIELD_ENUM,
})
```

---

*이 문서는 profiles/entities 컴포넌트의 완전한 기술 분석을 제공합니다. P1 우선순위 컴포넌트로서 사용자 프로필의 핵심 데이터 모델을 담당하며, 개인정보 보호와 데이터 무결성을 보장하는 견고한 구조를 보여줍니다.*