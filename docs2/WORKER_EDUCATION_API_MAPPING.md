# 근로자 관리 및 교육 API 매핑 분석

## 📋 개요
본 문서는 hongtongAdmin의 근로자 관리 및 교육 관련 페이지들의 HongTongAPI-develop 백엔드 API 매핑을 위한 상세 분석입니다.

## 👥 근로자 조회 관리 (`search_workers.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const searchResults = await service.getWorkList(name, phone);
const workerDetails = await service.getWorkerData(tongnum, company, tongMemId);
```

### API 의존성 체인 분석

#### 🔗 복합 API 호출 패턴 (다중 현장 근로자 검색)
**실제 필요한 API 체인**:
1. `getUserProfile()` → 사용자 접근 가능한 현장 정보 수집
2. `Promise.allSettled()` → 각 현장별 근로자 검색 결과 병렬 호출
3. 근로자 데이터 통합 및 개인정보 처리

#### 🎯 `getWorkList` 복합 API 매핑
**기존 엔드포인트**: `/hq/getWorkList.php` (단일 API)
**신규 엔드포인트**: 복합 API 체인

**Step 1: 시공사 현장 목록 조회 (정확한 방법)**
```javascript
// 사용자의 시공사 UUID 확보
const userInfo = getUserInfo();
const contractorUUID = userInfo.contractorUUID; // 시공사 소속 직원의 contractorUUID

// 해당 시공사의 관리 현장 목록 조회
const contractorSites = await service.getContractorTongPlaces(contractorUUID, {
  includeInactive: false, // 활성 현장만
  page: 1,
  count: 100,
  sortBy: 'name',
  sortOrder: 'ASC'
});
```

**Step 2: 시공사 근로자 검색 실행 (현장별 필터링)**
```javascript
// 시공사의 모든 근로자 검색 (현장별 필터링 가능)
const workerSearchResults = await service.getContractorParticipants(contractorUUID, {
  keyword: name || phone || '', // 이름 또는 전화번호 검색
  withCount: true, // 전체 건수 포함
  page: 1,
  count: 100,
  // 특정 현장으로 필터링이 필요한 경우 별도 처리
  tongPlaceFilter: null // 전체 현장에서 검색
});

// 필요시 특정 현장으로 필터링
const filteredByTongPlace = workerSearchResults.filter(worker => {
  return contractorSites.some(site => 
    worker.tongPlacePermissions?.some(perm => perm.tongPlaceUUID === site.tongPlaceUUID)
  );
});
```

**Step 3: 비지니스 운영 관리자 출근 검색 (대안)**
```javascript
const alternativeSearchPromises = accessibleSites.map(siteInfo =>
  service.getTongPlaceAttendancesSearchContractor({
    tongPlaceUUID: siteInfo.tongPlace.uuid,
    contractorUUID: siteInfo.contractor.uuid,
    searchQuery: name || phone || '',
    searchType: name ? 'name' : phone ? 'phone' : 'all',
    includeInactive: false,
    page: 1,
    count: 50
  })
);
```

**복합 파라미터 의존성 검증**:
- ⚠️ `tongPlaceUUID`: `getMyProfile()` API 응답에서 추출 필요
- ⚠️ `contractorUUID`: `getMyProfile()` API 응답에서 추출 필요
- ✅ `name, phone`: 컴포넌트 검색 입력에서 직접 제공
- ✅ `workType, status, includeFiles`: 고정값 설정 가능
- ✅ `pagination`: 기본값 설정 가능

**HongTongAPI 매핑 API**:
- 🎯 **`GET /v1/contractors/search-tong-place/{contractorUUID}`** (시공사 현장 목록 - 정확한 API)
- 🎯 **`GET /v1/contractors/{contractorUUID}/participants`** (시공사 근로자 검색 - 최신 API)
- 🎯 **`GET /v1/business-operations-admin/tong-place-attendances-search-contractor`** (대안 검색)

#### 🎯 `getWorkerData` 복합 API 매핑  
**기존 엔드포인트**: `/hq/getWorkerData.php` (단일 API)
**신규 엔드포인트**: 복합 API 체인

**복합 API 체인 (근로자 상세 정보)**:
```javascript
// Step 1: 근로자 권한 프로필 조회
const permissionProfile = await service.getUserPermissionProfile({
  userUUID: tongMemId, // 검색에서 얻은 workerUUID
  tongPlaceUUID: tongnum, // 검색에서 얻은 tongPlaceUUID
  includePersonalInfo: true,
  includeWorkHistory: true,
  includeDocuments: true,
  includeAttendanceStats: true
});

// Step 2: 근로자 출근 통계 조회 (타임존 변환 필수)
const tongPlaceTimezone = siteInfo.tongPlace.timeZoneLocale || 'Asia/Seoul';
const attendanceStats = await service.getContractorAttendanceCounts(contractorUUID, {
  tongPlaceUUID: tongnum,
  workerUUID: tongMemId,
  startDate: convertToUTC(getDateRange(-30), tongPlaceTimezone), // 현장 타임존 → UTC
  endDate: convertToUTC(new Date(), tongPlaceTimezone), // 현장 타임존 → UTC
  aggregationLevel: 'daily',
  includeDetails: true
});

// Step 3: 근로자 안전 및 교육 이력 조회 (타임존 변환 필수)
const safetyEducationHistory = await service.getSafetyEducationList(tongnum, {
  participantUUID: tongMemId,
  contractorUUID: contractorUUID,
  startDate: convertToUTC(getDateRange(-365), tongPlaceTimezone), // 현장 타임존 → UTC (최근 1년)
  endDate: convertToUTC(new Date(), tongPlaceTimezone), // 현장 타임존 → UTC
  includeResults: true
});
```

**복합 파라미터 의존성 검증**:
- ⚠️ `userUUID (tongMemId)`: 검색 결과에서 workerUUID로 확보
- ⚠️ `tongPlaceUUID (tongnum)`: 검색 결과에서 tongPlaceUUID로 확보  
- ⚠️ `contractorUUID`: 검색 결과에서 contractor.uuid로 확보
- 🔥 **`timeZoneLocale`**: 현장별 타임존 정보 필수 (출근 데이터 정확성 보장)
- ✅ `includePersonalInfo, includeWorkHistory`: true로 고정 가능
- 🔥 **`startDate, endDate`**: **타임존 변환 후 UTC로 전송 필수**
- ✅ `aggregationLevel, includeDetails`: 고정값 설정 가능

**HongTongAPI 매핑 API**:
- 🎯 **`GET /v1/tong-place-permission-profiles/get-user-permission-profile`** (근로자 상세정보)
- 🎯 **`GET /v1/advanced-analytics-reporting/contractor-attendance-counts/{contractorUUID}`** (출근 통계)
- 🎯 **`GET /v1/safety-educations/app/list/{tongPlaceUUID}`** (안전교육 이력)

### JavaScript 매핑 함수

```javascript
/**
 * 🔥 타임존 변환 유틸리티 함수 (출근 데이터 정확성 보장)
 * @param {Date|string} localTime - 현지 시간
 * @param {string} timeZoneLocale - 현장 타임존 (예: 'Asia/Seoul', 'America/New_York')
 * @returns {string} UTC 시간 (ISO 8601 형식)
 */
function convertToUTC(localTime, timeZoneLocale = 'Asia/Seoul') {
  const moment = require('moment-timezone');
  
  // 입력값이 문자열인 경우 Date 객체로 변환
  const inputDate = typeof localTime === 'string' ? new Date(localTime) : localTime;
  
  // 현장의 타임존으로 시간 해석 후 UTC로 변환
  const utcTime = moment.tz(inputDate, timeZoneLocale).utc().format();
  
  console.log(`🌍 타임존 변환: ${inputDate} (${timeZoneLocale}) → ${utcTime} (UTC)`);
  return utcTime;
}

/**
 * UTC 시간을 현장 로컬 시간으로 변환
 * @param {string} utcTime - UTC 시간 (ISO 8601 형식)
 * @param {string} timeZoneLocale - 현장 타임존
 * @returns {Date} 현장 로컬 시간
 */
function convertFromUTC(utcTime, timeZoneLocale = 'Asia/Seoul') {
  const moment = require('moment-timezone');
  
  const localTime = moment.utc(utcTime).tz(timeZoneLocale).toDate();
  
  console.log(`🌍 UTC→로컬 변환: ${utcTime} (UTC) → ${localTime} (${timeZoneLocale})`);
  return localTime;
}

/**
 * 기간 검색용 날짜 범위 생성 (타임존 고려)
 * @param {number} daysOffset - 기준일로부터 며칠 전 (음수)
 * @param {string} timeZoneLocale - 현장 타임존
 * @returns {string} 현장 타임존 기준 날짜 (ISO 형식)
 */
function getDateRange(daysOffset, timeZoneLocale = 'Asia/Seoul') {
  const moment = require('moment-timezone');
  
  const targetDate = moment.tz(timeZoneLocale)
    .add(daysOffset, 'days')
    .startOf('day')
    .format();
    
  return targetDate;
}

/**
 * HongTongAPI 근로자 검색 결과를 UI용으로 변환 (다중 현장 통합)
 * @param {Array} multiSiteResults - Promise.allSettled 결과 배열
 * @param {Array} sitesInfo - 접근 가능한 현장 정보
 * @param {string} searchName - 검색한 이름
 * @param {string} searchPhone - 검색한 전화번호
 * @returns {Array} 근로자 검색 결과 데이터 배열
 */
function mapWorkerSearchForUI(multiSiteResults, sitesInfo, searchName, searchPhone) {
  const allWorkers = [];
  
  multiSiteResults.forEach((result, index) => {
    const siteInfo = sitesInfo[index];
    const tongPlace = siteInfo.tongPlace;
    const contractor = siteInfo.contractor;
    
    if (result.status === 'rejected') {
      console.warn(`현장 ${tongPlace.name} 근로자 검색 실패:`, result.reason);
      return;
    }
    
    const workers = result.value?.workers || result.value?.attendances || [];
    const pagination = result.value?.pagination || {};
    
    const mappedWorkers = workers.map(worker => ({
      // UI 테이블 필드 매핑
      tongMemId: worker.userUUID || worker.workerUUID || worker.contractorUUID,
      name: worker.name || worker.userName || '이름 없음',
      phone: worker.phone || worker.phoneNumber || worker.contactPhone || '전화번호 없음',
      
      // 현장 정보 (연결된 사이트 정보 사용)
      tongnum: tongPlace.uuid,
      tongName: tongPlace.name,
      
      // 회사 정보 (연결된 시공사 정보 사용)
      company: contractor.name || contractor.companyName || '회사 정보 없음',
      companyId: contractor.uuid,
      
      // 근로자 상태 (복합 판단)
      status: determineWorkerStatus(worker, siteInfo),
      statusText: getWorkerStatusText(determineWorkerStatus(worker, siteInfo)),
      workType: worker.workType || worker.jobTitle || worker.role || '직종 미상',
      position: worker.position || worker.jobLevel || '직책 미상',
      
      // 최근 활동 (출근 기반)
      lastActivity: worker.lastAttendanceDate || worker.recentActivity?.date || worker.lastActivityDate,
      lastActivityText: formatLastActivity(worker),
      
      // 기본 정보 (상세보기용, 개인정보 보호)
      personalInfo: {
        birthDate: worker.birthDate ? maskPersonalInfo(worker.birthDate, 'birthDate') : '',
        gender: worker.gender || '',
        address: worker.address ? maskPersonalInfo(worker.address, 'address') : '',
        emergencyContact: worker.emergencyContact ? maskPersonalInfo(worker.emergencyContact, 'name') : '',
        emergencyPhone: worker.emergencyContactPhone ? maskPersonalInfo(worker.emergencyContactPhone, 'phone') : ''
      },
      
      // 근무 이력 (복합 데이터)
      workHistory: extractWorkHistory(worker, siteInfo),
      
      // 출근 통계 (계산 및 예상)
      attendanceStats: {
        totalDays: worker.totalWorkDays || worker.attendanceStats?.totalWorkDays || estimateWorkDays(worker),
        presentDays: worker.presentDays || worker.attendanceStats?.presentDays || 0,
        absentDays: worker.absentDays || worker.attendanceStats?.absentDays || 0,
        lateCount: worker.lateCount || worker.attendanceStats?.lateCount || 0,
        attendanceRate: calculateAttendanceRate(worker) || worker.attendanceStats?.attendanceRate || 0
      },
      
      // 안전 기록 (복합 계산)
      safetyRecords: {
        educationCount: worker.completedEducationCount || worker.safetyRecords?.completedEducations || 0,
        accidentCount: worker.accidentCount || worker.safetyRecords?.accidentCount || 0,
        warningCount: worker.safetyWarningCount || worker.safetyRecords?.warningCount || 0,
        lastEducationDate: worker.lastSafetyEducationDate || worker.safetyRecords?.lastEducationDate || null
      },
      
      // 문서 현황 (복합 계산)
      documentStatus: {
        totalRequired: worker.requiredDocumentCount || worker.documentStatus?.requiredDocuments || 0,
        submitted: worker.submittedDocumentCount || worker.documentStatus?.submittedDocuments || 0,
        approved: worker.approvedDocumentCount || worker.documentStatus?.approvedDocuments || 0,
        completionRate: calculateDocumentCompletionRate(worker) || worker.documentStatus?.completionRate || 0
      },
      
      // 추가 메타데이터
      searchMetadata: {
        siteSearched: tongPlace.name,
        contractorSearched: contractor.name,
        searchCriteria: {
          nameMatch: searchName && worker.name?.includes(searchName),
          phoneMatch: searchPhone && (worker.phone?.includes(searchPhone) || worker.phoneNumber?.includes(searchPhone))
        },
        foundAt: new Date().toISOString()
      },
      
      // 로드 상태
      loadSuccess: true,
      dataSource: 'HongTongAPI-Multi'
    }));
    
    allWorkers.push(...mappedWorkers);
  });
  
  // 중복 제거 (userUUID 기준)
  const uniqueWorkers = removeDuplicateWorkers(allWorkers);
  
  // 검색 조건에 따른 추가 필터링
  const filteredWorkers = filterWorkersBySearchCriteria(uniqueWorkers, searchName, searchPhone);
  
  return filteredWorkers;
}

/**
 * 근로자 상태 판단 함수
 */
function determineWorkerStatus(worker, siteInfo) {
  // API 상태 우선 적용
  if (worker.status) return worker.status;
  
  // 출근 데이터 기반 판단
  const lastAttendance = worker.lastAttendanceDate;
  if (lastAttendance) {
    const daysSinceLastAttendance = (new Date() - new Date(lastAttendance)) / (1000 * 60 * 60 * 24);
    if (daysSinceLastAttendance > 30) return 'inactive';
    if (daysSinceLastAttendance <= 1) return 'active';
    return 'active';
  }
  
  return 'pending';
}

/**
 * 최근 활동 포맷팅 함수
 */
function formatLastActivity(worker) {
  if (worker.lastAttendanceDate) {
    const daysAgo = Math.floor((new Date() - new Date(worker.lastAttendanceDate)) / (1000 * 60 * 60 * 24));
    if (daysAgo === 0) return '오늘 출근';
    if (daysAgo === 1) return '어제 출근';
    return `${daysAgo}일 전 출근`;
  }
  
  if (worker.recentActivity?.description) {
    return worker.recentActivity.description;
  }
  
  return '활동 정보 없음';
}

/**
 * 개인정보 마스킹 함수 (보안)
 */
function maskPersonalInfo(value, type) {
  if (!value) return '';
  
  switch (type) {
    case 'phone':
      return value.replace(/(.{3})(.*)(.{4})/, '$1***$3');
    case 'birthDate':
      return value.replace(/(.{4})(.*)(.{2})/, '$1-**-$3');
    case 'address':
      return value.split(' ').slice(0, 2).join(' ') + ' ***';
    case 'name':
      if (value.length <= 2) return value;
      return value.charAt(0) + '*'.repeat(value.length - 2) + value.slice(-1);
    default:
      return value;
  }
}

/**
 * 근무 이력 추출 함수
 */
function extractWorkHistory(worker, siteInfo) {
  const history = worker.workHistory || [];
  
  // 현재 현장 정보 추가
  const currentWork = {
    siteId: siteInfo.tongPlace.uuid,
    siteName: siteInfo.tongPlace.name,
    startDate: worker.currentSiteStartDate || worker.joinDate,
    endDate: null, // 현재 근무중
    workType: worker.workType || worker.jobTitle,
    status: 'active'
  };
  
  return [currentWork, ...history.map(h => ({
    siteId: h.tongPlaceUUID || h.siteId,
    siteName: h.siteName || h.tongPlaceName,
    startDate: h.startDate,
    endDate: h.endDate,
    workType: h.workType || h.jobTitle,
    status: h.status || 'completed'
  }))].slice(0, 5); // 최근 5개만
}

/**
 * 출근율 계산 함수
 */
function calculateAttendanceRate(worker) {
  const totalDays = worker.totalWorkDays || estimateWorkDays(worker);
  const presentDays = worker.presentDays || 0;
  
  if (totalDays === 0) return 0;
  return Math.round((presentDays / totalDays) * 100);
}

/**
 * 근무일 수 추정 함수
 */
function estimateWorkDays(worker) {
  if (worker.currentSiteStartDate || worker.joinDate) {
    const startDate = new Date(worker.currentSiteStartDate || worker.joinDate);
    const daysSinceStart = Math.floor((new Date() - startDate) / (1000 * 60 * 60 * 24));
    return Math.max(0, daysSinceStart);
  }
  return 0;
}

/**
 * 문서 완료율 계산 함수
 */
function calculateDocumentCompletionRate(worker) {
  const required = worker.requiredDocumentCount || 0;
  const approved = worker.approvedDocumentCount || 0;
  
  if (required === 0) return 100;
  return Math.round((approved / required) * 100);
}

/**
 * 중복 근로자 제거 함수
 */
function removeDuplicateWorkers(workers) {
  const seen = new Set();
  return workers.filter(worker => {
    const key = worker.tongMemId;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/**
 * 검색 조건 필터링 함수
 */
function filterWorkersBySearchCriteria(workers, searchName, searchPhone) {
  return workers.filter(worker => {
    if (searchName && !worker.name.includes(searchName)) return false;
    if (searchPhone && !worker.phone.includes(searchPhone)) return false;
    return true;
  });
}
}

/**
 * HongTongAPI 근로자 상세 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Object} 근로자 상세 정보 객체
 */
function mapWorkerDetailForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { worker: { personalInfo, workInfo, attendanceHistory, safetyInfo, documents } }
  
  const worker = apiResponse?.worker;
  if (!worker) {
    return null;
  }
  
  return {
    // 기본 정보
    tongMemId: worker.workerUUID || worker.contractorUUID,
    name: worker.name || '이름 없음',
    phone: worker.phone || '전화번호 없음',
    email: worker.email || '',
    
    // 개인 정보
    birthDate: worker.birthDate ? new Date(worker.birthDate).toLocaleDateString('ko-KR') : '',
    age: calculateAge(worker.birthDate),
    gender: worker.gender || '',
    genderText: worker.gender === 'male' ? '남성' : worker.gender === 'female' ? '여성' : '미상',
    address: worker.address || '주소 정보 없음',
    
    // 비상 연락처
    emergencyContact: worker.emergencyContactName || '비상연락처 없음',
    emergencyPhone: worker.emergencyContactPhone || '',
    emergencyRelation: worker.emergencyContactRelation || '',
    
    // 현재 근무 정보
    currentSite: {
      tongnum: worker.currentWorkInfo?.tongPlaceUUID,
      tongName: worker.currentWorkInfo?.siteName || '현장 미배정',
      company: worker.currentWorkInfo?.companyName || '회사 정보 없음',
      workType: worker.currentWorkInfo?.workType || '직종 미상',
      startDate: worker.currentWorkInfo?.startDate ? 
        new Date(worker.currentWorkInfo.startDate).toLocaleDateString('ko-KR') : '',
      status: worker.currentWorkInfo?.status || 'active'
    },
    
    // 출근 이력 (최근 30일)
    recentAttendance: worker.attendanceHistory?.slice(0, 30).map(attendance => ({
      date: new Date(attendance.date).toLocaleDateString('ko-KR'),
      checkIn: attendance.checkInTime || '',
      checkOut: attendance.checkOutTime || '',
      status: attendance.status || '',
      statusText: getAttendanceStatusText(attendance.status),
      workHours: calculateWorkHours(attendance.checkInTime, attendance.checkOutTime),
      overtime: attendance.overtimeMinutes || 0,
      site: attendance.siteName || ''
    })) || [],
    
    // 출근 통계
    attendanceStats: {
      totalDays: worker.attendanceStats?.totalWorkDays || 0,
      presentDays: worker.attendanceStats?.presentDays || 0,
      absentDays: worker.attendanceStats?.absentDays || 0,
      lateCount: worker.attendanceStats?.lateCount || 0,
      earlyLeaveCount: worker.attendanceStats?.earlyLeaveCount || 0,
      overtimeDays: worker.attendanceStats?.overtimeDays || 0,
      attendanceRate: worker.attendanceStats?.attendanceRate || 0,
      punctualityRate: worker.attendanceStats?.punctualityRate || 0
    },
    
    // 근무 이력
    workHistory: worker.workHistory?.map(history => ({
      siteId: history.tongPlaceUUID,
      siteName: history.siteName || '현장명 없음',
      company: history.companyName || '회사명 없음',
      workType: history.workType || '직종 미상',
      startDate: history.startDate ? new Date(history.startDate).toLocaleDateString('ko-KR') : '',
      endDate: history.endDate ? new Date(history.endDate).toLocaleDateString('ko-KR') : '현재',
      duration: calculateWorkDuration(history.startDate, history.endDate),
      status: history.status || '',
      statusText: getWorkHistoryStatusText(history.status)
    })) || [],
    
    // 안전 정보
    safetyInfo: {
      totalEducations: worker.safetyInfo?.completedEducations || 0,
      recentEducation: worker.safetyInfo?.lastEducationDate ? 
        new Date(worker.safetyInfo.lastEducationDate).toLocaleDateString('ko-KR') : '교육 이력 없음',
      accidentHistory: worker.safetyInfo?.accidents?.map(accident => ({
        date: new Date(accident.date).toLocaleDateString('ko-KR'),
        type: accident.accidentType || '사고 유형 미상',
        severity: accident.severity || 'minor',
        severityText: getAccidentSeverityText(accident.severity),
        description: accident.description || '',
        site: accident.siteName || '',
        treatmentRequired: accident.treatmentRequired || false
      })) || [],
      safetyScore: worker.safetyInfo?.safetyScore || 100,
      warningCount: worker.safetyInfo?.warningCount || 0
    },
    
    // 문서 현황
    documentInfo: {
      requiredDocuments: worker.documents?.required || 0,
      submittedDocuments: worker.documents?.submitted || 0,
      approvedDocuments: worker.documents?.approved || 0,
      pendingDocuments: worker.documents?.pending || 0,
      rejectedDocuments: worker.documents?.rejected || 0,
      completionRate: worker.documents?.completionRate || 0,
      documentList: worker.documents?.list?.map(doc => ({
        documentId: doc.documentId,
        documentType: doc.documentType || '문서 유형 미상',
        documentName: doc.documentName || '문서명 없음',
        submittedDate: doc.submittedDate ? 
          new Date(doc.submittedDate).toLocaleDateString('ko-KR') : '',
        status: doc.status || 'pending',
        statusText: getDocumentStatusText(doc.status),
        approvedDate: doc.approvedDate ? 
          new Date(doc.approvedDate).toLocaleDateString('ko-KR') : '',
        fileUrl: doc.fileUrl || '',
        fileName: doc.fileName || ''
      })) || []
    },
    
    // 메타데이터
    lastUpdate: new Date().toISOString(),
    dataSource: 'HongTongAPI'
  };
}

/**
 * 근로자 상태 텍스트 변환
 * @param {string} status - 상태 코드
 * @returns {string} 상태 텍스트
 */
function getWorkerStatusText(status) {
  const statusMap = {
    'active': '근무중',
    'inactive': '휴직',
    'terminated': '퇴사',
    'suspended': '정지',
    'pending': '대기중'
  };
  
  return statusMap[status] || '알 수 없음';
}

/**
 * 출근 상태 텍스트 변환
 * @param {string} status - 출근 상태
 * @returns {string} 상태 텍스트
 */
function getAttendanceStatusText(status) {
  const statusMap = {
    'present': '출근',
    'absent': '결근',
    'late': '지각',
    'early_leave': '조퇴',
    'holiday': '휴일',
    'vacation': '휴가'
  };
  
  return statusMap[status] || '미상';
}

/**
 * 나이 계산
 * @param {string} birthDate - 생년월일
 * @returns {number} 나이
 */
function calculateAge(birthDate) {
  if (!birthDate) return 0;
  
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * 근무 시간 계산
 * @param {string} checkIn - 출근 시간
 * @param {string} checkOut - 퇴근 시간
 * @returns {string} 근무 시간
 */
function calculateWorkHours(checkIn, checkOut) {
  if (!checkIn || !checkOut) return '미완료';
  
  const inTime = new Date(`2000-01-01 ${checkIn}`);
  const outTime = new Date(`2000-01-01 ${checkOut}`);
  
  if (outTime < inTime) {
    outTime.setDate(outTime.getDate() + 1); // 다음날 퇴근
  }
  
  const diffMs = outTime - inTime;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  return `${diffHours}시간 ${diffMinutes}분`;
}

/**
 * 근무 기간 계산
 * @param {string} startDate - 시작일
 * @param {string} endDate - 종료일
 * @returns {string} 근무 기간
 */
function calculateWorkDuration(startDate, endDate) {
  if (!startDate) return '정보 없음';
  
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();
  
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
```

## 📚 교육 관리 (`tbm.js`, `safety_edu.js`, `tbm_edu.js`)

### TBM 관리 API 매핑

#### 🔗 복합 API 호출 패턴 (다중 현장 TBM 통합)
**실제 필요한 API 체인**:
1. `getUserProfile()` → 사용자 접근 가능한 현장 정보 수집
2. `Promise.allSettled()` → 각 현장별 TBM 문서 데이터 병렬 호출
3. TBM 문서 상세 정보 추가 로드 (선택적)

#### 🎯 `getTbmListByOffice` 복합 API 매핑
**기존 엔드포인트**: `/hq/getTbmListByOffice.php` (단일 API)
**신규 엔드포인트**: 복합 API 체인

**Step 1: 사용자 프로필 및 접근 권한 확인**
```javascript
const profileResponse = await service.getMyProfile(userInfo.getUserInfo().userSeq);
const accessibleSites = profileResponse.tongPlaces || [];
```

**Step 2: 각 현장별 TBM 문서 목록 조회**
```javascript
const tbmPromises = accessibleSites.map(siteInfo =>
  service.getTBMDocumentsList(siteInfo.tongPlace.uuid, {
    contractorUUID: siteInfo.contractor.uuid,
    documentType: 'TBM',
    status: 'all', // active, completed, archived, all
    startDate: getDateRange(-30), // 최근 30일
    endDate: new Date().toISOString(),
    includeParticipants: true,
    includeStatistics: true,
    page: 1,
    count: 100,
    sortBy: 'meetingDate',
    sortOrder: 'desc'
  })
);
```

**Step 3: TBM 상세 정보 추가 로드 (선택적)**
```javascript
const detailPromises = tbmResults
  .filter(result => result.status === 'fulfilled')
  .flatMap(result => 
    result.value.tbmDocuments?.slice(0, 5).map(tbm => // 최근 5개만 상세 정보
      service.getTBMDocumentDetail(tbm.tongPlaceUUID, tbm.documentId, {
        includeParticipants: true,
        includeTopics: true,
        includeAttachments: true
      })
    ) || []
  );
```

**복합 파라미터 의존성 검증**:
- ⚠️ `tongPlaceUUID`: `getMyProfile()` API 응답에서 추출 필요
- ⚠️ `contractorUUID`: `getMyProfile()` API 응답에서 추출 필요
- ✅ `documentType`: 'TBM'으로 고정
- ✅ `status, includeParticipants`: 고정값 설정 가능
- ✅ `startDate, endDate`: 날짜 계산으로 생성 가능
- ✅ `page, count, sortBy`: 기본값 설정 가능

**HongTongAPI 매핑 API**:
- 🔧 ~~`GET /v1/users/my-profile`~~ (미존재) → **JWT 토큰에서 사용자 정보 추출**
- 🔧 ~~`GET /v1/documents/tbm-documents/{tongPlaceUUID}/list`~~ (미존재) → **`GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}` 사용**
- 🔧 ~~`GET /v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}`~~ (미존재) → **`GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}` 사용**
- 🎯 **`GET /v1/safety-educations/app/list/{tongPlaceUUID}`** (✅ 검증됨)

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI TBM 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} TBM 현황 데이터 배열
 */
function mapTBMDataForUI(apiResponse) {
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI 테이블 필드 매핑
    tongnum: site.siteId || site.tongPlaceUUID,
    tongName: site.siteName || '현장명 없음',
    
    // TBM 데이터
    tbmCreated: site.tbmStats?.createdMeetings || 0,        // 생성된 TBM 수
    tbmParticipants: site.tbmStats?.totalParticipants || 0, // 참여자 수
    participationRate: site.tbmStats?.participationRate || 0, // 참여율
    subcontractorCount: site.tbmStats?.participatingSubcontractors || 0, // 하청업체 수
    
    // 상태 정보
    activeMeetings: site.tbmStats?.activeMeetings || 0,     // 진행중 회의
    completedMeetings: site.tbmStats?.completedMeetings || 0, // 완료된 회의
    
    // 차트용 데이터
    chartData: {
      name: site.siteName,
      created: site.tbmStats?.createdMeetings || 0,
      participants: site.tbmStats?.totalParticipants || 0,
      rate: site.tbmStats?.participationRate || 0
    },
    
    // 상세 TBM 목록
    tbmDetails: site.tbmMeetings?.map(meeting => ({
      meetingId: meeting.documentId,
      meetingTitle: meeting.title || 'TBM 회의',
      meetingDate: meeting.meetingDate,
      conductedBy: meeting.conductorName || '진행자 미상',
      participantCount: meeting.participantCount || 0,
      topics: meeting.topics || [],
      status: meeting.status || 'active',
      createdDate: meeting.createdAt
    })) || []
  }));
}
```

## 📝 신규근로자 서류 관리 (`new_commer.js`)

### API 의존성 체인 분석

#### 🎯 `getNewWorkerDocListByOffice` API 매핑
**기존 엔드포인트**: `/hq/getNewWorkerDocListByOffice.php`

**HongTongAPI 매핑 후보**:
- 🎯 **`POST /v1/documents/contractors/{contractorUUID}`** (추천)
- **대안**: `GET /v1/tong-place-permission-profiles/search-workers-with-files`

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 신규근로자 서류 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 신규근로자 서류 현황 데이터 배열
 */
function mapNewWorkerDocsForUI(apiResponse) {
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI 테이블 필드 매핑
    tongnum: site.siteId || site.tongPlaceUUID,
    tongName: site.siteName || '현장명 없음',
    
    // 신규근로자 데이터
    newWorkerCount: site.newWorkerStats?.totalNewWorkers || 0,     // 신규근로자 수
    documentsRequired: site.newWorkerStats?.requiredDocuments || 0, // 필요 서류 수
    documentsSubmitted: site.newWorkerStats?.submittedDocuments || 0, // 제출 서류 수
    documentsApproved: site.newWorkerStats?.approvedDocuments || 0,   // 승인 서류 수
    completionRate: site.newWorkerStats?.completionRate || 0,         // 완료율
    
    // 차트용 데이터
    chartData: {
      name: site.siteName,
      newWorkers: site.newWorkerStats?.totalNewWorkers || 0,
      completed: site.newWorkerStats?.approvedDocuments || 0,
      pending: (site.newWorkerStats?.requiredDocuments || 0) - (site.newWorkerStats?.approvedDocuments || 0)
    },
    
    // 상세 신규근로자 목록
    newWorkerDetails: site.newWorkers?.map(worker => ({
      workerId: worker.workerUUID,
      workerName: worker.name || '이름 없음',
      joinDate: worker.joinDate,
      documentStatus: worker.documentCompletionRate || 0,
      requiredDocs: worker.requiredDocumentCount || 0,
      submittedDocs: worker.submittedDocumentCount || 0,
      approvedDocs: worker.approvedDocumentCount || 0
    })) || []
  }));
}
```

## 🔗 통합 근로자 및 교육 데이터 로더

```javascript
/**
 * 근로자 관리 및 교육 데이터를 통합적으로 로드하는 함수
 * @param {string} type - 'search', 'detail', 'tbm', 'safety_edu', 'new_worker' 중 하나
 * @param {Object} params - API 파라미터
 * @returns {Promise<Object>} 통합된 근로자/교육 데이터
 */
async function loadWorkerEducationData(type, params = {}) {
  try {
    const userInfo = require('../utils/userInfo');
    const officeSeq = userInfo.getUserInfo().officeSeq;
    
    const apiParams = { officeSeq, ...params };
    
    let apiResponse;
    let mappedData;
    
    switch (type) {
      case 'search':
        apiResponse = await service.getWorkerSearchResults(apiParams);
        mappedData = {
          searchResults: mapWorkerSearchForUI(apiResponse),
          type: 'search'
        };
        break;
        
      case 'detail':
        apiResponse = await service.getWorkerDetailInfo(apiParams);
        mappedData = {
          workerDetail: mapWorkerDetailForUI(apiResponse),
          type: 'detail'
        };
        break;
        
      case 'tbm':
        apiResponse = await service.getTBMDataByOffice(apiParams);
        mappedData = {
          tbmList: mapTBMDataForUI(apiResponse),
          type: 'tbm'
        };
        break;
        
      case 'safety_edu':
        apiResponse = await service.getSafetyEducationByOffice(apiParams);
        mappedData = {
          safetyEduList: mapSafetyEducationForUI(apiResponse),
          type: 'safety_edu'
        };
        break;
        
      case 'new_worker':
        apiResponse = await service.getNewWorkerDocsByOffice(apiParams);
        mappedData = {
          newWorkerList: mapNewWorkerDocsForUI(apiResponse),
          type: 'new_worker'
        };
        break;
        
      default:
        throw new Error(`지원되지 않는 근로자/교육 타입: ${type}`);
    }
    
    return {
      data: mappedData,
      success: true,
      loadTime: new Date().toISOString(),
      params: apiParams
    };
    
  } catch (error) {
    console.error('근로자/교육 데이터 로드 실패:', error);
    
    return {
      data: getEmptyWorkerEducationData(type),
      success: false,
      error: error.message,
      loadTime: new Date().toISOString()
    };
  }
}
```

## 🧪 테스트 계획

### API 연동 테스트
```javascript
describe('Worker & Education API Integration', () => {
  test('근로자 검색 기능', async () => {
    const result = await loadWorkerEducationData('search', { name: '김철수' });
    expect(result.success).toBe(true);
    expect(result.data.searchResults).toBeDefined();
  });
  
  test('근로자 상세 정보 로드', async () => {
    const result = await loadWorkerEducationData('detail', { 
      tongnum: 'site001', 
      company: 'TestCompany', 
      tongMemId: 'worker001' 
    });
    expect(result.success).toBe(true);
    expect(result.data.workerDetail).toBeDefined();
  });
  
  test('나이 계산 정확성', () => {
    const age = calculateAge('1990-05-15');
    expect(age).toBeGreaterThan(30);
    expect(age).toBeLessThan(40);
  });
});
```

## 🚀 구현 우선순위

### Phase 1: 기본 기능 (Week 1)
1. ✅ 근로자 검색 API 매핑
2. ✅ 기본 검색 결과 표시
3. ✅ 상세 정보 팝업

### Phase 2: 완전한 기능 (Week 2)
1. 🔄 근로자 상세 정보 API 매핑
2. 🔄 교육 관리 API 매핑
3. 🔄 신규근로자 서류 API 매핑

### Phase 3: 최적화 (Week 3)
1. ⏳ 고급 검색 필터
2. ⏳ 실시간 상태 업데이트
3. ⏳ 모바일 최적화

## 📝 결론

근로자 관리 및 교육 페이지들의 API 매핑 특징:

1. **개인정보 보호**: 근로자 개인정보 처리시 보안 고려사항 중요
2. **복합 검색**: 이름, 전화번호, 현장 등 다중 조건 검색 지원
3. **이력 관리**: 출근, 교육, 안전 이력 등 시계열 데이터 처리
4. **문서 관리**: 다양한 서류 및 파일 첨부 처리

다음 단계로 시스템 관리 및 소통 관련 페이지들의 API 매핑 분석을 진행할 예정입니다.