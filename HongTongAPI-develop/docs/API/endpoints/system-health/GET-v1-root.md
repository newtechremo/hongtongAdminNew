# GET /v1/

## 개요
현장통(HyeonJangTong) API의 기본 헬스체크 및 상태 확인을 위한 공개 API입니다. 시스템이 정상적으로 작동하는지 확인할 수 있으며, 기본적인 API 상태 정보를 제공합니다. 로드 밸런서나 모니터링 시스템에서 서비스 상태를 확인하기 위해 사용할 수 있습니다.

## 기본 정보
- **URL**: `/v1/`
- **Method**: `GET`
- **Authentication**: Not Required (Public API)
- **Content-Type**: `text/plain` or `application/json`

## 요청

### 헤더
```http
Accept: text/plain
```
또는
```http
Accept: application/json
```

### 요청 파라미터
이 API는 별도의 요청 파라미터를 필요로 하지 않습니다.

## 응답

### 성공 응답 (200 OK)
```text
Hello World! Count1
```

### JSON 형태 응답 (Accept: application/json)
```json
{
  "message": "Hello World! Count1",
  "service": "HyeonJangTong API",
  "version": "1.0",
  "status": "healthy",
  "timestamp": "2024-01-15T15:30:00.000Z",
  "redis_connected": true
}
```

### 응답 필드 설명 (JSON 형태)
| 필드 | 타입 | 설명 |
|------|------|------|
| message | string | 환영 메시지 (현재는 고정값) |
| service | string | 서비스 이름 |
| version | string | API 버전 |
| status | string | 서비스 상태 (healthy, unhealthy) |
| timestamp | string | 응답 생성 시간 (ISO 8601) |
| redis_connected | boolean | Redis 연결 상태 |

## 오류 응답

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "서비스가 일시적으로 사용할 수 없습니다.",
  "error": "Service Unavailable",
  "details": {
    "redis_connected": false,
    "database_connected": false
  }
}
```

## 비즈니스 로직

### 1. 헬스 체크 과정
- Redis 연결 상태 확인
- 데이터베이스 연결 상태 확인 (선택사항)
- 시스템 메모리 상태 확인 (선택)

### 2. 현재는 단순 카운트
- 하드코딩된 메시지 카운트 반환 (`parseInt('1', 10)` 사용)
- 향후 동적 카운트나 현재는 1로 고정
- 실제 방문 횟수 등으로 확장 가능

### 3. 응답 형태 결정
- Accept 헤더를 기반으로 응답 형태 결정
- 기본값: `text/plain`
- `application/json` 요청 시 상세 정보 포함

## 시스템 통합점

### 서비스 컴포넌트
- **AppController**: 기본 컨트롤러
- **AppService**: `getHello()` 메소드 제공
- **Redis Client**: 연결 상태 확인용
- **환경 설정**: /루트 경로에 대한 응답

### 성능 기준
- **응답 시간**: 평균 10ms 이하
- **시스템 부하**: 최소한 (헬스 체크용 응답)
- **CPU 사용률**: 5% 이하 권장  
- **메모리 사용**: 최소 사용량

### 모니터링 사용법
- **로드 밸런서**: 서비스 헬스체크용으로 사용
- **APM 도구**: 서비스 생성 모니터링
- **알람 설정**: 기본 서비스 확인
- **자동 재시작**: 서비스 죽음 감지

## 사용 예시

### cURL - 기본 텍스트
```bash
# 기본 텍스트 응답
curl -X GET "https://api.hyeonjangtong.com/v1/"

# 응답: Hello World! Count1
```

### cURL - JSON 응답 요청
```bash
# JSON 응답 요청
curl -X GET \
  "https://api.hyeonjangtong.com/v1/" \
  -H "Accept: application/json"

# 응답: {"message":"Hello World! Count1","service":"HyeonJangTong API",...}
```

### JavaScript/TypeScript
```typescript
interface HealthCheckResponse {
  message: string;
  service: string;
  version: string;
  status: string;
  timestamp: string;
  redis_connected: boolean;
}

async function checkAPIHealth(): Promise<HealthCheckResponse> {
  const response = await fetch('/v1/', {
    method: 'GET',
    headers: {
      'Accept': 'application/json'
    }
  });
  
  if (!response.ok) {
    throw new Error(`Health check failed: ${response.status}`);
  }
  
  return await response.json();
}

// 사용 예시
try {
  const health = await checkAPIHealth();
  console.log(`API 상태: ${health.status}`);
  console.log(`Redis 연결: ${health.redis_connected ? '연결됨' : '연결안됨'}`);
} catch (error) {
  console.error('API 헬스 체크 실패:', error.message);
}
```

### Python
```python
import requests
from typing import Dict, Any

def check_api_health() -> Dict[str, Any]:
    """API 헬스 체크를 수행합니다."""
    try:
        response = requests.get(
            "https://api.hyeonjangtong.com/v1/",
            headers={"Accept": "application/json"},
            timeout=5
        )
        response.raise_for_status()
        
        return response.json()
    
    except requests.exceptions.RequestException as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "redis_connected": False
        }

# 사용 예시
health_status = check_api_health()

if health_status.get("status") == "healthy":
    print("✅ API 서비스 정상")
    print(f"Redis 상태: {'연결됨' if health_status.get('redis_connected') else '연결안됨'}")
else:
    print("❌ API 서비스 문제 발생")
    print(f"오류: {health_status.get('error', '알 수 없는 오류')}")
```

### 로드 밸런서 설정 예시 (Nginx)
```nginx
upstream hyeonjangtong_api {
    server api1.hyeonjangtong.com:3000;
    server api2.hyeonjangtong.com:3000;
    server api3.hyeonjangtong.com:3000;
}

server {
    listen 80;
    server_name api.hyeonjangtong.com;
    
    location /health {
        proxy_pass http://hyeonjangtong_api/v1/;
        proxy_set_header Host $host;
        proxy_connect_timeout 2s;
        proxy_read_timeout 2s;
    }
    
    location / {
        proxy_pass http://hyeonjangtong_api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Kubernetes Liveness/Readiness Probe
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: hyeonjangtong-api
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: api
        image: hyeonjangtong/api:latest
        ports:
        - containerPort: 3000
        livenessProbe:
          httpGet:
            path: /v1/
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /v1/
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 3
```

## 모니터링 및 운영

### 1. 응답 시간 모니터링
- 정상: 10ms 이하
- 경고: 10-50ms
- 위험: 50ms 초과

### 2. 가용성 모니터링
- 목표: 99.9% 가용성
- 연속 실패 3회 이상 운영 알람
- 헬스체크 주기 설정 운영 권장

### 3. 리소스 모니터링
- CPU 사용률 5% 이하 권장
- 메모리 사용 최소화 (헬스체크용)
- Redis 연결 상태 지속 확인

## 보안 고려사항

### 1. 정보 노출 최소화
- 내부 상태 정보 최소화
- 민감한 IP 주소나 인증 정보 제외
- 시스템 세부사항은 관리자만 접근

### 2. DDoS 방어
- Rate limiting 적용 (분당 60회)
- CDN을 통한 캐싱으로 서버 부하 감소
- 서비스 거부 공격 방어

### 3. 정보 수집 방지
- 시스템 버전 정보 노출 최소화
- 서버 지문 정보 숨김
- 에러 정보 상세 노출 시스템

## 성능 최적화

### 1. 캐싱 전략
- 정적 응답 내용 캐싱
- CDN 레벨에서의 캐싱
- 파일 기반 캐싱 설정 (30초)

### 2. 연결 최적화
- Redis 커넥션 풀 최적화
- HTTP Keep-Alive 사용
- 불필요한 연결 최소화

### 3. 응답 최적화
- 압축 사용 (gzip)
- 최소한의 헤더 포함
- 콘텐츠 길이 응답 데이터 최적화

### 운영 이슈

### 1. 일반적인 헬스체크
- Redis 연결 끊어짐 시 대처 방안
- 파일 시스템 접근 오류
- 네트워크 지연 처리

### 2. 장애 대응
- 헬스 체크 실패 시 즉시 API를 차단하지 않음 
- 점진적 시스템 인계
- 서로다른 설정으로 재시작

### 3. 헬스체크 확인
- 장애 인지 후 빠른 헬스체크로 확인
- 네트워크 연결성 확인 
- 모니터링을 통한 헤더 확인

## 문제해결

### 1. 느린 응답 문제 해결
- 네트워크 체크 단계별 점검 (5-30초)
- 최소한의 처리 과정 문제 해결
- 모니터링 도구로 로그 수집 설정

### 2. 로그 수집
- 네트워크 헬스체크 로그 수집 (DEBUG)
- 로그 레벨에서 헬스 체크 세부  정보
- 시스템 리소스는 WARNING 레벨로 노출

### 3. 업데이트 및 유지보수
- 기본 코드 파일 기반 헬스체크 실패 시
- 종속성 기본 코드 배포
- 주기적 검증 및 테스트

## 관련 API
- [GET /v1/status](../system-administration/GET-status-system-list.md) - 시스템 상세 정보
- [GET /v1/status/normal-announcements](../system-administration/GET-status-normal-announcements.md) - 시스템 공지 정보

## 업데이트 내역
- **2024-08-27**: 초기 API 문서 생성
- **2024-08-27**: 모니터링 및 운영 내용 추가

---
*이 문서는 HyeonJangTong API v1.0 기준으로 작성되었습니다.*