# 시공사 관리자 페이지 프론트엔드 개발 가이드

## 문서 개요

기존 HongTongAPI-develop를 활용하여 시공사 관리자 페이지를 구축하기 위한 구체적인 프론트엔드 개발 방안을 제시합니다.

## 🎯 **개발 전략: 기존 API 100% 활용**

### 핵심 방침
- ✅ **새로운 백엔드 개발 없음**: 기존 HongTongAPI-develop 그대로 활용
- ✅ **프론트엔드만 수정**: React 애플리케이션 API 연동 부분만 변경
- ✅ **기존 UI/UX 재사용**: hongtongAdmin 컴포넌트와 디자인 최대한 활용

## 1. 프로젝트 구조 설계

### 1.1 **새로운 프론트엔드 프로젝트 구조**

```
hongtong-contractor-admin-frontend/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── index.js                    # React 앱 진입점
│   ├── App.js                      # 루트 컴포넌트
│   ├── components/                 # 기존 hongtongAdmin 컴포넌트 복사
│   │   ├── common/                 # 공통 컴포넌트
│   │   │   ├── Header.js
│   │   │   ├── Sidebar.js
│   │   │   ├── Loading.js
│   │   │   └── Chart.js
│   │   ├── auth/                   # 인증 관련
│   │   │   ├── Login.js
│   │   │   └── AuthGuard.js
│   │   ├── dashboard/              # 대시보드
│   │   │   ├── Dashboard.js
│   │   │   ├── StatisticsCard.js
│   │   │   └── ChartComponents.js
│   │   ├── sites/                  # 현장 관리
│   │   │   ├── SiteList.js
│   │   │   ├── SiteDetail.js
│   │   │   └── SiteCard.js
│   │   ├── attendance/             # 출근 관리
│   │   │   ├── AttendanceList.js
│   │   │   ├── AttendanceChart.js
│   │   │   └── AttendanceTable.js
│   │   ├── documents/              # 문서 관리
│   │   │   ├── DocumentList.js
│   │   │   ├── RiskAssessment.js
│   │   │   └── TBMDocuments.js
│   │   ├── workers/                # 근로자 관리
│   │   │   ├── WorkerList.js
│   │   │   ├── WorkerDetail.js
│   │   │   └── NewWorkerDocs.js
│   │   └── safety/                 # 안전 관리
│   │       ├── SafetyEducation.js
│   │       ├── EmergencySiren.js
│   │       └── DangerRemoval.js
│   ├── services/                   # API 서비스 레이어
│   │   ├── apiConfig.js            # API 설정
│   │   ├── authService.js          # 인증 서비스
│   │   ├── contractorService.js    # 시공사 서비스
│   │   ├── siteService.js          # 현장 서비스
│   │   ├── attendanceService.js    # 출근 서비스
│   │   ├── documentService.js      # 문서 서비스
│   │   └── mapperUtils.js          # 데이터 매핑 유틸
│   ├── hooks/                      # 커스텀 훅
│   │   ├── useAuth.js              # 인증 훅
│   │   ├── useContractor.js        # 시공사 정보 훅
│   │   └── useApiCall.js           # API 호출 훅
│   ├── utils/                      # 유틸리티
│   │   ├── constants.js            # 상수
│   │   ├── helpers.js              # 헬퍼 함수
│   │   └── dateUtils.js            # 날짜 유틸
│   ├── styles/                     # 스타일 (기존 CSS 활용)
│   │   ├── globals.css
│   │   ├── components/
│   │   └── pages/
│   └── pages/                      # 페이지 컴포넌트
│       ├── LoginPage.js
│       ├── DashboardPage.js
│       ├── SitesPage.js
│       ├── AttendancePage.js
│       ├── DocumentsPage.js
│       └── WorkersPage.js
├── package.json
├── .env                            # 환경변수 (API URL 등)
└── README.md
```

## 2. API 서비스 레이어 구현

### 2.1 **API 설정 (apiConfig.js)**

```javascript
// src/services/apiConfig.js
const API_CONFIG = {
  // 기존 HongTongAPI-develop 서버 주소
  BASE_URL: process.env.REACT_APP_API_BASE_URL || 'https://common-api-dev.tongpeoples.com',
  
  // API 버전
  VERSION: 'v1',
  
  // 타임아웃 설정
  TIMEOUT: 10000,
  
  // 기본 헤더
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
};

// Axios 인스턴스 생성
import axios from 'axios';

const apiClient = axios.create({
  baseURL: `${API_CONFIG.BASE_URL}/${API_CONFIG.VERSION}`,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.DEFAULT_HEADERS,
});

// 요청 인터셉터 (JWT 토큰 자동 추가)
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터 (에러 처리)
apiClient.interceptors.response.use(
  (response) => response.data, // { success, message, data } 구조
  (error) => {
    if (error.response?.status === 401) {
      // 토큰 만료 시 로그인 페이지로 이동
      localStorage.removeItem('accessToken');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

export default apiClient;
export { API_CONFIG };
```

### 2.2 **인증 서비스 (authService.js)**

```javascript
// src/services/authService.js
import apiClient from './apiConfig';

export const authService = {
  // 로그인 - 기존 API 활용
  async login(credentials) {
    const response = await apiClient.post('/auth/login', credentials);
    
    if (response.success && response.data.accessToken) {
      // 토큰 저장
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      localStorage.setItem('userInfo', JSON.stringify(response.data.user));
    }
    
    return response;
  },

  // 로그아웃
  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      // 토큰 정리
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userInfo');
    }
  },

  // 토큰 갱신
  async refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    
    if (response.success && response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    
    return response;
  },

  // 현재 사용자 정보 가져오기
  getCurrentUser() {
    const userInfo = localStorage.getItem('userInfo');
    return userInfo ? JSON.parse(userInfo) : null;
  },

  // 로그인 상태 확인
  isAuthenticated() {
    return !!localStorage.getItem('accessToken');
  }
};
```

### 2.3 **시공사 서비스 (contractorService.js)**

```javascript
// src/services/contractorService.js
import apiClient from './apiConfig';
import { mapContractorInfo } from './mapperUtils';

export const contractorService = {
  // 시공사 정보 조회 - 기존 API 직접 활용
  async getCompanyInfo() {
    const response = await apiClient.get('/contractors/infos');
    
    // 기존 API 응답을 프론트엔드 형식으로 매핑
    return {
      ...response,
      data: mapContractorInfo(response.data)
    };
  },

  // 시공사 정보 수정 - 기존 API 직접 활용
  async updateCompanyInfo(updateData) {
    return await apiClient.patch('/contractors/update-infos', updateData);
  },

  // 시공사 사용자 목록 조회 - 기존 API 직접 활용
  async getUserList(contractorUUID) {
    const response = await apiClient.get(`/contractors/owner-and-co-owner/${contractorUUID}`);
    
    return {
      ...response,
      data: response.data.map(user => ({
        uuid: user.uuid,
        name: user.name,
        email: user.email,
        userType: user.userType,
        phone: user.phone,
        createdAt: user.createdAt
      }))
    };
  },

  // 시공사 현장 목록 조회 - 기존 API 직접 활용
  async getSceneListByOffice(contractorUUID, searchParams = {}) {
    const response = await apiClient.get(`/contractors/search-tong-place/${contractorUUID}`, {
      params: searchParams
    });
    
    return {
      ...response,
      data: response.data.map(site => ({
        tongnum: site.tongPlaceUUID,
        tongname: site.tongPlaceName,
        tongaddr: site.address,
        state: site.state,
        start_date: site.constructionStartDate,
        end_date: site.constructionEndDate,
        amount: site.constructionAmount,
        progress: calculateProgress(site.constructionStartDate, site.constructionEndDate)
      }))
    };
  }
};

// 진행률 계산 헬퍼 함수
function calculateProgress(startDate, endDate) {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (now < start) return 0;
  if (now > end) return 100;
  
  const total = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();
  
  return Math.round((elapsed / total) * 100);
}
```

### 2.4 **현장 서비스 (siteService.js)**

```javascript
// src/services/siteService.js
import apiClient from './apiConfig';

export const siteService = {
  // 현장 상세 정보 조회 - 기존 API 직접 활용
  async getTongInfo(tongPlaceUUID) {
    const response = await apiClient.get(`/tong-places/find-one/${tongPlaceUUID}`);
    
    return {
      ...response,
      data: {
        tongnum: response.data.tongPlaceUUID,
        tongname: response.data.tongPlaceName,
        tongaddr: response.data.address,
        state: response.data.state,
        start_date: response.data.constructionStartDate,
        end_date: response.data.constructionEndDate,
        amount: response.data.constructionAmount,
        type: response.data.constructionType,
        classification: response.data.industryClassification,
        // 추가 통계 정보는 별도 API로 조회
      }
    };
  },

  // 현장 수정용 정보 조회 - 기존 API와 동일
  async getTongInfoForUpdate(tongPlaceUUID) {
    // 동일한 API 사용, 권한만 다름
    return await this.getTongInfo(tongPlaceUUID);
  },

  // 현장 정보 수정 - 기존 API 직접 활용
  async updateTongInfo(tongPlaceUUID, updateData) {
    return await apiClient.patch(`/tong-places/manage/${tongPlaceUUID}/info`, updateData);
  },

  // 접근 가능한 현장 목록 - 기존 API 직접 활용
  async getAccessibleSites() {
    const response = await apiClient.get('/tong-places/accessible-with-infos');
    
    return {
      ...response,
      data: response.data.map(site => ({
        tongnum: site.tongPlaceUUID,
        tongname: site.tongPlaceName,
        tongaddr: site.address,
        state: site.state,
        allowState: site.allowState
      }))
    };
  }
};
```

### 2.5 **출근 서비스 (attendanceService.js)**

```javascript
// src/services/attendanceService.js
import apiClient from './apiConfig';

export const attendanceService = {
  // 시공사별 출근 현황 - 기존 API 직접 활용
  async getAttendListByOffice(tongPlaceUUID, params = {}) {
    const response = await apiClient.get(`/contractor-attendances/attendance-details/${tongPlaceUUID}`, {
      params: {
        date: params.date,
        page: params.page || 1,
        limit: params.limit || 20
      }
    });
    
    return {
      ...response,
      data: response.data.map(attendance => ({
        user_uuid: attendance.userUUID,
        user_name: attendance.userName,
        check_in_time: attendance.checkInTime,
        check_out_time: attendance.checkOutTime,
        attendance_type: attendance.attendanceType,
        status: attendance.status
      }))
    };
  },

  // 일별 통계 - 기존 API 직접 활용
  async getTotalDataByDay(contractorUUID, date) {
    const response = await apiClient.get('/contractor-attendance-counts/daily-summary', {
      params: { contractorUUID, date }
    });
    
    return {
      ...response,
      data: {
        total_sites: response.data.totalSites,
        total_workers: response.data.totalWorkers,
        today_attendance: response.data.todayAttendance,
        attendance_rate: response.data.attendanceRate,
        chart_data: response.data.chartData || []
      }
    };
  },

  // 주별 통계 - 기존 API 직접 활용
  async getTotalDataByWeek(contractorUUID, startDate, endDate) {
    const response = await apiClient.get('/contractor-attendance-counts/weekly-summary', {
      params: { contractorUUID, startDate, endDate }
    });
    
    return {
      ...response,
      data: {
        weekly_attendance: response.data.weeklyAttendance,
        daily_breakdown: response.data.dailyBreakdown,
        comparison: response.data.comparison
      }
    };
  },

  // 월별 통계 - 기존 API 직접 활용
  async getTotalDataByMonth(contractorUUID, year, month) {
    const response = await apiClient.get('/contractor-attendance-counts/monthly-summary', {
      params: { contractorUUID, year, month }
    });
    
    return response;
  },

  // 출근 테이블 데이터 - 기존 API 직접 활용
  async getTotalTableDataByDay(contractorUUID, date) {
    const response = await apiClient.get('/contractor-attendance-counts/table-data', {
      params: { contractorUUID, date }
    });
    
    return {
      ...response,
      data: response.data.map(item => ({
        site_name: item.tongPlaceName,
        total_workers: item.totalWorkers,
        present_count: item.presentCount,
        absent_count: item.absentCount,
        attendance_rate: item.attendanceRate
      }))
    };
  },

  // 출근 승인/거부 - 기존 API 직접 활용
  async approveAttendance(purpose, approvalData) {
    return await apiClient.patch(`/contractor-attendances/approve-attendance/${purpose}`, approvalData);
  }
};
```

## 3. 데이터 매핑 유틸리티

### 3.1 **매퍼 유틸리티 (mapperUtils.js)**

```javascript
// src/services/mapperUtils.js

// 시공사 정보 매핑
export const mapContractorInfo = (apiData) => {
  return {
    company_name: apiData.name,
    business_number: apiData.businessRegisterNumber,
    address: apiData.address,
    logo_img: apiData.logoImg,
    allow_state: apiData.allowState,
    created_at: apiData.createdAt,
    updated_at: apiData.updatedAt
  };
};

// 현장 정보 매핑
export const mapSiteInfo = (apiData) => {
  return {
    tongnum: apiData.tongPlaceUUID,
    tongname: apiData.tongPlaceName || apiData.name,
    tongaddr: apiData.address,
    state: apiData.state,
    allow_state: apiData.allowState,
    start_date: formatDate(apiData.constructionStartDate),
    end_date: formatDate(apiData.constructionEndDate),
    amount: apiData.constructionAmount,
    type: apiData.constructionType,
    classification: apiData.industryClassification,
    progress: calculateProgress(apiData.constructionStartDate, apiData.constructionEndDate)
  };
};

// 사용자 정보 매핑
export const mapUserInfo = (apiData) => {
  return {
    user_uuid: apiData.uuid,
    user_name: apiData.name,
    email: apiData.email,
    phone: apiData.phone,
    user_type: apiData.userType,
    created_at: formatDate(apiData.createdAt)
  };
};

// 출근 정보 매핑
export const mapAttendanceInfo = (apiData) => {
  return {
    attendance_uuid: apiData.uuid,
    user_uuid: apiData.userUUID,
    user_name: apiData.userName,
    check_in_time: formatDateTime(apiData.checkInTime),
    check_out_time: formatDateTime(apiData.checkOutTime),
    attendance_type: apiData.attendanceType,
    status: apiData.status,
    date: formatDate(apiData.date)
  };
};

// 문서 정보 매핑
export const mapDocumentInfo = (apiData) => {
  return {
    document_uuid: apiData.uuid,
    title: apiData.title,
    type: apiData.type,
    status: apiData.status,
    created_at: formatDate(apiData.createdAt),
    updated_at: formatDate(apiData.updatedAt),
    file_url: apiData.fileUrl
  };
};

// 헬퍼 함수들
const formatDate = (dateString) => {
  if (!dateString) return null;
  return new Date(dateString).toISOString().split('T')[0];
};

const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return null;
  return new Date(dateTimeString).toLocaleString('ko-KR');
};

const calculateProgress = (startDate, endDate) => {
  if (!startDate || !endDate) return 0;
  
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (now < start) return 0;
  if (now > end) return 100;
  
  const total = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();
  
  return Math.round((elapsed / total) * 100);
};
```

## 4. 커스텀 훅 구현

### 4.1 **인증 훅 (useAuth.js)**

```javascript
// src/hooks/useAuth.js
import { useState, useEffect, useContext, createContext } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

// 인증 컨텍스트 프로바이더
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // 앱 로드시 토큰 확인
    const initAuth = () => {
      if (authService.isAuthenticated()) {
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
        setIsAuthenticated(true);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await authService.login(credentials);
      
      if (response.success) {
        setUser(response.data.user);
        setIsAuthenticated(true);
      }
      
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// 인증 훅
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

### 4.2 **시공사 정보 훅 (useContractor.js)**

```javascript
// src/hooks/useContractor.js
import { useState, useEffect } from 'react';
import { contractorService } from '../services/contractorService';

export const useContractor = () => {
  const [contractorInfo, setContractorInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContractorInfo = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await contractorService.getCompanyInfo();
      
      if (response.success) {
        setContractorInfo(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError(err.message || '시공사 정보를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContractorInfo();
  }, []);

  return {
    contractorInfo,
    loading,
    error,
    refetch: fetchContractorInfo
  };
};
```

### 4.3 **API 호출 훅 (useApiCall.js)**

```javascript
// src/hooks/useApiCall.js
import { useState, useCallback } from 'react';

export const useApiCall = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const callApi = useCallback(async (apiFunction, ...args) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiFunction(...args);
      return response;
    } catch (err) {
      setError(err.message || 'API 호출에 실패했습니다.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    callApi,
    clearError
  };
};
```

## 5. 메인 컴포넌트 구현

### 5.1 **App.js (루트 컴포넌트)**

```javascript
// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import AuthGuard from './components/auth/AuthGuard';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SitesPage from './pages/SitesPage';
import AttendancePage from './pages/AttendancePage';
import DocumentsPage from './pages/DocumentsPage';
import WorkersPage from './pages/WorkersPage';
import Layout from './components/common/Layout';
import './styles/globals.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* 로그인 페이지 */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* 인증이 필요한 페이지들 */}
            <Route path="/" element={
              <AuthGuard>
                <Layout>
                  <Navigate to="/dashboard" replace />
                </Layout>
              </AuthGuard>
            } />
            
            <Route path="/dashboard" element={
              <AuthGuard>
                <Layout>
                  <DashboardPage />
                </Layout>
              </AuthGuard>
            } />
            
            <Route path="/sites" element={
              <AuthGuard>
                <Layout>
                  <SitesPage />
                </Layout>
              </AuthGuard>
            } />
            
            <Route path="/attendance" element={
              <AuthGuard>
                <Layout>
                  <AttendancePage />
                </Layout>
              </AuthGuard>
            } />
            
            <Route path="/documents" element={
              <AuthGuard>
                <Layout>
                  <DocumentsPage />
                </Layout>
              </AuthGuard>
            } />
            
            <Route path="/workers" element={
              <AuthGuard>
                <Layout>
                  <WorkersPage />
                </Layout>
              </AuthGuard>
            } />
            
            {/* 404 페이지 */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
```

### 5.2 **AuthGuard.js (인증 가드)**

```javascript
// src/components/auth/AuthGuard.js
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loading from '../common/Loading';

const AuthGuard = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // 로딩 중
  if (loading) {
    return <Loading />;
  }

  // 인증되지 않은 경우 로그인 페이지로 리다이렉트
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 인증된 경우 자식 컴포넌트 렌더링
  return children;
};

export default AuthGuard;
```

### 5.3 **LoginPage.js (로그인 페이지)**

```javascript
// src/pages/LoginPage.js
import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const LoginPage = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, isAuthenticated } = useAuth();
  const location = useLocation();
  
  // 이미 로그인된 경우 대시보드로 리다이렉트
  if (isAuthenticated) {
    const from = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await login(credentials);
      
      if (!response.success) {
        setError(response.message || '로그인에 실패했습니다.');
      }
    } catch (err) {
      setError(err.message || '로그인 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="login-container">
      <div className="login-form-wrapper">
        <div className="login-header">
          <h1>시공사 관리자 페이지</h1>
          <p>시공사 계정으로 로그인하세요</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="email">이메일</label>
            <input
              type="email"
              id="email"
              name="email"
              value={credentials.email}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="example@company.com"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">비밀번호</label>
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="비밀번호를 입력하세요"
            />
          </div>
          
          <button 
            type="submit" 
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? '로그인 중...' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
```

## 6. 대시보드 페이지 구현

### 6.1 **DashboardPage.js**

```javascript
// src/pages/DashboardPage.js
import React, { useState, useEffect } from 'react';
import { useContractor } from '../hooks/useContractor';
import { useApiCall } from '../hooks/useApiCall';
import { attendanceService } from '../services/attendanceService';
import { contractorService } from '../services/contractorService';
import StatisticsCard from '../components/dashboard/StatisticsCard';
import AttendanceChart from '../components/dashboard/AttendanceChart';
import SiteListCard from '../components/dashboard/SiteListCard';
import Loading from '../components/common/Loading';

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState({
    dailyStats: null,
    weeklyStats: null,
    monthlyStats: null,
    siteList: []
  });
  
  const { contractorInfo, loading: contractorLoading } = useContractor();
  const { loading, callApi } = useApiCall();

  // 대시보드 데이터 로드
  useEffect(() => {
    if (contractorInfo?.contractor_uuid) {
      loadDashboardData();
    }
  }, [contractorInfo]);

  const loadDashboardData = async () => {
    try {
      const contractorUUID = contractorInfo.contractor_uuid;
      const today = new Date().toISOString().split('T')[0];
      
      // 병렬로 데이터 로드
      const [dailyResponse, siteListResponse] = await Promise.all([
        callApi(attendanceService.getTotalDataByDay, contractorUUID, today),
        callApi(contractorService.getSceneListByOffice, contractorUUID)
      ]);

      setDashboardData({
        dailyStats: dailyResponse.data,
        siteList: siteListResponse.data
      });
    } catch (error) {
      console.error('대시보드 데이터 로드 실패:', error);
    }
  };

  if (contractorLoading || loading) {
    return <Loading />;
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>{contractorInfo?.company_name} 관리자 페이지</h1>
        <p>오늘의 현장 현황을 확인하세요</p>
      </div>

      {/* 통계 카드들 */}
      <div className="statistics-grid">
        <StatisticsCard
          title="전체 현장 수"
          value={dashboardData.dailyStats?.total_sites || 0}
          icon="🏗️"
          color="blue"
        />
        <StatisticsCard
          title="전체 근로자 수"
          value={dashboardData.dailyStats?.total_workers || 0}
          icon="👷"
          color="green"
        />
        <StatisticsCard
          title="오늘 출근자 수"
          value={dashboardData.dailyStats?.today_attendance || 0}
          icon="✅"
          color="orange"
        />
        <StatisticsCard
          title="출근율"
          value={`${dashboardData.dailyStats?.attendance_rate || 0}%`}
          icon="📊"
          color="purple"
        />
      </div>

      {/* 차트 영역 */}
      <div className="charts-section">
        <div className="chart-container">
          <AttendanceChart 
            data={dashboardData.dailyStats?.chart_data || []}
            title="일일 출근 현황"
          />
        </div>
      </div>

      {/* 현장 목록 */}
      <div className="sites-section">
        <SiteListCard 
          sites={dashboardData.siteList}
          title="현장 현황"
          maxItems={5}
        />
      </div>
    </div>
  );
};

export default DashboardPage;
```

## 7. 환경 설정 및 배포

### 7.1 **환경변수 설정 (.env)**

```bash
# .env
# API 서버 주소 (기존 HongTongAPI-develop)
# 개발 환경
REACT_APP_API_BASE_URL=https://common-api-dev.tongpeoples.com

# 프로덕션 환경 (배포시 교체)
# REACT_APP_API_BASE_URL=https://common-api.tongpeoples.com

# 앱 정보
REACT_APP_NAME=시공사 관리자 페이지
REACT_APP_VERSION=1.0.0

# 기타 설정
REACT_APP_MAX_FILE_SIZE=10485760
REACT_APP_SUPPORTED_FILE_TYPES=jpg,jpeg,png,pdf,doc,docx
```

### 7.2 **개발/프로덕션 환경별 설정**

```bash
# .env.development (개발 환경)
REACT_APP_API_BASE_URL=https://common-api-dev.tongpeoples.com
REACT_APP_ENV=development

# .env.production (프로덕션 환경)
REACT_APP_API_BASE_URL=https://common-api.tongpeoples.com
REACT_APP_ENV=production
```

### 7.3 **package.json 설정**

```json
{
  "name": "hongtong-contractor-admin",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.8.0",
    "axios": "^1.3.0",
    "react-query": "^3.39.0",
    "highcharts": "^10.3.0",
    "highcharts-react-official": "^3.2.0",
    "date-fns": "^2.29.0",
    "lodash": "^4.17.21"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  },
  "devDependencies": {
    "react-scripts": "5.0.1"
  }
}
```

## 8. 개발 일정 및 단계별 구현

### 8.1 **Phase 1: 기본 인프라 구축 (2일)**

**Day 1:**
- ✅ 프로젝트 초기 설정 및 폴더 구조 생성
- ✅ API 서비스 레이어 구현 (apiConfig, authService)
- ✅ 인증 시스템 구현 (AuthProvider, useAuth)
- ✅ 라우터 설정 및 AuthGuard 구현

**Day 2:**
- ✅ 로그인 페이지 구현 및 테스트
- ✅ 기본 Layout 컴포넌트 구현
- ✅ 공통 컴포넌트 구현 (Loading, Header, Sidebar)

### 8.2 **Phase 2: 핵심 기능 구현 (3일)**

**Day 3:**
- ✅ contractorService, siteService 구현
- ✅ 대시보드 페이지 구현
- ✅ 통계 카드 및 차트 컴포넌트 구현

**Day 4:**
- ✅ 현장 관리 페이지 구현
- ✅ 현장 목록 및 상세 페이지
- ✅ attendanceService 구현

**Day 5:**
- ✅ 출근 관리 페이지 구현
- ✅ 출근 현황 테이블 및 통계 구현
- ✅ 데이터 매핑 유틸리티 완성

### 8.3 **Phase 3: 확장 기능 구현 (2일)**

**Day 6:**
- ✅ 문서 관리 페이지 구현 (위험성평가, TBM 등)
- ✅ 근로자 관리 페이지 구현
- ✅ documentService, workerService 구현

**Day 7:**
- ✅ 안전 관리 페이지 구현 (안전교육, 응급사이렌)
- ✅ 공지사항 관리 구현
- ✅ 전체 기능 통합 테스트

### 8.4 **Phase 4: 최적화 및 배포 (1일)**

**Day 8:**
- ✅ 성능 최적화 및 에러 처리 보완
- ✅ UI/UX 개선 및 반응형 디자인 적용
- ✅ 프로덕션 빌드 및 배포 준비

## 9. 테스트 전략

### 9.1 **API 연동 테스트**

```javascript
// src/__tests__/services/authService.test.js
import { authService } from '../services/authService';

describe('authService', () => {
  test('로그인 성공 시 토큰 저장', async () => {
    const mockCredentials = {
      email: 'test@contractor.com',
      password: 'password123'
    };

    // Mock API 응답
    const mockResponse = {
      success: true,
      data: {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        user: { uuid: 'user-uuid', name: '테스트 사용자' }
      }
    };

    // API 모킹
    jest.spyOn(apiClient, 'post').mockResolvedValue(mockResponse);

    const result = await authService.login(mockCredentials);

    expect(result.success).toBe(true);
    expect(localStorage.getItem('accessToken')).toBe('mock-access-token');
  });
});
```

### 9.2 **컴포넌트 테스트**

```javascript
// src/__tests__/components/LoginPage.test.js
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../hooks/useAuth';
import LoginPage from '../pages/LoginPage';

const LoginPageWithProviders = () => (
  <BrowserRouter>
    <AuthProvider>
      <LoginPage />
    </AuthProvider>
  </BrowserRouter>
);

describe('LoginPage', () => {
  test('로그인 폼이 올바르게 렌더링됨', () => {
    render(<LoginPageWithProviders />);
    
    expect(screen.getByLabelText('이메일')).toBeInTheDocument();
    expect(screen.getByLabelText('비밀번호')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '로그인' })).toBeInTheDocument();
  });

  test('폼 제출 시 로그인 API 호출', async () => {
    render(<LoginPageWithProviders />);
    
    fireEvent.change(screen.getByLabelText('이메일'), {
      target: { value: 'test@contractor.com' }
    });
    fireEvent.change(screen.getByLabelText('비밀번호'), {
      target: { value: 'password123' }
    });
    
    fireEvent.click(screen.getByRole('button', { name: '로그인' }));
    
    await waitFor(() => {
      // 로그인 API 호출 확인
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@contractor.com',
        password: 'password123'
      });
    });
  });
});
```

## 10. 성능 최적화 방안

### 10.1 **React Query 활용**

```javascript
// src/hooks/useContractorQuery.js
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { contractorService } from '../services/contractorService';

export const useContractorQuery = () => {
  return useQuery(
    ['contractor', 'info'],
    () => contractorService.getCompanyInfo(),
    {
      staleTime: 5 * 60 * 1000, // 5분
      cacheTime: 10 * 60 * 1000, // 10분
      refetchOnWindowFocus: false
    }
  );
};

export const useSiteListQuery = (contractorUUID, params = {}) => {
  return useQuery(
    ['sites', 'list', contractorUUID, params],
    () => contractorService.getSceneListByOffice(contractorUUID, params),
    {
      enabled: !!contractorUUID,
      staleTime: 2 * 60 * 1000, // 2분
      refetchInterval: 5 * 60 * 1000 // 5분마다 자동 갱신
    }
  );
};
```

### 10.2 **코드 분할 및 지연 로딩**

```javascript
// src/App.js - 지연 로딩 적용
import React, { Suspense } from 'react';
import Loading from './components/common/Loading';

// 페이지 컴포넌트들을 지연 로딩
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const SitesPage = React.lazy(() => import('./pages/SitesPage'));
const AttendancePage = React.lazy(() => import('./pages/AttendancePage'));
const DocumentsPage = React.lazy(() => import('./pages/DocumentsPage'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<Loading />}>
          <Routes>
            {/* ... 라우트 설정 */}
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}
```

## 11. 배포 및 운영

### 11.1 **빌드 및 배포 스크립트**

```bash
#!/bin/bash
# deploy.sh

echo "🚀 시공사 관리자 페이지 배포 시작"

# 1. 의존성 설치
echo "📦 의존성 설치 중..."
npm ci

# 2. 빌드
echo "🔨 프로덕션 빌드 중..."
npm run build

# 3. 빌드 파일 검증
if [ ! -d "build" ]; then
  echo "❌ 빌드 실패"
  exit 1
fi

# 4. AWS S3에 업로드 (예시)
echo "☁️ AWS S3에 업로드 중..."
aws s3 sync build/ s3://contractor-admin-bucket --delete

# 5. CloudFront 캐시 무효화
echo "🔄 CDN 캐시 무효화 중..."
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"

echo "✅ 배포 완료!"
```

### 11.2 **모니터링 설정**

```javascript
// src/utils/analytics.js
class Analytics {
  static init() {
    // Google Analytics 또는 기타 분석 도구 초기화
    if (process.env.NODE_ENV === 'production') {
      // 프로덕션에서만 분석 도구 활성화
    }
  }

  static trackPageView(pageName) {
    if (process.env.NODE_ENV === 'production') {
      // 페이지 조회 추적
      gtag('config', 'GA_TRACKING_ID', {
        page_title: pageName,
        page_location: window.location.href
      });
    }
  }

  static trackEvent(eventName, parameters = {}) {
    if (process.env.NODE_ENV === 'production') {
      // 이벤트 추적
      gtag('event', eventName, parameters);
    }
  }

  static trackError(error, errorInfo = {}) {
    if (process.env.NODE_ENV === 'production') {
      // 에러 추적
      gtag('event', 'exception', {
        description: error.message,
        fatal: false,
        ...errorInfo
      });
    }
  }
}

export default Analytics;
```

## 12. 최종 개발 요약

### 12.1 **총 개발 기간: 8일**

- **기본 인프라**: 2일
- **핵심 기능**: 3일  
- **확장 기능**: 2일
- **최적화 및 배포**: 1일

### 12.2 **개발 리소스**

- **프론트엔드 개발자**: 1명
- **기존 백엔드 API**: 100% 활용
- **새로운 백엔드 개발**: 불필요

### 12.3 **예상 비용**

- **개발 비용**: 프론트엔드 개발자 8일 비용만
- **서버 비용**: 기존 백엔드 서버 활용으로 추가 비용 없음
- **운영 비용**: 프론트엔드 호스팅 비용만 (AWS S3 + CloudFront)

이 가이드를 따라 구현하면 **최소 비용과 최단 기간**으로 시공사 관리자 페이지를 완성할 수 있습니다.