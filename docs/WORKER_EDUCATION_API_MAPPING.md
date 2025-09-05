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

#### 🎯 `getWorkList` API 매핑
**기존 엔드포인트**: `/hq/getWorkList.php`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  name: name,                                   // 검색 이름
  phone: phone                                  // 검색 전화번호
}
```

**파라미터 의존성 검증**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능
- ✅ `name`: 컴포넌트 검색 입력에서 직접 제공
- ✅ `phone`: 컴포넌트 검색 입력에서 직접 제공

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/tong-place-permission-profiles/search-workers-with-files`** (추천)
- **대안**: `GET /v1/business-operations-admin/tong-place-attendances-search-contractor`

#### 🎯 `getWorkerData` API 매핑  
**기존 엔드포인트**: `/hq/getWorkerData.php`

**요청 파라미터**:
```javascript
{
  tongnum: tongnum,         // 현장 번호
  company: company,         // 회사명
  tongMemId: tongMemId      // 근로자 ID
}
```

**파라미터 의존성 검증**:
- ✅ `tongnum`: 검색 결과에서 확보
- ✅ `company`: 검색 결과에서 확보  
- ✅ `tongMemId`: 검색 결과에서 확보

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/tong-place-permission-profiles/get-user-permission-profile`** (추천)
- **대안**: `GET /v1/advanced-analytics-reporting/contractor-attendance-counts/{contractorUUID}`

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 근로자 검색 결과를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 근로자 검색 결과 데이터 배열
 */
function mapWorkerSearchForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { workers: [{ workerUUID, name, phone, currentSite, company, status, recentActivity }] }
  
  if (!apiResponse?.workers || !Array.isArray(apiResponse.workers)) {
    return [];
  }
  
  return apiResponse.workers.map(worker => ({
    // UI 테이블 필드 매핑
    tongMemId: worker.workerUUID || worker.contractorUUID,
    name: worker.name || '이름 없음',
    phone: worker.phone || worker.phoneNumber || '전화번호 없음',
    
    // 현장 정보
    tongnum: worker.currentSite?.tongPlaceUUID || worker.siteId,
    tongName: worker.currentSite?.siteName || worker.siteName || '현장 미배정',
    
    // 회사 정보
    company: worker.company?.companyName || worker.companyName || '회사 정보 없음',
    companyId: worker.company?.partnerCompanyUUID || worker.companyId,
    
    // 근로자 상태
    status: worker.status || 'active',
    statusText: getWorkerStatusText(worker.status),
    workType: worker.workType || worker.jobTitle || '직종 미상',
    position: worker.position || '직책 미상',
    
    // 최근 활동
    lastActivity: worker.recentActivity?.date || worker.lastActivityDate,
    lastActivityText: worker.recentActivity?.description || '활동 정보 없음',
    
    // 기본 정보 (상세보기용)
    personalInfo: {
      birthDate: worker.birthDate || '',
      gender: worker.gender || '',
      address: worker.address || '',
      emergencyContact: worker.emergencyContact || '',
      emergencyPhone: worker.emergencyContactPhone || ''
    },
    
    // 근무 이력
    workHistory: worker.workHistory?.map(history => ({
      siteId: history.tongPlaceUUID,
      siteName: history.siteName,
      startDate: history.startDate,
      endDate: history.endDate,
      workType: history.workType,
      status: history.status
    })) || [],
    
    // 출근 통계
    attendanceStats: {
      totalDays: worker.attendanceStats?.totalWorkDays || 0,
      presentDays: worker.attendanceStats?.presentDays || 0,
      absentDays: worker.attendanceStats?.absentDays || 0,
      lateCount: worker.attendanceStats?.lateCount || 0,
      attendanceRate: worker.attendanceStats?.attendanceRate || 0
    },
    
    // 안전 기록
    safetyRecords: {
      educationCount: worker.safetyRecords?.completedEducations || 0,
      accidentCount: worker.safetyRecords?.accidentCount || 0,
      warningCount: worker.safetyRecords?.warningCount || 0,
      lastEducationDate: worker.safetyRecords?.lastEducationDate || null
    },
    
    // 문서 현황
    documentStatus: {
      totalRequired: worker.documentStatus?.requiredDocuments || 0,
      submitted: worker.documentStatus?.submittedDocuments || 0,
      approved: worker.documentStatus?.approvedDocuments || 0,
      completionRate: worker.documentStatus?.completionRate || 0
    }
  }));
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

#### 🎯 `getTbmListByOffice` API 매핑
**기존 엔드포인트**: `/hq/getTbmListByOffice.php`

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}`** (추천)
- **대안**: `GET /v1/safety-educations/list/{tongPlaceUUID}`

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