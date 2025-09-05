# AWS Responses

## 개요
AWS 서비스 응답 객체를 표준화하고 Swagger 문서화를 위한 응답 타입 정의 모듈입니다. 현재 AWS SES (Simple Email Service)의 이메일 전송 응답을 처리하며, AWS SDK v3의 ResponseMetadata 인터페이스를 구현합니다.

**우선순위**: P0 (Critical Infrastructure)  
**파일 경로**: `./src/aws/responses/`  
**주요 클래스**: `SendRawEmailCommandOutputSuccessResponse`

---

## 아키텍처 구조

### 컴포넌트 구성
```
responses/
└── sendRawEmailCommandOutput.success.response.ts   # SES 이메일 전송 응답 타입
```

### 의존성
- **NestJS Swagger**: ApiProperty, ApiPropertyOptional 데코레이터
- **AWS SDK Types**: ResponseMetadata from @smithy/types

---

## 클래스 구조 분석

### 1. SendEmailCommandMetaData (43 lines)

#### 인터페이스 구현
```typescript
export class SendEmailCommandMetaData implements ResponseMetadata
```

#### 속성 정의

##### HTTP 응답 메타데이터
```typescript
@ApiPropertyOptional({
  description: '이 작업에 대해 마지막으로 받은 HTTP 응답의 상태 코드입니다.',
  type: Number,
})
httpStatusCode?: number;
```
- **용도**: HTTP 상태 코드 (200, 400, 500 등)
- **타입**: 선택적 숫자
- **AWS 표준**: 모든 AWS 서비스 공통

##### 요청 식별자들
```typescript
@ApiPropertyOptional({
  description: '이 작업을 위해 마지막으로 전송된 요청의 고유 식별자입니다. 디버깅을 돕기 위해 AWS 서비스 팀이 자주 요청합니다.',
  type: String,
})
requestId?: string;

@ApiPropertyOptional({
  description: '마지막 요청에 대한 보조 식별자입니다. 디버깅 용도로 사용됩니다.',
  type: String,
})
extendedRequestId?: string;

@ApiPropertyOptional({
  description: '마지막 요청에 대한 3차 식별자입니다. 디버깅 용도로 사용됩니다.',
  type: String,
})
cfId?: string;
```
- **requestId**: 기본 요청 식별자 (필수)
- **extendedRequestId**: 보조 식별자 (선택)
- **cfId**: CloudFront 식별자 (선택)
- **용도**: AWS 지원팀과의 트러블슈팅

##### 재시도 메타데이터
```typescript
@ApiPropertyOptional({
  description: '이 작업이 시도된 횟수입니다.',
  type: Number,
})
attempts?: number;

@ApiPropertyOptional({
  description: '재시도 간 대기 시간에 소요된 전체 시간(밀리초)입니다.',
  type: Number,
})
totalRetryDelay?: number;
```
- **attempts**: 총 시도 횟수
- **totalRetryDelay**: 재시도 지연 시간 (밀리초)
- **용도**: 성능 모니터링, 네트워크 이슈 분석

### 2. SendEmailCommandMetaDataResponse (7 lines)

#### 메타데이터 래퍼
```typescript
export class SendEmailCommandMetaDataResponse {
  @ApiProperty({
    description: '이 요청에 대한 메타데이터입니다.',
    type: () => SendEmailCommandMetaData,
  })
  $metadata: SendEmailCommandMetaData;
}
```
- **용도**: AWS SDK 표준 메타데이터 구조 준수
- **명명규칙**: `$metadata` (AWS SDK v3 표준)
- **타입 참조**: 순환 참조 방지를 위한 함수 형태

### 3. SendRawEmailCommandOutputSuccessResponse (8 lines)

#### 이메일 전송 성공 응답
```typescript
export class SendRawEmailCommandOutputSuccessResponse extends SendEmailCommandMetaDataResponse {
  @ApiProperty({
    description: 'SendRawEmail 작업에서 반환된 고유 메시지 식별자입니다.',
    type: String,
  })
  MessageId: string | undefined;
}
```
- **상속**: SendEmailCommandMetaDataResponse 확장
- **MessageId**: SES에서 반환하는 고유 메시지 식별자
- **타입**: string | undefined (AWS SDK 표준)
- **용도**: 이메일 전송 추적, 상태 확인

---

## AWS SES 통합

### SendRawEmail 명령어
- **AWS 서비스**: Simple Email Service (SES)
- **명령어**: SendRawEmailCommand
- **용도**: HTML, 첨부파일 등을 포함한 완전한 이메일 전송
- **응답**: MessageId를 통한 전송 확인

### 메시지 ID 활용
```typescript
// 사용 예시
const response: SendRawEmailCommandOutputSuccessResponse = {
  $metadata: {
    httpStatusCode: 200,
    requestId: "abcd-1234-efgh-5678",
    attempts: 1,
    totalRetryDelay: 0
  },
  MessageId: "0000014a-f896-4c07-b62a-123456789abc-000000"
};

// MessageId로 이메일 추적
const messageId = response.MessageId;
console.log(`Email sent with ID: ${messageId}`);
```

---

## Swagger 문서화

### API 문서 속성

#### 필수 속성 (@ApiProperty)
- **MessageId**: 이메일 전송 결과의 핵심 정보
- **$metadata**: AWS 표준 메타데이터

#### 선택적 속성 (@ApiPropertyOptional)
- **모든 메타데이터 필드**: AWS SDK 특성상 선택적 제공
- **한글 설명**: 개발자 친화적 문서화
- **타입 명시**: TypeScript 타입 안전성 보장

### 문서화 예시
```yaml
# OpenAPI 3.0 출력 예시
SendRawEmailCommandOutputSuccessResponse:
  type: object
  properties:
    $metadata:
      $ref: '#/components/schemas/SendEmailCommandMetaData'
    MessageId:
      type: string
      description: 'SendRawEmail 작업에서 반환된 고유 메시지 식별자입니다.'
  required:
    - $metadata
    - MessageId
```

---

## 에러 처리 및 디버깅

### 디버깅 정보 활용
```typescript
// 디버깅 시 활용 가능한 정보
if (response.$metadata.httpStatusCode !== 200) {
  console.error('Email sending failed', {
    statusCode: response.$metadata.httpStatusCode,
    requestId: response.$metadata.requestId,
    attempts: response.$metadata.attempts,
    totalRetryDelay: response.$metadata.totalRetryDelay
  });
}
```

### AWS 지원팀과의 소통
- **requestId**: 기본 참조 번호
- **extendedRequestId**: 상세 조사용
- **cfId**: CloudFront 관련 이슈용
- **전체 정보**: 종합적 문제 해결

---

## 확장 가능성

### 추가 가능한 응답 타입
1. **SendEmailCommandResponse**: 단순 텍스트 이메일
2. **SendBulkTemplatedEmailCommandResponse**: 대량 템플릿 이메일
3. **GetSendQuotaCommandResponse**: 전송 할당량 조회
4. **ListVerifiedEmailAddressesCommandResponse**: 인증된 이메일 목록

### 다른 AWS 서비스 응답
1. **S3 응답**: PutObjectCommandResponse, DeleteObjectCommandResponse
2. **Cognito 응답**: GetOpenIdTokenCommandResponse
3. **Lambda 응답**: InvokeCommandResponse

### 표준화 패턴
```typescript
// 표준 AWS 응답 기본 클래스
export abstract class BaseAWSResponse {
  @ApiProperty({
    description: 'AWS 작업에 대한 메타데이터',
    type: () => SendEmailCommandMetaData,
  })
  $metadata: SendEmailCommandMetaData;
}

// 특정 서비스 응답 확장
export class S3PutObjectResponse extends BaseAWSResponse {
  @ApiProperty({ description: 'S3 객체 ETag' })
  ETag?: string;
  
  @ApiProperty({ description: 'S3 객체 버전 ID' })
  VersionId?: string;
}
```

---

## 사용 패턴 및 통합점

### 이메일 서비스 통합
```typescript
// aws.service.ts에서 사용
async sendRawEmail(params: SendRawEmailParams): Promise<SendRawEmailCommandOutputSuccessResponse> {
  const command = new SendRawEmailCommand(params);
  const result = await this.sesClient.send(command);
  
  return {
    $metadata: result.$metadata,
    MessageId: result.MessageId
  };
}
```

### 컨트롤러에서 활용
```typescript
@Post('/send-email')
@ApiOkResponse({
  description: '이메일 전송 성공',
  type: SendRawEmailCommandOutputSuccessResponse,
})
async sendEmail(@Body() emailData: SendEmailDto): Promise<SendRawEmailCommandOutputSuccessResponse> {
  return await this.awsService.sendRawEmail(emailData);
}
```

### 로깅 및 모니터링
```typescript
// 전송 로그 기록
logger.info('Email sent successfully', {
  messageId: response.MessageId,
  requestId: response.$metadata.requestId,
  httpStatusCode: response.$metadata.httpStatusCode,
  attempts: response.$metadata.attempts
});
```

---

## 재구성 가이드라인

### 의존성 설치
```bash
npm install @aws-sdk/client-ses @smithy/types
npm install @nestjs/swagger
```

### 모듈 구성
```typescript
@Module({
  providers: [
    {
      provide: 'SES_CLIENT',
      useFactory: () => new SESClient({ region: 'ap-northeast-2' }),
    },
  ],
})
export class AwsModule {}
```

### 타입 안전성 보장
```typescript
// AWS SDK 타입과의 호환성 확인
import { SendRawEmailCommandOutput } from '@aws-sdk/client-ses';

// 호환성 검증 함수
function validateResponse(
  awsResponse: SendRawEmailCommandOutput
): SendRawEmailCommandOutputSuccessResponse {
  return {
    $metadata: awsResponse.$metadata,
    MessageId: awsResponse.MessageId
  };
}
```

---

## 아키텍처 특징 요약

### 설계 원칙
- **AWS SDK 호환성**: @smithy/types 인터페이스 준수
- **타입 안전성**: TypeScript 엄격한 타입 정의
- **문서화 우선**: Swagger 자동 문서 생성
- **디버깅 지원**: 풍부한 메타데이터 제공

### 장점
- **표준 준수**: AWS SDK v3 표준 구조
- **확장성**: 다른 AWS 서비스 응답 추가 용이
- **개발자 경험**: 한글 설명과 명확한 타입 정의
- **운영 지원**: 디버깅과 모니터링 정보 풍부

### 제한사항
- **단일 서비스**: 현재 SES만 지원
- **성공 응답만**: 에러 응답 타입 미정의
- **Raw Email만**: 단순 텍스트 이메일 응답 타입 없음

### 확장 방향
- **다중 AWS 서비스**: S3, Cognito, Lambda 등 확장
- **에러 응답**: 실패 시 응답 타입 정의
- **타입 유틸리티**: 공통 AWS 응답 헬퍼 함수
- **모니터링**: 메트릭 수집 및 알림 통합

이 문서는 AWS Responses 모듈의 현재 구현과 확장 가능성을 포괄적으로 다루며, 시스템 재구성 시 완전한 복원을 위한 가이드라인을 제공합니다.