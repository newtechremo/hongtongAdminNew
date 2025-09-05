# Profiles Enum - 프로필 관련 열거형 정의

## 📋 개요

사용자 프로필 관리 시스템에서 사용되는 모든 열거형(Enum) 정의입니다. 건강 정보, 비상연락처 관계, 생활습관 등 프로필과 관련된 고정값들을 타입 안전하게 관리합니다.

**위치**: `./src/handler/profiles/enum/`  
**우선순위**: P1 (핵심 비즈니스 기능)  
**모듈**: Profiles Domain  
**타입**: TypeScript Enum

## 🗃️ 파일 구조

```
enum/
└── profile.enum.ts    # 프로필 관련 모든 Enum 정의
```

## 📊 Enum 상세 분석

### 1. BLOOD_TYPE_ENUM - 혈액형
**용도**: 사용자의 혈액형 분류

```typescript
export enum BLOOD_TYPE_ENUM {
  'A' = 0,   // A형
  'B' = 1,   // B형
  'AB' = 2,  // AB형
  'O' = 3,   // O형
}
```

**특징**:
- **의료 표준**: 국제적으로 통용되는 ABO 혈액형 시스템
- **응급 상황**: 의료 응급상황 시 중요 정보
- **숫자 매핑**: DB 저장 효율성을 위한 정수형 인덱스

### 2. DAILY_SMOKING_ENUM - 일일 흡연량
**용도**: 사용자의 하루 흡연량 단계별 분류

```typescript
export enum DAILY_SMOKING_ENUM {
  '비흡연' = 0,      // 담배를 피우지 않음
  '반갑 이하' = 1,    // 하루 10개비 이하
  '한갑 이하' = 2,    // 하루 11-20개비
  '2갑 이상' = 3,     // 하루 40개비 이상
}
```

**특징**:
- **건강 관리**: 흡연량에 따른 건강 위험도 평가
- **작업 안전**: 건설현장에서 흡연 관련 안전 관리
- **단계별 구분**: 의료적으로 의미있는 구간 설정

### 3. WEEKLY_DRINKING_ENUM - 주간 음주 횟수
**용도**: 사용자의 일주일 음주 빈도 분류

```typescript
export enum WEEKLY_DRINKING_ENUM {
  '마시지 않음' = 0,   // 음주하지 않음
  '주 1~2회' = 1,     // 주 1-2회 음주
  '주 3~5회' = 2,     // 주 3-5회 음주
  '매일' = 3,         // 매일 음주
}
```

**특징**:
- **음주 패턴**: 건강에 영향을 주는 음주 빈도 측정
- **작업 능력**: 음주가 작업 안전성에 미치는 영향 고려
- **의료 기준**: 보건복지부 음주 가이드라인 참조

### 4. ONE_TIME_ALCOHOL_DRINK_ENUM - 1회 음주량
**용도**: 사용자의 1회 음주시 섭취량 분류

```typescript
export enum ONE_TIME_ALCOHOL_DRINK_ENUM {
  '마시지 않음' = 0,   // 음주하지 않음
  '반 병' = 1,        // 소주 반병 또는 맥주 1-2캔
  '1병' = 2,          // 소주 1병 또는 맥주 4-5캔
  '2병 이상' = 3,      // 소주 2병 이상
}
```

**특징**:
- **음주량 측정**: 한국 문화에 맞는 소주 기준 측정
- **알코올 농도**: 1회 섭취량에 따른 혈중알코올농도 추정
- **숙취 영향**: 다음날 작업에 미치는 영향 평가

### 5. EMERGENCY_CONTACT_RELATION_ENUM - 비상연락처 관계
**용도**: 비상연락처 대상과의 관계 정의

```typescript
export enum EMERGENCY_CONTACT_RELATION_ENUM {
  '본인(나)' = 0,     // 자기 자신
  '배우자' = 1,       // 남편/아내
  '딸' = 2,          // 딸
  '아들' = 3,        // 아들
  '어머니' = 4,       // 어머니
  '아버지' = 5,       // 아버지
  '할머니' = 6,       // 할머니
  '할아버지' = 7,     // 할아버지
  '친척' = 8,        // 기타 친척
  '지인' = 9,        // 친구/동료 등
}
```

**특징**:
- **가족 우선**: 직계 가족부터 순차적 배치
- **한국 문화**: 한국의 가족 관계 용어 반영
- **응급 상황**: 사고 시 연락 우선순위 결정
- **의료 동의**: 의료 처치 동의권자 식별

## 🎯 비즈니스 로직

### 건강 정보 관리 전략
```typescript
// 위험도 계산 예시
function calculateHealthRisk(profile: Profile): number {
  let riskScore = 0;
  
  // 흡연 위험도
  if (profile.dailySmoking === DAILY_SMOKING_ENUM['2갑 이상']) {
    riskScore += 3;
  } else if (profile.dailySmoking === DAILY_SMOKING_ENUM['한갑 이하']) {
    riskScore += 2;
  }
  
  // 음주 위험도
  if (profile.weeklyDrinking === WEEKLY_DRINKING_ENUM['매일']) {
    riskScore += 2;
  }
  
  return riskScore;
}
```

### 비상연락처 우선순위
```typescript
// 연락 우선순위 결정
function getContactPriority(relation: EMERGENCY_CONTACT_RELATION_ENUM): number {
  const priorityMap = {
    [EMERGENCY_CONTACT_RELATION_ENUM['배우자']]: 1,
    [EMERGENCY_CONTACT_RELATION_ENUM['어머니']]: 2,
    [EMERGENCY_CONTACT_RELATION_ENUM['아버지']]: 2,
    [EMERGENCY_CONTACT_RELATION_ENUM['아들']]: 3,
    [EMERGENCY_CONTACT_RELATION_ENUM['딸']]: 3,
    // ... 기타 관계
  };
  
  return priorityMap[relation] || 9;
}
```

## 🔧 기술적 특징

### Enum 설계 패턴
1. **숫자 기반 인덱스**: 
   ```typescript
   // DB 저장 효율성과 성능 최적화
   '비흡연' = 0,
   '반갑 이하' = 1,
   ```

2. **한글 키 사용**:
   ```typescript
   // 비즈니스 친화적 명명
   export enum BLOOD_TYPE_ENUM {
     'A' = 0,  // 직관적 이해
     'B' = 1,
   }
   ```

3. **순차적 배열**:
   ```typescript
   // 의미있는 순서로 배치
   '마시지 않음' = 0,   // 최소값
   '주 1~2회' = 1,     // 점진적 증가
   '매일' = 3,         // 최대값
   ```

### TypeScript 활용
```typescript
// 타입 안전성 확보
function updateProfile(profile: Profile) {
  // 컴파일 타임에 오타 방지
  profile.bloodType = BLOOD_TYPE_ENUM['A'];     // ✅ 올바름
  profile.bloodType = BLOOD_TYPE_ENUM['C'];     // ❌ 컴파일 에러
}

// Enum 값 검증
function isValidBloodType(value: number): value is BLOOD_TYPE_ENUM {
  return Object.values(BLOOD_TYPE_ENUM).includes(value);
}
```

### API 문서화 통합
```typescript
// GFM 테이블 자동 생성
@ApiProperty({
  description: `혈액형 ${generateGFMTable([
    ['키', '값'],
    ...getKenAndValueArrayFromEnum(BLOOD_TYPE_ENUM),
  ])}`,
  enum: BLOOD_TYPE_ENUM,
})
bloodType?: BLOOD_TYPE_ENUM;
```

## 🔄 데이터 변환 패턴

### DTO 변환
```typescript
// 클라이언트 → 서버
@Transform(transformWrapper(Number), { toClassOnly: true })
@IsEnum(BLOOD_TYPE_ENUM)
@IsNumber()
bloodType?: number;

// 서버 → 클라이언트 (자동 변환)
@ApiProperty({ enum: BLOOD_TYPE_ENUM })
bloodType: BLOOD_TYPE_ENUM;
```

### 데이터베이스 매핑
```sql
-- MySQL 저장
CREATE TABLE profiles (
  blood_type TINYINT NULL,           -- 0-3 값 저장
  daily_smoking TINYINT NULL,        -- 0-3 값 저장
  weekly_drinking TINYINT NULL,      -- 0-3 값 저장
  one_time_alcohol_drink TINYINT NULL, -- 0-3 값 저장
  emergency_contact_relation TINYINT NULL -- 0-9 값 저장
);
```

## 📊 통계 및 분석 활용

### 건강 통계 집계
```typescript
// 흡연자 비율 계산
const smokingStats = await profileRepository
  .createQueryBuilder('profile')
  .select('daily_smoking', 'smokingLevel')
  .addSelect('COUNT(*)', 'count')
  .where('daily_smoking IS NOT NULL')
  .groupBy('daily_smoking')
  .getRawMany();

// 결과: [
//   { smokingLevel: 0, count: 150 }, // 비흡연자
//   { smokingLevel: 1, count: 30 },  // 반갑 이하
//   { smokingLevel: 2, count: 15 },  // 한갑 이하
//   { smokingLevel: 3, count: 5 }    // 2갑 이상
// ]
```

### 위험도 분석
```typescript
// 고위험군 식별
const highRiskProfiles = await profileRepository
  .createQueryBuilder('profile')
  .where('daily_smoking >= :heavySmoking', { 
    heavySmoking: DAILY_SMOKING_ENUM['한갑 이하'] 
  })
  .andWhere('weekly_drinking >= :frequentDrinking', { 
    frequentDrinking: WEEKLY_DRINKING_ENUM['주 3~5회'] 
  })
  .getMany();
```

## 🔒 보안 및 검증

### 입력 값 검증
```typescript
// class-validator를 통한 Enum 검증
@IsEnum(BLOOD_TYPE_ENUM, {
  message: '올바른 혈액형을 선택해주세요.'
})
bloodType?: BLOOD_TYPE_ENUM;

// 커스텀 검증 함수
function validateHealthEnum(value: any, enumType: any): boolean {
  return Object.values(enumType).includes(value);
}
```

### 데이터 무결성
```sql
-- DB 제약 조건
ALTER TABLE profiles 
ADD CONSTRAINT chk_blood_type 
CHECK (blood_type IN (0, 1, 2, 3));

ALTER TABLE profiles 
ADD CONSTRAINT chk_daily_smoking 
CHECK (daily_smoking IN (0, 1, 2, 3));
```

## 🌐 국제화 고려사항

### 다국어 지원 확장
```typescript
// 향후 다국어 지원을 위한 구조
interface LocalizedEnum {
  ko: string;
  en: string;
  // 기타 언어
}

const BLOOD_TYPE_LABELS: Record<BLOOD_TYPE_ENUM, LocalizedEnum> = {
  [BLOOD_TYPE_ENUM.A]: { ko: 'A형', en: 'Type A' },
  [BLOOD_TYPE_ENUM.B]: { ko: 'B형', en: 'Type B' },
  [BLOOD_TYPE_ENUM.AB]: { ko: 'AB형', en: 'Type AB' },
  [BLOOD_TYPE_ENUM.O]: { ko: 'O형', en: 'Type O' },
};
```

### 문화적 차이 고려
```typescript
// 음주 기준 - 한국 vs 서구
const ALCOHOL_STANDARDS = {
  KR: {
    '1병': '소주 1병 (360ml, 20도)',
    unit: 'soju_bottle'
  },
  US: {
    '1 drink': '12oz beer (355ml, 5%)',
    unit: 'standard_drink'
  }
};
```

## 📝 확장 가이드라인

### 새로운 Enum 추가
```typescript
// 1. Enum 정의
export enum NEW_HEALTH_ENUM {
  '정상' = 0,
  '주의' = 1,
  '위험' = 2,
}

// 2. 인터페이스 추가
interface IProfile {
  newHealthField?: NEW_HEALTH_ENUM;
}

// 3. Entity 추가
@Column({ nullable: true })
newHealthField?: NEW_HEALTH_ENUM;

// 4. DTO 추가
@IsEnum(NEW_HEALTH_ENUM)
newHealthField?: NEW_HEALTH_ENUM;
```

### Enum 값 수정 원칙
1. **기존 값 보존**: 숫자 인덱스 변경 금지
2. **순서 유지**: 의미있는 순서 보존
3. **추가만 허용**: 새 값은 끝에 추가
4. **마이그레이션**: DB 데이터 호환성 확인

### 성능 최적화
```typescript
// Enum 값 캐싱
const ENUM_CACHE = new Map([
  ['bloodType', Object.values(BLOOD_TYPE_ENUM)],
  ['smoking', Object.values(DAILY_SMOKING_ENUM)],
]);

// 빠른 검증
function isValidEnum(value: number, enumType: string): boolean {
  return ENUM_CACHE.get(enumType)?.includes(value) ?? false;
}
```

---

*이 문서는 profiles/enum 컴포넌트의 완전한 기술 분석을 제공합니다. P1 우선순위 컴포넌트로서 프로필 관련 모든 고정값을 타입 안전하게 관리하며, 건강 정보와 비상연락처 관계를 체계적으로 분류하는 핵심 역할을 담당합니다.*