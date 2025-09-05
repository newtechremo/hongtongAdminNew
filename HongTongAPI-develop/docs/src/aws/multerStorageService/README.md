# AWS Multer Storage Service

## 개요
AWS S3 기반의 파일 업로드, 삭제, 복사를 담당하는 핵심 저장소 서비스입니다. AWS Cognito Identity와 연동하여 Public/Private 파일 관리를 제공하며, 파일 확장자 검증, 크기 제한, 필드별 업로드 제한 등의 고급 기능을 포함합니다.

**우선순위**: P0 (Critical Infrastructure)  
**파일 경로**: `./src/aws/multerStorageService/`  
**주요 클래스**: `MulterService`

---

## 아키텍처 구조

### 핵심 컴포넌트
```
multerStorageService/
├── MulterStorageService.ts           # 핵심 서비스 클래스
├── file-filter.ts                    # 파일 필터링 유틸리티
├── constants/
│   └── prefix-constant.ts           # S3 키 접두사 상수
└── dto/
    ├── upload-file-params.dto.ts    # 업로드 매개변수
    ├── copy-file-params.dto.ts      # 복사 매개변수
    └── delete-file-params.dto.ts    # 삭제 매개변수
```

### 의존성
- **AWS SDK**: S3Client, CognitoIdentityClient
- **NestJS**: ConfigService, Injectable
- **파일 처리**: Express.Multer.File 타입
- **검증**: class-validator decorators

---

## MulterService 클래스 (475 lines)

### 클래스 정의
```typescript
@Injectable()
export class MulterService {
  private readonly PUBLIC_CLOUD_FRONT_URL = 'd1rxmfxh2jh1k0.cloudfront.net';
  
  constructor(
    @Inject(S3) private readonly s3: S3Client,
    @Inject(COGNITO_IDENTITY) private cognitoIdentityClient: CognitoIdentityClient,
    private readonly configService: ConfigService,
  ) {}
}
```

### 핵심 메소드 분석

#### 1. Public 파일 업로드
```typescript
async uploadPublicFile(params: UploadFileParamsDto): Promise<string>
```
- **기능**: S3 Public 버킷에 파일 업로드 후 CloudFront URL 반환
- **파일명 생성**: `Date.now()-{random100-999}.{extension}`
- **S3 키 구조**: `{prefix}/{resourceUUID}/{fieldname}/{filename}`
- **CloudFront 변환**: S3 URL → CloudFront URL 자동 변환
- **확장자 처리**: originalname 추출 → mimetype 폴백

#### 2. Private 파일 업로드
```typescript
async uploadPrivateFile(params: UploadFileParamsDto): Promise<string>
```
- **기능**: AWS Cognito Identity 기반 Private 파일 업로드
- **보안**: 15분 제한 임시 토큰 생성
- **S3 키 구조**: `{IdentityId}/{prefix}/{fieldname}/{filename}`
- **Cognito 연동**: GetOpenIdTokenForDeveloperIdentityCommand 사용

#### 3. 파일 삭제 (Public/Private)
```typescript
async deletePublicFile(params: DeleteFileParamsDto): Promise<boolean>
async deletePrivateFile(params: DeleteFileParamsDto): Promise<boolean>
```
- **Single Delete**: DeleteObjectCommand 사용
- **Batch Delete**: DeleteObjectsCommand 사용 (최적화)
- **URL 파싱**: CloudFront URL → S3 Key 변환
- **에러 처리**: 유효하지 않은 URL에 대한 BadRequestException

#### 4. 파일 복사
```typescript
async copyPrivateFile(params: CopyFileParamsDto): Promise<string>
```
- **기능**: Private 파일간 복사 (Cognito Identity 기반)
- **용도**: 문서 템플릿 복제, 파일 백업
- **키 구조 유지**: 원본 fieldname, filename 보존

#### 5. 특수 업로드 메소드

##### DefaultFilePropsType 반환
```typescript
async uploadPrivateFileReturnDefaultFilePropsType(params: UploadFileParamsDto): Promise<DefaultFilePropsType>
```
- **반환값**: `{ url: string, name: string, sizeInBytes: number }`
- **파일명 변환**: fileNameConverter() 함수 사용

##### 확장자 제한 없는 업로드
```typescript
async uploadExtensionNotLimitedWithOriginalNamePublicFile(params: UploadSingleFileParamsDto): Promise<DefaultFilePropsType>
async uploadExtensionNotLimitedWithOriginalNamePrivateFile(params: UploadSingleFileParamsDto): Promise<DefaultFilePropsType>
```
- **특징**: 원본 파일명 유지, 확장자 필수 검증
- **용도**: 문서 파일, 템플릿 파일 업로드

##### 작업계획서 특수 업로드
```typescript
async uploadFileWithReplacePrefixOriginalName(
  params: UploadSingleFileParamsDto,
  fieldName: WorkPlanForVehicleOperationDocumentInputFileFormFieldKey | string,
  isPublic = false
): Promise<{ url: string; key: string; name: string }>
```
- **기능**: 작업계획서 파일의 Prefix 기반 파일명 치환
- **정규식 매칭**: getWorkPlanFilePrefixRegExp() 함수 사용
- **파일명 변환**: getKeyAndReplacedOriginalFileName() 함수 사용

##### 배치 파일 업로드
```typescript
async uploadFilesInCreateWorkPlanDocument(
  prefix: string,
  resourceUUID: string,
  ignoreFileFields: string[],
  isPublic: boolean,
  files?: Record<string, Express.Multer.File[]>
): Promise<Promise<{ url: string; key: string; name: string }>[]>
```
- **기능**: 여러 필드의 다중 파일 일괄 업로드
- **필터링**: ignoreFileFields를 통한 선택적 업로드
- **병렬 처리**: Promise.all() 사용

#### 6. Cognito Identity 토큰 관리
```typescript
async getOpenIdTokenForDeveloperIdentityCommand(
  command: GetOpenIdTokenForDeveloperIdentityCommand
): Promise<{ IdentityId: string; Token: string }>
```
- **용도**: Private 파일 접근용 임시 토큰 생성
- **토큰 수명**: 15분 (900초)
- **에러 처리**: InternalServerErrorException 랩핑

---

## 파일 필터링 시스템 (file-filter.ts)

### 핵심 함수

#### 1. 필드별 크기 제한
```typescript
export const fileFilterByFieldsSize = (
  limitOptions: FileFilterByFieldsSizeLimitOptionsType,
  req: Express.Request,
  file: Express.Multer.File,
): FileFieldsInterceptorFileFilterInnerMethodReturnType
```
- **기능**: 특정 필드에 대한 누적 파일 크기 제한
- **크기 추적**: req.filesTotalSizeMap을 통한 실시간 크기 모니터링
- **에러 타입**: PayloadTooLargeException 발생
- **사용 예시**: 첨부파일 필드에 20MB 제한 적용

#### 2. 파일 개수/크기 검증
```typescript
export const validateFileCountsAndSizes = (
  files: Record<string, Express.Multer.File[]>,
  targetFileField: string,
  resourceName: string,
  countLimit: number,
  sizeLimit: number,
  mode: 'size' | 'count' | 'all',
)
```
- **개수 검증**: 필드별 파일 개수 제한
- **크기 검증**: 필드별 총 파일 크기 제한
- **모드**: 개수만/크기만/전체 검증 선택 가능

#### 3. 기존 문서와 함께 검증
```typescript
export const validateFileCountsAndSizesWithDocument = (
  files: Record<string, Express.Multer.File[]>,
  documentParams: { document: any; documentTargetFileField: string },
  targetFileField: string,
  resourceName: string,
  countLimit: number,
  sizeLimit: number,
  mode: 'size' | 'count' | 'all',
)
```
- **기능**: 기존 문서 파일과 새 업로드 파일을 함께 검증
- **누적 계산**: 기존 파일 + 새 파일의 총 개수/크기 검증
- **사용 사례**: 문서 수정 시 첨부파일 추가 검증

---

## DTO 구조

### 업로드 DTO (upload-file-params.dto.ts)

#### 기본 클래스
```typescript
export class UploadFileParamsDto {
  @IsString() prefix: string;              // S3 키 접두사
  @IsString() bucket: string;              // S3 버킷명
  @IsUUID(4) resourceUUID: string;         // 리소스 식별자
}
```

#### 단일 파일 업로드
```typescript
export class UploadSingleFileParamsDto extends UploadFileParamsDto {
  @IsString() file: Express.Multer.File;   // 업로드할 파일
}
```

#### 다중 파일 업로드
```typescript
export class UploadMultipleFileParamsDto extends UploadFileParamsDto {
  @IsString() fileList: Express.Multer.File[];  // 업로드할 파일 목록
}
```

### 복사 DTO (copy-file-params.dto.ts)

#### 기본 클래스
```typescript
export class CopyFileParamsDto {
  @IsString() sourceBucket: string;        // 원본 버킷
  @IsString() destinationBucket: string;   // 대상 버킷
  @IsUUID(4) resourceUUID: string;         // 리소스 식별자
  @IsUUID(4) prefix: string;               // 새 키 접두사
}
```

#### 단일/다중 파일 복사
```typescript
export class CopySingleFileParamsDto extends CopyFileParamsDto {
  @IsString() fileUrl: string;             // 복사할 파일 URL
}

export class CopyMultipleFileParamsDto extends CopyFileParamsDto {
  @IsString() fileUrlList: string[];       // 복사할 파일 URL 목록
}
```

### 삭제 DTO (delete-file-params.dto.ts)

#### 기본 클래스
```typescript
export class DeleteFileParamsDto {
  @IsString() bucket: string;              // S3 버킷명
}
```

#### 단일/다중 파일 삭제
```typescript
export class DeleteSingleFileParamsDto extends DeleteFileParamsDto {
  @IsString() fileURL: string;             // 삭제할 파일 URL
}

export class DeleteMultipleFileParamsDto extends DeleteFileParamsDto {
  @IsArray() fileURLList: Array<string>;   // 삭제할 파일 URL 목록
}
```

---

## S3 키 접두사 상수 (prefix-constant.ts)

### 정의된 접두사
```typescript
export const CONTRACTOR_PREFIX = 'contractor';                    // 개인 근로자
export const PARTNER_COMPANY_PREFIX = 'partner-company';          // 협력사
export const TEAM_PREFIX = 'team';                                // 팀
export const TONG_PLACE_PREFIX = 'tong-place';                    // 현장
export const USER_PREFIX = 'user';                                // 사용자
export const CREATE_TONG_PLACE_TRANSACTION_PREFIX = 'create-tong-place-transaction';  // 현장 생성 트랜잭션
export const STATUS_PREFIX = 'status';                            // 상태
```

### 사용 패턴
- **리소스별 격리**: 각 도메인별 별도 접두사 사용
- **계층적 구조**: `{prefix}/{resourceUUID}/{fieldname}/{filename}`
- **트랜잭션 지원**: 특수 트랜잭션용 접두사 제공

---

## 보안 및 권한 관리

### AWS Cognito Identity 통합
1. **Developer Identity 생성**
   ```typescript
   const getOpenIdTokenForDeveloperIdentityCommand = new GetOpenIdTokenForDeveloperIdentityCommand({
     IdentityPoolId,
     Logins: { [cognitoDevProviderName]: `${resourceUUID}/${prefix}` },
     TokenDuration: 15 * 60, // 15분
   });
   ```

2. **Private 파일 키 구조**
   ```
   {IdentityId}/{prefix}/{fieldname}/{filename}
   ```

3. **Public 파일 키 구조**
   ```
   {prefix}/{resourceUUID}/{fieldname}/{filename}
   ```

### CloudFront 통합
- **Public 파일**: CloudFront 배포를 통한 CDN 가속
- **URL 변환**: S3 URL → CloudFront URL 자동 변환
- **도메인**: `d1rxmfxh2jh1k0.cloudfront.net`

---

## 에러 처리

### 주요 예외 타입
1. **BadRequestException**
   - 유효하지 않은 파일 URL
   - 확장자 누락
   - 지원하지 않는 fieldName

2. **PayloadTooLargeException**
   - 파일 크기 제한 초과
   - 파일 개수 제한 초과

3. **InternalServerErrorException**
   - AWS 서비스 연동 오류
   - Cognito 토큰 생성 실패

### 검증 레벨
- **DTO 레벨**: class-validator 데코레이터
- **서비스 레벨**: 비즈니스 로직 검증
- **파일 필터**: 실시간 업로드 검증

---

## 성능 최적화

### 파일 업로드 최적화
1. **병렬 업로드**: Promise.all() 사용
2. **배치 삭제**: DeleteObjectsCommand 사용
3. **스트림 처리**: file.buffer 직접 사용

### 메모리 관리
1. **파일 크기 추적**: req.filesTotalSizeMap 사용
2. **임시 토큰**: 15분 제한으로 보안 강화
3. **확장자 최적화**: mimetype 폴백 로직

---

## 통합점 및 사용 패턴

### 주요 사용처
1. **Documents 모듈**: 문서 첨부파일 관리
2. **Files 모듈**: 일반 파일 업로드
3. **Profile 모듈**: 프로필 이미지 업로드
4. **TongPlace 모듈**: 현장 관련 파일

### 통합 패턴
```typescript
// 1. Public 이미지 업로드
const imageUrl = await this.multerService.uploadPublicFile(
  new UploadSingleFileParamsDto({
    bucket: this.configService.get('S3BUCKET_PUBLIC'),
    file: logoFile,
    prefix: CONTRACTOR_PREFIX,
    resourceUUID: contractor.uuid,
  })
);

// 2. Private 문서 업로드
const documentInfo = await this.multerService.uploadPrivateFileReturnDefaultFilePropsType(
  new UploadSingleFileParamsDto({
    bucket: this.configService.get('S3BUCKET_PRIVATE'),
    file: documentFile,
    prefix: TONG_PLACE_PREFIX,
    resourceUUID: tongPlace.uuid,
  })
);

// 3. 작업계획서 특수 업로드
const workPlanFiles = await this.multerService.uploadFilesInCreateWorkPlanDocument(
  TONG_PLACE_PREFIX,
  tongPlace.uuid,
  ['excludedField'],
  false,
  files
);
```

---

## 재구성 가이드라인

### 필수 환경 변수
```bash
S3BUCKET_PUBLIC=public-bucket-name
S3BUCKET_PRIVATE=private-bucket-name
S3BUCKET_REGION=ap-northeast-2
COG_IDENTITY_POOL_ID=ap-northeast-2:uuid
COG_DEV_PROVIDER_NAME=provider-name
```

### 의존성 주입 설정
```typescript
@Module({
  providers: [
    MulterService,
    {
      provide: S3,
      useFactory: () => new S3Client({ region: process.env.S3BUCKET_REGION }),
    },
    {
      provide: COGNITO_IDENTITY,
      useFactory: () => new CognitoIdentityClient({ region: process.env.S3BUCKET_REGION }),
    },
  ],
  exports: [MulterService],
})
export class AwsModule {}
```

### 사용 시 주의사항
1. **파일 크기 제한**: 업로드 전 반드시 검증
2. **확장자 검증**: 보안을 위한 필수 체크
3. **토큰 관리**: Cognito 토큰 15분 제한 고려
4. **배치 처리**: 다중 파일 작업 시 병렬 처리 활용
5. **에러 처리**: AWS 서비스 오류에 대한 적절한 예외 처리

---

## 아키텍처 특징 요약

### 강점
- **이중 보안**: Public/Private 분리된 파일 관리
- **확장성**: Prefix 기반 계층적 구조
- **성능**: CloudFront CDN 통합
- **유연성**: 다양한 업로드 패턴 지원

### 제약사항
- **Cognito 의존성**: Private 파일의 AWS Cognito 필수
- **토큰 제한**: 15분 임시 토큰 수명
- **리전 고정**: S3 리전 변경 시 재설정 필요

### 확장 포인트
- **다중 파일 업로드**: 현재 미구현 부분 완성 필요
- **파일 압축**: 이미지 리사이징 기능 추가 가능
- **메타데이터**: 파일 태그, 분류 기능 확장 가능
- **백업**: Cross-region 복제 기능 추가 가능

이 문서는 MulterStorageService의 모든 기능과 구현 세부사항을 포괄하며, 시스템 재구성 시 완전한 복원을 위한 가이드라인을 제공합니다.