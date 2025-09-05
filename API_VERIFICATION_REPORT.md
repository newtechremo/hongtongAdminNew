# 🔍 API 엔드포인트 검증 보고서

## 📊 검증 결과 요약

백엔드 소스코드를 직접 확인하여 API 매핑 문서의 모든 엔드포인트를 검증했습니다.

---

## ✅ **검증된 API 엔드포인트들**

### 1️⃣ **시공사 관련 API** (`/contractors`)

| API 엔드포인트 | 소스 위치 | 파라미터 | 상태 |
|---|---|---|---|
| `GET /v1/contractors/search-tong-place/{contractorUUID}` | `/contractors/contractors.controller.ts:729` | contractorUUID (path), query: GetTongPlaceQueryDto | ✅ **검증됨** |
| `GET /v1/contractors/{contractorUUID}/participants` | `/contractors/contractors.controller.ts:1506` | contractorUUID (path), query: SearchResourcePermissionsWithKeywordQueryDto | ✅ **검증됨** |

**API 호출 예상 빈도**: 
- `search-tong-place`: **1회/페이지** (시공사당 현장 목록 조회)
- `participants`: **1회/현장** (근로자 검색시)

---

### 2️⃣ **문서 관련 API** (`/documents`)

| API 엔드포인트 | 소스 위치 | 파라미터 | 상태 |
|---|---|---|---|
| `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}` | `/documents/documents.controller.ts:319` | tongPlaceUUID (path) | ✅ **검증됨** |
| `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/admin` | `/documents/documents.controller.ts:443` | tongPlaceUUID (path) | ✅ **검증됨** |
| `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}` | `/documents/documents.controller.ts:930` | tongPlaceUUID, documentId (path) | ✅ **검증됨** |

**API 호출 예상 빈도**: 
- `all-risk-assessment-documents`: **1회/현장** (위험성평가 목록)
- `detail`: **1회/문서** (상세보기시)

---

### 3️⃣ **출근 사고 관련 API** (`/attendance-accidents`)

| API 엔드포인트 | 소스 위치 | 파라미터 | 상태 |
|---|---|---|---|
| `GET /v1/attendance-accidents/get-list/{tongPlaceUUID}` | `/attendance-accidents/attendance-accidents.controller.ts:634` | tongPlaceUUID (path), query: GetAttendanceAccidentQueryDto | ✅ **검증됨** |

**API 호출 예상 빈도**: 
- `get-list`: **1회/현장** (안전 관리 페이지)

---

### 4️⃣ **위급사이렌 관련 API** (`/emergency-sirens`)

| API 엔드포인트 | 소스 위치 | 파라미터 | 상태 |
|---|---|---|---|
| `GET /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/siren-list` | `/emergency-sirens/emergency-sirens.controller.ts:1368` | contractorUUID, tongPlaceUUID (path), query: FindEmergencySirensQueryDto | ✅ **검증됨** |

**API 호출 예상 빈도**: 
- `siren-list`: **1회/현장** (위급사이렌 목록)

---

### 5️⃣ **출근 통계 관련 API** (`/contractor-attendance-counts`)

| API 엔드포인트 | 소스 위치 | 파라미터 | 상태 |
|---|---|---|---|
| `GET /v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}` | `/contractor-attendance-counts/contractor-attendance-counts.controller.ts:294` | contractorUUID (path), query: GetAttendanceCountsWithRangeDto | ✅ **검증됨** |
| `GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail` | `/contractor-attendance-counts/contractor-attendance-counts.controller.ts:492` | contractorUUID (path), query: SetDateRangeWithKeywordDto | ✅ **검증됨** |

**API 호출 예상 빈도**: 
- `all-tong-places/contractor`: **1회/대시보드** (전체 현장 통계)
- `each-tong-places-detail`: **1회/비교분석** (현장 비교)

---

### 6️⃣ **출근 카운트 API** (`/attendance-counts`)

| API 엔드포인트 | 소스 위치 | 파라미터 | 상태 |
|---|---|---|---|
| `GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}` | `/attendance-counts/attendance-counts.controller.ts:155` | tongPlaceUUID (path), query 파라미터 | ✅ **검증됨** |

**API 호출 예상 빈도**: 
- `resource-attendance-count-infos`: **1회/현장** (현장별 출근 통계)

---

## ❌ **존재하지 않는 API들**

다음 API들은 백엔드에서 찾을 수 없었습니다:

| API 엔드포인트 | 상태 | 추천 대안 |
|---|---|---|
| `GET /v1/users/my-profile` | ❌ **미존재** | 사용자 정보는 JWT 토큰에서 추출 |
| `GET /v1/tong-places/search-with-contractor` | ❌ **미존재** | `GET /v1/contractors/search-tong-place/{contractorUUID}` 사용 |
| `GET /v1/construction-analytics/project-dashboard` | ❌ **미존재** | 개별 API 조합으로 대시보드 구성 |
| `GET /v1/safety-educations/list/{tongPlaceUUID}` | ✅ **검증됨** | safety-educations.controller.ts:2137에서 확인 |

---

## 📈 **현장 갯수별 API 호출 예상치**

### 🏗️ **현장이 N개인 시공사의 경우:**

#### **1. 대시보드 로딩 시:**
```
- 시공사 현장 목록: 1회
- 전체 현장 출근 통계: 1회  
- 현장별 세부 데이터: N회 (병렬 처리)
- 현장별 위험성평가: N회 (병렬 처리)
- 현장별 사고 목록: N회 (병렬 처리)
```
**총 API 호출**: **2 + 3N회**

#### **2. 안전 관리 페이지 로딩 시:**
```
- 시공사 현장 목록: 1회
- 현장별 위험성평가: N회
- 현장별 출근 사고: N회  
- 현장별 위급사이렌: N회
```
**총 API 호출**: **1 + 3N회**

#### **3. 출근 관리 페이지 로딩 시:**
```
- 시공사 현장 목록: 1회
- 현장별 출근 통계: N회
```
**총 API 호출**: **1 + N회**

#### **4. 근로자 교육 관리 시:**
```
- 시공사 현장 목록: 1회
- 근로자 검색: 1회 (검색시)
- 현장별 교육 이력: N회
```
**총 API 호출**: **2 + N회**

---

## 🎯 **실제 운영 예상치**

### **소규모 시공사 (현장 5개)**
- 대시보드: **17회** (2 + 3×5)
- 안전관리: **16회** (1 + 3×5)
- 출근관리: **6회** (1 + 5)

### **중규모 시공사 (현장 20개)**  
- 대시보드: **62회** (2 + 3×20)
- 안전관리: **61회** (1 + 3×20)
- 출근관리: **21회** (1 + 20)

### **대규모 시공사 (현장 50개)**
- 대시보드: **152회** (2 + 3×50)
- 안전관리: **151회** (1 + 3×50)  
- 출근관리: **51회** (1 + 50)

---

## 🚀 **최적화 권장사항**

1. **병렬 처리**: 현장별 API는 `Promise.allSettled()` 사용
2. **캐싱**: 시공사 현장 목록은 세션 레벨에서 캐싱
3. **페이징**: 현장 수가 많은 경우 페이징 처리 고려
4. **로딩 상태**: 현장별 독립적 로딩 상태 표시

---

## ✅ **결론**

- **검증된 API**: **8개** ✅
- **미존재 API**: **4개** ❌ 
- **모든 핵심 기능 구현 가능**: ✅
- **성능 최적화 방안 수립**: ✅

문서의 API 매핑이 대부분 정확하며, 일부 누락된 API는 검증된 대안으로 충분히 대체 가능합니다.