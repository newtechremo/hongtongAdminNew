# 대시보드 페이지 API 매핑 분석

## 📋 개요
본 문서는 hongtongAdmin 대시보드 페이지(`dashboard.js`)의 HongTongAPI-develop 백엔드 API 매핑을 위한 상세 분석입니다.

## 🎯 대시보드 주요 기능
- **실시간 출근 현황 모니터링**: 현장별, 기간별 출근 데이터
- **종합 데이터 대시보드**: 주간/월간 트렌드 분석
- **현장별 상세 테이블**: 출근, 안전, 진행률 통계
- **Excel 내보내기**: 대시보드 데이터 다운로드

## 📊 현재 API 호출 분석

### 1. 일별 데이터 (Day View)
```javascript
// 기존 service.js 호출
const attendData = await service.getTotalAttendDataByDay(this.getDay());
const totalData = await service.getTotalDataByDay(this.getDay());  
const tableData = await service.getTotalTableDataByDay(this.getDay());
```

### 2. 주간 데이터 (Week View)
```javascript
// 기존 service.js 호출
const attendData = await service.getTotalAttendDataByWeek(startDate, endDate);
const totalData = await service.getTotalDataByWeek(startDate, endDate);
const tableData = await service.getTotalTableDataByWeek(startDate, endDate);
```

### 3. 월간 데이터 (Month View)
```javascript
// 기존 service.js 호출  
const attendData = await service.getTotalAttendDataByMonth(startDate, endDate);
const totalData = await service.getTotalDataByMonth(startDate, endDate);
const tableData = await service.getTotalTableDataByMonth(startDate, endDate);
```

## 🔗 HongTongAPI-develop 매핑 (복합 파라미터 구조)

### ⚠️ 복잡도 대폭 증가 - 다중 현장 통합 처리 필요

시공사 본사는 여러 현장을 관리하므로, 각 현장별로 개별 API를 호출하고 통합해야 합니다.

### API 의존성 체인 분석 (수정됨)

#### 1️⃣ 출근 데이터 API (`getTotalAttendDataByDay`)

**❌ 기존 잘못된 예상**:
```javascript
// 불가능한 단순 API 호출
const data = await service.getTotalAttendDataByDay(date);
```

**✅ 실제 필요한 복합 API 체인**:
```javascript
// 1단계: 사용자 프로필 및 관리 현장 목록 확보
const userProfile = await service.getUserProfile();
// 응답: { userUUID, contractorUUID, accessibleSites: [tongPlaceUUID들] }

// 2단계: 시공사의 모든 현장 출근 통계 데이터 한번에 조회 (타임존 처리 필수)
const allSitesAttendanceCounts = await service.getAllTongPlacesContractorAttendanceCounts(
  userProfile.contractorUUID, 
  {
    // 🔥 현장별 타임존을 고려하여 UTC로 변환 후 전송
    startDate: await convertDateWithSiteTimezones(date, 'startOf', userProfile.accessibleSites),
    endDate: await convertDateWithSiteTimezones(date, 'endOf', userProfile.accessibleSites),
    page: 1,  // 선택적 페이지네이션
    size: 100 // 선택적 페이지 사이즈
  }
);

// API 응답 구조 (공식 문서 확인):
// {
//   contractorAttendanceCount: ContractorAttendanceCountResponse[],
//   count: number
// }

// 3단계: UI 형식으로 데이터 변환 (단일 API 응답 처리)
const dashboardData = transformAllSitesAttendanceData(allSitesAttendanceCounts);
```

**실제 HongTongAPI 엔드포인트** (공식 API 문서 확인됨):
- 🎯 **`GET /v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}`**
- **Controller Method**: `getOnlyContractorAttendanceCountsWithRange`

**필수 파라미터** (공식 문서):
- **Path Parameter**: `contractorUUID` (String, UUID v4 format)
- **Query Parameters**: `startDate`, `endDate` (String, ISO 8601 UTC-0 format)

**선택 파라미터** (PageNation 상속):
- `page` (number): 페이지 번호
- `size` (number): 페이지당 항목 수

**파라미터 의존성**:
- ✅ `contractorUUID`: 사용자 정보에서 직접 확보
- 🔥 `startDate`/`endDate`: 현장별 타임존을 고려한 UTC 변환 후 전송 (타임존 처리 필수)
- ✅ `page`, `size`: 기본값 설정 가능
- ✅ **tongPlaceUUID 불필요**: all-tong-places이므로 시공사의 모든 현장을 한번에 조회!

**Authentication**: Bearer Token (JWT) 필수
**Required Permissions**: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER

#### 2️⃣ 현장 목록 및 기본 정보 API (`getTotalDataByDay`)

**실제 필요한 복합 API 체인**:
```javascript
// 시공사의 관리 현장 목록 조회
const contractorSites = await service.getContractorTongPlaces(contractorUUID, {
  includeInactive: false,
  includeTimezone: true, // 타임존 정보 포함
  page: 1,
  count: 100,
  sortBy: 'name',
  sortOrder: 'ASC'
});
// API: GET /v1/contractors/search-tong-place/{contractorUUID}
// 응답: { data: { tongPlaces: [{ uuid, name, timeZoneLocale, ... }] } }
```

**실제 HongTongAPI 엔드포인트**:
- 🎯 **`GET /v1/contractors/search-tong-place/{contractorUUID}`**
- **경로 파라미터**: contractorUUID (시공사 UUID)
- **응답**: 시공사 관리 현장 목록 (타임존 정보 포함)

**파라미터 의존성**:
- ❌ `contractorUUID`: 사용자 정보에서 시공사 UUID 추출 필요
- ✅ **권한 필터링**: 사용자가 접근 가능한 현장만 자동 필터링

#### 3️⃣ 테이블 데이터 API (`getTotalTableDataByDay`)

**실제 필요한 복합 API 체인**:
```javascript
// 출근 데이터 + 현장 정보를 조합하여 테이블 데이터 생성
const tableData = successfulResults.map((siteAttendance, index) => ({
  // 현장 기본 정보 (sitesInfo에서)
  siteInfo: sitesInfo[index].tongPlace,
  
  // 출근 통계 (출근 API에서 집계)
  attendanceStats: {
    totalWorkers: siteAttendance.summary.periodSummary.totalWorkers,
    presentWorkers: siteAttendance.summary.periodSummary.activeWorkersInPeriod,
    attendanceRate: siteAttendance.summary.performanceMetrics.overallAttendanceRate
  },
  
  // 안전 정보는 별도 API 필요
  safetyInfo: await service.getSiteSafetyData(site.tongPlaceUUID)
}));
```

**관련 HongTongAPI 엔드포인트들**:
- 🎯 **출근 데이터**: `GET /v1/contractor-attendance-infos/{tongPlaceUUID}` (위에서 이미 조회)
- 🎯 **현장 정보**: `GET /v1/tong-places/accessible-with-infos` (위에서 이미 조회)  
- 🎯 **안전 데이터**: `GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}`
- 🎯 **문서 상태**: 각 현장별 문서 관리 API들

## 🛠 JavaScript 매핑 함수

### 1. 복합 출근 데이터 매핑 함수 (실제 구조)
```javascript
/**
 * HongTongAPI 복합 출근 데이터를 대시보드 UI 형식으로 변환
 * @param {Array} multiSiteResponses - 다중 현장 API 응답 배열
 * @param {Array} sitesInfo - 현장 기본 정보 배열  
 * @returns {Array} 대시보드 차트용 데이터 배열
 */
function mapAttendanceDataForDashboard(multiSiteResponses, sitesInfo) {
  // 실제 HongTongAPI 응답 구조
  // multiSiteResponses[0] = {
  //   contractorAttendanceInfo: [{ attendanceRecord, workerInfo, jobAssignment, attendanceStats, ... }],
  //   pagination: { currentPage, totalPages, ... },
  //   summary: { periodSummary, performanceMetrics, complianceMetrics }
  // }
  
  if (!Array.isArray(multiSiteResponses) || !Array.isArray(sitesInfo)) {
    return [];
  }
  
  return multiSiteResponses.map((siteResponse, index) => {
    const siteInfo = sitesInfo[index]?.tongPlace || {};
    const summary = siteResponse?.summary || {};
    const periodSummary = summary.periodSummary || {};
    const performanceMetrics = summary.performanceMetrics || {};
    
    // 개별 출근 기록에서 당일 출근자 수 계산
    const attendanceRecords = siteResponse?.contractorAttendanceInfo || [];
    const todayAttendance = attendanceRecords.filter(record => {
      const recordDate = new Date(record.attendanceRecord.attendanceTime).toDateString();
      const today = new Date().toDateString();
      return recordDate === today;
    });
    
    const totalWorkers = periodSummary.totalWorkers || 0;
    const presentWorkers = todayAttendance.length;
    const absentWorkers = totalWorkers - presentWorkers;
    
    return {
      // 현장 기본 정보
      siteName: siteInfo.name || '현장명 없음',
      siteId: siteInfo.uuid || `site_${index}`,
      siteLocation: siteInfo.address || '위치 정보 없음',
      
      // 출근 통계 데이터
      attendTotal: presentWorkers,
      absentTotal: Math.max(0, absentWorkers),
      totalWorkers: totalWorkers,
      attendanceRate: totalWorkers > 0 
        ? ((presentWorkers / totalWorkers) * 100).toFixed(1) 
        : '0.0',
      
      // 성과 지표
      onTimeRate: (performanceMetrics.overallOnTimeRate * 100).toFixed(1) || '0.0',
      completionRate: (performanceMetrics.overallCompletionRate * 100).toFixed(1) || '0.0',
      avgWorkHours: performanceMetrics.averageWorkHours?.toFixed(1) || '0.0',
      
      // Highcharts용 데이터 포맷
      chartData: {
        name: siteInfo.name || '현장명 없음',
        y: presentWorkers,
        total: totalWorkers,
        color: presentWorkers > (totalWorkers * 0.8) ? '#28a745' : 
               presentWorkers > (totalWorkers * 0.6) ? '#ffc107' : '#dc3545',
        // 추가 정보 (툴팁용)
        attendance: presentWorkers,
        absent: absentWorkers,
        rate: totalWorkers > 0 ? ((presentWorkers / totalWorkers) * 100).toFixed(1) : 0
      }
    };
  });
}
```

### 2. 종합 트렌드 데이터 매핑 함수
```javascript
/**
 * HongTongAPI 종합 데이터를 대시보드 트렌드 차트용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Object} 트렌드 차트 데이터 객체
 */
function mapTotalDataForDashboard(apiResponse) {
  // HongTongAPI 응답 구조 (예상)
  // { trend: [{ date, totalAttendance, safetyScore, progressRate }], summary: {...} }
  
  if (!apiResponse?.trend || !Array.isArray(apiResponse.trend)) {
    return {
      dates: [],
      attendanceData: [],
      safetyData: [],
      progressData: []
    };
  }
  
  return {
    // 날짜 라벨 (Highcharts X축)
    dates: apiResponse.trend.map(item => 
      new Date(item.date).toLocaleDateString('ko-KR', {
        month: 'numeric',
        day: 'numeric'
      })
    ),
    
    // 출근 현황 시계열 데이터
    attendanceData: apiResponse.trend.map(item => ({
      x: new Date(item.date).getTime(),
      y: item.totalAttendance || 0,
      name: `출근: ${item.totalAttendance}명`
    })),
    
    // 안전 점수 시계열 데이터  
    safetyData: apiResponse.trend.map(item => ({
      x: new Date(item.date).getTime(),
      y: item.safetyScore || 0,
      name: `안전점수: ${item.safetyScore}점`
    })),
    
    // 진행률 시계열 데이터
    progressData: apiResponse.trend.map(item => ({
      x: new Date(item.date).getTime(), 
      y: item.progressRate || 0,
      name: `진행률: ${item.progressRate}%`
    })),
    
    // 요약 정보
    summary: {
      totalSites: apiResponse.summary?.totalSites || 0,
      avgAttendanceRate: apiResponse.summary?.avgAttendanceRate || 0,
      avgSafetyScore: apiResponse.summary?.avgSafetyScore || 0,
      overallProgress: apiResponse.summary?.overallProgress || 0
    }
  };
}
```

### 3. 테이블 데이터 매핑 함수
```javascript
/**
 * HongTongAPI 테이블 데이터를 대시보드 테이블 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 테이블 행 데이터 배열
 */
function mapTableDataForDashboard(apiResponse) {
  // HongTongAPI 응답 구조 (예상)
  // { tableData: [{ siteInfo, attendance, safety, progress, documents }] }
  
  if (!apiResponse?.tableData || !Array.isArray(apiResponse.tableData)) {
    return [];
  }
  
  return apiResponse.tableData.map((row, index) => ({
    // 테이블 행 식별자
    id: row.siteInfo?.siteId || index,
    
    // 현장 정보
    siteName: row.siteInfo?.siteName || '현장명 없음',
    siteManager: row.siteInfo?.managerName || '담당자 없음',
    siteLocation: row.siteInfo?.location || '위치 정보 없음',
    
    // 출근 관련 데이터
    totalWorkers: row.attendance?.totalWorkers || 0,
    presentWorkers: row.attendance?.presentWorkers || 0,
    absentWorkers: row.attendance?.absentWorkers || 0,
    attendanceRate: row.attendance?.attendanceRate || 0,
    lateWorkers: row.attendance?.lateWorkers || 0,
    
    // 안전 관련 데이터
    safetyScore: row.safety?.overallScore || 0,
    riskAssessments: row.safety?.riskAssessmentCount || 0,
    safetyEducation: row.safety?.educationCompletionRate || 0,
    accidents: row.safety?.accidentCount || 0,
    
    // 진행 관련 데이터  
    progressRate: row.progress?.overallProgress || 0,
    completedTasks: row.progress?.completedTasks || 0,
    remainingTasks: row.progress?.remainingTasks || 0,
    
    // 문서 관리
    documentsTotal: row.documents?.totalCount || 0,
    documentsCompleted: row.documents?.completedCount || 0,
    documentsPending: row.documents?.pendingCount || 0,
    
    // Excel 내보내기용 추가 데이터
    exportData: {
      날짜: new Date().toLocaleDateString('ko-KR'),
      현장명: row.siteInfo?.siteName || '현장명 없음',
      전체인원: row.attendance?.totalWorkers || 0,
      출근인원: row.attendance?.presentWorkers || 0,
      출근률: `${row.attendance?.attendanceRate || 0}%`,
      안전점수: row.safety?.overallScore || 0,
      진행률: `${row.progress?.overallProgress || 0}%`
    }
  }));
}
```

### 4. 기간별 데이터 처리 공통 함수
```javascript
/**
 * 기간 타입에 따른 API 파라미터 생성
 * @param {string} type - 'day', 'week', 'month'
 * @param {string|Date} startDate - 시작 날짜
 * @param {string|Date} endDate - 종료 날짜 (선택사항)
 * @returns {Object} API 요청 파라미터
 */
function generateApiParameters(type, startDate, endDate = null) {
  const userInfo = require('../utils/userInfo');
  const officeSeq = userInfo.getUserInfo().officeSeq;
  
  // 기본 파라미터
  const baseParams = {
    officeSeq: officeSeq,
    type: type
  };
  
  // 기간별 파라미터 처리
  switch (type) {
    case 'day':
      return {
        ...baseParams,
        date: typeof startDate === 'string' ? startDate : startDate.toISOString().split('T')[0]
      };
      
    case 'week':
    case 'month':
      return {
        ...baseParams,
        startDate: typeof startDate === 'string' ? startDate : startDate.toISOString().split('T')[0],
        endDate: endDate 
          ? (typeof endDate === 'string' ? endDate : endDate.toISOString().split('T')[0])
          : new Date().toISOString().split('T')[0]
      };
      
    default:
      throw new Error(`지원되지 않는 기간 타입: ${type}`);
  }
}
```

## 🔄 API 호출 체인 최적화

### 복합 대시보드 데이터 로더 (실제 구현)
```javascript
/**
 * 다중 현장 대시보드 데이터를 통합 로드하는 함수
 * @param {string} date - 조회 날짜 (YYYY-MM-DD)
 * @returns {Promise<Object>} 통합된 대시보드 데이터
 */
async function loadDashboardData(date) {
  try {
    console.log(`대시보드 데이터 로딩 시작: ${date}`);
    
    // 1단계: 현장 목록 및 기본 정보 조회
    const sitesInfo = await service.getAccessibleSites();
    // API: GET /v1/tong-places/accessible-with-infos
    
    if (!sitesInfo || sitesInfo.length === 0) {
      console.warn('접근 가능한 현장이 없습니다.');
      return getEmptyDashboardData(date);
    }
    
    console.log(`${sitesInfo.length}개 현장 발견`);
    
    // 2단계: 각 현장별 출근 데이터 병렬 조회
    const attendancePromises = sitesInfo.map(async (siteInfo, index) => {
      try {
        const tongPlaceUUID = siteInfo.tongPlace.uuid;
        const contractorUUID = siteInfo.contractor.uuid;
        
        const attendanceData = await service.getContractorAttendanceInfo(tongPlaceUUID, {
          contractorUUID: contractorUUID,
          startDate: `${date}T00:00:00.000Z`,
          endDate: `${date}T23:59:59.999Z`,
          page: 1,
          count: 100,
          sortBy: 'attendanceTime',
          sortOrder: 'DESC',
          includeIncomplete: false
        });
        
        return {
          siteIndex: index,
          tongPlaceUUID: tongPlaceUUID,
          success: true,
          data: attendanceData
        };
        
      } catch (error) {
        console.warn(`현장 ${index} 출근 데이터 조회 실패:`, error.message);
        return {
          siteIndex: index,
          tongPlaceUUID: siteInfo.tongPlace.uuid,
          success: false,
          error: error.message,
          data: null
        };
      }
    });
    
    // 3단계: 모든 현장 데이터 수집 (부분 실패 허용)
    const attendanceResults = await Promise.allSettled(attendancePromises);
    const successfulResults = attendanceResults
      .filter(result => result.status === 'fulfilled' && result.value.success)
      .map(result => result.value.data);
    
    const failedResults = attendanceResults
      .filter(result => result.status === 'rejected' || !result.value?.success)
      .length;
    
    console.log(`출근 데이터 조회 완료: 성공 ${successfulResults.length}, 실패 ${failedResults}`);
    
    // 4단계: 각 현장별 안전 데이터 조회 (선택적)
    const safetyPromises = sitesInfo.map(async (siteInfo, index) => {
      try {
        const safetyData = await service.getSafetyDocuments(siteInfo.tongPlace.uuid, {
          page: 1,
          count: 10,
          approveState: 'APPROVED'
        });
        return { siteIndex: index, data: safetyData };
      } catch (error) {
        console.warn(`현장 ${index} 안전 데이터 조회 실패:`, error.message);
        return { siteIndex: index, data: null };
      }
    });
    
    const safetyResults = await Promise.allSettled(safetyPromises);
    const safetyData = safetyResults
      .filter(result => result.status === 'fulfilled')
      .map(result => result.value.data);
    
    // 5단계: 데이터 매핑 및 통합
    const mappedData = {
      // 출근 현황 차트 데이터
      attendanceData: mapAttendanceDataForDashboard(successfulResults, sitesInfo),
      
      // 현장별 상세 테이블 데이터  
      tableData: mapTableDataForDashboard(successfulResults, sitesInfo, safetyData),
      
      // 전체 요약 통계
      summaryStats: calculateOverallStats(successfulResults, sitesInfo),
      
      // 메타데이터
      metadata: {
        loadTime: new Date().toISOString(),
        date: date,
        totalSites: sitesInfo.length,
        successfulSites: successfulResults.length,
        failedSites: failedResults,
        success: true,
        loadDuration: Date.now() - startTime
      }
    };
    
    console.log('대시보드 데이터 로딩 완료');
    return mappedData;
    
  } catch (error) {
    console.error('대시보드 데이터 로드 치명적 실패:', error);
    
    return {
      attendanceData: [],
      tableData: [],
      summaryStats: {
        totalSites: 0,
        totalWorkers: 0,
        presentWorkers: 0,
        overallAttendanceRate: 0
      },
      metadata: {
        loadTime: new Date().toISOString(),
        date: date,
        success: false,
        error: error.message
      }
    };
  }
}

/**
 * 전체 통계 계산 함수
 */
function calculateOverallStats(attendanceResults, sitesInfo) {
  const totalStats = attendanceResults.reduce((acc, result) => {
    const summary = result?.summary?.periodSummary || {};
    const performance = result?.summary?.performanceMetrics || {};
    
    return {
      totalSites: acc.totalSites + 1,
      totalWorkers: acc.totalWorkers + (summary.totalWorkers || 0),
      activeWorkers: acc.activeWorkers + (summary.activeWorkersInPeriod || 0),
      totalAttendanceRecords: acc.totalAttendanceRecords + (summary.totalAttendanceRecords || 0),
      avgAttendanceRate: acc.avgAttendanceRate + (performance.overallAttendanceRate || 0),
      avgCompletionRate: acc.avgCompletionRate + (performance.overallCompletionRate || 0)
    };
  }, {
    totalSites: 0,
    totalWorkers: 0, 
    activeWorkers: 0,
    totalAttendanceRecords: 0,
    avgAttendanceRate: 0,
    avgCompletionRate: 0
  });
  
  // 평균 계산
  const siteCount = totalStats.totalSites || 1;
  totalStats.avgAttendanceRate = (totalStats.avgAttendanceRate / siteCount).toFixed(2);
  totalStats.avgCompletionRate = (totalStats.avgCompletionRate / siteCount).toFixed(2);
  totalStats.overallAttendanceRate = totalStats.totalWorkers > 0 
    ? ((totalStats.activeWorkers / totalStats.totalWorkers) * 100).toFixed(1)
    : '0.0';
  
  return totalStats;
}

/**
 * 빈 대시보드 데이터 반환
 */
function getEmptyDashboardData(date) {
  return {
    attendanceData: [],
    tableData: [],
    summaryStats: {
      totalSites: 0,
      totalWorkers: 0,
      presentWorkers: 0,
      overallAttendanceRate: '0.0'
    },
    metadata: {
      loadTime: new Date().toISOString(),
      date: date,
      success: true,
      note: 'No accessible sites found'
    }
  };
}
```

## 📈 성능 최적화 고려사항

### 1. 캐싱 전략
- **Redis 캐싱**: 동일한 날짜/기간 요청에 대한 캐시 활용
- **브라우저 캐싱**: LocalStorage를 활용한 최근 데이터 임시 저장

### 2. 데이터 압축
- **응답 데이터 압축**: 대용량 테이블 데이터의 gzip 압축
- **클라이언트 압축**: 불필요한 필드 제거 및 데이터 최적화

### 3. 점진적 로딩
- **초기 로딩**: 핵심 차트 데이터 우선 로드
- **지연 로딩**: 테이블 데이터는 탭 전환시 로드

## 🎯 구현 우선순위

### Phase 1: 핵심 기능 (Week 1)
1. ✅ 출근 데이터 API 매핑 (`getTotalAttendDataByDay`)
2. ✅ 기본 차트 데이터 표시
3. ✅ 에러 핸들링 구현

### Phase 2: 완전한 기능 (Week 2)  
1. 🔄 종합 트렌드 데이터 매핑
2. 🔄 테이블 데이터 완전 구현
3. 🔄 Excel 내보내기 기능

### Phase 3: 최적화 (Week 3)
1. ⏳ 성능 최적화 및 캐싱
2. ⏳ 실시간 데이터 업데이트
3. ⏳ 모바일 반응형 대응

## 🧪 테스트 계획

### API 연동 테스트
```javascript
// 테스트 케이스 예시
describe('Dashboard API Integration', () => {
  test('일별 출근 데이터 로드', async () => {
    const result = await service.getTotalAttendDataByDay('2025-09-05');
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
  });
  
  test('데이터 매핑 함수 정상 작동', () => {
    const mockApiResponse = { sites: [{ siteId: 1, siteName: '테스트현장', presentWorkers: 10 }] };
    const mapped = mapAttendanceDataForDashboard(mockApiResponse);
    expect(mapped[0].siteName).toBe('테스트현장');
    expect(mapped[0].attendTotal).toBe(10);
  });
});
```

## 📝 결론

대시보드 페이지의 API 매핑은 기존 구조를 최대한 유지하면서 HongTongAPI로 전환하는 것이 가능합니다. 주요 포인트:

1. **API 파라미터 의존성**: 모든 필수 파라미터가 기존 사용자 정보 및 컴포넌트 state에서 확보 가능
2. **데이터 매핑**: JavaScript 함수를 통한 완전한 응답 데이터 변환 지원
3. **성능 최적화**: 병렬 API 호출 및 캐싱으로 사용자 경험 향상
4. **단계적 구현**: Phase별 구현으로 리스크 최소화

다음 단계로 출근 관리, 현장 목록 등 다른 주요 페이지들의 API 매핑 분석을 진행할 예정입니다.