# PATCH /v1/admins/referral-codes/activate/:referralCodeUUID

⚠️ **Needs Review** - This documentation needs technical review and validation

## 개요

**한국어**: 관리자가 세일즈 매니저의 추천 코드를 활성화하는 API입니다. 폐기된 추천코드를 다시 활성화시켜 사용 가능한 상태로 만들 때 사용합니다.

**English**: Administrative API for activating referral codes for Sales Managers. Used to reactivate discarded referral codes, making them usable again.

## 엔드포인트 정보

- **URL**: `/v1/admins/referral-codes/activate/:referralCodeUUID`
- **Method**: `PATCH`
- **Controller**: `AdminsReferralCodesController.activateReferralCode`
- **Service**: `ReferralCodesService.activateSalesManagerCodeByAdmin`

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

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| referralCodeUUID | string | Yes | 활성화할 추천코드의 UUID |

### cURL Example

```bash
curl -X PATCH "https://api.hongtonginc.com/v1/admins/referral-codes/activate/550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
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
    "activatedAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Response Type

- **Type**: `IssueReferralCodeSuccessResponse`
- **설명**: 황성화된 추천코드 정보가 반환됩니다.

### Error Responses

| HTTP Status | Error Type | Description |
|------------|------------|-------------|
| 400 | Bad Request | 잘못된 UUID 형식 또는 이미 활성화된 코드 |
| 401 | Unauthorized | 유효하지 않은 토큰 |
| 403 | Forbidden | 권한 부족 |
| 404 | Not Found | 존재하지 않는 추천코드 |
| 408 | Request Timeout | 요청 시간 초과 |
| 429 | Too Many Requests | 요청 횟수 제한 초과 |
| 500 | Internal Server Error | 서버 내부 오류 |
| 503 | Service Unavailable | 일시적 서비스 장애 |

## 비즈니스 로직

### 처리 과정

1. **권한 검증**: Back Office Admin 권한 확인
2. **파라미터 검증**: referralCodeUUID 유효성 확인
3. **DTO 변환**: 경로 파라미터를 `DiscardCodeDto`로 변환
4. **트랜잭션 처리**: 데이터베이스 트랜잭션 내에서 활성화 수행
5. **서비스 호출**: `ReferralCodesService.activateSalesManagerCodeByAdmin` 호출
6. **상태 업데이트**: 추천코드 상태를 'active'로 변경
7. **응답 반환**: 활성화된 추천코드 정보 반환

### 활성화 규칙

- **폐기 상태 확인**: 현재 'discarded' 상태인 코드만 활성화 가능
- **유효기간 검증**: 만료되지 않은 코드만 활성화 가능
- **소유권 확인**: 세일즈 매니저에게 할당된 코드만 활성화 가능
- **중복 방지**: 이미 활성화된 코드는 중복 활성화 불가

## 사용 사례

### 1. 실수로 폐기된 코드 복원
```bash
# 관리자가 실수로 폐기한 활성 추천코드를 다시 활성화
curl -X PATCH "https://api.hongtonginc.com/v1/admins/referral-codes/activate/550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

### 2. 계절별 프로모션 코드 재활성화
```bash
# 계절별 캠페인으로 일시 중단된 추천코드를 재활성화
curl -X PATCH "https://api.hongtonginc.com/v1/admins/referral-codes/activate/660f8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

### 3. 세일즈 성과에 따른 코드 복원
```bash
# 성과가 향상된 세일즈 매니저의 코드 재활성화
curl -X PATCH "https://api.hongtonginc.com/v1/admins/referral-codes/activate/770g8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

## 연관 API

- `POST /v1/admins/referral-codes` - 새 추천코드 발급
- `PATCH /v1/admins/referral-codes` - 추천코드 정보 수정
- `PATCH /v1/admins/referral-codes/discard/:referralCodeUUID` - 추천코드 폐기
- `DELETE /v1/admins/referral-codes/discard/:referralCodeUUID` - 추천코드 삭제
- `GET /v1/admins/referral-codes/list` - 추천코드 목록 조회

## 활성화 효과

### 즉시 효과
- **코드 사용 가능**: 세일즈 매니저가 즉시 코드 사용 가능
- **신규 등록 허용**: 시공사 및 현장 신규 등록 허용
- **캠페인 재개**: 관련된 마케팅 캠페인 자동 재개

### 시스템 영향
- **사용량 추적 재개**: 코드 사용 통계 추적 재시작
- **알림 재활성화**: 관련 알림 및 보고서 재활성화
- **권한 복원**: 코드와 연결된 모든 권한 복원

## 기술 구현

```typescript
@Patch('/activate/:referralCodeUUID')
async activateReferralCode(
  @Param() params: DiscardCodeParamsDto,
  @Req() req: Request,
) {
  const paramsDto = new DiscardCodeDto({
    ...params,
  });
  return await executeQueryWithTransaction(
    this.dataSource,
    async (queryRunner) => {
      const referralCode =
        await this.referralCodesService.activateSalesManagerCodeByAdmin(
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

- **관리자 전용**: Back Office Admin만 접근 가능
- **상태 검증**: 폐기된 상태의 코드만 활성화 가능
- **트랜잭션 보장**: 모든 변경사항이 트랜잭션으로 처리
- **감사 로깅**: 모든 활성화 작업이 시스템에 기록
- **알림 발송**: 활성화 시 관련 이해관계자에게 알림 발송

## 모니터링 및 추적

### 로그 항목
- 활성화 요청자 (관리자 정보)
- 활성화된 코드 정보
- 활성화 시각 및 이유
- 관련 세일즈 매니저 정보

### 메트릭
- 일일 코드 활성화 횟수
- 활성화 성공/실패 비율
- 평균 활성화 처리 시간

---

**생성일**: 2024-01-15  
**마지막 수정**: 2024-01-15  
**작성자**: AI Assistant  
**검토 상태**: ⚠️ Needs Review