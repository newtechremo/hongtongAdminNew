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

#### 🎯 `getSceneListByOffice` API 매핑
**기존 엔드포인트**: `/hq/getSceneListByOffice.php`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq  // 사용자 정보에서 추출
}
```

**파라미터 의존성 검증**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/tong-places/search-with-contractor`** (추천)
- **대안**: `GET /v1/construction-analytics/project-dashboard`

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 현장 목록 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 현장 목록 데이터 배열
 */
function mapSiteListForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { sites: [{ tongPlaceUUID, name, address, manager, startDate, endDate, status, contractor }] }
  
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI 테이블 필드 매핑
    tongnum: site.tongPlaceUUID || site.siteId,
    tongName: site.name || '현장명 없음',
    address: site.address || '주소 정보 없음',
    
    // 공사 기간 정보
    startDate: site.startDate ? new Date(site.startDate).toLocaleDateString('ko-KR') : '',
    endDate: site.endDate ? new Date(site.endDate).toLocaleDateString('ko-KR') : '',
    constructionPeriod: calculateConstructionPeriod(site.startDate, site.endDate),
    dDay: calculateDDay(site.endDate),
    
    // 관리자 정보
    managerName: site.manager?.name || site.managerName || '담당자 미지정',
    managerPhone: site.manager?.phone || site.managerPhone || '',
    managerEmail: site.manager?.email || site.managerEmail || '',
    
    // 시공사 정보
    contractorName: site.contractor?.companyName || site.contractorName || '시공사 미지정',
    contractorPhone: site.contractor?.phone || site.contractorPhone || '',
    contractorAddress: site.contractor?.address || site.contractorAddress || '',
    
    // 프로젝트 상세 정보
    projectName: site.projectName || site.name,
    projectType: site.constructionType || '일반건축',
    projectScale: site.projectScale || '소규모',
    projectAmount: site.projectAmount || 0,
    projectAmountFormatted: formatCurrency(site.projectAmount || 0),
    
    // 현장 상태
    status: site.status || 'active',
    statusText: getStatusText(site.status),
    isActive: site.status === 'active',
    
    // 이미지 및 파일
    siteImages: site.images?.map(img => ({
      imageId: img.fileUUID || img.id,
      imageUrl: img.url || img.fileUrl,
      imageName: img.fileName || img.name,
      uploadDate: img.uploadedAt || img.createdAt
    })) || [],
    mainImage: site.mainImage?.url || site.mainImageUrl || '/default-site-image.jpg',
    
    // 추가 통계 정보
    totalWorkers: site.workerCount || 0,
    attendanceRate: site.attendanceRate || 0,
    safetyScore: site.safetyScore || 0,
    progressRate: site.progressRate || 0,
    
    // 메타데이터
    createdDate: site.createdAt ? new Date(site.createdAt).toLocaleDateString('ko-KR') : '',
    lastUpdated: new Date().toISOString(),
    
    // 상세 팝업용 추가 데이터
    detailInfo: {
      coordinates: site.coordinates || { lat: 0, lng: 0 },
      constructionCompany: site.contractor?.companyName || '',
      supervisorCompany: site.supervisor?.companyName || '',
      buildingType: site.buildingType || '',
      floors: site.totalFloors || 0,
      basementFloors: site.basementFloors || 0,
      totalArea: site.totalAreaM2 || 0,
      constructionArea: site.constructionAreaM2 || 0
    }
  }));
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

#### 🎯 `getCompareSceneData` API 매핑
**기존 엔드포인트**: `/hq/getCompareSceneData.php`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  year: year,                                   // 컴포넌트에서 전달
  month: month                                  // 컴포넌트에서 전달
}
```

**파라미터 의존성 검증**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능
- ✅ `year`: 컴포넌트 state에서 직접 제공
- ✅ `month`: 컴포넌트 state에서 직접 제공

**HongTongAPI 매핑 후보**:
- 🎯 **`GET /v1/business-intelligence/executive-dashboard`** (추천)
- **대안**: `GET /v1/analytics/construction-sites/daily`

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 현장 비교 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 현장 비교 평가 데이터 배열
 */
function mapSiteComparisonForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { sites: [{ siteId, siteName, riskStats, tbmStats, dangerStats, accidentStats, scores }] }
  
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI 테이블 필드 매핑
    tongnum: site.siteId || site.tongPlaceUUID,
    tongName: site.siteName || '현장명 없음',
    
    // 위험성평가 통계
    riskAssessmentTotal: site.riskStats?.totalAssessments || 0,
    riskAssessmentCompleted: site.riskStats?.completedAssessments || 0,
    riskAssessmentRate: site.riskStats?.completionRate || 0,
    riskScore: calculateRiskScore(site.riskStats),
    
    // TBM 참여율 통계
    tbmTotal: site.tbmStats?.totalMeetings || 0,
    tbmParticipated: site.tbmStats?.participatedMeetings || 0,
    tbmParticipationRate: site.tbmStats?.participationRate || 0,
    tbmScore: calculateTBMScore(site.tbmStats),
    
    // 위험신고 및 처리율
    dangerReportsTotal: site.dangerStats?.totalReports || 0,
    dangerReportsResolved: site.dangerStats?.resolvedReports || 0,
    dangerResolutionRate: site.dangerStats?.resolutionRate || 0,
    dangerScore: calculateDangerScore(site.dangerStats),
    
    // 무사고 확인율
    accidentConfirmationTotal: site.accidentStats?.totalConfirmations || 0,
    accidentConfirmationCompleted: site.accidentStats?.completedConfirmations || 0,
    accidentConfirmationRate: site.accidentStats?.confirmationRate || 0,
    accidentScore: calculateAccidentScore(site.accidentStats),
    
    // 종합 점수 계산
    totalScore: calculateTotalScore(site),
    grade: calculateGrade(calculateTotalScore(site)),
    ranking: 0, // 나중에 전체 배열에서 순위 계산
    
    // 상세 분석 데이터
    monthlyTrend: site.monthlyTrend?.map(trend => ({
      month: trend.month,
      riskScore: trend.riskScore || 0,
      tbmScore: trend.tbmScore || 0,
      dangerScore: trend.dangerScore || 0,
      accidentScore: trend.accidentScore || 0,
      totalScore: trend.totalScore || 0
    })) || [],
    
    // 강점 및 개선점
    strengths: identifyStrengths(site),
    improvements: identifyImprovements(site),
    
    // 차트용 데이터
    chartData: {
      name: site.siteName,
      riskScore: calculateRiskScore(site.riskStats),
      tbmScore: calculateTBMScore(site.tbmStats),
      dangerScore: calculateDangerScore(site.dangerStats),
      accidentScore: calculateAccidentScore(site.accidentStats),
      totalScore: calculateTotalScore(site)
    },
    
    // 메타데이터
    evaluationDate: new Date().toISOString(),
    evaluationPeriod: `${apiResponse.year || new Date().getFullYear()}년 ${apiResponse.month || new Date().getMonth() + 1}월`
  }));
}

/**
 * 위험성평가 점수 계산
 * @param {Object} riskStats - 위험성평가 통계
 * @returns {number} 위험성평가 점수 (0-100)
 */
function calculateRiskScore(riskStats) {
  if (!riskStats || !riskStats.totalAssessments || riskStats.totalAssessments === 0) return 0;
  
  const completionRate = riskStats.completionRate || 0;
  const qualityScore = riskStats.qualityScore || completionRate;
  
  // 완성률 70% + 품질점수 30% 가중평균
  return Math.round(completionRate * 0.7 + qualityScore * 0.3);
}

/**
 * TBM 점수 계산
 * @param {Object} tbmStats - TBM 통계
 * @returns {number} TBM 점수 (0-100)
 */
function calculateTBMScore(tbmStats) {
  if (!tbmStats || !tbmStats.totalMeetings || tbmStats.totalMeetings === 0) return 0;
  
  const participationRate = tbmStats.participationRate || 0;
  const frequencyScore = Math.min(tbmStats.totalMeetings / 20 * 100, 100); // 월 20회 기준
  
  // 참여율 80% + 빈도점수 20% 가중평균
  return Math.round(participationRate * 0.8 + frequencyScore * 0.2);
}

/**
 * 위험신고 점수 계산
 * @param {Object} dangerStats - 위험신고 통계
 * @returns {number} 위험신고 점수 (0-100)
 */
function calculateDangerScore(dangerStats) {
  if (!dangerStats) return 100; // 신고가 없으면 만점
  
  const resolutionRate = dangerStats.resolutionRate || 0;
  const responseTime = dangerStats.avgResponseTimeHours || 24;
  
  // 해결율 70% + 신속성 30% (24시간 이내 처리시 만점)
  const responseScore = Math.max(0, 100 - (responseTime - 1) * 10);
  return Math.round(resolutionRate * 0.7 + Math.min(responseScore, 100) * 0.3);
}

/**
 * 무사고 점수 계산
 * @param {Object} accidentStats - 무사고 통계
 * @returns {number} 무사고 점수 (0-100)
 */
function calculateAccidentScore(accidentStats) {
  if (!accidentStats) return 100;
  
  const confirmationRate = accidentStats.confirmationRate || 0;
  const accidentCount = accidentStats.accidentCount || 0;
  
  // 무사고시 확인율이 점수, 사고 발생시 감점
  const accidentPenalty = Math.min(accidentCount * 20, 80); // 사고당 20점 감점, 최대 80점
  return Math.max(0, Math.round(confirmationRate - accidentPenalty));
}

/**
 * 종합 점수 계산
 * @param {Object} site - 현장 데이터
 * @returns {number} 종합 점수 (0-100)
 */
function calculateTotalScore(site) {
  const weights = {
    risk: 0.3,      // 위험성평가 30%
    tbm: 0.25,      // TBM 25%
    danger: 0.25,   // 위험신고처리 25%
    accident: 0.2   // 무사고관리 20%
  };
  
  const riskScore = calculateRiskScore(site.riskStats);
  const tbmScore = calculateTBMScore(site.tbmStats);
  const dangerScore = calculateDangerScore(site.dangerStats);
  const accidentScore = calculateAccidentScore(site.accidentStats);
  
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
 * 현장 강점 식별
 * @param {Object} site - 현장 데이터
 * @returns {Array} 강점 목록
 */
function identifyStrengths(site) {
  const strengths = [];
  const riskScore = calculateRiskScore(site.riskStats);
  const tbmScore = calculateTBMScore(site.tbmStats);
  const dangerScore = calculateDangerScore(site.dangerStats);
  const accidentScore = calculateAccidentScore(site.accidentStats);
  
  if (riskScore >= 90) strengths.push('위험성평가 우수');
  if (tbmScore >= 90) strengths.push('TBM 참여율 우수');
  if (dangerScore >= 90) strengths.push('위험신고 처리 신속');
  if (accidentScore >= 90) strengths.push('무사고 관리 우수');
  
  return strengths.length > 0 ? strengths : ['개선 필요'];
}

/**
 * 현장 개선점 식별
 * @param {Object} site - 현장 데이터
 * @returns {Array} 개선점 목록
 */
function identifyImprovements(site) {
  const improvements = [];
  const riskScore = calculateRiskScore(site.riskStats);
  const tbmScore = calculateTBMScore(site.tbmStats);
  const dangerScore = calculateDangerScore(site.dangerStats);
  const accidentScore = calculateAccidentScore(site.accidentStats);
  
  if (riskScore < 70) improvements.push('위험성평가 완료율 향상 필요');
  if (tbmScore < 70) improvements.push('TBM 참여율 향상 필요');
  if (dangerScore < 70) improvements.push('위험신고 처리 개선 필요');
  if (accidentScore < 70) improvements.push('무사고 관리 강화 필요');
  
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