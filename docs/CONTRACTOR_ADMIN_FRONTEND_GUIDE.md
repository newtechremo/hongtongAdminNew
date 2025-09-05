# 시공사 관리자 페이지 - 기존 UI/UX 활용 개발 가이드

## 문서 개요

기존 hongtongAdmin 프론트엔드 UI/UX를 최대한 활용하여 시공사 관리자 페이지를 구축하기 위한 구체적인 개발 가이드입니다.

## 🎯 **핵심 개발 전략**

### 개발 방침
- ✅ **기존 UI/UX 100% 재활용**: hongtongAdmin의 컴포넌트, 스타일, 레이아웃 그대로 활용
- ✅ **API 연결만 수정**: 기존 PHP API 호출을 HongTongAPI-develop로 변경
- ✅ **최소한의 코드 수정**: 서비스 레이어만 교체하여 개발 시간 단축

## 1. 프로젝트 분석

### 1.1 **기존 hongtongAdmin 구조**

```
hongtongAdmin/
├── src/
│   ├── App.js                    # 메인 앱 (로그인/워크스페이스 분기)
│   ├── workspace.js              # 메인 대시보드 및 라우팅
│   ├── login.js                  # 로그인 페이지
│   ├── component/
│   │   └── Content.js           # 공통 컴포넌트
│   ├── pages/                   # 페이지 컴포넌트들
│   │   ├── dashboard/           # 대시보드
│   │   ├── date_attendance/     # 출근 관리
│   │   ├── hyunjanglist/        # 현장 목록
│   │   ├── detect_danger/       # 위험성 평가
│   │   ├── tbm/                 # TBM 관리
│   │   ├── safety_edu/          # 안전교육
│   │   ├── workers/             # 근로자 관리
│   │   └── ...                  # 기타 기능들
│   ├── service/
│   │   └── service.js           # API 서비스 (100+ 함수)
│   ├── utils/                   # 유틸리티
│   │   ├── request.js           # HTTP 클라이언트
│   │   ├── rest.js              # REST API 헬퍼
│   │   ├── userInfo.js          # 사용자 정보 관리
│   │   └── state.js             # 상태 관리
│   └── mocks/
│       └── mockServer.js        # Mock 서버
```

### 1.2 **기존 기술 스택**
- **Frontend**: React 18, React Router 6
- **State**: Class Components, LocalStorage
- **HTTP**: Axios
- **Charts**: Highcharts
- **UI**: 커스텀 CSS + 컴포넌트
- **Build**: Create React App

## 2. API 연결 전략

### 2.1 **기존 vs 새로운 API 구조**
EXISTING_API_ANALYSIS.md 파일 참조. 기존 API와 새 API 매핑 되어있음.
새 API의 상세는 HongTongAPI-develop\docs\API\API_MASTER_INDEX.md 를 참조하여 정확하게 작성할것.

#### 기존 (PHP API)
```javascript
// 기존 서비스 호출
async function login(id, pwd) {
  return await loadAsync('POST', '/hq/common/reactLogin.php', {
    id: id,
    pwd: pwd,
  });
}
```

#### 새로운 (NestJS API)
```javascript
// 새로운 서비스 호출
async function login(id, pwd) {
  return await loadAsync('POST', '/v1/auth/login', {
    email: id,  // 필드명 변경
    password: pwd,
  });
}
```

### 2.2 **API 환경 설정 변경**

#### 환경변수 업데이트
```bash
# .env.development
REACT_APP_SERVER=https://common-api-dev.tongpeoples.com

# .env.production  
REACT_APP_SERVER=https://common-api.tongpeoples.com
```

## 3. 단계별 개발 플랜

### 3.1 **Phase 1: API 연결 레이어 교체 (3일)**

#### Day 1: 기본 설정 및 인증 시스템
- ✅ 기존 프로젝트 복사 및 환경 설정
- ✅ `src/utils/request.js` 업데이트 (API 기본 URL 변경)
- ✅ `src/service/service.js`의 로그인 관련 함수 수정

```javascript
// src/utils/request.js 수정
const api = axios.create({
  baseURL: process.env.REACT_APP_SERVER, // 새로운 API 서버
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// JWT 토큰 자동 추가 인터셉터
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

#### Day 2: 시공사 정보 및 현장 관리 API
- ✅ 시공사 정보 조회 API 연결
- ✅ 현장 목록 조회 API 연결
- ✅ 기존 `hyunjanglist` 컴포넌트와 연동

```javascript
// src/service/service.js - 시공사 현장 목록
async function getSceneListByOffice(searchParams = {}) {
  const contractorUUID = userInfo.getUserInfo().contractorUUID;
  
  return await loadAsync('GET', `/v1/contractors/search-tong-place/${contractorUUID}`, {
    params: searchParams
  });
}

// 기존 PHP 응답을 React 컴포넌트 형식으로 매핑
function mapSiteListResponse(apiResponse) {
  return apiResponse.data.map(site => ({
    tongnum: site.tongPlaceUUID,
    tongname: site.tongPlaceName,
    tongaddr: site.address,
    state: site.state,
    start_date: site.constructionStartDate,
    end_date: site.constructionEndDate
  }));
}
```

#### Day 3: 출근 관리 API
- ✅ 출근 현황 조회 API 연결  
- ✅ 일별/월별 출근 통계 API 연결
- ✅ 기존 `date_attendance` 컴포넌트와 연동

### 3.2 **Phase 2: 핵심 기능 연결 (2일)**

#### Day 4: 대시보드 및 통계 연결
- ✅ 대시보드 통계 데이터 API 연결
- ✅ Highcharts 데이터 형식 매핑
- ✅ 기존 `dashboard` 컴포넌트 업데이트

#### Day 5: 문서 관리 및 안전 기능 
- ✅ 위험성평가, TBM 등 문서 관리 API 연결
- ✅ 안전교육 관리 API 연결
- ✅ 기존 컴포넌트들과 데이터 연동

### 3.3 **Phase 3: 테스트 및 최적화 (1일)**

#### Day 6: 통합 테스트 및 배포
- ✅ 전체 기능 통합 테스트
- ✅ 에러 처리 및 예외 상황 처리
- ✅ 성능 최적화 및 배포

## 4. 핵심 코드 수정 가이드

### 4.1 **서비스 레이어 수정 (service.js)**

#### 인증 관련
```javascript
// 기존 로그인 함수 수정
async function login(id, pwd) {
  try {
    const response = await loadAsync('POST', '/v1/auth/login', {
      email: id,
      password: pwd,
    });
    
    if (response.success) {
      // 토큰 저장 (기존 방식 유지)
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      localStorage.setItem('userInfo', JSON.stringify(response.data.user));
      localStorage.setItem('login', 'true');
    }
    
    return response;
  } catch (error) {
    console.error('로그인 에러:', error);
    throw error;
  }
}
```

#### 시공사 정보 조회
```javascript
// 기존 PHP API 호출을 새로운 NestJS API로 변경
async function getCompanyInfo() {
  try {
    const response = await loadAsync('GET', '/v1/contractors/infos');
    
    // 기존 컴포넌트에서 사용하는 데이터 형식으로 매핑
    return {
      success: response.success,
      data: {
        company_name: response.data.name,
        business_number: response.data.businessRegisterNumber,
        address: response.data.address,
        logo_img: response.data.logoImg
      }
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}
```

#### 현장 목록 조회
```javascript
// 현장 목록 조회 - 기존 함수 이름 유지
async function getSceneListByOffice(searchParams = {}) {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const contractorUUID = userInfo.contractorUUID;
  
  try {
    const response = await loadAsync('GET', `/v1/contractors/search-tong-place/${contractorUUID}`, {
      params: searchParams
    });
    
    // 기존 컴포넌트 형식으로 데이터 매핑
    return {
      success: response.success,
      data: response.data.map(site => ({
        tongnum: site.tongPlaceUUID,
        tongname: site.tongPlaceName,
        tongaddr: site.address,
        state: site.state,
        start_date: site.constructionStartDate,
        end_date: site.constructionEndDate,
        amount: site.constructionAmount
      }))
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}
```

#### 출근 현황 조회
```javascript
// 출근 현황 조회 - 기존 함수 이름 유지  
async function getAttendListByOffice(tongPlaceUUID, date) {
  try {
    const response = await loadAsync('GET', `/v1/contractor-attendances/attendance-details/${tongPlaceUUID}`, {
      params: { date }
    });
    
    // 기존 컴포넌트에서 사용하는 형식으로 매핑
    return {
      success: response.success,
      data: response.data.map(attendance => ({
        user_uuid: attendance.userUUID,
        user_name: attendance.userName,
        check_in_time: attendance.checkInTime,
        check_out_time: attendance.checkOutTime,
        attendance_type: attendance.attendanceType,
        status: attendance.status
      }))
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}
```

### 4.2 **HTTP 클라이언트 업데이트 (request.js)**

```javascript
// src/utils/request.js - JWT 토큰 지원 추가
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_SERVER,
  headers: {
    'Content-Type': 'application/json',
  }
});

// 요청 인터셉터 - JWT 토큰 자동 추가
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터 - 에러 처리 및 토큰 갱신
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // 토큰 만료 시 로그아웃 처리
      localStorage.removeItem('login');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userInfo');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// 기존 request 함수는 그대로 유지
export default function request(url, options) {
  const method = options.method;
  if (method === 'GET') {
    return api.get(url, options);
  } else if (method === 'POST') {
    return api.post(url, options.body || options.data, options);
  } else if (method === 'PUT') {
    return api.put(url, options.body || options.data, options);  
  } else if (method === 'DELETE') {
    return api.delete(url, options);
  }
}
```

### 4.3 **데이터 매핑 유틸리티**

```javascript
// src/utils/dataMapper.js - 새로운 파일 생성
export class DataMapper {
  
  // API 응답을 기존 컴포넌트 형식으로 매핑
  static mapSiteList(apiResponse) {
    if (!apiResponse.data) return [];
    
    return apiResponse.data.map(site => ({
      tongnum: site.tongPlaceUUID,
      tongname: site.tongPlaceName || site.name,
      tongaddr: site.address,
      state: site.state,
      allow_state: site.allowState,
      start_date: this.formatDate(site.constructionStartDate),
      end_date: this.formatDate(site.constructionEndDate),
      amount: site.constructionAmount,
      progress: this.calculateProgress(site.constructionStartDate, site.constructionEndDate)
    }));
  }
  
  static mapAttendanceList(apiResponse) {
    if (!apiResponse.data) return [];
    
    return apiResponse.data.map(attendance => ({
      user_uuid: attendance.userUUID,
      user_name: attendance.userName,
      check_in_time: this.formatDateTime(attendance.checkInTime),
      check_out_time: this.formatDateTime(attendance.checkOutTime),
      attendance_type: attendance.attendanceType,
      status: attendance.status
    }));
  }
  
  static mapDashboardStats(apiResponse) {
    return {
      total_sites: apiResponse.data.totalSites || 0,
      total_workers: apiResponse.data.totalWorkers || 0,
      today_attendance: apiResponse.data.todayAttendance || 0,
      attendance_rate: apiResponse.data.attendanceRate || 0,
      chart_data: apiResponse.data.chartData || []
    };
  }
  
  // 헬퍼 함수들
  static formatDate(dateString) {
    if (!dateString) return '';
    return new Date(dateString).toISOString().split('T')[0];
  }
  
  static formatDateTime(dateTimeString) {
    if (!dateTimeString) return '';
    return new Date(dateTimeString).toLocaleString('ko-KR');
  }
  
  static calculateProgress(startDate, endDate) {
    if (!startDate || !endDate) return 0;
    
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    const total = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    
    return Math.round((elapsed / total) * 100);
  }
}
```

## 5. 컴포넌트별 연동 가이드

### 5.1 **대시보드 컴포넌트 (dashboard.js)**

#### 기존 코드 수정 최소화
```javascript
// src/pages/dashboard/dashboard.js
// 기존 컴포넌트 구조는 그대로 유지하고 데이터 호출만 수정

class Dashboard extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // 기존 state 그대로 유지
      loading: true,
      dashboardData: null,
      error: null
    };
  }
  
  async componentDidMount() {
    try {
      // 기존 service 함수 이름 그대로 사용
      const statsResponse = await getDashboardStats();
      const siteListResponse = await getSceneListByOffice();
      
      if (statsResponse.success && siteListResponse.success) {
        this.setState({
          dashboardData: {
            stats: statsResponse.data,
            sites: siteListResponse.data
          },
          loading: false
        });
      }
    } catch (error) {
      this.setState({ error: error.message, loading: false });
    }
  }
  
  render() {
    // 기존 렌더링 로직 그대로 유지
    const { loading, dashboardData, error } = this.state;
    
    if (loading) return <div>로딩 중...</div>;
    if (error) return <div>오류: {error}</div>;
    
    return (
      // 기존 JSX 그대로 유지
      <div className="dashboard">
        {/* 기존 UI 컴포넌트들 */}
      </div>
    );
  }
}
```

### 5.2 **현장 목록 컴포넌트 (hyunjanglist.js)**

```javascript
// src/pages/hyunjanglist/hyunjanglist.js
// 기존 컴포넌트의 데이터 로딩 부분만 수정

async loadSiteList() {
  try {
    // 기존 함수명 그대로 사용 - 내부 구현만 변경
    const response = await getSceneListByOffice({
      // 검색 조건들 기존 방식으로 전달
      searchKeyword: this.state.searchKeyword,
      state: this.state.selectedState
    });
    
    if (response.success) {
      this.setState({
        siteList: response.data,
        loading: false
      });
    }
  } catch (error) {
    this.setState({ error: error.message, loading: false });
  }
}
```

### 5.3 **출근 관리 컴포넌트 (date_attendance.js)**

```javascript
// src/pages/date_attendance/date_attendance.js
// 기존 출근 관리 로직 그대로 유지

async loadAttendanceData() {
  const { selectedDate, selectedSite } = this.state;
  
  try {
    // 기존 함수명 유지
    const response = await getAttendListByOffice(selectedSite, selectedDate);
    
    if (response.success) {
      this.setState({
        attendanceList: response.data,
        loading: false
      });
      
      // 기존 차트 업데이트 로직 그대로 실행
      this.updateAttendanceChart(response.data);
    }
  } catch (error) {
    this.setState({ error: error.message });
  }
}
```

## 6. 스타일 및 UI 유지

### 6.1 **CSS 스타일 그대로 활용**
- 기존 `App.css` 및 모든 스타일 파일 그대로 사용
- 컴포넌트 클래스명 및 구조 변경 없이 유지
- Highcharts 차트 설정 및 테마 그대로 적용

### 6.2 **라우팅 구조 유지**
```javascript
// src/workspace.js - 기존 라우팅 구조 그대로 유지
<Routes>
  <Route path="/dashboard" element={<Dashboard {...routeProps} />} />
  <Route path="/hyunjanglist" element={<Hyunjanglist {...routeProps} />} />
  <Route path="/date_attendance" element={<DateAttendance {...routeProps} />} />
  {/* 기존 라우트들 그대로 유지 */}
</Routes>
```

## 7. 개발 환경 설정

### 7.1 **패키지 의존성**
```json
{
  "dependencies": {
    // 기존 package.json 그대로 유지
    "axios": "^1.3.4",
    "react": "^18.2.0",
    "react-router-dom": "^6.8.2",
    "highcharts": "^10.3.3",
    "highcharts-react-official": "^3.2.0"
    // ... 기존 의존성들 그대로
  }
}
```

### 7.2 **환경 변수**
```bash
# .env.development
REACT_APP_SERVER=https://common-api-dev.tongpeoples.com

# .env.production
REACT_APP_SERVER=https://common-api.tongpeoples.com
```

### 7.3 **개발 서버 실행**
```bash
# 기존 명령어 그대로 사용
npm run start:local    # 개발 서버
npm run build         # 프로덕션 빌드
npm start            # 프로덕션 서버 (serve)
```

## 8. 테스트 계획

### 8.1 **기능별 테스트**

#### 인증 시스템
- [ ] 로그인/로그아웃 동작
- [ ] JWT 토큰 자동 갱신
- [ ] 권한 없음 시 리다이렉트

#### 데이터 연동
- [ ] 대시보드 통계 표시
- [ ] 현장 목록 조회 및 필터링
- [ ] 출근 현황 조회 및 차트 표시
- [ ] 페이지네이션 동작

#### UI/UX
- [ ] 기존과 동일한 디자인 유지
- [ ] 반응형 레이아웃 동작
- [ ] 차트 및 그래프 정상 표시

### 8.2 **성능 테스트**
- [ ] API 응답 시간 측정
- [ ] 대용량 데이터 처리
- [ ] 메모리 사용량 체크

## 9. 배포 가이드

### 9.1 **빌드 및 배포**
```bash
# 프로덕션 빌드
npm run build

# AWS S3 배포 (예시)
aws s3 sync build/ s3://contractor-admin-bucket --delete

# CloudFront 캐시 무효화
aws cloudfront create-invalidation --distribution-id DISTRIBUTION_ID --paths "/*"
```

### 9.2 **환경별 설정**
- 개발환경: `common-api-dev.tongpeoples.com`
- 프로덕션: `common-api.tongpeoples.com`

## 10. 개발 일정 요약

### 총 개발 기간: **6일**

- **Day 1**: 환경 설정 및 인증 시스템 연동
- **Day 2**: 시공사/현장 정보 API 연동  
- **Day 3**: 출근 관리 API 연동
- **Day 4**: 대시보드 및 통계 API 연동
- **Day 5**: 문서/안전 관리 API 연동
- **Day 6**: 테스트 및 배포

### 개발 리소스
- **프론트엔드 개발자**: 1명
- **기존 UI/UX**: 100% 재사용
- **기존 백엔드 API**: 100% 활용
- **코드 수정량**: 최소화 (서비스 레이어만)

## 11. 예상 효과

### 11.1 **개발 시간 단축**
- UI/UX 개발 시간: **0일** (기존 것 그대로 사용)
- 컴포넌트 개발 시간: **0일** (기존 것 그대로 사용)  
- API 연동만 수정: **6일**

### 11.2 **비용 절감**
- UI/UX 디자인 비용: **절약**
- 프론트엔드 개발 비용: **70% 절약**
- 품질 보장: 검증된 UI/UX 재사용

### 11.3 **품질 보장**
- 검증된 사용자 경험 유지
- 안정적인 컴포넌트 재사용
- 기존 사용자 학습 곡선 최소화

이 가이드를 따라 개발하면 **기존 hongtongAdmin UI/UX를 그대로 활용**하면서 **최소한의 개발 시간**으로 시공사 관리자 페이지를 완성할 수 있습니다.