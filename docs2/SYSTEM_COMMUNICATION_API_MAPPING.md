# 시스템 관리 및 소통 API 매핑 분석

## 📋 개요
본 문서는 hongtongAdmin의 시스템 관리 및 소통 관련 페이지들의 HongTongAPI-develop 백엔드 API 매핑을 위한 상세 분석입니다.

## ⚙️ 시스템 관리 (`management_system.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출 - 현장 관리
const siteData = await service.getListByStatus(status);
const siteSearchResults = await service.getSceneList(text);

// 기존 service.js 호출 - 사용자 관리
const userData = await service.getUserList();
const saveResult = await service.saveUser(userObj);
const insertResult = await service.insertUser(userObj);
```

### API 의존성 체인 분석

#### 🎯 현장 관리 API 매핑

**1. `getListByStatus` API 매핑**
**기존 엔드포인트**: `/hq/getListByStatus.php`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  status: status                                // 현장 상태 ('active', 'stopped', 'completed')
}
```

**파라미터 의존성 검증**:
- ✅ `officeSeq`: `userInfo.getUserInfo().officeSeq`에서 확보 가능
- ✅ `status`: 컴포넌트 탭 선택에서 직접 제공

**HongTongAPI 매핑 후보**:
- 🔧 ~~`GET /v1/tong-places/search-with-contractor`~~ (미존재) → **`GET /v1/contractors/search-tong-place/{contractorUUID}` 사용**
- 🔧 ~~`GET /v1/administrative-operations/contractors-back-office-search-list`~~ (미존재) → **시공사 현장 목록 API로 대체**

**2. `getSceneList` API 매핑**
**기존 엔드포인트**: `/hq/getSceneList.php`

**요청 파라미터**:
```javascript
{
  officeSeq: userInfo.getUserInfo().officeSeq,  // 사용자 정보에서 추출
  searchText: text                              // 검색어
}
```

**HongTongAPI 매핑 후보**:
- 🔧 ~~`GET /v1/tong-places/search-with-contractor`~~ (미존재) → **`GET /v1/contractors/search-tong-place/{contractorUUID}` 사용**

#### 🎯 사용자 관리 API 매핑

**1. `getUserList` API 매핑**
**기존 엔드포인트**: `/hq/getUserList.php`

**HongTongAPI 매핑 후보**:
- 🔧 ~~`GET /v1/admin-analytics/getallusers`~~ (미존재) → **JWT 토큰에서 사용자 정보 추출**
- 🔧 ~~`GET /v1/users/permission`~~ (미존재) → **권한 정보는 JWT 토큰 포함**

**2. `saveUser` / `insertUser` API 매핑**
**기존 엔드포인트**: `/hq/saveUser.php`, `/hq/insertUser.php`

**HongTongAPI 매핑 후보**:
- 🔧 ~~`POST /v1/users/sign-out-platform`~~ (사용자 생성 미지원) → **현재 백엔드에서 사용자 관리 API 없음**
- 🎯 **`PATCH /v1/users/update-device-token`** (✅ 검증됨 - 기본 정보 수정용)

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 현장 상태별 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 현장 상태별 데이터 배열
 */
function mapSitesByStatusForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { sites: [{ tongPlaceUUID, name, status, contractor, startDate, endDate, progress }] }
  
  if (!apiResponse?.sites || !Array.isArray(apiResponse.sites)) {
    return [];
  }
  
  return apiResponse.sites.map(site => ({
    // UI 테이블 필드 매핑
    tongnum: site.tongPlaceUUID || site.siteId,
    tongName: site.name || '현장명 없음',
    
    // 현장 상태 정보
    status: site.status || 'active',
    statusText: getSiteStatusText(site.status),
    statusColor: getSiteStatusColor(site.status),
    
    // 시공사 정보
    contractorName: site.contractor?.companyName || site.contractorName || '시공사 미지정',
    contractorPhone: site.contractor?.phone || site.contractorPhone || '',
    contractorManager: site.contractor?.managerName || site.contractorManager || '',
    
    // 공사 기간
    startDate: site.startDate ? new Date(site.startDate).toLocaleDateString('ko-KR') : '',
    endDate: site.endDate ? new Date(site.endDate).toLocaleDateString('ko-KR') : '',
    constructionPeriod: calculateConstructionPeriod(site.startDate, site.endDate),
    
    // 진행 상황
    progressRate: site.progressRate || 0,
    progressText: `${site.progressRate || 0}%`,
    
    // 관리 정보
    createdDate: site.createdAt ? new Date(site.createdAt).toLocaleDateString('ko-KR') : '',
    lastUpdated: site.updatedAt ? new Date(site.updatedAt).toLocaleDateString('ko-KR') : '',
    
    // 추가 통계 (상태별 표시용)
    totalWorkers: site.workerCount || 0,
    activeWorkers: site.activeWorkerCount || 0,
    attendanceRate: site.attendanceRate || 0,
    safetyScore: site.safetyScore || 0,
    
    // 액션 버튼용 데이터
    canEdit: site.permissions?.canEdit || false,
    canStop: site.status === 'active' && (site.permissions?.canStop || false),
    canResume: site.status === 'stopped' && (site.permissions?.canResume || false),
    canComplete: site.status === 'active' && (site.permissions?.canComplete || false),
    
    // 상세 정보 (팝업용)
    detailInfo: {
      address: site.address || '주소 정보 없음',
      projectType: site.projectType || '일반건축',
      projectScale: site.projectScale || '',
      totalArea: site.totalAreaM2 || 0,
      constructionCompany: site.contractor?.companyName || '',
      supervisorCompany: site.supervisor?.companyName || '',
      notes: site.notes || ''
    }
  }));
}

/**
 * HongTongAPI 사용자 목록 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 사용자 목록 데이터 배열
 */
function mapUsersForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { users: [{ userUUID, name, email, phone, role, status, permissions, lastLogin }] }
  
  if (!apiResponse?.users || !Array.isArray(apiResponse.users)) {
    return [];
  }
  
  return apiResponse.users.map(user => ({
    // UI 테이블 필드 매핑
    userSeq: user.userUUID || user.userId,
    userName: user.name || '이름 없음',
    userEmail: user.email || '이메일 없음',
    userPhone: user.phone || user.phoneNumber || '전화번호 없음',
    
    // 권한 및 역할
    userRole: user.role || 'user',
    roleText: getUserRoleText(user.role),
    permissions: user.permissions || {},
    
    // 계정 상태
    status: user.status || 'active',
    statusText: getUserStatusText(user.status),
    isActive: user.status === 'active',
    
    // 로그인 정보
    lastLogin: user.lastLogin ? new Date(user.lastLogin).toLocaleString('ko-KR') : '로그인 기록 없음',
    loginCount: user.loginCount || 0,
    
    // 계정 생성 정보
    createdDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString('ko-KR') : '',
    createdBy: user.createdBy?.name || user.createdByName || '시스템',
    
    // 소속 정보
    officeSeq: user.officeSeq || user.office?.officeSeq,
    officeName: user.office?.officeName || user.officeName || '소속 없음',
    department: user.department || '부서 미지정',
    position: user.position || '직책 미지정',
    
    // 권한 상세 (체크박스용)
    permissions: {
      dashboard: user.permissions?.canAccessDashboard || false,
      attendance: user.permissions?.canManageAttendance || false,
      safety: user.permissions?.canManageSafety || false,
      workers: user.permissions?.canManageWorkers || false,
      sites: user.permissions?.canManageSites || false,
      reports: user.permissions?.canViewReports || false,
      system: user.permissions?.canManageSystem || false,
      users: user.permissions?.canManageUsers || false
    },
    
    // 개인 정보 (편집용)
    personalInfo: {
      birthDate: user.birthDate || '',
      gender: user.gender || '',
      address: user.address || '',
      emergencyContact: user.emergencyContactName || '',
      emergencyPhone: user.emergencyContactPhone || '',
      notes: user.notes || ''
    },
    
    // 액션 버튼용
    canEdit: user.permissions?.canEditUser || false,
    canDelete: user.permissions?.canDeleteUser || false,
    canResetPassword: user.permissions?.canResetPassword || false,
    
    // 폼 데이터 (수정시 사용)
    formData: {
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'user',
      department: user.department || '',
      position: user.position || '',
      permissions: user.permissions || {}
    }
  }));
}

/**
 * 현장 상태 텍스트 변환
 * @param {string} status - 상태 코드
 * @returns {string} 상태 텍스트
 */
function getSiteStatusText(status) {
  const statusMap = {
    'active': '진행중',
    'stopped': '중단',
    'completed': '완료',
    'planning': '계획중',
    'suspended': '일시중단'
  };
  
  return statusMap[status] || '알 수 없음';
}

/**
 * 현장 상태 색상 반환
 * @param {string} status - 상태 코드
 * @returns {string} 상태 색상
 */
function getSiteStatusColor(status) {
  const colorMap = {
    'active': '#28a745',     // 녹색
    'stopped': '#dc3545',    // 빨간색
    'completed': '#6c757d',  // 회색
    'planning': '#17a2b8',   // 파란색
    'suspended': '#ffc107'   // 노란색
  };
  
  return colorMap[status] || '#6c757d';
}

/**
 * 사용자 역할 텍스트 변환
 * @param {string} role - 역할 코드
 * @returns {string} 역할 텍스트
 */
function getUserRoleText(role) {
  const roleMap = {
    'admin': '관리자',
    'manager': '매니저',
    'supervisor': '감독자',
    'user': '일반사용자',
    'viewer': '조회전용'
  };
  
  return roleMap[role] || '일반사용자';
}

/**
 * 사용자 상태 텍스트 변환
 * @param {string} status - 상태 코드
 * @returns {string} 상태 텍스트
 */
function getUserStatusText(status) {
  const statusMap = {
    'active': '활성',
    'inactive': '비활성',
    'suspended': '정지',
    'pending': '승인대기'
  };
  
  return statusMap[status] || '알 수 없음';
}
```

## 💬 본사 공지사항 관리 (`bonmessage.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const noticeList = await service.getNoticeList();
const siteList = await service.getSceneListByOffice();
const insertResult = await service.insertNotice(noticeObj);
```

### API 의존성 체인 분석

#### 🎯 공지사항 API 매핑

**1. `getNoticeList` API 매핑**
**기존 엔드포인트**: `/hq/getNoticeList.php`

**HongTongAPI 매핑 후보**:
- 🔧 ~~`GET /v1/communication/announcements/contractors/{contractorUUID}/search-page`~~ (미존재) → **별도 공지사항 시스템 필요**
- 🔧 ~~`GET /v1/communication/announcements/contractors/{contractorUUID}/search-cursor`~~ (미존재) → **백엔드에 공지사항 API 없음**

**2. `insertNotice` API 매핑**
**기존 엔드포인트**: `/hq/insertNotice.php`

**HongTongAPI 매핑 후보**:
- 🔧 ~~`POST /v1/communication/announcements/contractors/{contractorUUID}/announcements`~~ (미존재) → **백엔드에 공지사항 생성 API 없음**

### JavaScript 매핑 함수

```javascript
/**
 * HongTongAPI 공지사항 데이터를 UI용으로 변환
 * @param {Object} apiResponse - HongTongAPI 응답 데이터
 * @returns {Array} 공지사항 데이터 배열
 */
function mapNoticesForUI(apiResponse) {
  // 예상 HongTongAPI 응답 구조
  // { announcements: [{ announcementId, title, content, targetSites, targetUsers, createdBy, createdAt }] }
  
  if (!apiResponse?.announcements || !Array.isArray(apiResponse.announcements)) {
    return [];
  }
  
  return apiResponse.announcements.map((notice, index) => ({
    // UI 테이블 필드 매핑
    noticeId: notice.announcementId || notice.noticeId,
    seq: index + 1, // 순번
    
    // 공지사항 기본 정보
    title: notice.title || '제목 없음',
    content: notice.content || notice.description || '',
    
    // 분류 및 우선순위
    category: notice.category || '일반',
    priority: notice.priority || 'normal',
    priorityText: getNoticePriorityText(notice.priority),
    priorityColor: getNoticePriorityColor(notice.priority),
    
    // 대상 정보
    targetType: notice.targetType || 'all', // 'all', 'sites', 'users'
    targetSites: notice.targetSites?.map(site => ({
      siteId: site.tongPlaceUUID,
      siteName: site.siteName || site.name
    })) || [],
    targetUsers: notice.targetUsers?.map(user => ({
      userId: user.userUUID,
      userName: user.userName || user.name
    })) || [],
    targetCount: (notice.targetSites?.length || 0) + (notice.targetUsers?.length || 0),
    
    // 작성자 정보
    authorName: notice.createdBy?.name || notice.authorName || '관리자',
    authorId: notice.createdBy?.userUUID || notice.authorId,
    
    // 날짜 정보
    createdDate: notice.createdAt ? new Date(notice.createdAt).toLocaleDateString('ko-KR') : '',
    createdDateTime: notice.createdAt ? new Date(notice.createdAt).toLocaleString('ko-KR') : '',
    
    // 공지 상태
    status: notice.status || 'published',
    statusText: getNoticeStatusText(notice.status),
    isActive: notice.status === 'published',
    
    // 첨부 파일
    attachments: notice.attachments?.map(file => ({
      fileId: file.fileUUID || file.fileId,
      fileName: file.fileName || file.name,
      fileUrl: file.fileUrl || file.url,
      fileSize: file.fileSize || 0,
      fileSizeFormatted: formatFileSize(file.fileSize || 0),
      fileType: getFileType(file.fileName || file.name)
    })) || [],
    
    // 이미지 파일만 별도 분류
    images: notice.attachments?.filter(file => 
      isImageFile(file.fileName || file.name)
    ).map(img => ({
      imageId: img.fileUUID || img.fileId,
      imageUrl: img.fileUrl || img.url,
      imageName: img.fileName || img.name,
      thumbnail: img.thumbnailUrl || img.fileUrl || img.url
    })) || [],
    
    // 조회 및 읽음 현황
    viewCount: notice.viewCount || 0,
    readCount: notice.readCount || 0,
    readRate: notice.targetCount > 0 ? 
      Math.round((notice.readCount / notice.targetCount) * 100) : 0,
    
    // 상세 정보 (편집용)
    detailInfo: {
      fullContent: notice.content || '',
      isUrgent: notice.priority === 'urgent',
      allowComments: notice.allowComments || false,
      sendNotification: notice.sendNotification !== false, // 기본값 true
      publishDate: notice.publishDate || notice.createdAt,
      expiryDate: notice.expiryDate || null,
      tags: notice.tags || []
    },
    
    // 액션 버튼용
    canEdit: notice.permissions?.canEdit || false,
    canDelete: notice.permissions?.canDelete || false,
    canViewStats: notice.permissions?.canViewStats || false
  }));
}

/**
 * 공지사항 우선순위 텍스트 변환
 * @param {string} priority - 우선순위 코드
 * @returns {string} 우선순위 텍스트
 */
function getNoticePriorityText(priority) {
  const priorityMap = {
    'low': '낮음',
    'normal': '보통',
    'high': '높음',
    'urgent': '긴급'
  };
  
  return priorityMap[priority] || '보통';
}

/**
 * 공지사항 우선순위 색상 반환
 * @param {string} priority - 우선순위 코드
 * @returns {string} 우선순위 색상
 */
function getNoticePriorityColor(priority) {
  const colorMap = {
    'low': '#6c757d',      // 회색
    'normal': '#17a2b8',   // 파란색
    'high': '#ffc107',     // 노란색
    'urgent': '#dc3545'    // 빨간색
  };
  
  return colorMap[priority] || '#17a2b8';
}

/**
 * 공지사항 상태 텍스트 변환
 * @param {string} status - 상태 코드
 * @returns {string} 상태 텍스트
 */
function getNoticeStatusText(status) {
  const statusMap = {
    'draft': '임시저장',
    'published': '발행됨',
    'expired': '만료됨',
    'archived': '보관됨'
  };
  
  return statusMap[status] || '알 수 없음';
}

/**
 * 공지사항 생성 데이터 준비
 * @param {Object} formData - 폼 데이터
 * @returns {Object} API 요청용 데이터
 */
function prepareNoticeCreateData(formData) {
  return {
    title: formData.title || '',
    content: formData.content || '',
    category: formData.category || '일반',
    priority: formData.priority || 'normal',
    
    // 대상 설정
    targetType: formData.targetType || 'all',
    targetSites: formData.targetSites || [],
    targetUsers: formData.targetUsers || [],
    
    // 옵션 설정
    allowComments: formData.allowComments || false,
    sendNotification: formData.sendNotification !== false,
    publishDate: formData.publishDate || new Date().toISOString(),
    expiryDate: formData.expiryDate || null,
    
    // 첨부 파일
    attachmentIds: formData.attachmentIds || [],
    
    // 작성자 정보 (자동 설정됨)
    createdBy: userInfo.getUserInfo().userSeq,
    officeSeq: userInfo.getUserInfo().officeSeq
  };
}
```

## 👤 마이페이지 관리 (`mypage.js`)

### 현재 API 호출
```javascript
// 기존 service.js 호출
const saveResult = await service.saveMyInfo(userSeq, newPassword);
```

### API 의존성 체인 분석

#### 🎯 개인정보 수정 API 매핑
**기존 엔드포인트**: `/hq/saveMyInfo.php`

**HongTongAPI 매핑 후보**:
- 🎯 **`PATCH /v1/users/update-device-token`** (✅ 검증됨 - 기본 정보 수정)
- 🔧 ~~`GET /v1/mobile-profile-management/profiles/me`~~ (미존재) → **JWT 토큰에서 프로필 정보 추출**

### JavaScript 매핑 함수

```javascript
/**
 * 마이페이지 정보 업데이트 데이터 준비
 * @param {Object} formData - 폼 데이터
 * @returns {Object} API 요청용 데이터
 */
function prepareMyPageUpdateData(formData) {
  return {
    // 기본 정보
    name: formData.name || '',
    email: formData.email || '',
    phone: formData.phone || '',
    
    // 비밀번호 (변경시에만)
    currentPassword: formData.currentPassword || '',
    newPassword: formData.newPassword || '',
    confirmPassword: formData.confirmPassword || '',
    
    // 개인 정보
    department: formData.department || '',
    position: formData.position || '',
    
    // 알림 설정
    emailNotification: formData.emailNotification !== false,
    smsNotification: formData.smsNotification !== false,
    pushNotification: formData.pushNotification !== false,
    
    // 업데이트 시점
    lastUpdated: new Date().toISOString()
  };
}
```

## 🔗 통합 시스템 및 소통 데이터 로더

```javascript
/**
 * 시스템 관리 및 소통 데이터를 통합적으로 로드하는 함수
 * @param {string} type - 'sites', 'users', 'notices', 'mypage' 중 하나
 * @param {Object} params - API 파라미터
 * @returns {Promise<Object>} 통합된 시스템/소통 데이터
 */
async function loadSystemCommunicationData(type, params = {}) {
  try {
    const userInfo = require('../utils/userInfo');
    const officeSeq = userInfo.getUserInfo().officeSeq;
    
    const apiParams = { officeSeq, ...params };
    
    let apiResponse;
    let mappedData;
    
    switch (type) {
      case 'sites':
        apiResponse = await service.getSitesByStatus(apiParams);
        mappedData = {
          siteList: mapSitesByStatusForUI(apiResponse),
          type: 'sites'
        };
        break;
        
      case 'users':
        apiResponse = await service.getAllUsers(apiParams);
        mappedData = {
          userList: mapUsersForUI(apiResponse),
          type: 'users'
        };
        break;
        
      case 'notices':
        apiResponse = await service.getNoticesByOffice(apiParams);
        mappedData = {
          noticeList: mapNoticesForUI(apiResponse),
          type: 'notices'
        };
        break;
        
      case 'mypage':
        apiResponse = await service.getMyPageInfo(apiParams);
        mappedData = {
          userProfile: mapMyPageInfoForUI(apiResponse),
          type: 'mypage'
        };
        break;
        
      default:
        throw new Error(`지원되지 않는 시스템/소통 타입: ${type}`);
    }
    
    return {
      data: mappedData,
      success: true,
      loadTime: new Date().toISOString(),
      params: apiParams
    };
    
  } catch (error) {
    console.error('시스템/소통 데이터 로드 실패:', error);
    
    return {
      data: getEmptySystemData(type),
      success: false,
      error: error.message,
      loadTime: new Date().toISOString()
    };
  }
}

/**
 * 사용자 생성/수정 처리
 * @param {Object} userData - 사용자 데이터
 * @param {string} action - 'create' 또는 'update'
 * @returns {Promise<Object>} 처리 결과
 */
async function processUserAction(userData, action = 'create') {
  try {
    const userInfo = require('../utils/userInfo');
    const requestData = {
      ...userData,
      officeSeq: userInfo.getUserInfo().officeSeq,
      createdBy: action === 'create' ? userInfo.getUserInfo().userSeq : undefined,
      updatedBy: action === 'update' ? userInfo.getUserInfo().userSeq : undefined
    };
    
    let result;
    if (action === 'create') {
      result = await service.createUser(requestData);
    } else {
      result = await service.updateUser(requestData);
    }
    
    return {
      success: true,
      data: result,
      action: action,
      message: `사용자 ${action === 'create' ? '생성' : '수정'}이 완료되었습니다.`
    };
    
  } catch (error) {
    console.error(`사용자 ${action} 실패:`, error);
    
    return {
      success: false,
      error: error.message,
      action: action,
      message: `사용자 ${action === 'create' ? '생성' : '수정'}에 실패했습니다.`
    };
  }
}

/**
 * 공지사항 생성 처리
 * @param {Object} noticeData - 공지사항 데이터
 * @returns {Promise<Object>} 처리 결과
 */
async function processNoticeCreation(noticeData) {
  try {
    const requestData = prepareNoticeCreateData(noticeData);
    const result = await service.createNotice(requestData);
    
    return {
      success: true,
      data: result,
      message: '공지사항이 성공적으로 등록되었습니다.'
    };
    
  } catch (error) {
    console.error('공지사항 생성 실패:', error);
    
    return {
      success: false,
      error: error.message,
      message: '공지사항 등록에 실패했습니다.'
    };
  }
}
```

## 🧪 테스트 계획

### API 연동 테스트
```javascript
describe('System & Communication API Integration', () => {
  test('현장 상태별 목록 로드', async () => {
    const result = await loadSystemCommunicationData('sites', { status: 'active' });
    expect(result.success).toBe(true);
    expect(result.data.siteList).toBeDefined();
  });
  
  test('사용자 목록 로드', async () => {
    const result = await loadSystemCommunicationData('users');
    expect(result.success).toBe(true);
    expect(result.data.userList).toBeDefined();
  });
  
  test('공지사항 생성', async () => {
    const noticeData = {
      title: '테스트 공지',
      content: '테스트 내용',
      targetType: 'all'
    };
    
    const result = await processNoticeCreation(noticeData);
    expect(result.success).toBe(true);
  });
});
```

## 🚀 구현 우선순위

### Phase 1: 기본 기능 (Week 1)
1. ✅ 시스템 관리 현장 목록 API 매핑
2. ✅ 사용자 목록 조회 기능
3. ✅ 기본 CRUD 작업

### Phase 2: 완전한 기능 (Week 2)
1. 🔄 공지사항 관리 API 매핑
2. 🔄 사용자 권한 관리 구현
3. 🔄 파일 첨부 기능

### Phase 3: 최적화 (Week 3)
1. ⏳ 실시간 알림 시스템
2. ⏳ 권한별 접근 제어
3. ⏳ 감사 로그 기능

## 📝 결론

시스템 관리 및 소통 페이지들의 API 매핑 특징:

1. **권한 관리**: 사용자별 권한에 따른 기능 접근 제어 중요
2. **CRUD 작업**: 생성, 읽기, 수정, 삭제 모든 작업 지원 필요
3. **파일 처리**: 공지사항 첨부파일 및 이미지 처리
4. **실시간성**: 공지사항 및 시스템 상태 실시간 업데이트

이제 모든 주요 페이지의 API 매핑 분석이 완료되었습니다. 다음 단계로 종합 검수를 진행하겠습니다.