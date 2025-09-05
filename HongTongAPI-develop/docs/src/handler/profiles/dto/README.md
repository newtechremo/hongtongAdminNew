# Profiles DTO - 사용자 프로필 데이터 전송 객체

## 📋 개요

프로필 관리 시스템의 API 요청/응답을 위한 Data Transfer Object(DTO) 컬렉션입니다. 사용자 프로필 생성, 수정, 파일 공유 등의 기능을 위한 구조화된 데이터 인터페이스를 제공합니다.

**위치**: `./src/handler/profiles/dto/`  
**우선순위**: P1 (핵심 비즈니스 기능)  
**모듈**: Profiles Domain  

## 🗃️ 파일 구조

```
dto/
├── file-share-other-tong-place.dto.ts    # 파일 현장 간 공유
├── profile-initialize.dto.ts             # 프로필 초기화
├── signature-initialize.dto.ts           # 전자서명 초기화
└── update-profile.dto.ts                 # 프로필 수정
```

## 📄 DTO 상세 분석

### 1. FileShareOtherFileIntoTongPlaceDto
**파일**: `file-share-other-tong-place.dto.ts`  
**용도**: 파일을 다른 현장으로 공유하는 요청

```typescript
export class FileShareOtherFileIntoTongPlaceDto {
  userUUID: string;           // 공유하는 사용자 UUID
  fileUUID: string;           // 공유할 파일 UUID
  tongPlaceUUIDList: string[]; // 공유할 현장 UUID 리스트
}
```

**검증 규칙**:
- 모든 UUID는 v4 형식 검증
- tongPlaceUUIDList는 배열 형태
- 생성자 패턴으로 초기화 지원

### 2. ProfileInitializeDto
**파일**: `profile-initialize.dto.ts`  
**용도**: 사용자 프로필 초기 생성 시 필수 정보

```typescript
export class ProfileInitializeDto {
  phone: string;                              // 전화번호
  locale: ValidatorJS.MobilePhoneLocale;      // 전화번호 지역코드
  name: string;                               // 이름 (1자 이상, NAME_LENGTH_CONSTANT 이하)
  birthDay: Date;                             // 생일 (ISO 날짜 형식)
  gender: GENDER_ENUM;                        // 성별
  nationality: string;                        // 국적
  linkUser?: boolean;                         // 신규 동의 링크 가입 여부
}
```

**특징**:
- 휴대폰 지역코드 85개국 지원
- 커스텀 검증 데코레이터 `@IsLocaleMobile()` 사용
- 성별 ENUM은 GFM 테이블로 API 문서화
- 길이 제한은 상수로 관리 (`NAME_LENGTH_CONSTANT`)

### 3. SignatureInitializeDto
**파일**: `signature-initialize.dto.ts`  
**용도**: 전자서명 등록 및 디바이스 토큰 설정

```typescript
export class SignatureInitializeDto {
  phone: string;                    // 전화번호
  signature: string;                // 전자서명 원본 (binary)
  signature_thumbnail: string;      // 전자서명 썸네일 (binary)
  deviceToken?: string;             // Android FCM 토큰
  appleDeviceToken?: string;        // iOS FCM 토큰
  webDeviceToken?: string;          // Web FCM 토큰
}
```

**특징**:
- 파일 업로드는 `format: 'binary'` 타입
- 멀티플랫폼 푸시 알림 토큰 지원
- 전자서명은 원본과 썸네일 두 버전 저장

### 4. UpdateProfileDto
**파일**: `update-profile.dto.ts`  
**용도**: 사용자 프로필 전체 정보 수정

#### 기본 정보
```typescript
name?: string;                    // 이름
birthDay?: Date;                  // 생일
gender?: GENDER_ENUM;             // 성별
nationality?: string;             // 국적
address?: string;                 // 주소
addressDetail?: string;           // 상세 주소
representativeIndustry?: string;  // 대표 업종
career?: number;                  // 경력 (연수)
```

#### 비상연락처 정보
```typescript
emergencyContactName?: string;                              // 비상연락처 이름
emergencyContactGender?: GENDER_ENUM;                       // 비상연락처 성별
emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM; // 관계
emergencyContactPhone?: string;                             // 비상연락처 번호
emergencyContactLocale?: ValidatorJS.MobilePhoneLocale;     // 지역코드
```

#### 건강 정보
```typescript
bloodType?: BLOOD_TYPE_ENUM;                    // 혈액형 (A, B, AB, O)
dailySmoking?: DAILY_SMOKING_ENUM;              // 하루 흡연량
weeklyDrinking?: WEEKLY_DRINKING_ENUM;          // 주간 음주횟수
oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM; // 1회 음주량
highestBloodPressure?: number;                  // 최고혈압
lowestBloodPressure?: number;                   // 최저혈압
underlyingDiseases?: boolean;                   // 기저질환 여부
```

#### 파일 및 이미지
```typescript
profileImg?: string;              // 프로필 이미지 원본
profileImg_thumbnail?: string;    // 프로필 이미지 썸네일
signature?: string;               // 전자서명 원본
signature_thumbnail?: string;     // 전자서명 썸네일
otherFiles?: string[];            // 기타 서류 배열
otherFile_thumbnails?: string[];  // 기타 서류 썸네일 배열
```

#### 특수 기능
```typescript
phone?: CreateAccountDto;         // 전화번호 변경 (계정 분리)
deleteFileUUIDList?: string[];    // 삭제할 파일 UUID 리스트
careerDisclosureStatus?: boolean; // 경력사항 공개 여부
```

## 🔧 기술적 특징

### 검증 패턴
1. **Transform 패턴**: 
   ```typescript
   @Transform(transformWrapper(Number), { toClassOnly: true })
   @IsNumber()
   career?: number;
   ```

2. **Enum 검증**:
   ```typescript
   @IsEnum(GENDER_ENUM)
   gender?: GENDER_ENUM;
   ```

3. **배열 처리**:
   ```typescript
   @Transform(({ value }) => value.split(','))
   @IsArray()
   deleteFileUUIDList?: string[];
   ```

### API 문서화 패턴
- **GFM 테이블 생성**: `generateGFMTable()` 유틸리티 사용
- **다국가 지역코드**: 85개국 mobile locale 지원
- **파일 업로드**: Swagger `format: 'binary'` 타입
- **Enum 설명**: 자동 생성된 테이블로 값 설명

### 의존성 구조
```typescript
// 외부 라이브러리
import { class-validator }     // 검증 데코레이터
import { class-transformer }   // 변환 데코레이터
import { @nestjs/swagger }     // API 문서화
import { validator }           // 국제 전화번호 검증

// 내부 모듈
import { users/dto }           // CreateAccountDto
import { settings }            // GENDER_ENUM
import { constants }           // 길이 상수
import { utils }               // 검증/변환 유틸리티
import { enum }                // 프로필 관련 ENUM
```

## 🔄 데이터 플로우

### 1. 프로필 생성 플로우
```
POST /profiles/initialize
├── ProfileInitializeDto 검증
├── 필수 정보 확인 (전화번호, 이름, 생일, 성별, 국적)
└── Profile Entity 생성
```

### 2. 전자서명 등록 플로우
```
POST /profiles/signature
├── SignatureInitializeDto 검증
├── 이미지 파일 업로드 (원본 + 썸네일)
├── FCM 토큰 등록 (멀티플랫폼)
└── Profile 연동
```

### 3. 프로필 수정 플로우
```
PATCH /profiles/:uuid
├── UpdateProfileDto 검증
├── 선택적 필드 업데이트
├── 파일 업로드/삭제 처리
├── 전화번호 변경 시 계정 분리 처리
└── Profile Entity 업데이트
```

### 4. 파일 공유 플로우
```
POST /profiles/share-file
├── FileShareOtherFileIntoTongPlaceDto 검증
├── 권한 확인 (파일 소유자)
├── 현장별 공유 권한 확인
└── 파일 공유 권한 생성
```

## 🎯 비즈니스 로직

### 프로필 초기화 규칙
- **필수 정보**: 전화번호, 이름, 생일, 성별, 국적
- **국제화**: 85개국 전화번호 지역코드 지원
- **신규 가입**: 동의 링크를 통한 가입 구분

### 건강 정보 관리
- **혈액형**: A, B, AB, O 타입
- **흡연량**: 비흡연 ~ 2갑 이상 (4단계)
- **음주**: 주간 횟수와 1회 섭취량 분리 관리
- **혈압**: 최고/최저 혈압 별도 기록
- **기저질환**: Boolean으로 간단 관리

### 파일 관리 전략
- **이중 해상도**: 원본과 썸네일 분리 저장
- **배열 업로드**: 여러 기타 서류 동시 처리
- **삭제 관리**: UUID 리스트로 일괄 삭제
- **권한 기반 공유**: 현장별 파일 공유 권한

## 🔒 보안 고려사항

### 입력 검증
- **UUID 검증**: v4 형식 강제
- **전화번호**: 국제 표준 검증
- **파일 업로드**: 바이너리 형식 제한
- **길이 제한**: 상수 기반 문자열 길이 관리

### 개인정보 보호
- **건강 정보**: 민감 정보 Enum 처리
- **비상연락처**: 관계 정보 구조화
- **경력 공개**: 사용자 선택적 공개 설정

## 🚀 성능 최적화

### 검증 최적화
- **선택적 필드**: `@IsOptional()` 활용
- **Transform 최적화**: `toClassOnly: true` 설정
- **배열 처리**: 효율적인 문자열 분할 처리

### API 문서화 최적화
- **정적 테이블**: 빌드 타임에 GFM 테이블 생성
- **Enum 자동화**: 코드 변경 시 문서 자동 업데이트

## 📝 재구성 가이드라인

### 새로운 DTO 추가 시
1. **네이밍 규칙**: `{Action}{Entity}Dto` 패턴 따르기
2. **검증 데코레이터**: class-validator 활용
3. **API 문서화**: @ApiProperty 상세 작성
4. **Transform**: 필요시 class-transformer 활용

### 기존 DTO 수정 시
1. **하위 호환성**: 선택 필드로 추가
2. **검증 로직**: 새로운 비즈니스 규칙 반영
3. **문서화**: GFM 테이블 업데이트
4. **의존성**: 변경 영향도 분석

---

*이 문서는 profiles/dto 컴포넌트의 완전한 기술 분석을 제공합니다. P1 우선순위 컴포넌트로서 핵심 사용자 프로필 관리 기능을 담당하며, 견고한 검증과 문서화 패턴을 보여줍니다.*