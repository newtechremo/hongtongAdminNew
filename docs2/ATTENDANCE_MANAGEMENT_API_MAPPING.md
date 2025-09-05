# 출근 관리 API 매핑 분석

## 📋 개요
본 문서는 hongtongAdmin의 출근 관리 관련 페이지들의 HongTongAPI-develop 백엔드 API 매핑을 위한 상세 분석입니다.

## 📊 현장별 출근 관리 (`hyun_attendance.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const data = await service.getAttendListByOffice(date);
```

### ⚠️ 복잡도 대폭 증가 - API 의존성 체인 분석

#### 🎯 `getAttendListByOffice` API 매핑 (수정됨)

**❌ 기존 잘못된 예상**:
```javascript
// 불가능한 단순 API 호출
const data = await service.getAttendListByOffice(date);
```

**✅ 실제 필요한 복합 API 체인**:
```javascript
// 1단계: 사용자의 시공사 UUID 확보
const userInfo = getUserInfo();
const contractorUUID = userInfo.contractorUUID;

// 2단계: 시공사의 관리 현장 목록 조회
const contractorSites = await service.getContractorTongPlaces(contractorUUID, {
  includeInactive: false,
  page: 1,
  count: 100,
  sortBy: 'name',
  sortOrder: 'ASC'
});
// API: GET /v1/contractors/search-tong-place/{contractorUUID}

// 3단계: 각 현장별 출근 정보 병렬 조회 (타임존 변환 필수)
const attendancePromises = contractorSites.data.tongPlaces.map(tongPlace => {
  const siteTimezone = tongPlace.timeZoneLocale || 'Asia/Seoul';
  
  return Promise.allSettled([
    // 방법 1: 시공사 출근 정보 API
    service.getContractorAttendanceInfo(tongPlace.uuid, {
      contractorUUID: contractorUUID,
      // 🔥 현장 타임존을 고려한 UTC 변환
      startDate: convertToUTC(new Date(`${date}T00:00:00`), siteTimezone),
      endDate: convertToUTC(new Date(`${date}T23:59:59`), siteTimezone),
      page: 1,
      count: 200, // 현장별 많은 데이터 조회
      sortBy: 'attendanceTime',
      sortOrder: 'DESC',
      includeIncomplete: true // 미완료 출근도 포함
    }),
    
    // 방법 2: 현장별 일자별 자원 출근 통계 (추천 API)
    service.getResourceAttendanceCountInfos(tongPlace.uuid, {
      // 🔥 현장 타임존을 고려한 UTC 변환
      targetDate: convertToUTC(new Date(`${date}T00:00:00`), siteTimezone),
      includeDetails: true,
      includeStatistics: true
    })
  ]);
});

// 4단계: 모든 현장 데이터 통합 및 집계
const allResults = await Promise.allSettled(attendancePromises);
const attendanceData = aggregateAttendanceByOffice(allResults, contractorSites.data.tongPlaces, date);
```

**실제 HongTongAPI 엔드포인트**:
- 🎯 **`GET /v1/contractor-attendance-infos/{tongPlaceUUID}`** (시공사 출근 정보)
- 🎯 **`GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}`** (현장별 일자별 자원 출근 통계 - 추천)
- 🎯 **`GET /v1/contractors/search-tong-place/{contractorUUID}`** (시공사 관리 현장 목록)

**복잡한 파라미터 의존성** (타임존 처리 필수):
- ❌ `tongPlaceUUID`: 다중 현장 UUID 목록 → JWT 기반 접근 가능한 현장 조회
- ❌ `contractorUUID`: 각 현장별 시공사 UUID → 현장 정보에서 추출
- 🔥 **`timeZoneLocale`**: 현장별 타임존 정보 필수 (출근 데이터 정확성 보장)
- 🔥 **`startDate`/`endDate`**: **타임존 변환 후 UTC로 전송 필수**
- ✅ `page`, `count`, `sortBy`: 정적 값
- ✅ `includeIncomplete`: UI 요구사항에 따라 결정

### 복합 JavaScript 매핑 함수 (실제 구조)

```javascript
/**
 * HongTongAPI 복합 출근 데이터를 현장별 출근 관리 UI용으로 변환
 * @param {Array} multiSiteResults - Promise.allSettled 결과 배열
 * @param {Array} tongPlaces - 시공사 현장 목록 배열
 * @param {string} targetDate - 조회 대상 날짜
 * @returns {Array} 현장별 출근 현황 데이터 배열
 */
function mapAttendanceByOfficeForUI(multiSiteResults, tongPlaces, targetDate) {
  // 실제 HongTongAPI 응답 구조 예시
  // result.value.data = {
  //   contractorAttendanceInfo: [
  //     { attendanceRecord, workerInfo, jobAssignment, attendanceStats, complianceInfo, locationInfo }
  //   ],
  //   pagination: { currentPage, totalPages, totalItems, ... },
  //   summary: { periodSummary, performanceMetrics, complianceMetrics },
  //   filters: { appliedFilters, availableFilters }
  // }
  
  if (!Array.isArray(multiSiteResults) || !Array.isArray(tongPlaces)) {
    return [];
  }
  
  return multiSiteResults.map((result, index) => {
    const tongPlace = tongPlaces[index] || {};
    
    // API 호출 실패한 경우 기본값 처리
    if (result.status !== 'fulfilled' || !result.value?.success) {
      return {
        tongnum: tongPlace.uuid || `site_${index}`,
        tongName: tongPlace.name || '현장명 없음',
        admin: 0, worker: 0, contractor: 0, subcontractor: 0,
        total: 0, elderly: 0, male: 0, female: 0,
        error: result.reason?.message || '데이터 조회 실패',
        status: 'error'
      };
    }
    
    const attendanceData = result.value.data;
    const attendanceRecords = attendanceData?.contractorAttendanceInfo || [];
    const summary = attendanceData?.summary || {};
    const periodSummary = summary.periodSummary || {};
    
    // 당일 출근 기록만 필터링 (targetDate 기준)
    const todayRecords = attendanceRecords.filter(record => {
      const recordDate = new Date(record.attendanceRecord.attendanceTime).toDateString();
      const targetDateObj = new Date(targetDate).toDateString();
      return recordDate === targetDateObj;
    });
    
    // 역할별/성별/연령별 집계
    const categorizedData = categorizeTodayAttendance(todayRecords);
    
    return {
      // UI 테이블 필수 필드
      tongnum: tongPlace.uuid,
      tongName: tongPlace.name || '현장명 없음',
      location: tongPlace.address || '위치 정보 없음',
      
      // 출근 현황 데이터 (실제 당일 기준 집계)
      admin: categorizedData.admin,           // 관리자 출근
      worker: categorizedData.worker,         // 근로자 출근  
      contractor: categorizedData.contractor, // 원청 출근
      subcontractor: categorizedData.subcontractor, // 하청 출근
      total: todayRecords.length,             // 전체 출근
      elderly: categorizedData.elderly,       // 65세 이상 출근
      
      // 성별 구분 데이터
      male: categorizedData.male,
      female: categorizedData.female,
      
      // 출근 상태별 데이터
      present: categorizedData.present,       // 현재 출근중
      completed: categorizedData.completed,   // 퇴근 완료
      late: categorizedData.late,            // 지각
      approved: categorizedData.approved,     // 승인됨
      
      // 성과 지표 (전체 기간 기준)
      attendanceRate: summary.performanceMetrics?.overallAttendanceRate || 0,
      completionRate: summary.performanceMetrics?.overallCompletionRate || 0,
      onTimeRate: summary.performanceMetrics?.overallOnTimeRate || 0,
      
      // 차트용 데이터
      chartData: {
        name: tongPlace.name,
        total: todayRecords.length,
        admin: categorizedData.admin,
        worker: categorizedData.worker,
        color: todayRecords.length > 50 ? '#28a745' : 
               todayRecords.length > 20 ? '#ffc107' : '#dc3545',
        // 추가 툴팁 정보
        details: {
          present: categorizedData.present,
          completed: categorizedData.completed,
          rate: todayRecords.length > 0 ? 
            ((categorizedData.present / todayRecords.length) * 100).toFixed(1) : 0
        }
      },
      
      // 메타 정보
      lastUpdate: new Date().toISOString(),
      totalWorkers: periodSummary.totalWorkers || 0,
      workingDaysInPeriod: periodSummary.totalWorkingDays || 0,
      status: 'success'
    };
  });
}

/**
 * 당일 출근 기록을 역할/성별/연령별로 집계하는 헬퍼 함수
 */
function categorizeTodayAttendance(todayRecords) {
  return todayRecords.reduce((acc, record) => {
    const attendanceRecord = record.attendanceRecord || {};
    const workerInfo = record.workerInfo || {};
    const jobAssignment = record.jobAssignment || {};
    
    // 역할별 집계
    const role = jobAssignment.contractorRole || 'WORKER';
    switch (role) {
      case 'ADMIN':
      case 'MANAGER':
        acc.admin++;
        break;
      case 'WORKER':
      case 'TECHNICIAN':
        acc.worker++;
        break;
      default:
        acc.worker++;
    }
    
    // 원청/하청 구분 (추가 로직 필요)
    if (jobAssignment.role === 'OWNER' || jobAssignment.role === 'CO_OWNER') {
      acc.contractor++;
    } else {
      acc.subcontractor++;
    }
    
    // 성별 집계
    if (workerInfo.gender === 'MALE') {
      acc.male++;
    } else if (workerInfo.gender === 'FEMALE') {
      acc.female++;
    }
    
    // 65세 이상 집계
    if (workerInfo.age >= 65) {
      acc.elderly++;
    }
    
    // 출근 상태별 집계
    if (attendanceRecord.leaveWorkTime) {
      acc.completed++; // 퇴근 완료
    } else {
      acc.present++;   // 현재 출근중
    }
    
    if (attendanceRecord.attendanceApproved) {
      acc.approved++;
    }
    
    // 지각 여부 (09:00 기준)
    const attendanceTime = new Date(attendanceRecord.attendanceTime);
    const standardTime = new Date(attendanceTime.toDateString() + ' 09:00:00');
    if (attendanceTime > standardTime) {
      acc.late++;
    }
    
    return acc;
  }, {
    admin: 0, worker: 0, contractor: 0, subcontractor: 0,
    male: 0, female: 0, elderly: 0,
    present: 0, completed: 0, late: 0, approved: 0
  });
}
```

## 📅 일별 출근 관리 (`date_attendance.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출  
const data = await service.getAttendOfDaysByOffice(startDate, endDate);
```

### API 의존성 체인 분석

#### 🎯 `getAttendOfDaysByOffice` API 매핑
**기존 엔드포인트**: `/hq/getAttendOfDaysByOffice.php`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  startDate: startDate,                         // 컴포넌트에서 전달
  endDate: endDate                              // 컴포넌트에서 전달
}
```

**파라미터 의존성 검증**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능
- ✅ `startDate`: 컴포넌트 state에서 직접 제공
- ✅ `endDate`: 컴포넌트 state에서 직접 제공

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/analytics/construction-sites/daily`** (추천)
- **대안**: `GET /v1/business-intelligence/executive-dashboard`

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 일별 출근 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 일별 출근 현황 데이터 배열
 */
function mapDailyAttendanceForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { dailyData: [{ date, sites: [...] }] }
  
  if (!apiResponse?.dailyData || !Array.isArray(apiResponse.dailyData)) {
    return [];
  }
  
  return apiResponse.dailyData.map(dayData => ({
    // 날짜 정보
    date: dayData.date,
    dateFormatted: new Date(dayData.date).toLocaleDateString('ko-KR'),
    
    // 일일 통계 집계
    totalAdmin: dayData.sites?.reduce((sum, site) => sum + (site.adminCount || 0), 0) || 0,
    totalWorker: dayData.sites?.reduce((sum, site) => sum + (site.workerCount || 0), 0) || 0,
    totalContractor: dayData.sites?.reduce((sum, site) => sum + (site.contractorCount || 0), 0) || 0,
    totalSubcontractor: dayData.sites?.reduce((sum, site) => sum + (site.subcontractorCount || 0), 0) || 0,
    grandTotal: dayData.sites?.reduce((sum, site) => sum + (site.totalAttendance || 0), 0) || 0,
    totalElderly: dayData.sites?.reduce((sum, site) => sum + (site.elderlyCount || 0), 0) || 0,
    
    // 성별 집계
    totalMale: dayData.sites?.reduce((sum, site) => sum + (site.maleCount || 0), 0) || 0,
    totalFemale: dayData.sites?.reduce((sum, site) => sum + (site.femaleCount || 0), 0) || 0,
    
    // 현장별 상세 데이터
    siteDetails: dayData.sites?.map(site => ({
      tongnum: site.siteId,
      tongName: site.siteName,
      admin: site.adminCount || 0,
      worker: site.workerCount || 0,
      contractor: site.contractorCount || 0,
      subcontractor: site.subcontractorCount || 0,
      total: site.totalAttendance || 0,
      elderly: site.elderlyCount || 0
    })) || [],
    
    // 차트용 데이터
    chartPoint: {
      x: new Date(dayData.date).getTime(),
      y: dayData.sites?.reduce((sum, site) => sum + (site.totalAttendance || 0), 0) || 0,
      name: new Date(dayData.date).toLocaleDateString('ko-KR')
    }
  }));
}
```

## 🔗 통합 출근 데이터 로더

```javascript
/**
 * 출근 관리 모든 데이터를 효율적으로 로드하는 통합 함수
 * @param {string} type - 'site' (현장별) 또는 'date' (일별)
 * @param {string} date - 단일 날짜 또는 시작 날짜
 * @param {string} endDate - 종료 날짜 (일별 조회시에만 사용)
 * @returns {Promise<Object>} 통합된 출근 데이터
 */
async function loadAttendanceData(type, date, endDate = null) {
  try {
    // 사용자 정보 확보
    const userInfo = require('../utils/userInfo');
    const officeSeq = userInfo.getUserInfo().officeSeq;
    
    // API 파라미터 생성
    const apiParams = {
      officeSeq: officeSeq,
      type: type === 'site' ? 'day' : 'range',
      date: date
    };
    
    // 일별 조회인 경우 endDate 추가
    if (type === 'date' && endDate) {
      apiParams.endDate = endDate;
    }
    
    // HongTongAPI 호출
    let apiResponse;
    if (type === 'site') {
      apiResponse = await service.getAttendanceByOffice(apiParams);
    } else {
      apiResponse = await service.getDailyAttendanceByOffice(apiParams);
    }
    
    // 응답 데이터 매핑
    let mappedData;
    if (type === 'site') {
      mappedData = {
        attendanceList: mapAttendanceByOfficeForUI(apiResponse),
        summary: calculateAttendanceSummary(apiResponse),
        type: 'site'
      };
    } else {
      mappedData = {
        dailyList: mapDailyAttendanceForUI(apiResponse),
        summary: calculateDailySummary(apiResponse),
        type: 'date'
      };
    }
    
    return {
      data: mappedData,
      success: true,
      loadTime: new Date().toISOString(),
      params: apiParams
    };
    
  } catch (error) {
    console.error('출근 데이터 로드 실패:', error);
    
    return {
      data: type === 'site' ? { attendanceList: [], summary: {} } : { dailyList: [], summary: {} },
      success: false,
      error: error.message,
      loadTime: new Date().toISOString()
    };
  }
}

/**
 * 출근 현황 요약 정보 계산
 * @param {Object} apiResponse - API 응답 데이터
 * @returns {Object} 요약 통계
 */
function calculateAttendanceSummary(apiResponse) {
  if (!apiResponse?.sites) return {};
  
  const totalSites = apiResponse.sites.length;
  const totalAttendance = apiResponse.sites.reduce((sum, site) => sum + (site.totalAttendance || 0), 0);
  const avgAttendancePerSite = totalSites > 0 ? Math.round(totalAttendance / totalSites) : 0;
  
  return {
    totalSites: totalSites,
    totalAttendance: totalAttendance,
    avgAttendancePerSite: avgAttendancePerSite,
    totalAdmin: apiResponse.sites.reduce((sum, site) => sum + (site.adminCount || 0), 0),
    totalWorker: apiResponse.sites.reduce((sum, site) => sum + (site.workerCount || 0), 0),
    totalContractor: apiResponse.sites.reduce((sum, site) => sum + (site.contractorCount || 0), 0),
    totalSubcontractor: apiResponse.sites.reduce((sum, site) => sum + (site.subcontractorCount || 0), 0),
    totalElderly: apiResponse.sites.reduce((sum, site) => sum + (site.elderlyCount || 0), 0)
  };
}

/**
 * 일별 출근 요약 정보 계산
 * @param {Object} apiResponse - API 응답 데이터
 * @returns {Object} 일별 요약 통계
 */
function calculateDailySummary(apiResponse) {
  if (!apiResponse?.dailyData) return {};
  
  const totalDays = apiResponse.dailyData.length;
  const dailyTotals = apiResponse.dailyData.map(day => 
    day.sites?.reduce((sum, site) => sum + (site.totalAttendance || 0), 0) || 0
  );
  
  return {
    totalDays: totalDays,
    avgDailyAttendance: totalDays > 0 ? Math.round(dailyTotals.reduce((sum, total) => sum + total, 0) / totalDays) : 0,
    maxDailyAttendance: Math.max(...dailyTotals, 0),
    minDailyAttendance: Math.min(...dailyTotals, Infinity) === Infinity ? 0 : Math.min(...dailyTotals),
    totalAttendanceDays: dailyTotals.reduce((sum, total) => sum + total, 0)
  };
}
```

## 🎯 Excel 내보내기 통합 함수

```javascript
/**
 * 출근 데이터를 Excel 내보내기 형식으로 변환
 * @param {Array} attendanceData - 출근 데이터 배열
 * @param {string} type - 'site' 또는 'date'
 * @returns {Array} Excel 내보내기용 데이터
 */
function prepareAttendanceDataForExcel(attendanceData, type) {
  if (type === 'site') {
    return attendanceData.map((item, index) => ({
      순번: index + 1,
      현장명: item.tongName,
      관리자: item.admin,
      근로자: item.worker,
      원청: item.contractor,
      하청: item.subcontractor,
      전체: item.total,
      '65세이상': item.elderly,
      남성: item.male || 0,
      여성: item.female || 0,
      출근율: `${item.attendanceRate}%`,
      업데이트: new Date(item.lastUpdate).toLocaleString('ko-KR')
    }));
  } else {
    return attendanceData.map((item, index) => ({
      순번: index + 1,
      날짜: item.dateFormatted,
      관리자: item.totalAdmin,
      근로자: item.totalWorker,
      원청: item.totalContractor,
      하청: item.totalSubcontractor,
      전체: item.grandTotal,
      '65세이상': item.totalElderly,
      남성: item.totalMale,
      여성: item.totalFemale,
      현장수: item.siteDetails?.length || 0
    }));
  }
}
```

## 🧪 테스트 계획

### API 연동 테스트
```javascript
describe('Attendance Management API Integration', () => {
  test('현장별 출근 데이터 로드', async () => {
    const result = await loadAttendanceData('site', '2025-09-05');
    expect(result.success).toBe(true);
    expect(result.data.attendanceList).toBeDefined();
    expect(Array.isArray(result.data.attendanceList)).toBe(true);
  });
  
  test('일별 출근 데이터 로드', async () => {
    const result = await loadAttendanceData('date', '2025-09-01', '2025-09-05');
    expect(result.success).toBe(true);
    expect(result.data.dailyList).toBeDefined();
    expect(Array.isArray(result.data.dailyList)).toBe(true);
  });
  
  test('출근 데이터 매핑 정확성 검증', () => {
    const mockResponse = {
      sites: [{
        siteId: 1,
        siteName: '테스트현장',
        adminCount: 5,
        workerCount: 20,
        totalAttendance: 25
      }]
    };
    
    const mapped = mapAttendanceByOfficeForUI(mockResponse);
    expect(mapped[0].tongName).toBe('테스트현장');
    expect(mapped[0].total).toBe(25);
    expect(mapped[0].admin).toBe(5);
  });
});
```

## 🚀 구현 우선순위

### Phase 1: 기본 기능 (Week 1)
1. ✅ 현장별 출근 데이터 API 매핑
2. ✅ 기본 테이블 표시 기능
3. ✅ 날짜 선택 기능

### Phase 2: 완전한 기능 (Week 2)
1. 🔄 일별 출근 데이터 API 매핑
2. 🔄 차트 시각화 구현
3. 🔄 Excel/PDF 내보내기 기능

### Phase 3: 최적화 (Week 3)
1. ⏳ 실시간 데이터 업데이트
2. ⏳ 성능 최적화 및 캐싱
3. ⏳ 모바일 반응형 완성

## 📝 결론

출근 관리 페이지들의 API 매핑은 다음과 같은 특징을 가집니다:

1. **단순한 파라미터 구조**: officeSeq + 날짜 정보만으로 모든 API 호출 가능
2. **완전한 데이터 변환**: JavaScript 매핑 함수를 통한 UI 요구사항 완전 지원
3. **높은 재사용성**: 공통 함수를 통한 현장별/일별 조회 모두 지원
4. **확장 가능성**: 통계 집계 및 차트 데이터 생성 자동화

다음 단계로 현장 관리 및 안전 관리 페이지들의 API 매핑 분석을 진행할 예정입니다.