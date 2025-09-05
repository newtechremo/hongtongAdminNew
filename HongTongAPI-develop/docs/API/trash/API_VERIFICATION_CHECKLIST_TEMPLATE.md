# API 문서 검수 체크리스트 및 표준 템플릿

**작성일**: 2025-08-30  
**목적**: 378개 진행중 문서의 체계적 검수를 위한 표준 프로세스  
**기준**: 검수 완료된 31개 고품질 문서 분석 결과  
**목표**: 검수 완료율 6.8% → 90% 달성

---

## 🎯 검수 완료 기준 (Verification Standard)

검수 완료 마킹(`✅ Verified - YYYY-MM-DD`)을 받기 위한 필수 조건들:

### **Level 1: 기본 구조 완성도 (25점)**

#### **1.1 헤더 및 메타데이터 (5점)**
- [ ] `# HTTP_METHOD /endpoint/path` 형식 헤더 존재
- [ ] **Verification Status**: 검수 상태 섹션 존재
- [ ] **작성일** 및 **API Version** 명시
- [ ] **Controller 정보** 명시
- [ ] **우선순위 표시** (Critical/High/Medium/Low)

#### **1.2 필수 섹션 완성도 (20점)**
- [ ] **Overview | 개요**: 이중언어 API 목적 설명
- [ ] **Technical Specification**: 컨트롤러, 가드, 인증 정보
- [ ] **Business Logic | 비즈니스 로직**: 핵심 기능 설명
- [ ] **Request Specification**: 요청 형식 상세
- [ ] **Response Specification**: 응답 형식 상세
- [ ] **Error Responses**: 에러 코드 및 처리
- [ ] **Usage Examples**: 실용적 사용 예제
- [ ] **Related APIs**: 연관 API 링크

### **Level 2: 기술적 정확성 (35점)**

#### **2.1 Controller Code Alignment (15점)**
- [ ] **컨트롤러 메서드명** 실제 구현과 완전 일치
- [ ] **HTTP 메서드** 데코레이터와 일치 (`@Get`, `@Post`, `@Patch`, `@Delete`)
- [ ] **엔드포인트 경로** URL 패턴 정확성
- [ ] **파라미터 구조** DTO와 완전 일치
- [ ] **가드 설정** 실제 적용된 가드들과 일치

#### **2.2 DTO Structure Validation (10점)**
- [ ] **Path Parameters**: 타입 및 검증 규칙 정확
- [ ] **Query Parameters**: 필수/선택 여부 정확
- [ ] **Request Body**: 스키마 구조 완전 일치
- [ ] **Response Schema**: 실제 응답 타입과 일치
- [ ] **Validation Rules**: class-validator 데코레이터 반영

#### **2.3 Security & Guards (10점)**
- [ ] **인증 요구사항** 정확히 문서화
- [ ] **권한 계층** (OWNER > CO_OWNER > MANAGER > VIEWER) 정확
- [ ] **Role-Based Access Control** 역할별 접근 권한 명시
- [ ] **Emergency Siren Guard** 적용 시 명시
- [ ] **Rate Limiting** 및 보안 헤더 정보

### **Level 3: 비즈니스 맥락 완성도 (25점)**

#### **3.1 Korean Construction Industry Context (15점)**
- [ ] **KOSHA 규정** 관련 안전 요구사항 명시
- [ ] **건설기술진흥법** 관련 기술 기준 설명
- [ ] **건설산업기본법** 준수 사항 포함
- [ ] **개인정보보호법** 관련 데이터 처리 방침
- [ ] **건설업 용어** 한국어-영어 병행 표기

#### **3.2 Business Logic Documentation (10점)**
- [ ] **업무 프로세스** 단계별 설명
- [ ] **데이터 플로우** 명확한 설명
- [ ] **비즈니스 규칙** 구체적 조건 명시
- [ ] **예외 상황** 처리 방안 설명
- [ ] **관련 업무** 연계 프로세스 설명

### **Level 4: 사용성 및 품질 (15점)**

#### **4.1 Usage Examples Quality (10점)**
- [ ] **cURL 예제** 실행 가능한 형태
- [ ] **TypeScript 예제** 타입 안전성 포함
- [ ] **JavaScript 예제** 실용적 구현
- [ ] **모바일 앱 통합** React Native 예제 (해당시)
- [ ] **에러 처리** 예제 포함

#### **4.2 Documentation Quality (5점)**
- [ ] **마크다운 문법** 올바른 사용
- [ ] **코드 블록** 적절한 언어 지정
- [ ] **테이블 형식** 정보 정리 적절
- [ ] **링크 연결** 유효성 확인
- [ ] **문서 길이** 적정 수준 (5KB 이상)

---

## 📋 검수 프로세스 단계별 가이드

### **Step 1: 사전 검수 (Pre-Verification)**

#### **자동 검증 항목**
```bash
# 파일 크기 확인
ls -la *.md | awk '{if($5 < 5120) print $9 " - 파일 크기 부족 (" $5 " bytes)"}'

# 기본 헤더 확인
grep -L "^# [A-Z]* /" *.md | xargs -I {} echo "{} - 헤더 형식 오류"

# 검수 상태 확인
grep -L "Verification Status" *.md | xargs -I {} echo "{} - 검수 상태 섹션 없음"
```

#### **수동 사전점검**
- [ ] 파일명이 HTTP 메서드 규칙을 따르는가?
- [ ] 파일 크기가 5KB 이상인가?
- [ ] 기본 마크다운 구조가 올바른가?
- [ ] 한국어-영어 이중언어 지원이 있는가?

### **Step 2: 기술적 검증 (Technical Verification)**

#### **Controller Code 대조**
1. **컨트롤러 파일 확인**: `src/handler/{domain}/{domain}.controller.ts`
2. **메서드 시그니처 비교**: 파라미터, 리턴 타입, 데코레이터
3. **DTO 구조 확인**: `src/handler/{domain}/dto/` 파일들과 비교
4. **가드 설정 확인**: 실제 적용된 가드들과 문서 일치성
5. **라우트 경로 확인**: URL 패턴 정확성

#### **검증 체크리스트**
```typescript
// 예시: 검증해야 할 요소들
interface VerificationChecklist {
  controllerMatch: boolean;
  httpMethodMatch: boolean;
  pathParametersMatch: boolean;
  queryParametersMatch: boolean;
  requestBodyMatch: boolean;
  responseSchemaMatch: boolean;
  guardsMatch: boolean;
  authenticationMatch: boolean;
}
```

### **Step 3: 비즈니스 맥락 검증 (Business Context Verification)**

#### **한국 건설업 특화 요소 확인**
- [ ] **안전 관리**: KOSHA 규정 언급 여부
- [ ] **법적 준수**: 관련 건설업법 조항 설명
- [ ] **업계 표준**: 건설업계 표준 프로세스 반영
- [ ] **현지화**: 한국 건설업 전문용어 사용
- [ ] **규정 준수**: 데이터 보호 및 안전 규정 준수

#### **비즈니스 로직 완성도 확인**
- [ ] **워크플로우**: 업무 프로세스 단계별 설명
- [ ] **데이터 관계**: 엔티티 간 관계 명확히 설명
- [ ] **비즈니스 규칙**: 구체적 조건 및 제약사항
- [ ] **예외처리**: 비즈니스 예외상황 처리방안
- [ ] **통합성**: 다른 API와의 연계 설명

### **Step 4: 품질 보증 (Quality Assurance)**

#### **문서 품질 확인**
- [ ] **정확성**: 기술적 내용의 정확성
- [ ] **완성도**: 모든 필수 섹션 완성
- [ ] **일관성**: 문서 스타일 및 형식 일관성
- [ ] **사용성**: 개발자가 실제 사용하기 쉬운 형태
- [ ] **최신성**: 최신 코드 버전과 동기화

#### **최종 승인 기준**
- **총점 85점 이상** (100점 만점)
- **Level 2 기술적 정확성** 필수 통과 (30점/35점 이상)
- **Level 3 비즈니스 맥락** 필수 통과 (20점/25점 이상)
- **치명적 오류 0개** (컨트롤러 불일치, 보안 설정 오류 등)

---

## 🔧 검수 완료 마킹 템플릿

### **검수 완료 헤더 템플릿**
```markdown
---
**작성일**: YYYY-MM-DD  
**검수 상태**: ✅ **Verified - YYYY-MM-DD**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: [검수자명] 또는 HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `HTTP_METHOD /endpoint/path` confirmed in [Controller]Controller line [번호]
- **HTTP Method**: ✅ `@HttpMethod('/path')` decorator verified
- **Guards Applied**: ✅ [Guard명들] (line [번호])
- **Parameter Validation**: ✅ `@RequestParam` with [DTO명] and `@RequestQuery` with [DTO명]
- **DTO Structure**: ✅ Path/Query/Body parameters verified ([n] fields)
- **Role Configuration**: ✅ RBAC with [Role명들] roles
- **Korean Context**: ✅ Construction safety/regulatory compliance for Korean market
- **Business Logic**: ✅ [핵심 비즈니스 로직 요약]
- **Security Integration**: ✅ [보안 요소 확인]
- **Response Structure**: ✅ Returns [응답 구조 요약]
---
```

### **검수 실패 시 개선사항 템플릿**
```markdown
---
**검수 상태**: ⚠️ **Needs Review - YYYY-MM-DD**  
**검수자**: [검수자명]

**개선 필요사항:**
- [ ] **Controller 불일치**: [구체적 불일치 내용]
- [ ] **DTO 구조 오류**: [구체적 오류 내용]
- [ ] **한국 건설업 맥락 부족**: [추가 필요한 내용]
- [ ] **보안 설정 불일치**: [보안 관련 수정사항]
- [ ] **사용 예제 미흡**: [예제 개선사항]

**재검수 예정일**: YYYY-MM-DD
---
```

---

## 📊 검수 진행률 추적

### **도메인별 검수 현황 추적**
```markdown
| 도메인 | 총 파일 | 검수 완료 | 검수 진행률 | 예상 완료일 |
|--------|---------|----------|------------|-------------|
| user-management | 37 | 3 | 8.1% | 2025-10-15 |
| documents | 19 | 2 | 10.5% | 2025-09-30 |
| emergency-safety | 18 | 4 | 22.2% | 2025-09-25 |
| ... | ... | ... | ... | ... |
```

### **주별 검수 목표**
- **Week 1**: Priority 1 도메인 집중 검수 (50개)
- **Week 2**: Priority 2 도메인 검수 (100개)
- **Week 3**: Priority 3 도메인 검수 (100개)
- **Week 4**: 잔여 문서 및 최종 품질 확인 (128개)

---

## 🎯 검수팀 역할 분담

### **Lead Reviewer (리드 검수자)**
- **책임**: 전체 검수 프로세스 관리
- **담당**: 체크리스트 업데이트, 품질 기준 조정
- **검수량**: 주 20-30개 문서

### **Technical Reviewer (기술 검수자)**
- **책임**: Controller 코드 대조, DTO 구조 검증
- **담당**: Level 2 기술적 정확성 검수
- **검수량**: 주 40-50개 문서

### **Business Context Reviewer (비즈니스 맥락 검수자)**
- **책임**: 한국 건설업 특화 맥락 검증
- **담당**: Level 3 비즈니스 맥락 완성도 검수
- **검수량**: 주 30-40개 문서

### **Quality Assurance Reviewer (품질 보증 검수자)**
- **책임**: 최종 품질 확인, 일관성 검토
- **담당**: Level 4 사용성 및 품질 검수
- **검수량**: 주 50-60개 문서

---

**검수 템플릿 버전**: 1.0  
**적용 시작일**: 2025-09-02  
**다음 업데이트 예정**: 2025-09-30 (1개월 후 개선사항 반영)