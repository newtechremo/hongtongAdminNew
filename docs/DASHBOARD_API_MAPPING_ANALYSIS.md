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

## 🔗 HongTongAPI-develop 매핑

### API 의존성 체인 분석

#### 1️⃣ 출근 데이터 API (`getTotalAttendDataByDay`)
**기존 API 엔드포인트**: `/v1/analytics/construction-sites/attendance`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  type: 'day',                                  // 정적 값
  date: date                                    // 컴포넌트에서 전달
}
```

**파라미터 의존성**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능
- ✅ `type`: 정적 값 ('day', 'week', 'month')
- ✅ `date`: 컴포넌트 state에서 직접 제공

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/analytics/construction-sites/daily`** (API_COMPREHENSIVE_INDEX_5.md 참조)
- **대안**: `GET /v1/analytics/construction-sites/attendance` (현재 구조 유지)

#### 2️⃣ 종합 트렌드 데이터 API (`getTotalDataByDay`)
**기존 API 엔드포인트**: `/v1/analytics/construction-sites/daily`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  type: 'day',                                  // 정적 값
  date: date                                    // 컴포넌트에서 전달
}
```

**파라미터 의존성**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능
- ✅ `type`: 정적 값 ('day', 'week', 'month')  
- ✅ `date`: 컴포넌트 state에서 직접 제공

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/analytics/construction-sites/daily`** (추천)
- **대안**: Business Intelligence 관련 API들

#### 3️⃣ 테이블 데이터 API (`getTotalTableDataByDay`)
**기존 API 엔드포인트**: `/v1/analytics/construction-sites/table`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  type: 'day',                                  // 정적 값  
  date: date                                    // 컴포넌트에서 전달
}
```

**파라미터 의존성**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능
- ✅ `type`: 정적 값 ('day', 'week', 'month')
- ✅ `date`: 컴포넌트 state에서 직접 제공

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/business-intelligence/executive-dashboard`**
- **대안**: `GET /v1/analytics/construction-sites/daily` (집계된 데이터)

## 🛠 JavaScript 매핑 함수

### 1. 출근 데이터 매핑 함수
```javascript
/**
 * HongTongAPI 출근 데이터를 대시보드 UI 형식으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 대시보드 차트용 데이터 배열
 */
function mapAttendanceDataForDashboard(apiResponse) {
  // HongTongAPI 응답 구조 (예상)
  // { sites: [{ siteId, siteName, totalWorkers, presentWorkers, absentWorkers }] }
  
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI에서 요구하는 형식으로 변환
    siteName: site.siteName || '현장명 없음',
    siteId: site.siteId,
    attendTotal: site.presentWorkers || 0,
    absentTotal: site.absentWorkers || 0,
    totalWorkers: site.totalWorkers || 0,
    attendanceRate: site.totalWorkers > 0 
      ? ((site.presentWorkers / site.totalWorkers) * 100).toFixed(1) 
      : '0.0',
    // Highcharts용 데이터 포맷
    chartData: {
      name: site.siteName,
      y: site.presentWorkers || 0,
      color: site.presentWorkers > (site.totalWorkers * 0.8) ? '#28a745' : '#ffc107'
    }
  }));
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

### 통합 대시보드 데이터 로더
```javascript
/**
 * 대시보드 모든 데이터를 병렬로 로드하는 통합 함수
 * @param {string} type - 기간 타입 ('day', 'week', 'month')
 * @param {string} startDate - 시작 날짜
 * @param {string} endDate - 종료 날짜 (선택사항)
 * @returns {Promise<Object>} 통합된 대시보드 데이터
 */
async function loadDashboardData(type, startDate, endDate = null) {
  try {
    // API 파라미터 생성
    const apiParams = generateApiParameters(type, startDate, endDate);
    
    // 병렬 API 호출로 성능 최적화
    const [attendanceResponse, totalResponse, tableResponse] = await Promise.all([
      service.getTotalAttendDataByPeriod(apiParams),
      service.getTotalDataByPeriod(apiParams), 
      service.getTotalTableDataByPeriod(apiParams)
    ]);
    
    // 응답 데이터 매핑
    const mappedData = {
      attendanceData: mapAttendanceDataForDashboard(attendanceResponse),
      totalData: mapTotalDataForDashboard(totalResponse),
      tableData: mapTableDataForDashboard(tableResponse),
      metadata: {
        loadTime: new Date().toISOString(),
        type: type,
        startDate: startDate,
        endDate: endDate,
        success: true
      }
    };
    
    return mappedData;
    
  } catch (error) {
    console.error('대시보드 데이터 로드 실패:', error);
    
    // 에러 발생시 기본값 반환
    return {
      attendanceData: [],
      totalData: {
        dates: [],
        attendanceData: [],
        safetyData: [],
        progressData: [],
        summary: {}
      },
      tableData: [],
      metadata: {
        loadTime: new Date().toISOString(),
        type: type,
        startDate: startDate,
        endDate: endDate,
        success: false,
        error: error.message
      }
    };
  }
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