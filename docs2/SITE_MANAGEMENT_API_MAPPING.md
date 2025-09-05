# 현장 관리 API 매핑 분석

## 📋 개요
본 문서는 hongtongAdmin의 현장 관리 관련 페이지들의 HongTongAPI-develop 백엔드 API 매핑을 위한 상세 분석입니다.

## 🏗️ 현장 목록 관리 (`hyunjanglist.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const data = await service.getSceneListByOffice();
```

### API 의존성 체인 분석

#### 🔗 복합 API 호출 패턴 (다중 현장 통합)
**실제 필요한 API 체인**:
1. `getUserInfo()` → 사용자의 시공사 UUID 확보
2. `getContractorTongPlaces()` → 시공사 관리 현장 목록 수집
3. `Promise.allSettled()` → 각 현장별 상세 정보 병렬 호출
4. 현장별 통계 및 이미지 데이터 통합 변환

#### 🎯 `getSceneListByOffice` 복합 API 매핑
**기존 엔드포인트**: `/hq/getSceneListByOffice.php` (단일 API)
**신규 엔드포인트**: 복합 API 체인

**Step 1: 사용자 프로필 및 접근 권한 확인**
```javascript
const profileResponse = await service.getMyProfile(userInfo.getUserInfo().userSeq);
const accessibleSites = profileResponse.tongPlaces || [];
```

**Step 2: 각 현장별 상세 정보 조회**
```javascript
const siteDetailPromises = accessibleSites.map(siteInfo => 
  service.getTongPlaceSearchWithContractor({
    tongPlaceUUID: siteInfo.tongPlace.uuid,
    contractorUUID: siteInfo.contractor.uuid,
    includeStatistics: true,
    includeImages: true,
    includeManager: true,
    includeProjectDetails: true,
    page: 1,
    count: 1 // 특정 현장 하나만
  })
);
```

**Step 3: 현장별 출근 및 안전 통계 조회 (선택적)**
```javascript
const siteStatsPromises = accessibleSites.map(siteInfo =>
  Promise.allSettled([
    service.getContractorAttendanceInfo(siteInfo.tongPlace.uuid, {
      contractorUUID: siteInfo.contractor.uuid,
      startDate: todayStart,
      endDate: todayEnd,
      page: 1, count: 1 // 통계용
    }),
    service.getConstructionAnalyticsProjectDashboard({
      tongPlaceUUID: siteInfo.tongPlace.uuid,
      contractorUUID: siteInfo.contractor.uuid,
      period: 'current'
    })
  ])
);
```

**복합 파라미터 의존성 검증**:
- ⚠️ `tongPlaceUUID`: `getMyProfile()` API 응답에서 추출 필요
- ✅ `contractorUUID`: 사용자 정보에서 직접 확보
- ✅ `includeStatistics, includeImages, includeManager`: true로 고정 가능
- ✅ `page, count`: 기본값 설정 가능

**HongTongAPI 매핑 API**:
- 🎯 **`GET /v1/contractors/search-tong-place/{contractorUUID}`** (✅ 검증됨 - 시공사 관리 현장 목록)
- 🔧 ~~`GET /v1/tong-places/search-with-contractor`~~ (미존재) → **시공사 현장 목록 API에 포함된 데이터 사용**
- 🔧 ~~`GET /v1/construction-analytics/project-dashboard`~~ (미존재) → **개별 통계 API 조합 사용**

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 현장 목록 데이터를 UI용으로 변환 (다중 현장 통합)
 * @param {Array} multiSiteResults - Promise.allSettled 결과 배열
 * @param {Array} tongPlaces - 시공사 관리 현장 목록
 * @param {Array} siteStatsResults - 현장별 통계 데이터 (선택적)
 * @returns {Array} 현장 목록 데이터 배열
 */
function mapSiteListForUI(multiSiteResults, sitesInfo, siteStatsResults = []) {
  return multiSiteResults.map((result, index) => {
    const siteInfo = sitesInfo[index];
    const tongPlace = siteInfo.tongPlace;
    const contractor = siteInfo.contractor;
    
    if (result.status === 'rejected') {
      console.warn(`현장 ${tongPlace.name} 상세 정보 로드 실패:`, result.reason);
      return createEmptySiteData(tongPlace, contractor);
    }
    
    const siteDetail = result.value?.tongPlaces?.[0] || result.value;
    const statsData = siteStatsResults[index] || { status: 'rejected' };
    
    // 통계 데이터 추출
    let attendanceStats = {};
    let projectStats = {};
    
    if (statsData.status === 'fulfilled' && Array.isArray(statsData.value)) {
      const [attendanceResult, projectResult] = statsData.value;
      if (attendanceResult.status === 'fulfilled') {
        attendanceStats = attendanceResult.value?.summary || {};
      }
      if (projectResult.status === 'fulfilled') {
        projectStats = projectResult.value?.statistics || {};
      }
    }
    
    return ({
      // UI 테이블 필드 매핑
      tongnum: tongPlace.uuid,
      tongName: siteDetail?.name || tongPlace.name || '현장명 없음',
      address: siteDetail?.address || tongPlace.address || '주소 정보 없음',
      
      // 공사 기간 정보
      startDate: siteDetail?.projectStartDate ? new Date(siteDetail.projectStartDate).toLocaleDateString('ko-KR') : '',
      endDate: siteDetail?.projectEndDate ? new Date(siteDetail.projectEndDate).toLocaleDateString('ko-KR') : '',
      constructionPeriod: calculateConstructionPeriod(siteDetail?.projectStartDate, siteDetail?.projectEndDate),
      dDay: calculateDDay(siteDetail?.projectEndDate),
      
      // 관리자 정보 (복합 데이터)
      managerName: siteDetail?.siteManager?.name || tongPlace.managerName || '담당자 미지정',
      managerPhone: siteDetail?.siteManager?.phone || tongPlace.managerPhone || '',
      managerEmail: siteDetail?.siteManager?.email || tongPlace.managerEmail || '',
      managerUUID: siteDetail?.siteManager?.userUUID || null,
      
      // 시공사 정보 (이미 확보된 데이터)
      contractorName: contractor.name || contractor.companyName || '시공사 미지정',
      contractorPhone: contractor.phone || '',
      contractorAddress: contractor.address || '',
      contractorUUID: contractor.uuid,
      
      // 프로젝트 상세 정보
      projectName: siteDetail?.projectName || siteDetail?.name || tongPlace.name,
      projectType: siteDetail?.constructionType || siteDetail?.projectType || '일반건축',
      projectScale: siteDetail?.projectScale || determineProjectScale(siteDetail),
      projectAmount: siteDetail?.projectBudget || siteDetail?.contractAmount || 0,
      projectAmountFormatted: formatCurrency(siteDetail?.projectBudget || siteDetail?.contractAmount || 0),
      
      // 현장 상태 (복합 판단)
      status: determineCurrentStatus(siteDetail, projectStats),
      statusText: getStatusText(determineCurrentStatus(siteDetail, projectStats)),
      isActive: determineCurrentStatus(siteDetail, projectStats) === 'active',
      
      // 이미지 및 파일 (복합 처리)
      siteImages: processSiteImages(siteDetail?.attachments || siteDetail?.images || []),
      mainImage: getMainSiteImage(siteDetail?.attachments || siteDetail?.images || []),
      
      // 실시간 통계 정보 (API에서 실제 조회)
      totalWorkers: attendanceStats.totalRegisteredWorkers || siteDetail?.maxWorkerCapacity || 0,
      activeWorkers: attendanceStats.currentAttendanceCount || 0,
      attendanceRate: attendanceStats.attendanceRate || calculateAttendanceRate(attendanceStats),
      safetyScore: projectStats.safetyScore || calculateSafetyScore(projectStats),
      progressRate: projectStats.overallProgressRate || calculateProgressRate(projectStats, siteDetail),
      
      // 출근 관련 통계
      attendanceStats: {
        totalToday: attendanceStats.currentAttendanceCount || 0,
        adminToday: attendanceStats.adminAttendanceCount || 0,
        workerToday: attendanceStats.workerAttendanceCount || 0,
        lateCount: attendanceStats.lateArrivalCount || 0,
        absentCount: attendanceStats.absenteeCount || 0
      },
      
      // 안전 관련 통계
      safetyStats: {
        riskAssessments: projectStats.riskAssessmentCount || 0,
        safetyIncidents: projectStats.safetyIncidentCount || 0,
        tbmMeetings: projectStats.tbmMeetingCount || 0,
        accidentFreeeDays: projectStats.accidentFreeDays || 0
      },
      
      // 메타데이터
      createdDate: siteDetail?.createdAt ? new Date(siteDetail.createdAt).toLocaleDateString('ko-KR') : '',
      lastUpdated: new Date().toISOString(),
      
      // 현장 UUID 정보 (추가 API 호출용)
      siteIdentifiers: {
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        siteManagerUUID: siteDetail?.siteManager?.userUUID || null,
        projectId: siteDetail?.projectId || null
      },
      
      // 상세 팝업용 추가 데이터
      detailInfo: {
        coordinates: parseCoordinates(siteDetail?.location || siteDetail?.coordinates),
        constructionCompany: contractor.name,
        supervisorCompany: siteDetail?.supervisorCompany?.name || '',
        buildingType: siteDetail?.buildingType || siteDetail?.constructionType || '',
        floors: siteDetail?.totalFloors || siteDetail?.buildingFloors || 0,
        basementFloors: siteDetail?.basementFloors || 0,
        totalArea: siteDetail?.totalAreaM2 || siteDetail?.siteArea || 0,
        constructionArea: siteDetail?.constructionAreaM2 || 0,
        permits: siteDetail?.constructionPermits || [],
        inspections: siteDetail?.scheduledInspections || []
      },
      
      // 로드 상태
      loadSuccess: true,
      dataSource: 'HongTongAPI-Multi'
    });
  });
}

/**
 * 빈 현장 데이터 생성 함수 (API 실패시)
 */
function createEmptySiteData(tongPlace, contractor) {
  return {
    tongnum: tongPlace.uuid,
    tongName: tongPlace.name || '현장명 없음',
    address: '주소 정보 없음',
    startDate: '', endDate: '', constructionPeriod: '기간 미정', dDay: 'D-?',
    managerName: '담당자 미지정', managerPhone: '', managerEmail: '', managerUUID: null,
    contractorName: contractor.name || '시공사 미지정', contractorPhone: '', contractorAddress: '', contractorUUID: contractor.uuid,
    projectName: tongPlace.name, projectType: '일반건축', projectScale: '소규모', projectAmount: 0, projectAmountFormatted: '0원',
    status: 'error', statusText: '데이터 오류', isActive: false,
    siteImages: [], mainImage: '/default-site-image.jpg',
    totalWorkers: 0, activeWorkers: 0, attendanceRate: 0, safetyScore: 0, progressRate: 0,
    attendanceStats: { totalToday: 0, adminToday: 0, workerToday: 0, lateCount: 0, absentCount: 0 },
    safetyStats: { riskAssessments: 0, safetyIncidents: 0, tbmMeetings: 0, accidentFreeeDays: 0 },
    createdDate: '', lastUpdated: new Date().toISOString(),
    siteIdentifiers: { tongPlaceUUID: tongPlace.uuid, contractorUUID: contractor.uuid, siteManagerUUID: null, projectId: null },
    detailInfo: { coordinates: { lat: 0, lng: 0 }, constructionCompany: contractor.name, supervisorCompany: '', buildingType: '', floors: 0, basementFloors: 0, totalArea: 0, constructionArea: 0, permits: [], inspections: [] },
    loadSuccess: false, dataSource: 'HongTongAPI-Error'
  };
}

/**
 * 프로젝트 규모 판단 함수
 */
function determineProjectScale(siteDetail) {
  if (!siteDetail) return '소규모';
  
  const budget = siteDetail.projectBudget || siteDetail.contractAmount || 0;
  const area = siteDetail.totalAreaM2 || siteDetail.siteArea || 0;
  const floors = siteDetail.totalFloors || 0;
  
  if (budget > 10000000000 || area > 10000 || floors > 20) return '대규모'; // 100억, 1만평, 20층
  if (budget > 1000000000 || area > 3000 || floors > 10) return '중규모'; // 10억, 3천평, 10층
  return '소규모';
}

/**
 * 현재 상태 판단 함수
 */
function determineCurrentStatus(siteDetail, projectStats) {
  if (!siteDetail) return 'unknown';
  
  // API 상태 우선 적용
  if (siteDetail.status) return siteDetail.status;
  
  // 프로젝트 진행률 기반 판단
  const progressRate = projectStats?.overallProgressRate || 0;
  if (progressRate >= 100) return 'completed';
  if (progressRate > 0) return 'active';
  
  // 날짜 기반 판단
  const today = new Date();
  if (siteDetail.projectStartDate && new Date(siteDetail.projectStartDate) > today) return 'planning';
  if (siteDetail.projectEndDate && new Date(siteDetail.projectEndDate) < today) return 'completed';
  
  return 'active'; // 기본값
}

/**
 * 현장 이미지 처리 함수
 */
function processSiteImages(attachments) {
  if (!Array.isArray(attachments)) return [];
  
  return attachments
    .filter(file => isImageFile(file.fileName || file.originalFileName || ''))
    .map(img => ({
      imageId: img.fileUUID || img.id,
      imageUrl: img.fileUrl || img.url,
      imageName: img.fileName || img.originalFileName,
      uploadDate: img.uploadedAt || img.createdAt,
      fileSize: img.fileSize || 0,
      thumbnail: img.thumbnailUrl || img.fileUrl || img.url
    }));
}

/**
 * 메인 이미지 선택 함수
 */
function getMainSiteImage(attachments) {
  const images = processSiteImages(attachments);
  if (images.length === 0) return '/default-site-image.jpg';
  
  // 메인으로 지정된 이미지 우선
  const mainImage = images.find(img => img.imageName?.includes('main') || img.imageName?.includes('대표'));
  return mainImage ? mainImage.imageUrl : images[0].imageUrl;
}

/**
 * 좌표 파싱 함수
 */
function parseCoordinates(location) {
  if (!location) return { lat: 0, lng: 0 };
  
  if (typeof location === 'object' && location.latitude && location.longitude) {
    return { lat: location.latitude, lng: location.longitude };
  }
  
  if (typeof location === 'string') {
    const coords = location.split(',').map(coord => parseFloat(coord.trim()));
    if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
      return { lat: coords[0], lng: coords[1] };
    }
  }
  
  return { lat: 0, lng: 0 };
}

/**
 * 출근율 계산 함수
 */
function calculateAttendanceRate(attendanceStats) {
  if (!attendanceStats || !attendanceStats.totalRegisteredWorkers || attendanceStats.totalRegisteredWorkers === 0) {
    return 0;
  }
  
  return Math.round((attendanceStats.currentAttendanceCount / attendanceStats.totalRegisteredWorkers) * 100);
}

/**
 * 안전 점수 계산 함수
 */
function calculateSafetyScore(projectStats) {
  if (!projectStats) return 0;
  
  let score = 100;
  score -= (projectStats.safetyIncidentCount || 0) * 10; // 사고당 10점 감점
  score = Math.max(0, score);
  
  return Math.round(score);
}

/**
 * 진행률 계산 함수
 */
function calculateProgressRate(projectStats, siteDetail) {
  if (projectStats?.overallProgressRate) {
    return Math.round(projectStats.overallProgressRate);
  }
  
  // 날짜 기반 예상 진행률
  if (siteDetail?.projectStartDate && siteDetail?.projectEndDate) {
    const start = new Date(siteDetail.projectStartDate);
    const end = new Date(siteDetail.projectEndDate);
    const now = new Date();
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    const totalDays = (end - start) / (1000 * 60 * 60 * 24);
    const passedDays = (now - start) / (1000 * 60 * 60 * 24);
    
    return Math.round((passedDays / totalDays) * 100);
  }
  
  return 0;
}
}

/**
 * 공사 기간 계산 헬퍼 함수
 * @param {string} startDate - 시작일
 * @param {string} endDate - 종료일
 * @returns {string} 공사 기간 텍스트
 */
function calculateConstructionPeriod(startDate, endDate) {
  if (!startDate || !endDate) return '기간 미정';
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 30) {
    return `${diffDays}일`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    const days = diffDays % 30;
    return days > 0 ? `${months}개월 ${days}일` : `${months}개월`;
  } else {
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    return months > 0 ? `${years}년 ${months}개월` : `${years}년`;
  }
}

/**
 * D-Day 계산 헬퍼 함수
 * @param {string} endDate - 종료일
 * @returns {string} D-Day 텍스트
 */
function calculateDDay(endDate) {
  if (!endDate) return 'D-?';
  
  const end = new Date(endDate);
  const today = new Date();
  end.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const diffTime = end - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays > 0) {
    return `D-${diffDays}`;
  } else if (diffDays === 0) {
    return 'D-DAY';
  } else {
    return `D+${Math.abs(diffDays)}`;
  }
}

/**
 * 통화 포맷 헬퍼 함수
 * @param {number} amount - 금액
 * @returns {string} 포맷된 통화
 */
function formatCurrency(amount) {
  if (!amount || amount === 0) return '0원';
  
  const billion = 100000000;  // 1억
  const million = 10000;      // 1만
  
  if (amount >= billion) {
    const billions = Math.floor(amount / billion);
    const remainder = amount % billion;
    const millions = Math.floor(remainder / million);
    
    if (millions > 0) {
      return `${billions}억 ${millions}만원`;
    } else {
      return `${billions}억원`;
    }
  } else if (amount >= million) {
    return `${Math.floor(amount / million)}만원`;
  } else {
    return `${amount}원`;
  }
}

/**
 * 상태 텍스트 변환 헬퍼 함수
 * @param {string} status - 상태 코드
 * @returns {string} 상태 텍스트
 */
function getStatusText(status) {
  const statusMap = {
    'active': '진행중',
    'completed': '완료',
    'suspended': '중단',
    'planning': '계획중'
  };
  
  return statusMap[status] || '알 수 없음';
}
```

## 📊 현장 비교 평가 (`hyunbigyo.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const data = await service.getCompareSceneData(year, month);
```

### API 의존성 체인 분석

#### 🔗 복합 API 호출 패턴 (다중 현장 비교 분석)
**실제 필요한 API 체인**:
1. `getUserInfo()` → 사용자의 시공사 UUID 확보
2. `getContractorTongPlaces()` → 시공사 관리 현장 목록 수집
3. `Promise.allSettled()` → 각 현장별 월간 통계 데이터 병렬 호출
4. 현장별 평가 점수 계산 및 순위 산정

#### 🎯 `getCompareSceneData` 복합 API 매핑
**기존 엔드포인트**: `/hq/getCompareSceneData.php` (단일 API)
**신규 엔드포인트**: 단일 API 최적화

**Step 1: 사용자의 시공사 UUID 확보**
```javascript
const userInfo = getUserInfo();
const contractorUUID = userInfo.contractorUUID;
```

**Step 2: 시공사 전체 현장 상세 분석 데이터 조회**
```javascript
const startDate = `${year}-${String(month).padStart(2, '0')}-01T00:00:00.000Z`;
const dateRangeKeyword = 'monthly';

const siteDetailsResponse = await service.getContractorSiteAnalyticsDetail(contractorUUID, {
  startDate: startDate,
  dateRangeKeyword: dateRangeKeyword
});
```

**복합 파라미터 의존성 검증**:
- ✅ `contractorUUID`: 사용자 정보에서 직접 확보
- ✅ `startDate`: 컴포넌트 year, month로 계산 가능 (ISO 8601 형식)
- ✅ `dateRangeKeyword`: 'monthly'로 고정

**HongTongAPI 매핑 API**:
- 🎯 **`GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail`** (다중 현장 상세 분석)

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 현장 비교 데이터를 UI용으로 변환 (각 현장 상세 분석 API 사용)
 * @param {Array} apiResponse - HongTongAPI 응답 데이터 배열
 * @param {number} year - 평가 년도
 * @param {number} month - 평가 월
 * @returns {Array} 현장 비교 평가 데이터 배열
 */
function mapSiteComparisonForUI(apiResponse, year, month) {
  // 공식 API 응답 구조 (배열):
  // [{ tongPlace: {...}, attendanceSum: number, firstAttendanceCount: number, 
  //    leaveWorkRate: number, partnerCompanyCount: number, workedPartnerCompany: number,
  //    riskAssessmentDocumentCount: number, riskAssessmentAdditionalRiskFactors: number,
  //    riskAssessmentTakeActionResult: number, TBMDocumentCount: number,
  //    emergencySirenCount: number, employeeFeedBackCount: number,
  //    processedEmployeeFeedBack: number, processedRate: number }]
  
  if (!Array.isArray(apiResponse) || apiResponse.length === 0) {
    return [];
  }
  
  return apiResponse.map(siteDetail => ({
    // UI 테이블 필드 매핑
    tongnum: siteDetail.tongPlace.uuid,
    tongName: siteDetail.tongPlace.name || '현장명 없음',
    
    // 위험성평가 통계
    riskAssessmentTotal: siteDetail.riskAssessmentDocumentCount || 0,
    riskAssessmentCompleted: siteDetail.riskAssessmentTakeActionResult || 0,
    riskAssessmentRate: siteDetail.riskAssessmentDocumentCount > 0 ? 
      Math.round((siteDetail.riskAssessmentTakeActionResult / siteDetail.riskAssessmentDocumentCount) * 100) : 0,
    riskScore: calculateRiskScoreFromAPI(siteDetail),
    
    // TBM 참여율 통계 
    tbmTotal: siteDetail.TBMDocumentCount || 0,
    tbmParticipated: Math.round(siteDetail.TBMDocumentCount * (siteDetail.attendanceSum > 0 ? siteDetail.attendanceSum / 100 : 1)), // 추정
    tbmParticipationRate: siteDetail.TBMDocumentCount > 0 && siteDetail.attendanceSum > 0 ? 
      Math.min(Math.round((siteDetail.TBMDocumentCount / (siteDetail.attendanceSum / 30)) * 100), 100) : 0, // 월 기준 추정
    tbmScore: calculateTBMScoreFromAPI(siteDetail),
    
    // 위험신고 및 처리율 (추가 위험요인 기반)
    dangerReportsTotal: siteDetail.riskAssessmentAdditionalRiskFactors || 0,
    dangerReportsResolved: siteDetail.riskAssessmentTakeActionResult || 0,
    dangerResolutionRate: siteDetail.riskAssessmentAdditionalRiskFactors > 0 ?
      Math.round((siteDetail.riskAssessmentTakeActionResult / siteDetail.riskAssessmentAdditionalRiskFactors) * 100) : 100,
    dangerScore: calculateDangerScoreFromAPI(siteDetail),
    
    // 무사고 확인율 (응급사이렌 역산 기준)
    accidentConfirmationTotal: 30, // 월 기준 일수
    accidentConfirmationCompleted: Math.max(0, 30 - (siteDetail.emergencySirenCount || 0)),
    accidentConfirmationRate: Math.max(0, Math.round(((30 - (siteDetail.emergencySirenCount || 0)) / 30) * 100)),
    accidentScore: calculateAccidentScoreFromAPI(siteDetail),
    
    // 종합 점수 계산
    totalScore: calculateTotalScoreFromAPI(siteDetail),
    grade: calculateGrade(calculateTotalScoreFromAPI(siteDetail)),
    ranking: 0, // 나중에 전체 배열에서 순위 계산
    
    // 출근 관련 통계 (추가)
    attendanceSum: siteDetail.attendanceSum || 0,
    firstAttendanceCount: siteDetail.firstAttendanceCount || 0,
    leaveWorkRate: siteDetail.leaveWorkRate || 0,
    partnerCompanyCount: siteDetail.partnerCompanyCount || 0,
    workedPartnerCompany: siteDetail.workedPartnerCompany || 0,
    
    // 직원 피드백 처리율
    employeeFeedBackCount: siteDetail.employeeFeedBackCount || 0,
    processedEmployeeFeedBack: siteDetail.processedEmployeeFeedBack || 0,
    processedRate: siteDetail.processedRate || 0,
    
    // 강점 및 개선점
    strengths: identifyStrengthsFromAPI(siteDetail),
    improvements: identifyImprovementsFromAPI(siteDetail),
    
    // 차트용 데이터
    chartData: {
      name: siteDetail.tongPlace.name,
      riskScore: calculateRiskScoreFromAPI(siteDetail),
      tbmScore: calculateTBMScoreFromAPI(siteDetail),
      dangerScore: calculateDangerScoreFromAPI(siteDetail),
      accidentScore: calculateAccidentScoreFromAPI(siteDetail),
      totalScore: calculateTotalScoreFromAPI(siteDetail)
    },
    
    // 메타데이터
    evaluationDate: new Date().toISOString(),
    evaluationPeriod: `${year || new Date().getFullYear()}년 ${month || new Date().getMonth() + 1}월`
  }));
}

/**
 * 위험성평가 점수 계산 (API 데이터 기반)
 * @param {Object} siteDetail - API 응답 데이터
 * @returns {number} 위험성평가 점수 (0-100)
 */
function calculateRiskScoreFromAPI(siteDetail) {
  const totalAssessments = siteDetail.riskAssessmentDocumentCount || 0;
  const actionResults = siteDetail.riskAssessmentTakeActionResult || 0;
  const additionalFactors = siteDetail.riskAssessmentAdditionalRiskFactors || 0;
  
  if (totalAssessments === 0) return 0;
  
  // 조치결과 완료율 (70%) + 추가위험요인 대비 점수 (30%)
  const completionRate = Math.round((actionResults / totalAssessments) * 100);
  const additionalFactorScore = additionalFactors > 0 ? 
    Math.min(100, Math.round((actionResults / additionalFactors) * 100)) : 100;
  
  return Math.round(completionRate * 0.7 + additionalFactorScore * 0.3);
}

/**
 * TBM 점수 계산 (API 데이터 기반)
 * @param {Object} siteDetail - API 응답 데이터
 * @returns {number} TBM 점수 (0-100)
 */
function calculateTBMScoreFromAPI(siteDetail) {
  const tbmCount = siteDetail.TBMDocumentCount || 0;
  const attendanceSum = siteDetail.attendanceSum || 0;
  
  if (tbmCount === 0) return 0;
  
  // 월 기준 TBM 빈도 점수 (20회 이상 시 만점) + 출근대비 비율
  const frequencyScore = Math.min((tbmCount / 20) * 100, 100);
  const participationScore = attendanceSum > 0 ? 
    Math.min((tbmCount / (attendanceSum / 30)) * 100, 100) : 50;
  
  return Math.round(frequencyScore * 0.6 + participationScore * 0.4);
}

/**
 * 위험신고 점수 계산 (API 데이터 기반)
 * @param {Object} siteDetail - API 응답 데이터
 * @returns {number} 위험신고 점수 (0-100)
 */
function calculateDangerScoreFromAPI(siteDetail) {
  const additionalFactors = siteDetail.riskAssessmentAdditionalRiskFactors || 0;
  const actionResults = siteDetail.riskAssessmentTakeActionResult || 0;
  
  if (additionalFactors === 0) return 100; // 추가위험요인이 없으면 만점
  
  // 추가위험요인 대비 조치결과 완료율
  const resolutionRate = Math.round((actionResults / additionalFactors) * 100);
  
  return Math.min(resolutionRate, 100);
}

/**
 * 무사고 점수 계산 (API 데이터 기반)
 * @param {Object} siteDetail - API 응답 데이터
 * @returns {number} 무사고 점수 (0-100)
 */
function calculateAccidentScoreFromAPI(siteDetail) {
  const emergencySirenCount = siteDetail.emergencySirenCount || 0;
  const leaveWorkRate = siteDetail.leaveWorkRate || 0;
  
  // 응급사이렌 발생 감점 + 퇴근율 반영
  let score = 100;
  score -= emergencySirenCount * 20; // 사이렌 1회당 20점 감점
  score = Math.max(score * 0.7, 0); // 기본점수 70%
  score += leaveWorkRate * 0.3; // 퇴근율 30% 반영
  
  return Math.min(Math.max(Math.round(score), 0), 100);
}

/**
 * 종합 점수 계산 (API 데이터 기반)
 * @param {Object} siteDetail - API 응답 데이터
 * @returns {number} 종합 점수 (0-100)
 */
function calculateTotalScoreFromAPI(siteDetail) {
  const weights = {
    risk: 0.3,      // 위험성평가 30%
    tbm: 0.25,      // TBM 25%
    danger: 0.25,   // 위험신고처리 25%
    accident: 0.2   // 무사고관리 20%
  };
  
  const riskScore = calculateRiskScoreFromAPI(siteDetail);
  const tbmScore = calculateTBMScoreFromAPI(siteDetail);
  const dangerScore = calculateDangerScoreFromAPI(siteDetail);
  const accidentScore = calculateAccidentScoreFromAPI(siteDetail);
  
  return Math.round(
    riskScore * weights.risk +
    tbmScore * weights.tbm +
    dangerScore * weights.danger +
    accidentScore * weights.accident
  );
}

/**
 * 등급 계산
 * @param {number} totalScore - 종합 점수
 * @returns {string} 등급 (A+, A, B+, B, C+, C, D)
 */
function calculateGrade(totalScore) {
  if (totalScore >= 95) return 'A+';
  if (totalScore >= 90) return 'A';
  if (totalScore >= 85) return 'B+';
  if (totalScore >= 80) return 'B';
  if (totalScore >= 75) return 'C+';
  if (totalScore >= 70) return 'C';
  return 'D';
}

/**
 * 현장 강점 식별 (API 데이터 기반)
 * @param {Object} siteDetail - API 응답 데이터
 * @returns {Array} 강점 목록
 */
function identifyStrengthsFromAPI(siteDetail) {
  const strengths = [];
  const riskScore = calculateRiskScoreFromAPI(siteDetail);
  const tbmScore = calculateTBMScoreFromAPI(siteDetail);
  const dangerScore = calculateDangerScoreFromAPI(siteDetail);
  const accidentScore = calculateAccidentScoreFromAPI(siteDetail);
  
  if (riskScore >= 90) strengths.push('위험성평가 우수');
  if (tbmScore >= 90) strengths.push('TBM 참여율 우수');
  if (dangerScore >= 90) strengths.push('위험신고 처리 신속');
  if (accidentScore >= 90) strengths.push('무사고 관리 우수');
  
  // 추가 강점 판단
  if (siteDetail.leaveWorkRate >= 95) strengths.push('퇴근 관리 우수');
  if (siteDetail.processedRate >= 90) strengths.push('직원 피드백 처리 우수');
  if (siteDetail.workedPartnerCompany / (siteDetail.partnerCompanyCount || 1) >= 0.8) {
    strengths.push('협력사 참여율 높음');
  }
  
  return strengths.length > 0 ? strengths : ['개선 필요'];
}

/**
 * 현장 개선점 식별 (API 데이터 기반)
 * @param {Object} siteDetail - API 응답 데이터
 * @returns {Array} 개선점 목록
 */
function identifyImprovementsFromAPI(siteDetail) {
  const improvements = [];
  const riskScore = calculateRiskScoreFromAPI(siteDetail);
  const tbmScore = calculateTBMScoreFromAPI(siteDetail);
  const dangerScore = calculateDangerScoreFromAPI(siteDetail);
  const accidentScore = calculateAccidentScoreFromAPI(siteDetail);
  
  if (riskScore < 70) improvements.push('위험성평가 완료율 향상 필요');
  if (tbmScore < 70) improvements.push('TBM 참여율 향상 필요');
  if (dangerScore < 70) improvements.push('위험신고 처리 개선 필요');
  if (accidentScore < 70) improvements.push('무사고 관리 강화 필요');
  
  // 추가 개선점 판단
  if (siteDetail.leaveWorkRate < 80) improvements.push('퇴근 관리 개선 필요');
  if (siteDetail.processedRate < 70) improvements.push('직원 피드백 처리 개선 필요');
  if (siteDetail.emergencySirenCount > 2) improvements.push('응급상황 대응 개선 필요');
  if (siteDetail.firstAttendanceCount / (siteDetail.attendanceSum || 1) > 0.3) {
    improvements.push('신규 근로자 교육 강화 필요');
  }
  
  return improvements.length > 0 ? improvements : ['현재 수준 유지'];
}
```

## 📋 현장 요청 관리 (`site_request.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const data = await service.getRequestList();
```

### API 의존성 체인 분석

#### 🎯 `getRequestList` API 매핑
**기존 엔드포인트**: `/hq/getRequestList.php`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq  // 사용자 정보에서 추출
}
```

**파라미터 의존성 검증**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/communication/announcements/contractors/{contractorUUID}/search-page`** (추천)
- **대안**: `GET /v1/administrative-operations/approve-back-office-tong-places`

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 현장 요청 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 현장 요청 데이터 배열
 */
function mapSiteRequestForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { requests: [{ requestId, title, site, company, requester, createdAt, status, content, attachments }] }
  
  if (!apiResponse?.requests || !Array.isArray(apiResponse.requests)) {
    return [];
  }
  
  return apiResponse.requests.map((request, index) => ({
    // UI 테이블 필드 매핑
    requestId: request.requestId || request.announcementId,
    seq: index + 1, // 순번
    
    // 요청 기본 정보
    title: request.title || '제목 없음',
    content: request.content || request.description || '',
    category: request.category || request.requestType || '일반요청',
    
    // 현장 정보
    siteName: request.site?.name || request.siteName || '현장 미지정',
    siteId: request.site?.tongPlaceUUID || request.siteId,
    
    // 회사 정보  
    companyName: request.company?.name || request.companyName || '회사 미지정',
    companyId: request.company?.partnerCompanyUUID || request.companyId,
    
    // 요청자 정보
    requesterName: request.requester?.name || request.requesterName || '요청자 미상',
    requesterPhone: request.requester?.phone || request.requesterPhone || '',
    requesterPosition: request.requester?.position || request.requesterPosition || '',
    
    // 날짜 정보
    requestDate: request.createdAt ? new Date(request.createdAt).toLocaleDateString('ko-KR') : '',
    requestDateTime: request.createdAt ? new Date(request.createdAt).toLocaleString('ko-KR') : '',
    
    // 상태 정보
    status: request.status || 'pending',
    statusText: getRequestStatusText(request.status),
    priority: request.priority || 'normal',
    priorityText: getPriorityText(request.priority),
    
    // 첨부 파일
    attachments: request.attachments?.map(file => ({
      fileId: file.fileUUID || file.fileId,
      fileName: file.fileName || file.name,
      fileUrl: file.fileUrl || file.url,
      fileSize: file.fileSize || 0,
      fileSizeFormatted: formatFileSize(file.fileSize || 0),
      uploadDate: file.uploadedAt || file.createdAt,
      fileType: getFileType(file.fileName || file.name)
    })) || [],
    
    // 이미지 파일만 별도 분류 (팝업 표시용)
    images: request.attachments?.filter(file => 
      isImageFile(file.fileName || file.name)
    ).map(img => ({
      imageId: img.fileUUID || img.fileId,
      imageUrl: img.fileUrl || img.url,
      imageName: img.fileName || img.name,
      thumbnail: img.thumbnailUrl || img.fileUrl || img.url
    })) || [],
    
    // 처리 정보
    processedBy: request.processedBy?.name || request.processedByName || '',
    processedDate: request.processedAt ? new Date(request.processedAt).toLocaleDateString('ko-KR') : '',
    processComment: request.processComment || request.responseMessage || '',
    
    // 통계용 데이터
    responseTime: calculateResponseTime(request.createdAt, request.processedAt),
    isOverdue: isRequestOverdue(request.createdAt, request.status),
    urgency: calculateUrgency(request.priority, request.createdAt),
    
    // 상세 팝업용 추가 데이터
    detailInfo: {
      fullContent: request.content || '',
      requestType: request.requestType || request.category || 'general',
      relatedTickets: request.relatedTickets || [],
      tags: request.tags || [],
      location: request.location || '',
      estimatedCost: request.estimatedCost || 0,
      estimatedDuration: request.estimatedDuration || '',
      technicalDetails: request.technicalDetails || ''
    }
  }));
}

/**
 * 요청 상태 텍스트 변환
 * @param {string} status - 상태 코드
 * @returns {string} 상태 텍스트
 */
function getRequestStatusText(status) {
  const statusMap = {
    'pending': '대기중',
    'in_progress': '처리중',
    'completed': '완료',
    'rejected': '반려',
    'on_hold': '보류'
  };
  
  return statusMap[status] || '알 수 없음';
}

/**
 * 우선순위 텍스트 변환
 * @param {string} priority - 우선순위 코드
 * @returns {string} 우선순위 텍스트
 */
function getPriorityText(priority) {
  const priorityMap = {
    'low': '낮음',
    'normal': '보통',
    'high': '높음',
    'urgent': '긴급'
  };
  
  return priorityMap[priority] || '보통';
}

/**
 * 파일 크기 포맷팅
 * @param {number} bytes - 바이트 크기
 * @returns {string} 포맷된 파일 크기
 */
function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * 파일 타입 판별
 * @param {string} fileName - 파일명
 * @returns {string} 파일 타입
 */
function getFileType(fileName) {
  if (!fileName) return 'unknown';
  
  const extension = fileName.split('.').pop()?.toLowerCase();
  
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return 'image';
  if (['pdf'].includes(extension)) return 'pdf';
  if (['doc', 'docx'].includes(extension)) return 'document';
  if (['xls', 'xlsx'].includes(extension)) return 'spreadsheet';
  if (['zip', 'rar', '7z'].includes(extension)) return 'archive';
  
  return 'file';
}

/**
 * 이미지 파일 여부 판별
 * @param {string} fileName - 파일명
 * @returns {boolean} 이미지 파일 여부
 */
function isImageFile(fileName) {
  return getFileType(fileName) === 'image';
}

/**
 * 응답 시간 계산
 * @param {string} requestDate - 요청일
 * @param {string} processedDate - 처리일
 * @returns {number} 응답 시간(시간)
 */
function calculateResponseTime(requestDate, processedDate) {
  if (!requestDate || !processedDate) return 0;
  
  const request = new Date(requestDate);
  const processed = new Date(processedDate);
  const diffTime = Math.abs(processed - request);
  
  return Math.ceil(diffTime / (1000 * 60 * 60)); // 시간 단위
}

/**
 * 요청 지연 여부 판별
 * @param {string} requestDate - 요청일
 * @param {string} status - 현재 상태
 * @returns {boolean} 지연 여부
 */
function isRequestOverdue(requestDate, status) {
  if (!requestDate || status === 'completed') return false;
  
  const request = new Date(requestDate);
  const now = new Date();
  const diffHours = (now - request) / (1000 * 60 * 60);
  
  return diffHours > 48; // 48시간 초과시 지연으로 판단
}

/**
 * 긴급도 계산
 * @param {string} priority - 우선순위
 * @param {string} requestDate - 요청일
 * @returns {number} 긴급도 점수 (0-100)
 */
function calculateUrgency(priority, requestDate) {
  let urgencyScore = 0;
  
  // 우선순위 점수
  const priorityScore = {
    'low': 10,
    'normal': 30,
    'high': 70,
    'urgent': 100
  };
  urgencyScore += priorityScore[priority] || 30;
  
  // 시간 경과 점수
  if (requestDate) {
    const request = new Date(requestDate);
    const now = new Date();
    const diffHours = (now - request) / (1000 * 60 * 60);
    
    if (diffHours > 72) urgencyScore += 30;      // 3일 초과
    else if (diffHours > 48) urgencyScore += 20; // 2일 초과
    else if (diffHours > 24) urgencyScore += 10; // 1일 초과
  }
  
  return Math.min(urgencyScore, 100);
}
```

## 🔗 통합 현장 관리 데이터 로더

```javascript
/**
 * 현장 관리 데이터를 통합적으로 로드하는 함수
 * @param {string} type - 'list', 'comparison', 'request' 중 하나
 * @param {Object} params - 추가 파라미터 (년도, 월 등)
 * @returns {Promise<Object>} 통합된 현장 관리 데이터
 */
async function loadSiteManagementData(type, params = {}) {
  try {
    // 사용자 정보 확보
    const userInfo = require('../utils/userInfo');
    const officeSeq = userInfo.getUserInfo().officeSeq;
    
    // API 파라미터 생성
    const apiParams = { officeSeq, ...params };
    
    let apiResponse;
    let mappedData;
    
    switch (type) {
      case 'list':
        apiResponse = await service.getSiteListByOffice(apiParams);
        mappedData = {
          siteList: mapSiteListForUI(apiResponse),
          type: 'list'
        };
        break;
        
      case 'comparison':
        apiResponse = await service.getSiteComparisonByOffice(apiParams);
        const comparisonData = mapSiteComparisonForUI(apiResponse);
        // 순위 계산
        comparisonData.sort((a, b) => b.totalScore - a.totalScore);
        comparisonData.forEach((site, index) => {
          site.ranking = index + 1;
        });
        
        mappedData = {
          comparisonList: comparisonData,
          type: 'comparison'
        };
        break;
        
      case 'request':
        apiResponse = await service.getSiteRequestsByOffice(apiParams);
        mappedData = {
          requestList: mapSiteRequestForUI(apiResponse),
          type: 'request'
        };
        break;
        
      default:
        throw new Error(`지원되지 않는 현장 관리 타입: ${type}`);
    }
    
    return {
      data: mappedData,
      success: true,
      loadTime: new Date().toISOString(),
      params: apiParams,
      summary: calculateSiteManagementStatistics(mappedData, type)
    };
    
  } catch (error) {
    console.error('현장 관리 데이터 로드 실패:', error);
    
    return {
      data: getEmptySiteData(type),
      success: false,
      error: error.message,
      loadTime: new Date().toISOString()
    };
  }
}

/**
 * 현장 관리 통계 계산
 * @param {Object} data - 매핑된 현장 관리 데이터
 * @param {string} type - 데이터 타입
 * @returns {Object} 통계 요약
 */
function calculateSiteManagementStatistics(data, type) {
  const dataArray = Object.values(data)[0];
  
  if (!Array.isArray(dataArray) || dataArray.length === 0) {
    return { totalItems: 0 };
  }
  
  switch (type) {
    case 'list':
      const activeSites = dataArray.filter(site => site.status === 'active').length;
      const completedSites = dataArray.filter(site => site.status === 'completed').length;
      
      return {
        totalSites: dataArray.length,
        activeSites: activeSites,
        completedSites: completedSites,
        avgWorkers: Math.round(dataArray.reduce((sum, site) => sum + site.totalWorkers, 0) / dataArray.length),
        avgAttendanceRate: Math.round(dataArray.reduce((sum, site) => sum + site.attendanceRate, 0) / dataArray.length),
        totalProjectAmount: dataArray.reduce((sum, site) => sum + site.projectAmount, 0)
      };
      
    case 'comparison':
      const avgScore = Math.round(dataArray.reduce((sum, site) => sum + site.totalScore, 0) / dataArray.length);
      const topGradeCount = dataArray.filter(site => ['A+', 'A'].includes(site.grade)).length;
      
      return {
        totalSites: dataArray.length,
        avgScore: avgScore,
        topGradeCount: topGradeCount,
        avgRiskScore: Math.round(dataArray.reduce((sum, site) => sum + site.riskScore, 0) / dataArray.length),
        avgTBMScore: Math.round(dataArray.reduce((sum, site) => sum + site.tbmScore, 0) / dataArray.length)
      };
      
    case 'request':
      const pendingRequests = dataArray.filter(req => req.status === 'pending').length;
      const completedRequests = dataArray.filter(req => req.status === 'completed').length;
      
      return {
        totalRequests: dataArray.length,
        pendingRequests: pendingRequests,
        completedRequests: completedRequests,
        completionRate: dataArray.length > 0 ? Math.round((completedRequests / dataArray.length) * 100) : 0,
        avgResponseTime: Math.round(dataArray.reduce((sum, req) => sum + req.responseTime, 0) / dataArray.length)
      };
      
    default:
      return { totalItems: dataArray.length };
  }
}
```

## 🧪 테스트 계획

### API 연동 테스트
```javascript
describe('Site Management API Integration', () => {
  test('현장 목록 데이터 로드', async () => {
    const result = await loadSiteManagementData('list');
    expect(result.success).toBe(true);
    expect(result.data.siteList).toBeDefined();
    expect(Array.isArray(result.data.siteList)).toBe(true);
  });
  
  test('현장 비교 데이터 로드', async () => {
    const result = await loadSiteManagementData('comparison', { year: 2025, month: 9 });
    expect(result.success).toBe(true);
    expect(result.data.comparisonList).toBeDefined();
    expect(result.data.comparisonList[0].ranking).toBe(1);
  });
  
  test('점수 계산 정확성', () => {
    const mockSite = {
      riskStats: { completionRate: 80 },
      tbmStats: { participationRate: 90 },
      dangerStats: { resolutionRate: 85 },
      accidentStats: { confirmationRate: 95, accidentCount: 0 }
    };
    
    const totalScore = calculateTotalScore(mockSite);
    expect(totalScore).toBeGreaterThan(0);
    expect(totalScore).toBeLessThanOrEqual(100);
  });
});
```

## 🚀 구현 우선순위

### Phase 1: 기본 기능 (Week 1)
1. ✅ 현장 목록 API 매핑
2. ✅ 기본 테이블 표시 기능
3. ✅ 상세 팝업 기능

### Phase 2: 완전한 기능 (Week 2)
1. 🔄 현장 비교 평가 API 매핑
2. 🔄 현장 요청 관리 API 매핑
3. 🔄 점수 계산 로직 구현

### Phase 3: 최적화 (Week 3)
1. ⏳ 실시간 현장 상태 업데이트
2. ⏳ 성능 최적화
3. ⏳ 고급 필터링 및 검색

## 📝 결론

현장 관리 페이지들의 API 매핑 특징:

1. **복합적 데이터**: 현장 기본 정보 + 통계 + 평가 점수 등 다층적 데이터 구조
2. **동적 계산**: 점수, 등급, 순위 등 실시간 계산 로직 포함
3. **미디어 처리**: 이미지, 파일 첨부 등 멀티미디어 데이터 처리
4. **비즈니스 로직**: 공사 기간, D-Day, 평가 등급 등 건설업 특화 로직

다음 단계로 교육 관리 및 근로자 관리 페이지들의 API 매핑 분석을 진행할 예정입니다.