# PATCH /v1/admins/referral-codes

⚠️ **Needs Review** - This documentation needs technical review and validation

## 개요

**한국어**: 관리자가 세일즈 매니저의 추천 코드를 수정하는 API입니다. 리모 관리자가 Sales Manager에게 발행된 추천코드의 정보를 업데이트할 때 사용합니다.

**English**: Administrative API for updating referral codes issued to Sales Managers. Used by Remo administrators to modify referral code information.

## 엔드포인트 정보

- **URL**: `/v1/admins/referral-codes`
- **Method**: `PATCH`
- **Controller**: `AdminsReferralCodesController.updateReferralCode`
- **Service**: `ReferralCodesService.updateSalesManagerCodeByAdmin`

## 인증 및 권한

- **인증 방식**: Bearer Token (JWT)
- **필요 권한**: Back Office Admin
- **가드**: `JWTBackOfficeAdminGuard`

```typescript
@UseGuards(JWTBackOfficeAdminGuard)
@ApiBearerAuth('authorization')
```

## Request

### Headers

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Body Parameters

**UpdateReferralCodeBodyDto**:

```typescript
interface UpdateReferralCodeBodyDto {
  // DTO properties - 구체적인 필드는 DTO 파일 확인 필요
  referralCodeUUID?: string;
  // 기타 업데이트 가능한 필드들
}
```

### cURL Example

```bash
curl -X PATCH "https://api.hongtonginc.com/v1/admins/referral-codes" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

## Response

### Success Response (200 OK)

```json
{
  "referralCode": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "code": "ABC123",
    "status": "active",
    "ownerUUID": "660f8400-e29b-41d4-a716-446655440000",
    "issuerUUID": "770g8400-e29b-41d4-a716-446655440000",
    "expiredAt": "2024-12-31T23:59:59.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Response Type

- **Type**: `IssueReferralCodeSuccessResponse`
- **설명**: 수정된 추천코드 정보가 반환됩니다.

### Error Responses

| HTTP Status | Error Type | Description |
|------------|------------|-------------|
| 400 | Bad Request | 잘못된 요청 데이터 |
| 401 | Unauthorized | 유효하지 않은 토큰 |
| 403 | Forbidden | 권한 부족 |
| 408 | Request Timeout | 요청 시간 초과 |
| 429 | Too Many Requests | 요청 횟수 제한 초과 |
| 500 | Internal Server Error | 서버 내부 오류 |
| 503 | Service Unavailable | 일시적 서비스 장애 |

## 비즈니스 로직

### 처리 과정

1. **권한 검증**: Back Office Admin 권한 확인
2. **DTO 변환**: 요청 데이터를 `UpdateReferralCodeDto`로 변환
3. **트랜잭션 처리**: 데이터베이스 트랜잭션 내에서 업데이트 수행
4. **서비스 호출**: `ReferralCodesService.updateSalesManagerCodeByAdmin` 호출
5. **응답 반환**: 수정된 추천코드 정보 반환

### 주요 특징

- **트랜잭션 보장**: `executeQueryWithTransaction`으로 데이터 일관성 보장
- **에러 핸들링**: `getSerializedErrorHandler`로 체계적인 오류 처리
- **Admin 전용**: 백오피스 관리자만 접근 가능

## 사용 사례

### 1. 추천코드 정보 수정
```typescript
// 관리자가 세일즈 매니저의 추천코드 만료일 연장
const updateData = {
  referralCodeUUID: "550e8400-e29b-41d4-a716-446655440000",
  expiredAt: "2025-12-31T23:59:59.000Z"
};
```

### 2. 추천코드 상태 변경
```typescript
// 활성화/비활성화 상태 변경
const updateData = {
  referralCodeUUID: "550e8400-e29b-41d4-a716-446655440000",
  status: "active"
};
```

## 연관 API

- `POST /v1/admins/referral-codes` - 추천코드 발급
- `PATCH /v1/admins/referral-codes/discard/:referralCodeUUID` - 추천코드 폐기
- `PATCH /v1/admins/referral-codes/activate/:referralCodeUUID` - 추천코드 활성화
- `GET /v1/admins/referral-codes/list` - 추천코드 목록 조회

## 기술 구현

```typescript
@Patch()
async updateReferralCode(
  @Body() body: UpdateReferralCodeBodyDto,
  @Req() req: Request,
) {
  const paramsDto = new UpdateReferralCodeDto({
    ...body,
  });
  return await executeQueryWithTransaction(
    this.dataSource,
    async (queryRunner) => {
      const referralCode =
        await this.referralCodesService.updateSalesManagerCodeByAdmin(
          paramsDto,
          queryRunner,
        );
      return { referralCode };
    },
    getSerializedErrorHandler(this.logger),
  );
}
```

## 주의사항

- **관리자 전용**: 일반 사용자는 접근할 수 없습니다
- **트랜잭션**: 모든 업데이트는 트랜잭션으로 처리됩니다
- **유효성 검증**: DTO를 통한 데이터 검증이 수행됩니다
- **감사 로깅**: 모든 변경사항이 로깅됩니다

---

**생성일**: 2024-01-15  
**마지막 수정**: 2024-01-15  
**작성자**: AI Assistant  
**검토 상태**: ⚠️ Needs Review