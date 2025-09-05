# 안전 관리 API 매핑 분석

## 📋 개요
본 문서는 hongtongAdmin의 안전 관리 관련 페이지들의 HongTongAPI-develop 백엔드 API 매핑을 위한 상세 분석입니다.

## 🛡️ 위험성평가 관리 (`detect_danger.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const data = await service.getRiskListByOffice(date);
```

### API 의존성 체인 분석

#### 🔗 복합 API 호출 패턴 (다중 현장 통합)
**실제 필요한 API 체인**:
1. `getUserProfile()` → 사용자 접근 가능한 현장 정보 수집
2. `Promise.allSettled()` → 각 현장별 위험성평가 데이터 병렬 호출
3. 데이터 통합 및 UI 포맷 변환

#### 🎯 `getRiskListByOffice` 복합 API 매핑
**기존 엔드포인트**: `/hq/getRiskListByOffice.php` (단일 API)
**신규 엔드포인트**: 복합 API 체인

**Step 1: 사용자 프로필 및 접근 권한 확인**
```javascript
const profileResponse = await service.getMyProfile(userInfo.getUserInfo().userSeq);
const accessibleSites = profileResponse.tongPlaces || [];
```

**Step 3: 각 현장별 안전 관리 데이터 조회 (병렬 처리)**
```javascript
const safetyPromises = contractorSites.data.tongPlaces.map(tongPlace => {
  return Promise.allSettled([
    // 위험성평가 문서
    service.getAllRiskAssessmentDocuments(
      tongPlace.uuid,
      {
        contractorUUID: contractorUUID,
        targetDate: date,
        page: 1,
        count: 100,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        documentStatus: 'all'
      }
    ),
    
    // 출근 사고 및 안전 알림
    service.getAttendanceAccidentsList(
      tongPlace.uuid,
      {
        startDate: convertToUTC(new Date(`${date}T00:00:00`), tongPlace.timeZoneLocale),
        endDate: convertToUTC(new Date(`${date}T23:59:59`), tongPlace.timeZoneLocale),
        page: 1,
        count: 50
      }
    ),
    
    // 위급사이렌 목록
    service.getEmergencySirenList(
      contractorUUID,
      tongPlace.uuid,
      {
        page: 1,
        count: 20
      }
    )
  ]);
});
```

**복합 파라미터 의존성 검증**:
- ✅ `tongPlaceUUID`: 시공사 관리 현장 목록에서 추출
- ✅ `contractorUUID`: 사용자 정보에서 직접 확보
- ✅ `targetDate`: 컴포넌트 state에서 직접 제공
- ✅ `page, count, sortBy, sortOrder`: 기본값 설정 가능
- ✅ `documentStatus`: 'all'로 고정

**HongTongAPI 매핑 API**:
- 🎯 **`GET /v1/contractors/search-tong-place/{contractorUUID}`** (시공사 관리 현장 목록)
- 🎯 **`GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}`** (위험성평가 문서)
- 🎯 **`GET /v1/attendance-accidents/get-list/{tongPlaceUUID}`** (출근 사고 목록)
- 🎯 **`GET /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/siren-list`** (위급사이렌 목록)

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 통합 안전 관리 데이터를 UI용으로 변환 (다중 현장 통합)
 * @param {Array} multiSiteResults - Promise.allSettled 결과 배열
 * @param {Array} tongPlaces - 시공사 관리 현장 목록
 * @param {string} targetDate - 조회 대상 날짜
 * @param {string} contractorUUID - 시공사 UUID
 * @returns {Array} 통합 안전 관리 현황 데이터 배열
 */
function mapIntegratedSafetyDataForUI(multiSiteResults, tongPlaces, targetDate, contractorUUID) {
  return multiSiteResults.map((result, index) => {
    const tongPlace = tongPlaces[index];
    
    if (result.status === 'rejected') {
      console.warn(`현장 ${tongPlace.name} 안전 관리 데이터 로드 실패:`, result.reason);
      return createEmptySafetyData(tongPlace, contractorUUID);
    }
    
    // 병렬로 처리된 3개 API 결과 추출
    const safetyResults = result.value;
    const [riskAssessmentResult, accidentResult, sirenResult] = safetyResults;
    
    // 1. 위험성평가 데이터
    const riskDocuments = riskAssessmentResult.status === 'fulfilled' 
      ? riskAssessmentResult.value?.riskAssessmentDocuments || []
      : [];
    
    // 2. 출근 사고 데이터  
    const accidents = accidentResult.status === 'fulfilled'
      ? accidentResult.value?.attendanceAccidents || []
      : [];
      
    // 3. 위급사이렌 데이터
    const sirens = sirenResult.status === 'fulfilled'
      ? sirenResult.value?.emergencySirens || []
      : [];
    // 날짜별 필터링
    const targetDateObj = new Date(targetDate).toDateString();
    const todayRiskDocuments = riskDocuments.filter(doc => {
      const docDate = new Date(doc.createdAt).toDateString();
      return docDate === targetDateObj;
    });
    
    const todayAccidents = accidents.filter(accident => {
      const accidentDate = new Date(accident.createdAt).toDateString();
      return accidentDate === targetDateObj;
    });
    
    const activeSirens = sirens.filter(siren => 
      siren.isActive && !siren.isDeactivated
    );
    
    // 날짜별 필터링
    const targetDateObj = new Date(targetDate).toDateString();
    const todayDocuments = documents.filter(doc => {
      const docDate = new Date(doc.createdAt).toDateString();
      return docDate === targetDateObj;
    });
    
    return ({
      // UI 테이블 필드 매핑
      tongnum: tongPlace.uuid,
      tongName: tongPlace.name || '현장명 없음',
      
      // 위험성평가 데이터 (오늘 기준)
      riskCount: todayDocuments.length,
      totalRiskCount: documents.length, // 전체 위험성평가 건수
      targetWorkers: summary.targetWorkerCount || 0,
      confirmationRate: calculateConfirmationRate(todayDocuments),
      actionResults: todayDocuments.filter(doc => doc.status === 'approved').length,
      additionalRisks: todayDocuments.filter(doc => doc.riskLevel === 'high').length,
      
      // 상태 정보
      status: determineOverallStatus(todayDocuments),
      completedCount: todayDocuments.filter(doc => doc.status === 'approved').length,
      pendingCount: todayDocuments.filter(doc => doc.status === 'pending').length,
      draftCount: todayDocuments.filter(doc => doc.status === 'draft').length,
      rejectedCount: todayDocuments.filter(doc => doc.status === 'rejected').length,
      
      // 차트용 데이터
      chartData: {
        name: tongPlace.name,
        completed: todayDocuments.filter(doc => doc.status === 'approved').length,
        pending: todayDocuments.filter(doc => doc.status === 'pending').length,
        draft: todayDocuments.filter(doc => doc.status === 'draft').length,
        total: todayDocuments.length,
        confirmationRate: calculateConfirmationRate(todayDocuments)
      },
      
      // 위험 수준별 분류
      riskLevelBreakdown: {
        high: todayDocuments.filter(doc => doc.riskLevel === 'high').length,
        medium: todayDocuments.filter(doc => doc.riskLevel === 'medium').length,
        low: todayDocuments.filter(doc => doc.riskLevel === 'low').length
      },
      
      // 상세 위험 평가 목록 (페이징 적용)
      riskDetails: todayDocuments.map(doc => ({
        documentId: doc.documentId,
        riskType: doc.riskAssessment?.riskType || '일반위험',
        riskLevel: doc.riskLevel || 'medium',
        riskCategory: doc.riskAssessment?.category || '기타',
        description: doc.riskAssessment?.description || '',
        location: doc.riskAssessment?.location || '',
        measures: doc.riskAssessment?.preventiveMeasures || '',
        assignedWorker: doc.assignedTo?.name || '',
        assignedWorkerUUID: doc.assignedTo?.userUUID || '',
        createdDate: doc.createdAt,
        updatedDate: doc.updatedAt,
        status: doc.status || 'pending',
        statusReason: doc.statusReason || '',
        approvedBy: doc.approvedBy?.name || null,
        approvedAt: doc.approvedAt || null,
        estimatedCompletionDate: doc.riskAssessment?.estimatedCompletionDate || null,
        actualCompletionDate: doc.riskAssessment?.actualCompletionDate || null,
        severity: doc.riskAssessment?.severity || 'medium',
        probability: doc.riskAssessment?.probability || 'medium',
        riskScore: doc.riskAssessment?.riskScore || 0
      })),
      
      // 현장 정보
      siteInfo: {
        tongPlaceUUID: tongPlace.uuid,
        siteName: tongPlace.name,
        contractorUUID: contractor.uuid,
        contractorName: contractor.name,
        siteManager: tongPlace.siteManager || null
      },
      
      // 페이징 정보
      pagination: {
        total: pagination.total || documents.length,
        page: pagination.page || 1,
        count: pagination.count || 100,
        totalPages: Math.ceil((pagination.total || documents.length) / (pagination.count || 100))
      },
      
      // 추가 정보
      lastUpdate: new Date().toISOString(),
      dataSource: 'HongTongAPI',
      loadSuccess: true
    });
  });
}

/**
 * 확인율 계산 함수
 */
function calculateConfirmationRate(documents) {
  if (documents.length === 0) return 0;
  const approvedCount = documents.filter(doc => doc.status === 'approved').length;
  return Math.round((approvedCount / documents.length) * 100);
}

/**
 * 전체 상태 결정 함수
 */
function determineOverallStatus(documents) {
  if (documents.length === 0) return 'no_data';
  
  const highRiskCount = documents.filter(doc => doc.riskLevel === 'high').length;
  const pendingCount = documents.filter(doc => doc.status === 'pending').length;
  
  if (highRiskCount > 0) return 'high_risk';
  if (pendingCount > 0) return 'pending';
  return 'safe';
}

/**
 * 빈 위험성평가 데이터 생성 함수
 */
function createEmptyRiskData(tongPlace, contractor) {
  return {
    tongnum: tongPlace.uuid,
    tongName: tongPlace.name || '현장명 없음',
    riskCount: 0,
    totalRiskCount: 0,
    targetWorkers: 0,
    confirmationRate: 0,
    actionResults: 0,
    additionalRisks: 0,
    status: 'error',
    completedCount: 0,
    pendingCount: 0,
    draftCount: 0,
    rejectedCount: 0,
    chartData: { name: tongPlace.name, completed: 0, pending: 0, draft: 0, total: 0, confirmationRate: 0 },
    riskLevelBreakdown: { high: 0, medium: 0, low: 0 },
    riskDetails: [],
    siteInfo: { tongPlaceUUID: tongPlace.uuid, siteName: tongPlace.name, contractorUUID: contractor.uuid, contractorName: contractor.name, siteManager: null },
    pagination: { total: 0, page: 1, count: 100, totalPages: 0 },
    lastUpdate: new Date().toISOString(),
    dataSource: 'HongTongAPI',
    loadSuccess: false
  };
}
}
```

## ⚠️ 위험치워줘 관리 (`removedanger.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const data = await service.getDangerListByOffice(startDate, endDate);
```

### API 의존성 체인 분석

#### 🔗 복합 API 호출 패턴 (다중 현장 통합)
**실제 필요한 API 체인**:
1. `getUserProfile()` → 사용자 접근 가능한 현장 정보 수집
2. `Promise.allSettled()` → 각 현장별 위험 신고 데이터 병렬 호출
3. 날짜 범위별 데이터 통합 및 UI 포맷 변환

#### 🎯 `getDangerListByOffice` 복합 API 매핑
**기존 엔드포인트**: `/hq/getDangerListByOffice.php` (단일 API)
**신규 엔드포인트**: 복합 API 체인

**Step 1: 사용자 프로필 및 접근 권한 확인**
```javascript
const profileResponse = await service.getMyProfile(userInfo.getUserInfo().userSeq);
const accessibleSites = profileResponse.tongPlaces || [];
```

**Step 2: 각 현장별 활성 알림 및 사고 데이터 조회**
```javascript
const dangerPromises = accessibleSites.map(siteInfo => {
  return Promise.all([
    // 활성 알림 데이터
    service.getAttendanceAccidentsActiveAlerts({
      tongPlaceUUID: siteInfo.tongPlace.uuid,
      contractorUUID: siteInfo.contractor.uuid,
      startDate: `${startDate}T00:00:00.000Z`,
      endDate: `${endDate}T23:59:59.999Z`,
      alertType: 'all', // danger, accident, emergency, all
      status: 'all', // active, resolved, pending, all
      severity: 'all', // low, medium, high, critical, all
      page: 1,
      count: 100
    }),
    // 사고 목록 데이터
    service.getAttendanceAccidentsList(
      siteInfo.tongPlace.uuid,
      {
        contractorUUID: siteInfo.contractor.uuid,
        startDate: `${startDate}T00:00:00.000Z`,
        endDate: `${endDate}T23:59:59.999Z`,
        incidentType: 'all',
        page: 1,
        count: 100
      }
    )
  ]);
});
```

**복합 파라미터 의존성 검증**:
- ✅ `tongPlaceUUID`: 시공사 관리 현장 목록에서 추출
- ✅ `contractorUUID`: 사용자 정보에서 직접 확보
- ✅ `startDate, endDate`: 컴포넌트 state에서 직접 제공 (ISO 8601 형식으로 변환)
- ✅ `alertType, status, severity`: 'all'로 고정 가능
- ✅ `page, count`: 기본값 설정

**HongTongAPI 매핑 API**:
- 🎯 **`GET /v1/contractors/search-tong-place/{contractorUUID}`** (시공사 관리 현장 목록)
- 🎯 **`GET /v1/safety-incident-response/attendance-accidents-active-alerts`** (활성 알림)
- 🎯 **`GET /v1/attendance-accidents/list/{tongPlaceUUID}`** (사고 목록)

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 위험치워줘 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 위험치워줘 현황 데이터 배열
 */
function mapDangerReportForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { sites: [{ siteId, siteName, totalReports, resolvedReports, pendingReports, processingRate }] }
  
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI 테이블 필드 매핑
    tongnum: site.siteId || site.tongPlaceUUID,
    tongName: site.siteName || '현장명 없음',
    
    // 위험치워줘 데이터
    totalReports: site.totalDangerReports || 0,     // 전체 신고 건수
    resolvedReports: site.resolvedDangerReports || 0, // 해결된 건수
    pendingReports: site.pendingDangerReports || 0,   // 미해결 건수
    processingRate: site.processingRate || 0,         // 처리율 (%)
    
    // 상태별 분류
    emergencyReports: site.emergencyReports || 0,     // 긴급 신고
    normalReports: site.normalReports || 0,           // 일반 신고
    
    // 시간별 통계
    todayReports: site.todayReports || 0,             // 오늘 신고
    weekReports: site.weekReports || 0,               // 주간 신고
    monthReports: site.monthReports || 0,             // 월간 신고
    
    // 차트용 데이터
    chartData: {
      name: site.siteName,
      resolved: site.resolvedDangerReports || 0,
      pending: site.pendingDangerReports || 0,
      total: site.totalDangerReports || 0,
      processingRate: site.processingRate || 0
    },
    
    // 상세 신고 목록
    dangerDetails: site.dangerReports?.map(danger => ({
      reportId: danger.reportId,
      reportType: danger.dangerType || 'normal',
      severity: danger.severityLevel || 'medium',
      location: danger.location || '위치 미상',
      description: danger.description || '',
      reporterName: danger.reporterName || '신고자 미상',
      reportedDate: danger.reportedAt,
      resolvedDate: danger.resolvedAt || null,
      status: danger.status || 'pending',
      measures: danger.correctiveMeasures || ''
    })) || [],
    
    // 추가 정보
    lastUpdate: new Date().toISOString(),
    avgResolutionTime: site.avgResolutionHours || 0  // 평균 처리 시간(시간)
  }));
}
```

## 📋 무사고확인서 관리 (`no_accident.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const data = await service.getOffWorkListByOffice(date);
```

### API 의존성 체인 분석

#### 🎯 `getOffWorkListByOffice` API 매핑
**기존 엔드포인트**: `/hq/getOffWorkListByOffice.php`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  date: date                                    // 컴포넌트에서 전달 (YYYY-MM-DD)
}
```

**파라미터 의존성 검증**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능
- ✅ `date`: 컴포넌트 state에서 직접 제공

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/safety-compliance/regulatory-compliance-reporting`** (추천)
- **대안**: `GET /v1/attendance-accidents/list/{tongPlaceUUID}`

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 무사고확인서 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 무사고확인서 현황 데이터 배열
 */
function mapNoAccidentConfirmationForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { sites: [{ siteId, siteName, workerAttendance, managerAttendance, safeConfirmations, accidents }] }
  
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI 테이블 필드 매핑
    tongnum: site.siteId || site.tongPlaceUUID,
    tongName: site.siteName || '현장명 없음',
    
    // 출근 현황
    workerAttendance: site.workerAttendanceCount || 0,    // 근로자 출근
    managerAttendance: site.managerAttendanceCount || 0,  // 관리자 출근
    totalAttendance: site.totalAttendanceCount || 0,      // 전체 출근
    
    // 무사고 확인
    safeConfirmations: site.safeConfirmationCount || 0,   // 무사고 확인 건수
    confirmationRate: site.confirmationRate || 0,         // 확인율 (%)
    
    // 사고 현황
    accidentCount: site.accidentCount || 0,               // 사고 발생 건수
    injuryCount: site.injuryCount || 0,                   // 부상자 수
    accidentFreeDay: site.accidentFreeDays || 0,          // 무사고 일수
    
    // 상태 정보
    status: site.accidentCount > 0 ? 'accident' : 'safe', // 안전 상태
    lastAccidentDate: site.lastAccidentDate || null,      // 마지막 사고일
    
    // 차트용 데이터
    chartData: {
      name: site.siteName,
      safeConfirmations: site.safeConfirmationCount || 0,
      totalAttendance: site.totalAttendanceCount || 0,
      accidentCount: site.accidentCount || 0,
      confirmationRate: site.confirmationRate || 0
    },
    
    // 상세 확인 목록
    confirmationDetails: site.confirmations?.map(confirmation => ({
      confirmationId: confirmation.confirmationId,
      workerName: confirmation.workerName || '',
      workType: confirmation.workType || '',
      startTime: confirmation.workStartTime,
      endTime: confirmation.workEndTime,
      safetyCheck: confirmation.safetyCheckComplete || false,
      exitConfirmed: confirmation.exitConfirmed || false,
      confirmedBy: confirmation.confirmedByName || '',
      confirmedAt: confirmation.confirmedAt
    })) || [],
    
    // 사고 상세 (있는 경우)
    accidentDetails: site.accidents?.map(accident => ({
      accidentId: accident.accidentId,
      accidentType: accident.accidentType || 'minor',
      severity: accident.severity || 'low',
      location: accident.location || '',
      description: accident.description || '',
      injuredWorker: accident.injuredWorkerName || '',
      occurredAt: accident.occurredAt,
      reportedAt: accident.reportedAt,
      status: accident.status || 'reported'
    })) || [],
    
    // 추가 정보
    lastUpdate: new Date().toISOString(),
    safetyOfficer: site.safetyOfficerName || '안전관리자 미지정'
  }));
}
```

## 🚨 위급사이렌 관리 (`siren.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const data = await service.getSirenListByOffice(startDate, endDate);
```

### API 의존성 체인 분석

#### 🎯 `getSirenListByOffice` API 매핑
**기존 엔드포인트**: `/hq/getSirenListByOffice.php`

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
- 🎯 **`GET /v1/emergency-sirens/create-emergency-siren`** (추천)
- **대안**: `PATCH /v1/emergency-sirens/{emergencySirenId}/escape-targets/escape-state`

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 위급사이렌 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 위급사이렌 현황 데이터 배열
 */
function mapEmergencySirenForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { sites: [{ siteId, siteName, emergencyAlerts, alertTypes, responseTime }] }
  
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI 테이블 필드 매핑
    tongnum: site.siteId || site.tongPlaceUUID,
    tongName: site.siteName || '현장명 없음',
    
    // 위급사이렌 데이터
    totalAlerts: site.emergencyAlertCount || 0,           // 전체 경보 건수
    fireAlerts: site.fireAlertCount || 0,                 // 화재 경보
    evacuationAlerts: site.evacuationAlertCount || 0,     // 대피 경보
    accidentAlerts: site.accidentAlertCount || 0,         // 사고 경보
    medicalAlerts: site.medicalAlertCount || 0,           // 의료 응급
    
    // 응답 현황
    avgResponseTime: site.avgResponseTimeMinutes || 0,    // 평균 응답 시간(분)
    successfulEvacuations: site.successfulEvacuations || 0, // 성공적 대피 수
    totalTargetWorkers: site.totalTargetWorkers || 0,     // 대상 근로자 수
    evacuatedWorkers: site.evacuatedWorkers || 0,         // 대피한 근로자 수
    
    // 상태 정보
    activeAlerts: site.activeAlertCount || 0,             // 진행중인 경보
    resolvedAlerts: site.resolvedAlertCount || 0,         // 해결된 경보
    evacuationRate: site.evacuationRate || 0,            // 대피 성공율 (%)
    
    // 차트용 데이터
    chartData: {
      name: site.siteName,
      totalAlerts: site.emergencyAlertCount || 0,
      fireAlerts: site.fireAlertCount || 0,
      evacuationAlerts: site.evacuationAlertCount || 0,
      accidentAlerts: site.accidentAlertCount || 0,
      avgResponseTime: site.avgResponseTimeMinutes || 0
    },
    
    // 상세 경보 목록
    sirenDetails: site.emergencyAlerts?.map(alert => ({
      alertId: alert.emergencySirenId,
      alertType: alert.emergencyType || 'general',
      severity: alert.severityLevel || 'medium',
      location: alert.location || '위치 미상',
      description: alert.description || '',
      triggeredBy: alert.triggeredByName || '트리거 미상',
      triggeredAt: alert.triggeredAt,
      resolvedAt: alert.resolvedAt || null,
      responseTime: alert.responseTimeMinutes || 0,
      status: alert.status || 'active',
      targetWorkers: alert.targetWorkerCount || 0,
      evacuatedWorkers: alert.evacuatedWorkerCount || 0,
      evacuationSuccess: alert.evacuationSuccessful || false
    })) || [],
    
    // 추가 정보
    lastUpdate: new Date().toISOString(),
    emergencyContactPerson: site.emergencyContactName || '비상연락망 미지정',
    emergencyPhone: site.emergencyContactPhone || ''
  }));
}
```

## 🔗 통합 안전 관리 데이터 로더

```javascript
/**
 * 안전 관리 모든 데이터를 통합적으로 로드하는 함수
 * @param {string} type - 'risk', 'danger', 'noaccident', 'siren' 중 하나
 * @param {string} dateOrStartDate - 날짜 또는 시작 날짜
 * @param {string} endDate - 종료 날짜 (범위 조회시에만 사용)
 * @returns {Promise<Object>} 통합된 안전 관리 데이터
 */
async function loadSafetyManagementData(type, dateOrStartDate, endDate = null) {
  try {
    // 사용자 정보 확보
    const userInfo = require('../utils/userInfo');
    const officeSeq = userInfo.getUserInfo().officeSeq;
    
    // API 파라미터 생성
    const apiParams = {
      officeSeq: officeSeq
    };
    
    // 타입별 파라미터 추가
    if (type === 'risk' || type === 'noaccident') {
      apiParams.date = dateOrStartDate;
    } else if (type === 'danger' || type === 'siren') {
      apiParams.startDate = dateOrStartDate;
      apiParams.endDate = endDate || dateOrStartDate;
    }
    
    // HongTongAPI 호출
    let apiResponse;
    let mappedData;
    
    switch (type) {
      case 'risk':
        apiResponse = await service.getRiskAssessmentsByOffice(apiParams);
        mappedData = {
          riskList: mapRiskAssessmentForUI(apiResponse),
          type: 'risk'
        };
        break;
        
      case 'danger':
        apiResponse = await service.getDangerReportsByOffice(apiParams);
        mappedData = {
          dangerList: mapDangerReportForUI(apiResponse),
          type: 'danger'
        };
        break;
        
      case 'noaccident':
        apiResponse = await service.getNoAccidentConfirmationsByOffice(apiParams);
        mappedData = {
          noAccidentList: mapNoAccidentConfirmationForUI(apiResponse),
          type: 'noaccident'
        };
        break;
        
      case 'siren':
        apiResponse = await service.getEmergencySirensByOffice(apiParams);
        mappedData = {
          sirenList: mapEmergencySirenForUI(apiResponse),
          type: 'siren'
        };
        break;
        
      default:
        throw new Error(`지원되지 않는 안전 관리 타입: ${type}`);
    }
    
    return {
      data: mappedData,
      success: true,
      loadTime: new Date().toISOString(),
      params: apiParams,
      summary: calculateSafetyStatistics(mappedData, type)
    };
    
  } catch (error) {
    console.error('안전 관리 데이터 로드 실패:', error);
    
    return {
      data: getEmptySafetyData(type),
      success: false,
      error: error.message,
      loadTime: new Date().toISOString()
    };
  }
}

/**
 * 안전 관리 통계 계산
 * @param {Object} data - 매핑된 안전 관리 데이터
 * @param {string} type - 데이터 타입
 * @returns {Object} 통계 요약
 */
function calculateSafetyStatistics(data, type) {
  const dataArray = Object.values(data)[0]; // 첫 번째 배열 데이터 가져오기
  
  if (!Array.isArray(dataArray) || dataArray.length === 0) {
    return { totalSites: 0, totalItems: 0 };
  }
  
  const totalSites = dataArray.length;
  
  switch (type) {
    case 'risk':
      return {
        totalSites: totalSites,
        totalRiskAssessments: dataArray.reduce((sum, site) => sum + site.riskCount, 0),
        avgConfirmationRate: totalSites > 0 ? 
          dataArray.reduce((sum, site) => sum + site.confirmationRate, 0) / totalSites : 0,
        totalTargetWorkers: dataArray.reduce((sum, site) => sum + site.targetWorkers, 0)
      };
      
    case 'danger':
      return {
        totalSites: totalSites,
        totalReports: dataArray.reduce((sum, site) => sum + site.totalReports, 0),
        resolvedReports: dataArray.reduce((sum, site) => sum + site.resolvedReports, 0),
        avgProcessingRate: totalSites > 0 ? 
          dataArray.reduce((sum, site) => sum + site.processingRate, 0) / totalSites : 0
      };
      
    case 'noaccident':
      return {
        totalSites: totalSites,
        totalAttendance: dataArray.reduce((sum, site) => sum + site.totalAttendance, 0),
        totalConfirmations: dataArray.reduce((sum, site) => sum + site.safeConfirmations, 0),
        totalAccidents: dataArray.reduce((sum, site) => sum + site.accidentCount, 0),
        avgConfirmationRate: totalSites > 0 ? 
          dataArray.reduce((sum, site) => sum + site.confirmationRate, 0) / totalSites : 0
      };
      
    case 'siren':
      return {
        totalSites: totalSites,
        totalAlerts: dataArray.reduce((sum, site) => sum + site.totalAlerts, 0),
        activeAlerts: dataArray.reduce((sum, site) => sum + site.activeAlerts, 0),
        avgResponseTime: totalSites > 0 ? 
          dataArray.reduce((sum, site) => sum + site.avgResponseTime, 0) / totalSites : 0,
        avgEvacuationRate: totalSites > 0 ? 
          dataArray.reduce((sum, site) => sum + site.evacuationRate, 0) / totalSites : 0
      };
      
    default:
      return { totalSites: totalSites, totalItems: 0 };
  }
}

/**
 * 빈 안전 관리 데이터 생성
 * @param {string} type - 데이터 타입
 * @returns {Object} 빈 데이터 객체
 */
function getEmptySafetyData(type) {
  const emptyArray = [];
  
  switch (type) {
    case 'risk':
      return { riskList: emptyArray, type: 'risk' };
    case 'danger':
      return { dangerList: emptyArray, type: 'danger' };
    case 'noaccident':
      return { noAccidentList: emptyArray, type: 'noaccident' };
    case 'siren':
      return { sirenList: emptyArray, type: 'siren' };
    default:
      return { list: emptyArray, type: type };
  }
}
```

## 🧪 테스트 계획

### API 연동 테스트
```javascript
describe('Safety Management API Integration', () => {
  test('위험성평가 데이터 로드', async () => {
    const result = await loadSafetyManagementData('risk', '2025-09-05');
    expect(result.success).toBe(true);
    expect(result.data.riskList).toBeDefined();
    expect(Array.isArray(result.data.riskList)).toBe(true);
  });
  
  test('위험치워줘 데이터 로드', async () => {
    const result = await loadSafetyManagementData('danger', '2025-09-01', '2025-09-05');
    expect(result.success).toBe(true);
    expect(result.data.dangerList).toBeDefined();
  });
  
  test('안전 데이터 매핑 정확성', () => {
    const mockResponse = {
      sites: [{
        siteId: 1,
        siteName: '테스트현장',
        riskAssessmentCount: 10,
        confirmationRate: 85
      }]
    };
    
    const mapped = mapRiskAssessmentForUI(mockResponse);
    expect(mapped[0].tongName).toBe('테스트현장');
    expect(mapped[0].riskCount).toBe(10);
    expect(mapped[0].confirmationRate).toBe(85);
  });
});
```

## 🚀 구현 우선순위

### Phase 1: 기본 기능 (Week 1)
1. ✅ 위험성평가 API 매핑
2. ✅ 기본 테이블 및 차트 표시
3. ✅ 날짜 선택 기능

### Phase 2: 완전한 기능 (Week 2)
1. 🔄 위험치워줘 API 매핑
2. 🔄 무사고확인서 API 매핑
3. 🔄 위급사이렌 API 매핑

### Phase 3: 최적화 (Week 3)
1. ⏳ 실시간 알림 시스템
2. ⏳ 성능 최적화
3. ⏳ 모바일 대응

## 📝 결론

안전 관리 페이지들의 API 매핑 특징:

1. **중요도 높음**: 안전 관련 데이터는 실시간성과 정확성이 중요
2. **복합적 데이터**: 출근, 사고, 확인 등 여러 도메인 데이터 통합 필요
3. **상태 관리**: 진행중/완료/대기 등 다양한 상태 정보 관리
4. **알림 연동**: 위급상황 발생시 실시간 알림 시스템 연동 필요

다음 단계로 교육 관리 및 근로자 관리 페이지들의 API 매핑 분석을 진행할 예정입니다.

## 🛠️ 통합 안전 관리 헬퍼 함수들

```javascript
/**
 * 종합 안전 상태 결정 함수
 */
function determineSafetyStatus(riskDocuments, accidents, sirens) {
  if (sirens.length > 0) return 'emergency';
  if (accidents.filter(acc => acc.severity === 'high').length > 0) return 'critical';
  if (riskDocuments.filter(doc => doc.riskLevel === 'high').length > 3) return 'high';
  if (accidents.length > 0 || riskDocuments.length > 5) return 'warning';
  return 'safe';
}

/**
 * 알림 레벨 계산 함수
 */
function calculateAlertLevel(riskDocuments, accidents, sirens) {
  let alertScore = 0;
  
  // 위급사이렌: 가장 높은 우선순위
  alertScore += sirens.length * 50;
  
  // 출근 사고: 심각도에 따라 점수 차등
  alertScore += accidents.filter(acc => acc.severity === 'high').length * 30;
  alertScore += accidents.filter(acc => acc.severity === 'medium').length * 15;
  alertScore += accidents.filter(acc => acc.severity === 'low').length * 5;
  
  // 위험성평가: 매우 높음/높음/보통/낮음
  alertScore += riskDocuments.filter(doc => doc.riskLevel === 'critical').length * 25;
  alertScore += riskDocuments.filter(doc => doc.riskLevel === 'high').length * 15;
  alertScore += riskDocuments.filter(doc => doc.riskLevel === 'medium').length * 8;
  alertScore += riskDocuments.filter(doc => doc.riskLevel === 'low').length * 3;
  
  if (alertScore >= 100) return 'critical';
  if (alertScore >= 50) return 'high';
  if (alertScore >= 20) return 'medium';
  if (alertScore > 0) return 'low';
  return 'none';
}

/**
 * 안전 점수 계산 함수 (0-100 점)
 */
function calculateSafetyScore(riskDocuments, accidents, sirens) {
  let baseScore = 100;
  
  // 위급사이렌이 있으면 점수 대폭 감점
  baseScore -= sirens.length * 40;
  
  // 출근 사고에 따른 감점
  baseScore -= accidents.filter(acc => acc.severity === 'high').length * 25;
  baseScore -= accidents.filter(acc => acc.severity === 'medium').length * 15;
  baseScore -= accidents.filter(acc => acc.severity === 'low').length * 5;
  
  // 위험성평가에 따른 감점
  baseScore -= riskDocuments.filter(doc => doc.riskLevel === 'critical').length * 20;
  baseScore -= riskDocuments.filter(doc => doc.riskLevel === 'high').length * 12;
  baseScore -= riskDocuments.filter(doc => doc.riskLevel === 'medium').length * 5;
  baseScore -= riskDocuments.filter(doc => doc.riskLevel === 'low').length * 2;
  
  return Math.max(0, Math.min(100, baseScore));
}

/**
 * 비어있는 안전 데이터 생성 함수
 */
function createEmptySafetyData(tongPlace, contractorUUID) {
  return {
    tongnum: tongPlace.uuid,
    tongName: tongPlace.name || '현장명 없음',
    location: tongPlace.address || '위치 정보 없음',
    riskCount: 0,
    totalRiskCount: 0,
    riskDocuments: [],
    accidentCount: 0,
    totalAccidentCount: 0,
    accidents: [],
    activeSirenCount: 0,
    totalSirenCount: 0,
    sirens: [],
    safetyStatus: 'unknown',
    alertLevel: 'none',
    completedTasks: 0,
    pendingTasks: 0,
    urgentIssues: 0,
    chartData: {
      name: tongPlace.name,
      risk: 0,
      accidents: 0,
      sirens: 0,
      safetyScore: 0,
      color: '#cccccc'
    },
    lastUpdate: new Date().toISOString(),
    status: 'no_data',
    error: '안전 관리 데이터 로드 실패'
  };
}
```