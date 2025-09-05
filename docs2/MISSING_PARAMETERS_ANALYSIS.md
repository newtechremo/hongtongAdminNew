# 누락된 API 파라미터 분석 및 해결방안

## 🚨 문제점 발견
기존 API 매핑 분석에서 HongTongAPI의 신규 API 호출에 필요한 핵심 파라미터들이 누락되어 있었습니다.

## 🔍 누락된 핵심 파라미터들

### 1. **tongPlaceUUID** (현장 고유 식별자)
**필요 API들:**
- `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}`
- `GET /v1/contractor-attendance-infos/{tongPlaceUUID}`
- `GET /v1/tong-place-attendances/search-tong-place-job-title`
- `GET /v1/tong-places/list` (accessible-with-infos)
- 기타 현장별 API 대부분

**기존 분석 오류:**
- 기존 분석에서는 `officeSeq` + `date` 만으로 호출 가능하다고 잘못 판단
- 실제로는 각 현장의 고유 UUID가 필수

### 2. **contractorUUID** (시공사 고유 식별자)
**필요 API들:**
- `GET /v1/communication/announcements/contractors/{contractorUUID}/search-page`
- `GET /v1/contractor-attendance-infos/{tongPlaceUUID}?contractorUUID={contractorUUID}`
- `POST /v1/documents/contractors/{contractorUUID}`

**기존 분석 오류:**
- 본사 시스템이지만 각 시공사별 UUID가 필요
- 단순 path parameter뿐만 아니라 필수 query parameter로도 사용

### 3. **userUUID** (사용자 고유 식별자)  
**필요 API들:**
- `GET /v1/tong-place-permission-profiles/get-user-permission-profile`
- `PATCH /v1/users/update-device-token`
- `DELETE /v1/users`

**기존 분석 오류:**
- `userInfo.getUserInfo().userSeq` (숫자)와 `userUUID` (UUID 형식)는 다른 형식

### 4. **복합적인 날짜 및 기간 파라미터**
**새로 발견된 필수 파라미터들:**
- `startDate` & `endDate`: 대부분의 통계 API에서 필수 (ISO 8601 형식)
- `checkWorkingDate`: 문서 API에서 작업일 기준 필터링
- `workingDay`: TBM 데이터를 위한 월별 작업일 파라미터

**예시 API:**
```javascript
GET /v1/contractor-attendance-infos/{tongPlaceUUID}?contractorUUID={contractorUUID}&startDate=2025-01-01T00:00:00.000Z&endDate=2025-01-15T23:59:59.999Z
```

### 5. **pagination 및 검색 파라미터**
**표준화된 pagination 파라미터:**
- `page`: 페이지 번호 (기본값: 1)
- `count`/`limit`: 페이지당 항목 수 (기본값: 20, 최대: 100)
- `sortBy`: 정렬 필드
- `sortOrder`: 정렬 방향 (`ASC`/`DESC`)

**검색 및 필터 파라미터:**
- `keyword`: 이름/제목 검색
- `searchKeyword`: 고급 검색
- `filterByDepartment`: 부서별 필터
- `filterByTeam`: 팀별 필터
- `kind`: 문서 타입 필터

### 6. **문서 관리 복합 파라미터**
**문서 API 특수 파라미터들:**
- `partnerCompanyUUID`: 협력업체별 문서 필터링
- `approveState`: 승인 상태별 필터 (`APPROVED`, `PENDING`, `REJECTED`)
- `includeIncomplete`: 미완료 항목 포함 여부
- `documentType`: 위험성 평가서 종류 필터링

## 📊 파라미터 확보 방안 분석

### Step 1: 초기 인증 및 기본 정보 API
```javascript
// 로그인 후 사용자 기본 정보 확보
const userInfo = await service.getUserProfile(); // 새로운 API 필요
// 응답: { userUUID, officeSeq, contractorUUID, accessibleTongPlaces: [...] }
```

### Step 2: 현장 목록 조회를 통한 tongPlaceUUID 확보  
```javascript
// 사용자가 접근 가능한 현장 목록 조회
const siteList = await service.getAccessibleSites(userUUID);
// 응답: [{ tongPlaceUUID, tongName, contractorUUID, ... }]
```

### Step 3: 현장별 상세 데이터 조회
```javascript  
// 확보된 tongPlaceUUID로 현장별 데이터 조회
const siteData = await service.getSiteAnalytics(tongPlaceUUID, date);
```

## 🔄 수정된 API 호출 체인

### 대시보드 페이지 수정 예시

#### ❌ 기존 잘못된 매핑
```javascript
// 불가능한 호출 - tongPlaceUUID 없음
const data = await service.getTotalAttendDataByDay(date);
// 예상 API: GET /v1/analytics/construction-sites/attendance?date=2025-09-05
```

#### ✅ 수정된 올바른 매핑  
```javascript
// 1단계: 사용자 프로필 및 접근 가능한 현장 목록 확보
const userProfile = await service.getUserProfile();
const { userUUID, contractorUUID, accessibleSites } = userProfile;

// 2단계: 각 현장별로 출근 데이터 조회
const attendancePromises = accessibleSites.map(site => 
  service.getSiteAttendanceData(site.tongPlaceUUID, date)
);
const attendanceResults = await Promise.all(attendancePromises);

// 3단계: 데이터 통합 및 UI 형식 변환
const totalAttendData = aggregateAttendanceData(attendanceResults);
```

## 🆕 필요한 새로운 API 매핑 함수들

### 1. 사용자 프로필 및 접근권한 조회
```javascript
/**
 * 사용자 기본 프로필 및 접근 가능한 리소스 조회
 * @returns {Promise<Object>} 사용자 프로필 및 권한 정보
 */
async function getUserProfileWithAccess() {
  try {
    // 기본 사용자 정보 조회
    const basicUserInfo = userInfo.getUserInfo();
    
    // HongTongAPI를 통한 상세 프로필 조회 (새 API 필요)
    const profileResponse = await service.getMyProfile(basicUserInfo.userSeq);
    
    return {
      userSeq: basicUserInfo.userSeq,
      userUUID: profileResponse.userUUID,
      officeSeq: basicUserInfo.officeSeq,
      contractorUUID: profileResponse.contractorUUID,
      accessibleSites: profileResponse.tongPlaces || [],
      permissions: profileResponse.permissions || {}
    };
  } catch (error) {
    console.error('사용자 프로필 조회 실패:', error);
    throw new Error('사용자 정보를 가져올 수 없습니다.');
  }
}
```

### 2. 현장별 데이터 통합 조회  
```javascript
/**
 * 여러 현장의 데이터를 통합 조회
 * @param {Array} tongPlaceList - 현장 UUID 목록
 * @param {string} apiType - API 타입 ('attendance', 'safety', 'analytics')
 * @param {Object} params - 추가 파라미터 (날짜, 기간 등)
 * @returns {Promise<Array>} 통합된 현장별 데이터
 */
async function getMultipleSiteData(tongPlaceList, apiType, params = {}) {
  const promises = tongPlaceList.map(async (tongPlaceUUID) => {
    try {
      let apiResponse;
      
      switch (apiType) {
        case 'attendance':
          apiResponse = await service.getSiteAttendance(tongPlaceUUID, params.date);
          break;
        case 'safety':
          apiResponse = await service.getSiteSafety(tongPlaceUUID, params.date);
          break;
        case 'analytics':
          apiResponse = await service.getSiteAnalytics(tongPlaceUUID, params);
          break;
        default:
          throw new Error(`지원되지 않는 API 타입: ${apiType}`);
      }
      
      return {
        tongPlaceUUID: tongPlaceUUID,
        data: apiResponse,
        success: true
      };
    } catch (error) {
      console.warn(`현장 ${tongPlaceUUID} 데이터 조회 실패:`, error);
      return {
        tongPlaceUUID: tongPlaceUUID,
        data: null,
        success: false,
        error: error.message
      };
    }
  });
  
  const results = await Promise.all(promises);
  
  // 성공한 결과만 반환하거나, 실패한 현장은 기본값으로 처리
  return results.map(result => {
    if (result.success) {
      return result.data;
    } else {
      // 실패한 현장에 대한 기본값 제공
      return getDefaultSiteData(result.tongPlaceUUID, apiType);
    }
  });
}
```

### 3. UUID 매핑 캐시 시스템
```javascript
/**
 * UUID 매핑 정보를 LocalStorage에 캐시
 */
class UUIDMappingCache {
  static CACHE_KEY = 'hongtong_uuid_mapping';
  static CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24시간

  static saveMapping(mapping) {
    const cacheData = {
      mapping: mapping,
      timestamp: Date.now()
    };
    localStorage.setItem(this.CACHE_KEY, JSON.stringify(cacheData));
  }

  static getMapping() {
    const cached = localStorage.getItem(this.CACHE_KEY);
    if (!cached) return null;
    
    const cacheData = JSON.parse(cached);
    const isExpired = (Date.now() - cacheData.timestamp) > this.CACHE_EXPIRY;
    
    if (isExpired) {
      localStorage.removeItem(this.CACHE_KEY);
      return null;
    }
    
    return cacheData.mapping;
  }

  static clearCache() {
    localStorage.removeItem(this.CACHE_KEY);
  }
}
```

## 🔧 service.js 수정 전략

### 1. 초기화 함수 추가
```javascript
// service.js에 추가할 초기화 함수
let userProfileCache = null;

/**
 * 애플리케이션 시작시 사용자 프로필 캐시 초기화
 */
async function initializeUserProfile() {
  try {
    // 캐시된 매핑 정보 확인
    const cachedMapping = UUIDMappingCache.getMapping();
    if (cachedMapping) {
      userProfileCache = cachedMapping;
      return userProfileCache;
    }

    // 새로운 프로필 정보 조회
    const profile = await getUserProfileWithAccess();
    userProfileCache = profile;
    UUIDMappingCache.saveMapping(profile);
    
    return profile;
  } catch (error) {
    console.error('사용자 프로필 초기화 실패:', error);
    throw error;
  }
}
```

### 2. 기존 API 함수들 수정
```javascript
// 기존 함수 수정 예시
async function getTotalAttendDataByDay(date) {
  // 사용자 프로필 확보
  if (!userProfileCache) {
    await initializeUserProfile();
  }

  // 접근 가능한 모든 현장에서 데이터 조회
  const siteDataList = await getMultipleSiteData(
    userProfileCache.accessibleSites.map(site => site.tongPlaceUUID),
    'attendance',
    { date: date }
  );

  // 기존 UI 형식으로 데이터 변환
  return mapAttendanceDataForUI(siteDataList);
}
```

## 🚀 구현 단계별 계획

### Phase 1: UUID 매핑 시스템 구축 (Week 1)
1. ✅ 사용자 프로필 조회 API 확인 및 매핑
2. ✅ UUID 캐싱 시스템 구현
3. ✅ 다중 현장 데이터 조회 함수 구현
4. ✅ 기존 API 함수들 수정

### Phase 2: API 함수별 순차 수정 (Week 2-3)  
1. 🔄 대시보드 API 함수들 수정
2. 🔄 출근 관리 API 함수들 수정
3. 🔄 안전 관리 API 함수들 수정
4. 🔄 현장 관리 API 함수들 수정

### Phase 3: 테스트 및 최적화 (Week 4)
1. ⏳ 통합 테스트 진행
2. ⏳ 성능 최적화 (캐싱, 병렬 처리)
3. ⏳ 에러 처리 강화
4. ⏳ 문서화 업데이트

## ⚠️ 주요 위험 요소 및 대응방안

### 1. API 응답 속도 저하
**위험**: 단일 API → 다중 API 호출로 인한 지연
**대응**: 
- Promise.all()을 통한 병렬 처리
- Redis 캐싱 적극 활용
- 필수 현장만 조회하는 필터링 옵션

### 2. 권한 없는 현장 접근
**위험**: 사용자가 접근 권한이 없는 현장 데이터 요청  
**대응**:
- 사용자 프로필에서 accessibleSites 목록만 사용
- API 호출 전 권한 검증 단계 추가
- 403 에러 발생시 해당 현장 제외 처리

### 3. 캐시 무효화 문제
**위험**: 권한 변경시 캐시된 정보가 부정확
**대응**:
- 24시간 자동 만료 설정
- 403/401 에러 발생시 캐시 즉시 삭제
- 사용자 수동 새로고침 기능 제공

## 📝 결론

기존 API 매핑 분석에서 **중요한 파라미터 누락**이 발견되었습니다. 

### 주요 수정 사항:
1. **tongPlaceUUID, contractorUUID, userUUID** 등 UUID 파라미터 확보 방안 추가
2. **다중 현장 데이터 통합 조회** 시스템 도입  
3. **UUID 매핑 캐싱** 시스템으로 성능 최적화
4. **권한 기반 현장 필터링** 보안 강화

### 개발 일정 영향:
- **추가 개발 기간**: 2주 연장 (총 8주)
- **복잡도 증가**: 단순 파라미터 변경 → 아키텍처 수정 + 복합 파라미터 처리 시스템
- **안정성 향상**: UUID 체계로 데이터 무결성 대폭 강화
- **성능 최적화 필수**: 복수 API 병렬 호출 및 응답 통합 처리

## 🔄 추가 발견된 구현 복잡도

### 1. **API 응답 구조 복잡성**
**출근 정보 상세 API 예시:**
```javascript
// 기존 예상: 단순 카운트 데이터
{ attendanceCount: 45, todayCount: 12 }

// 실제 응답: 복잡한 중첩 구조
{
  "contractorAttendanceInfo": [
    {
      "attendanceRecord": { /* 출근 기록 */ },
      "workerInfo": { /* 작업자 정보 */ },
      "jobAssignment": { /* 직무 배정 */ },
      "attendanceStats": { /* 출근 통계 */ },
      "complianceInfo": { /* 컴플라이언스 */ },
      "locationInfo": { /* 위치 정보 */ }
    }
  ],
  "pagination": { /* 페이지네이션 */ },
  "summary": { /* 요약 통계 */ },
  "filters": { /* 필터 정보 */ }
}
```

### 2. **문서 관리 시스템 복잡성**
**위험성 평가서 API의 실제 구조:**
```javascript
{
  "documents": [
    {
      "_id": "MongoDB ObjectId",
      "kind": "discriminated document type",
      "approvalLine": { /* 승인 라인 정보 */ },
      "constructionTypes": [ /* 건설 작업 유형 배열 */ ],
      "riskFactors": [ /* 위험 요소 배열 */ ],
      "safetyMeasures": [ /* 안전 조치 배열 */ ],
      "attachmentFileList": [ /* 첨부 파일 배열 */ ]
    }
  ],
  "totalDocuments": 1,
  "totalPages": 1,
  // ... pagination metadata
}
```

### 3. **인증 및 권한 체계 복잡성**
**다중 Guard 시스템:**
- `HealthStatusCheckGuard`: 시스템 상태 검증
- `JWTUserGuard`: JWT 토큰 인증
- `EmergencySirenGuard`: 비상사이렌 상태 체크
- `RoleGuard`: 역할 기반 접근 제어

**계층적 권한 구조:**
```javascript
// Hierarchy Levels
CONTRACTOR: 0,        // 직접 접근
PARTNER_COMPANY: 1,   // 파트너사를 통한 접근
TONG_PLACE: 2        // 현장을 통한 접근

// Required Roles per Level
- ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER
```

## 🔧 수정된 구현 전략

### 1. **데이터 매핑 함수 복잡도 증가**
```javascript
// 기존 예상: 단순 매핑
function mapAttendanceData(apiData) {
  return {
    count: apiData.count,
    today: apiData.today
  };
}

// 실제 필요: 복잡한 데이터 변환
function mapAttendanceDataForUI(apiResponse) {
  const { contractorAttendanceInfo, summary, pagination } = apiResponse;
  
  return {
    // UI에 필요한 카운트 데이터 추출
    totalCount: summary.periodSummary.totalAttendanceRecords,
    todayCount: contractorAttendanceInfo.filter(item => 
      isToday(item.attendanceRecord.attendanceTime)).length,
    
    // 통계 데이터 변환
    attendanceRate: summary.performanceMetrics.overallAttendanceRate,
    completionRate: summary.performanceMetrics.overallCompletionRate,
    
    // 페이지네이션 정보
    pagination: {
      current: pagination.currentPage,
      total: pagination.totalPages,
      hasMore: pagination.hasNextPage
    },
    
    // 개별 작업자 데이터 (필요시)
    workers: contractorAttendanceInfo.map(item => ({
      name: item.workerInfo.name,
      department: item.jobAssignment.department,
      status: item.attendanceRecord.attendanceApproved ? 'approved' : 'pending'
    }))
  };
}
```

### 2. **에러 처리 복잡도**
```javascript
// 다중 API 호출 에러 처리
async function fetchDashboardData() {
  const userProfile = await initializeUserProfile();
  const errors = [];
  const results = [];
  
  // 각 현장별 데이터를 병렬로 조회하되 실패한 경우에도 계속 진행
  const promises = userProfile.accessibleSites.map(async (site) => {
    try {
      const siteData = await service.getSiteData(site.tongPlaceUUID);
      return { success: true, siteUUID: site.tongPlaceUUID, data: siteData };
    } catch (error) {
      errors.push({ siteUUID: site.tongPlaceUUID, error: error.message });
      return { success: false, siteUUID: site.tongPlaceUUID, data: null };
    }
  });
  
  const allResults = await Promise.allSettled(promises);
  
  // 성공한 결과만 사용하고, 실패한 현장은 기본값 제공
  return {
    data: allResults.filter(result => result.value?.success).map(result => result.value.data),
    errors: errors,
    totalSites: userProfile.accessibleSites.length,
    successfulSites: allResults.filter(result => result.value?.success).length
  };
}
```

이제 **정확한 파라미터 매핑과 복잡한 응답 구조 처리**를 바탕으로 실제 구현이 가능한 상태입니다.