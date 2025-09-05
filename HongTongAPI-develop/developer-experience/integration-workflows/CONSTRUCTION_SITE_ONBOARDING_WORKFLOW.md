# Construction Site Onboarding Workflow

## Overview
This guide demonstrates the complete workflow for setting up a new construction site (TongPlace) in the HongTong system, from initial creation through operational readiness with teams, contractors, and safety configurations.

## Business Context
In the Korean construction industry, establishing a new construction site involves complex regulatory requirements, safety protocols, and organizational setup. This workflow ensures compliance with Korean construction regulations while providing a streamlined digital onboarding process.

## Prerequisites
- Valid HongTong API credentials
- Korean business registration number
- Construction permits and documentation
- Basic site information and contact details

## Workflow Steps

### 1. Authentication Setup

First, authenticate with the HongTong API using your credentials:

```typescript
import { HongTongApiClient } from '@hongtong/api-sdk';

const client = new HongTongApiClient({
  baseUrl: 'https://api.hongtong.kr',
  locale: 'ko-KR',
  debug: true
});

// Authenticate as site manager or admin
await client.auth.signIn({
  mobilePhoneNumber: '010-1234-5678',
  password: 'securePassword123!'
});
```

### 2. Construction Site Creation

Create the main construction site entity with all required Korean construction industry details:

```typescript
const newSite = await client.tongPlace.create({
  name: '서울 강남구 아파트 건설현장',
  address: '서울특별시 강남구 테헤란로 123',
  addressDetail: '1층 건설현장 사무소',
  businessRegistrationNumber: '123-45-67890',
  constructionType: 'APARTMENT',
  startDate: new Date('2024-09-01'),
  endDate: new Date('2025-08-31'),
  description: '고급 아파트 건설 프로젝트 - 지하 2층, 지상 15층',
  contactPerson: '김현장',
  contactPhone: '010-2345-6789',
  contactEmail: 'site.manager@construction.co.kr',
  estimatedBudget: 5000000000, // 50억원
  workerCapacity: 150,
  emergencyAssemblyPoint: {
    coordinates: {
      latitude: 37.5665,
      longitude: 126.9780
    },
    description: '정문 앞 광장'
  },
  safetyFeatures: [
    '안전모 착용 의무화',
    '안전교육 이수 필수',
    '일일 안전점검 실시',
    '응급처치함 비치',
    '소화기 배치'
  ]
});

console.log(`Construction site created: ${newSite.uuid}`);
```

### 3. Permission Profiles Setup

Set up role-based permission profiles for different types of workers:

```typescript
// Site Manager Permission Profile
const siteManagerProfile = await client.post('/tong-place-permission-profiles/' + newSite.uuid, {
  name: '현장소장',
  description: '전체 현장 관리 및 운영 책임',
  permissions: {
    attendance: { read: true, write: true, approve: true },
    documents: { read: true, write: true, approve: true },
    safety: { read: true, write: true, emergency: true },
    contractor: { read: true, write: true, manage: true },
    analytics: { read: true, write: false, export: true },
    payment: { read: true, write: false, approve: true },
    system: { read: true, write: true, admin: true }
  },
  isDefault: true,
  maxUsers: 2
});

// Safety Manager Permission Profile
const safetyManagerProfile = await client.post('/tong-place-permission-profiles/' + newSite.uuid, {
  name: '안전관리자',
  description: '현장 안전 관리 및 교육 담당',
  permissions: {
    attendance: { read: true, write: false, approve: false },
    documents: { read: true, write: true, approve: false },
    safety: { read: true, write: true, emergency: true },
    contractor: { read: true, write: false, manage: false },
    analytics: { read: true, write: false, export: false },
    safetyEducation: { read: true, write: true, manage: true },
    emergencyResponse: { read: true, write: true, trigger: true }
  },
  isDefault: false,
  maxUsers: 3
});

// Team Leader Permission Profile
const teamLeaderProfile = await client.post('/tong-place-permission-profiles/' + newSite.uuid, {
  name: '팀장',
  description: '팀 관리 및 작업 감독',
  permissions: {
    attendance: { read: true, write: true, approve: false },
    documents: { read: true, write: true, approve: false },
    safety: { read: true, write: false, emergency: false },
    contractor: { read: true, write: false, manage: false },
    team: { read: true, write: true, manage: true }
  },
  isDefault: false,
  maxUsers: 10
});

// Worker Permission Profile
const workerProfile = await client.post('/tong-place-permission-profiles/' + newSite.uuid, {
  name: '작업자',
  description: '기본 작업자 권한',
  permissions: {
    attendance: { read: true, write: true, approve: false },
    documents: { read: true, write: false, approve: false },
    safety: { read: true, write: false, emergency: false },
    profile: { read: true, write: true, manage: false }
  },
  isDefault: true,
  maxUsers: 200
});
```

### 4. Team Structure Creation

Create work teams based on construction specializations:

```typescript
// Create teams for different construction phases
const teams = await Promise.all([
  // Foundation Team
  client.post(`/teams/${newSite.uuid}`, {
    name: '기초공사팀',
    description: '기초 및 지하공사 전담팀',
    specialization: 'CONCRETE_WORKER',
    maxMembers: 20,
    workArea: '지하 1-2층',
    shiftSchedule: {
      startTime: '08:00',
      endTime: '18:00',
      workDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'],
      breakTimes: [
        { startTime: '12:00', endTime: '13:00', description: '점심시간' },
        { startTime: '15:00', endTime: '15:15', description: '오후 휴식' }
      ]
    }
  }),

  // Structure Team
  client.post(`/teams/${newSite.uuid}`, {
    name: '골조공사팀',
    description: '철근 및 골조공사 전담팀',
    specialization: 'REBAR_WORKER',
    maxMembers: 25,
    workArea: '1-15층',
    shiftSchedule: {
      startTime: '07:30',
      endTime: '17:30',
      workDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'],
      breakTimes: [
        { startTime: '12:00', endTime: '13:00', description: '점심시간' },
        { startTime: '15:00', endTime: '15:15', description: '오후 휴식' }
      ]
    }
  }),

  // Finishing Team
  client.post(`/teams/${newSite.uuid}`, {
    name: '마감공사팀',
    description: '내부 마감 및 설비공사 전담팀',
    specialization: 'PAINTER',
    maxMembers: 30,
    workArea: '5-15층',
    shiftSchedule: {
      startTime: '08:30',
      endTime: '18:30',
      workDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
      breakTimes: [
        { startTime: '12:00', endTime: '13:00', description: '점심시간' }
      ]
    }
  })
]);

console.log(`Created ${teams.length} teams for the construction site`);
```

### 5. Safety Education Programs Setup

Configure mandatory safety education programs:

```typescript
const safetyPrograms = await Promise.all([
  // Basic Safety Education
  client.post(`/safety-educations/${newSite.uuid}`, {
    title: '신규 입장자 기본 안전교육',
    description: '건설현장 입장 전 필수 안전교육 과정',
    category: 'BASIC_SAFETY',
    duration: 240, // 4 hours
    requiredForJobTypes: 'ALL',
    isRequired: true,
    validityPeriod: 365, // 1 year
    materials: [
      '건설현장 안전수칙',
      '개인보호구 사용법',
      '응급처치 요령',
      '화재 대응 절차'
    ],
    completionCriteria: {
      attendanceRequired: true,
      minimumScore: 80,
      practicalTest: true
    }
  }),

  // Height Work Safety
  client.post(`/safety-educations/${newSite.uuid}`, {
    title: '고소작업 안전교육',
    description: '2m 이상 고소작업 시 필수 안전교육',
    category: 'HEIGHT_WORK',
    duration: 120, // 2 hours
    requiredForJobTypes: [
      'REBAR_WORKER',
      'FORMWORK_CARPENTER',
      'PAINTER',
      'GLAZIER'
    ],
    isRequired: true,
    validityPeriod: 180, // 6 months
    prerequisites: ['BASIC_SAFETY']
  }),

  // Heavy Equipment Safety
  client.post(`/safety-educations/${newSite.uuid}`, {
    title: '중장비 안전교육',
    description: '크레인, 굴삭기 등 중장비 작업 안전교육',
    category: 'HEAVY_EQUIPMENT',
    duration: 180, // 3 hours
    requiredForJobTypes: [
      'CRANE_OPERATOR',
      'EXCAVATOR_OPERATOR'
    ],
    isRequired: true,
    validityPeriod: 365, // 1 year
    specialCertificationRequired: true
  })
]);

console.log(`Created ${safetyPrograms.length} safety education programs`);
```

### 6. Emergency Response Configuration

Set up emergency response procedures and evacuation routes:

```typescript
// Configure emergency response settings
const emergencyConfig = await client.post(`/emergency-sirens/${newSite.uuid}/settings`, {
  emergencyTypes: [
    {
      type: 'FIRE',
      severity: 'HIGH',
      evacuationTime: 300, // 5 minutes
      assemblyPoints: ['정문 앞 광장', '후문 주차장'],
      emergencyContacts: [
        { name: '소방서', phone: '119', type: 'FIRE_DEPARTMENT' },
        { name: '현장소장', phone: '010-2345-6789', type: 'SITE_MANAGER' },
        { name: '안전관리자', phone: '010-3456-7890', type: 'SAFETY_MANAGER' }
      ]
    },
    {
      type: 'GAS_LEAK',
      severity: 'HIGH',
      evacuationTime: 180, // 3 minutes
      specialInstructions: [
        '모든 전기 장비 차단',
        '흡연 및 화기 사용 금지',
        '풍상 방향으로 대피'
      ]
    },
    {
      type: 'STRUCTURAL_COLLAPSE',
      severity: 'CRITICAL',
      evacuationTime: 120, // 2 minutes
      emergencyContacts: [
        { name: '119 신고센터', phone: '119', type: 'EMERGENCY' },
        { name: '구조대', phone: '119', type: 'RESCUE' }
      ]
    }
  ],
  evacuationRoutes: [
    {
      name: '주출입구 경로',
      startPoints: ['1-5층 작업구역'],
      route: '계단 A → 1층 로비 → 정문 → 집합장소',
      estimatedTime: 180
    },
    {
      name: '비상출구 경로',
      startPoints: ['6-15층 작업구역'],
      route: '비상계단 B → 1층 후면 → 후문 → 집합장소',
      estimatedTime: 240
    }
  ],
  communicationChannels: [
    { type: 'SITE_RADIO', frequency: '462.5625 MHz' },
    { type: 'MOBILE_APP', appName: 'HongTong Emergency' },
    { type: 'PUBLIC_ADDRESS', zones: 'ALL_ZONES' }
  ]
});
```

### 7. Document Approval Workflows

Create approval workflows for various document types:

```typescript
const approvalLines = await Promise.all([
  // Risk Assessment Approval Line
  client.post(`/approval-lines/${newSite.uuid}`, {
    category: 'RISK_ASSESSMENT',
    name: '위험성평가 승인라인',
    description: '위험성평가서 검토 및 승인 프로세스',
    approvalItems: [
      {
        order: 1,
        reviewerRole: 'SAFETY_MANAGER',
        reviewerName: '안전관리자',
        requiredApproval: true,
        timeLimit: 24 // hours
      },
      {
        order: 2,
        reviewerRole: 'SITE_MANAGER',
        reviewerName: '현장소장',
        requiredApproval: true,
        timeLimit: 48 // hours
      }
    ],
    isPinned: true,
    autoAssign: true
  }),

  // Work Plan Approval Line
  client.post(`/approval-lines/${newSite.uuid}`, {
    category: 'WORK_PLAN',
    name: '작업계획서 승인라인',
    description: '주간/월간 작업계획서 승인 프로세스',
    approvalItems: [
      {
        order: 1,
        reviewerRole: 'TEAM_LEADER',
        reviewerName: '팀장',
        requiredApproval: true,
        timeLimit: 12 // hours
      },
      {
        order: 2,
        reviewerRole: 'SITE_MANAGER',
        reviewerName: '현장소장',
        requiredApproval: true,
        timeLimit: 24 // hours
      }
    ],
    isPinned: true
  }),

  // Safety Education Approval Line
  client.post(`/approval-lines/${newSite.uuid}`, {
    category: 'SAFETY_EDUCATION',
    name: '안전교육 승인라인',
    description: '안전교육 자료 및 이수증 승인',
    approvalItems: [
      {
        order: 1,
        reviewerRole: 'SAFETY_MANAGER',
        reviewerName: '안전관리자',
        requiredApproval: true,
        timeLimit: 6 // hours
      }
    ],
    isPinned: true
  })
]);
```

### 8. Quota and Resource Management

Configure organizational quotas and resource limits:

```typescript
// Set up organizational quotas
const quotaConfig = await client.post(`/organization-quota/${newSite.uuid}`, {
  maxContractors: 200,
  maxPartnerCompanies: 15,
  maxTeams: 20,
  maxAdministrators: 5,
  maxFileStorageGB: 100,
  maxMonthlyTransactions: 10000,
  subscriptionPlan: 'PREMIUM',
  quotaAlerts: {
    contractorThreshold: 180, // Alert at 90%
    storageThreshold: 85, // Alert at 85GB
    emailNotifications: true,
    smsNotifications: true
  },
  customQuotas: {
    documentsPerMonth: 1000,
    safetyIncidentReports: 50,
    emergencyAlerts: 100,
    attendanceRecords: 50000
  }
});

console.log('Organizational quotas configured successfully');
```

### 9. File Sharing Permissions

Configure file sharing permissions for different user roles:

```typescript
// Set up file sharing permission profiles
const filePermissions = await Promise.all([
  // Site Manager File Permissions
  client.post(`/file-share-tong-place-permission-profiles/${newSite.uuid}`, {
    name: '현장소장 파일권한',
    description: '현장소장 파일 접근 및 관리 권한',
    permissions: {
      categories: {
        'construction-plans': { read: true, write: true, delete: true, share: true },
        'safety-documents': { read: true, write: true, delete: true, share: true },
        'progress-reports': { read: true, write: true, delete: true, share: true },
        'contracts': { read: true, write: true, delete: false, share: true },
        'certifications': { read: true, write: false, delete: false, share: false }
      },
      globalPermissions: {
        createFolders: true,
        managePermissions: true,
        bulkOperations: true,
        exportData: true
      }
    },
    maxFileSize: 100 * 1024 * 1024, // 100MB
    allowedMimeTypes: ['*/*']
  }),

  // Worker File Permissions
  client.post(`/file-share-tong-place-permission-profiles/${newSite.uuid}`, {
    name: '작업자 파일권한',
    description: '일반 작업자 파일 접근 권한',
    permissions: {
      categories: {
        'safety-documents': { read: true, write: false, delete: false, share: false },
        'work-instructions': { read: true, write: false, delete: false, share: false },
        'personal-documents': { read: true, write: true, delete: true, share: false },
        'attendance-records': { read: true, write: false, delete: false, share: false }
      },
      globalPermissions: {
        createFolders: false,
        managePermissions: false,
        bulkOperations: false,
        exportData: false
      }
    },
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/*', 'application/pdf', 'text/*']
  })
]);
```

### 10. Initial Data Population

Add initial reference data and templates:

```typescript
// Add construction types specific to this site
await client.post('/admins/construction-types', {
  tongPlaceUUID: newSite.uuid,
  constructionTypes: [
    { name: '아파트', category: 'RESIDENTIAL', isActive: true },
    { name: '기초공사', category: 'FOUNDATION', isActive: true },
    { name: '골조공사', category: 'STRUCTURE', isActive: true },
    { name: '마감공사', category: 'FINISHING', isActive: true },
    { name: '외부공사', category: 'EXTERIOR', isActive: true },
    { name: '조경공사', category: 'LANDSCAPING', isActive: true }
  ]
});

// Add job titles for this construction site
await client.post(`/tong-place-job-titles/${newSite.uuid}`, {
  jobTitles: [
    { name: '현장소장', category: 'MANAGEMENT', order: 1 },
    { name: '안전관리자', category: 'SAFETY', order: 2 },
    { name: '품질관리자', category: 'QUALITY', order: 3 },
    { name: '팀장', category: 'SUPERVISION', order: 4 },
    { name: '철근공', category: 'CONSTRUCTION', order: 5 },
    { name: '형틀목공', category: 'CONSTRUCTION', order: 6 },
    { name: '콘크리트공', category: 'CONSTRUCTION', order: 7 },
    { name: '도장공', category: 'FINISHING', order: 8 },
    { name: '전기공', category: 'MEP', order: 9 },
    { name: '배관공', category: 'MEP', order: 10 }
  ]
});
```

### 11. Verification and Testing

Perform verification checks to ensure everything is set up correctly:

```typescript
// Verify construction site creation
const siteDetails = await client.tongPlace.getById(newSite.uuid);
console.log('Site verification:', siteDetails.name);

// Verify permission profiles
const permissionProfiles = await client.get(`/tong-place-permission-profiles/${newSite.uuid}`);
console.log(`Created ${permissionProfiles.data.length} permission profiles`);

// Verify team creation
const siteTeams = await client.get(`/teams/${newSite.uuid}/list`);
console.log(`Created ${siteTeams.data.length} teams`);

// Verify safety programs
const safetyEducations = await client.get(`/safety-educations/${newSite.uuid}/list`);
console.log(`Created ${safetyEducations.data.length} safety education programs`);

// Verify approval lines
const approvalLinesCheck = await client.get(`/approval-lines/${newSite.uuid}/list`);
console.log(`Created ${approvalLinesCheck.data.length} approval lines`);

// Test emergency alert system
try {
  const testAlert = await client.post(`/emergency-sirens/${newSite.uuid}/test`, {
    emergencyType: 'TEST',
    message: '시스템 테스트 - 무시하세요',
    duration: 10,
    testMode: true
  });
  console.log('Emergency alert system test: PASSED');
} catch (error) {
  console.error('Emergency alert system test: FAILED', error);
}
```

## Post-Setup Tasks

After completing the automated setup, perform these manual tasks:

### 1. Physical Site Preparation
- Install QR codes for attendance check-in points
- Set up emergency alert speakers/displays
- Position safety equipment and first aid stations
- Create physical signage for evacuation routes

### 2. Staff Training
- Train site managers on the HongTong system
- Conduct safety education for all initial staff
- Test emergency procedures with all teams
- Verify all staff can access and use the mobile app

### 3. Documentation Review
- Review all created approval workflows with stakeholders
- Verify permission levels match organizational requirements
- Test document upload and approval processes
- Ensure compliance with Korean construction regulations

### 4. Integration Testing
- Test real-time attendance tracking
- Verify payment processing integration
- Check file sharing and document management
- Test emergency alert delivery to all devices

## Korean Construction Industry Compliance

This workflow ensures compliance with:

- **산업안전보건법** (Occupational Safety and Health Act)
- **건설기술진흥법** (Construction Technology Promotion Act)  
- **건설산업기본법** (Framework Act on the Construction Industry)
- **근로기준법** (Labor Standards Act)

## Success Criteria

The construction site onboarding is considered successful when:

✅ All required permission profiles are created and assigned  
✅ Teams are organized with proper specializations  
✅ Safety education programs are active and required  
✅ Emergency response procedures are tested  
✅ Document approval workflows are functional  
✅ File sharing permissions are properly configured  
✅ Organizational quotas are set appropriately  
✅ Staff can successfully check in/out using the system  
✅ All integrations are working correctly

## Troubleshooting Common Issues

### Authentication Errors
```typescript
// Check token validity
if (!client.isAuthenticated()) {
  console.log('Re-authenticating...');
  await client.auth.signIn(credentials);
}
```

### Quota Exceeded Errors
```typescript
// Check current quota usage
const quotaStatus = await client.get(`/organization-quota/${newSite.uuid}/status`);
console.log('Current quota usage:', quotaStatus.data);
```

### Permission Denied Errors
```typescript
// Verify user permissions
const userPermissions = await client.get('/users/permissions');
console.log('User permissions:', userPermissions.data);
```

## Next Steps

Once the construction site onboarding is complete:

1. Begin contractor registration and team assignments
2. Start daily attendance tracking workflows  
3. Implement regular safety education schedules
4. Begin document management and approval processes
5. Set up analytics and reporting dashboards
6. Configure automated billing and payment processing

For detailed implementation of these next steps, refer to the respective workflow documentation files.