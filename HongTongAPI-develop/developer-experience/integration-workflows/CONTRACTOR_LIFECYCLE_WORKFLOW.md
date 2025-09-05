# Contractor Lifecycle Management Workflow

## Overview
This comprehensive workflow covers the complete contractor lifecycle in the HongTong construction management system, from initial registration and onboarding through daily operations, performance tracking, and contract completion.

## Business Context
Korean construction sites employ hundreds of contractors with varying specializations, certifications, and experience levels. This workflow ensures proper contractor management, compliance with Korean labor laws, safety regulations, and efficient operational processes.

## Contractor Lifecycle Phases

### Phase 1: Registration and Verification
### Phase 2: Onboarding and Safety Certification
### Phase 3: Team Assignment and Access Provisioning
### Phase 4: Daily Operations and Attendance
### Phase 5: Performance Monitoring and Evaluation
### Phase 6: Contract Completion and Offboarding

---

## Phase 1: Registration and Verification

### 1.1 Initial Contractor Registration

```typescript
import { HongTongApiClient } from '@hongtong/api-sdk';

const client = new HongTongApiClient({
  baseUrl: 'https://api.hongtong.kr',
  locale: 'ko-KR'
});

// Authenticate as site manager or HR admin
await client.auth.signIn({
  mobilePhoneNumber: '010-1234-5678',
  password: 'adminPassword123!'
});

// Create new contractor profile
const contractorData = {
  name: '김철근',
  mobilePhoneNumber: '010-2345-6789',
  email: 'kim.contractor@gmail.com',
  birthDate: new Date('1985-03-15'),
  gender: 'MALE',
  nationality: 'KR',
  address: '서울특별시 구로구 구로동 123-45',
  addressDetail: '현대아파트 101동 501호',
  specialization: 'REBAR_WORKER', // 철근공
  experienceYears: 12,
  certifications: [
    '건설기능사(철근)',
    '안전보건교육이수증',
    '고소작업기능사'
  ],
  licenseNumber: 'CONST-2024-001234',
  skillLevel: 'ADVANCED',
  
  emergencyContact: {
    name: '김보호자',
    relationship: 'SPOUSE',
    phone: '010-8765-4321',
    address: '서울특별시 구로구 구로동 123-45'
  },
  
  healthInfo: {
    bloodType: 'A',
    allergies: [],
    medications: [],
    medicalConditions: [],
    lastHealthCheckDate: new Date('2024-01-15'),
    healthCheckResult: 'PASS'
  }
};

const newContractor = await client.contractor.create(contractorData);
console.log(`Contractor registered: ${newContractor.uuid}`);
```

### 1.2 Document Verification

```typescript
// Upload required documents for verification
const requiredDocuments = [
  {
    type: 'identification',
    file: 'resident_registration_card.jpg',
    description: '주민등록증 사본'
  },
  {
    type: 'health_certificate',
    file: 'health_check_2024.pdf',
    description: '건강진단서 (2024년)'
  },
  {
    type: 'skill_certification',
    file: 'construction_license.pdf',
    description: '건설기능사 자격증'
  },
  {
    type: 'safety_training',
    file: 'safety_training_certificate.pdf',
    description: '안전보건교육 이수증'
  },
  {
    type: 'criminal_background',
    file: 'criminal_background_check.pdf',
    description: '범죄수사경력회보서'
  }
];

for (const document of requiredDocuments) {
  await client.uploadFile(`/contractors/${newContractor.uuid}/documents/${document.type}`, 
    document.file, {
      description: document.description,
      category: 'verification',
      isRequired: true
    });
}
```

### 1.3 Background Verification Process

```typescript
// Initiate background verification
const verificationRequest = await client.post(`/contractors/${newContractor.uuid}/verification/start`, {
  verificationType: 'COMPREHENSIVE',
  checks: [
    'IDENTITY_VERIFICATION',
    'CRIMINAL_BACKGROUND',
    'EMPLOYMENT_HISTORY',
    'SKILL_CERTIFICATION',
    'HEALTH_STATUS',
    'REFERENCES'
  ],
  priorityLevel: 'STANDARD',
  expectedCompletionDays: 3
});

// Check verification status
const verificationStatus = await client.get(`/contractors/${newContractor.uuid}/verification/status`);
console.log('Verification Status:', verificationStatus.data.status);

// Handle verification completion
if (verificationStatus.data.status === 'COMPLETED' && verificationStatus.data.result === 'APPROVED') {
  console.log('✅ Contractor verification approved - proceeding to onboarding');
} else if (verificationStatus.data.status === 'COMPLETED' && verificationStatus.data.result === 'REJECTED') {
  console.log('❌ Contractor verification rejected:', verificationStatus.data.reasons);
} else {
  console.log('⏳ Verification in progress...');
}
```

---

## Phase 2: Onboarding and Safety Certification

### 2.1 Safety Education Assignment

```typescript
// Get required safety education programs for contractor's specialization
const requiredEducation = await client.get(`/safety-educations/required`, {
  params: {
    specialization: newContractor.specialization,
    siteType: 'APARTMENT_CONSTRUCTION',
    experienceLevel: newContractor.skillLevel
  }
});

// Assign mandatory safety education
for (const education of requiredEducation.data) {
  await client.post(`/safety-educations/${education.id}/assign`, {
    contractorUUID: newContractor.uuid,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    mandatory: true,
    priority: education.isHazardousWork ? 'HIGH' : 'NORMAL'
  });
}

console.log(`Assigned ${requiredEducation.data.length} safety education programs`);
```

### 2.2 Site-Specific Safety Briefing

```typescript
// Schedule site-specific safety briefing
const siteSafetyBriefing = await client.post(`/safety-educations/site-briefing/schedule`, {
  contractorUUID: newContractor.uuid,
  tongPlaceUUID: 'site-uuid-here',
  briefingType: 'NEW_CONTRACTOR_ORIENTATION',
  scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
  duration: 120, // 2 hours
  topics: [
    '현장 출입 절차',
    '비상 대피 경로',
    '개인보호구 사용법',
    '현장 내 금지사항',
    '사고 발생시 신고 절차',
    '일일 안전점검 절차'
  ],
  instructor: '안전관리자 박씨',
  location: '현장 사무소 교육실'
});
```

### 2.3 Equipment and PPE Issuance

```typescript
// Issue Personal Protective Equipment (PPE)
const ppeIssuance = await client.post(`/contractors/${newContractor.uuid}/ppe/issue`, {
  items: [
    {
      type: 'HARD_HAT',
      brand: 'KOREAN_SAFETY',
      model: 'KS-2024-PRO',
      serialNumber: 'HH-001234',
      expirationDate: new Date('2025-08-30'),
      issuedDate: new Date(),
      condition: 'NEW'
    },
    {
      type: 'SAFETY_VEST',
      brand: 'VISIBILITY_PLUS',
      model: 'VP-HIVIZ-XL',
      serialNumber: 'SV-005678',
      size: 'XL',
      issuedDate: new Date(),
      condition: 'NEW'
    },
    {
      type: 'SAFETY_SHOES',
      brand: 'STEEL_TOE_PRO',
      model: 'STP-WORK-270',
      serialNumber: 'SS-009012',
      size: '270',
      issuedDate: new Date(),
      condition: 'NEW'
    },
    {
      type: 'SAFETY_HARNESS',
      brand: 'HEIGHT_SAFE',
      model: 'HS-FULL-BODY',
      serialNumber: 'SH-003456',
      lastInspectionDate: new Date(),
      nextInspectionDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      condition: 'GOOD'
    }
  ],
  issuedBy: '장비관리자 이씨',
  contractorSignature: 'digital_signature_data',
  notes: '신규 입장자 장비 지급 완료'
});

console.log('PPE issued successfully:', ppeIssuance.data.issueId);
```

### 2.4 Digital Access Provisioning

```typescript
// Create digital access credentials
const accessCredentials = await client.post(`/contractors/${newContractor.uuid}/access/provision`, {
  accessLevel: 'CONTRACTOR_STANDARD',
  
  // Physical access
  physicalAccess: {
    zones: ['MAIN_ENTRANCE', 'WORK_AREAS_1_TO_10', 'BREAK_AREAS', 'RESTROOMS'],
    restrictions: ['OFFICE_AREAS', 'STORAGE_RESTRICTED', 'ELECTRICAL_ROOMS'],
    accessCardNumber: 'AC-' + newContractor.uuid.substr(0, 8).toUpperCase(),
    validFrom: new Date(),
    validUntil: new Date('2024-12-31'),
    biometricRequired: true
  },
  
  // Digital access
  digitalAccess: {
    mobileApp: {
      enabled: true,
      features: ['ATTENDANCE', 'SAFETY_ALERTS', 'TEAM_COMMUNICATION', 'DOCUMENT_VIEW'],
      restrictedFeatures: ['ADMIN_FUNCTIONS', 'PAYMENT_INFO', 'PERSONNEL_DATA']
    },
    webPortal: {
      enabled: true,
      permissions: ['VIEW_OWN_ATTENDANCE', 'DOWNLOAD_PERSONAL_DOCS', 'SAFETY_TRAINING']
    }
  },
  
  // Communication access
  communicationAccess: {
    siteRadio: {
      enabled: true,
      frequency: '462.5625',
      callSign: `CONTRACTOR_${newContractor.uuid.substr(0, 4).toUpperCase()}`
    },
    emergencyAlerts: {
      enabled: true,
      channels: ['SMS', 'MOBILE_PUSH', 'SITE_RADIO']
    }
  }
});

// Generate QR code for quick access
const qrCode = await client.post(`/contractors/${newContractor.uuid}/qr-code/generate`, {
  type: 'ATTENDANCE_CHECK_IN',
  validityPeriod: 365, // days
  encryptionLevel: 'MEDIUM',
  includePhotoVerification: true
});

console.log('QR Code generated:', qrCode.data.qrCodeUrl);
```

---

## Phase 3: Team Assignment and Access Provisioning

### 3.1 Skills Assessment and Team Matching

```typescript
// Conduct skills assessment
const skillsAssessment = await client.post(`/contractors/${newContractor.uuid}/assessment/skills`, {
  assessmentType: 'PRACTICAL_DEMONSTRATION',
  specialization: newContractor.specialization,
  
  skillsToEvaluate: [
    {
      skill: 'REBAR_CUTTING',
      testType: 'PRACTICAL',
      passingScore: 80,
      maxDuration: 30 // minutes
    },
    {
      skill: 'BLUEPRINT_READING',
      testType: 'WRITTEN',
      passingScore: 85,
      questions: 20
    },
    {
      skill: 'SAFETY_PROCEDURES',
      testType: 'ORAL_INTERVIEW',
      passingScore: 90,
      evaluator: '안전관리자 박씨'
    },
    {
      skill: 'TOOL_PROFICIENCY',
      testType: 'DEMONSTRATION',
      tools: ['REBAR_CUTTER', 'ANGLE_GRINDER', 'WELDING_MACHINE'],
      passingScore: 75
    }
  ],
  
  assessor: '기술평가팀 김팀장',
  scheduledDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
});

// Get assessment results
const assessmentResults = await client.get(`/contractors/${newContractor.uuid}/assessment/${skillsAssessment.data.assessmentId}/results`);

if (assessmentResults.data.overallScore >= 80) {
  console.log('✅ Skills assessment passed - ready for team assignment');
} else {
  console.log('❌ Skills assessment failed - additional training required');
}
```

### 3.2 Team Assignment Based on Project Needs

```typescript
// Find suitable teams for contractor
const availableTeams = await client.get('/teams/available', {
  params: {
    tongPlaceUUID: 'site-uuid-here',
    specialization: newContractor.specialization,
    hasVacancy: true,
    skillLevelCompatible: newContractor.skillLevel
  }
});

// Select best match team based on multiple criteria
const bestMatchTeam = availableTeams.data.find(team => 
  team.currentMembers < team.maxMembers && 
  team.workArea === 'PREFERRED_AREA' &&
  team.shiftSchedule.startTime === '08:00'
);

if (bestMatchTeam) {
  // Assign contractor to team
  const teamAssignment = await client.post(`/teams/${bestMatchTeam.uuid}/members/add`, {
    memberUUID: newContractor.uuid,
    memberType: 'CONTRACTOR',
    role: 'WORKER', // Based on experience and skills
    startDate: new Date(),
    expectedDuration: 180, // days
    
    // Specific role responsibilities
    responsibilities: [
      '철근 가공 및 조립',
      '도면에 따른 철근 배치',
      '일일 작업 보고서 작성',
      '안전 규칙 준수',
      '팀 작업 협조'
    ],
    
    // Performance expectations
    performanceTargets: {
      dailyProductivity: 80, // percentage
      qualityStandard: 95, // percentage
      safetyCompliance: 100, // percentage
      attendanceRate: 95 // percentage
    },
    
    assignedBy: 'HR_MANAGER'
  });
  
  console.log(`Contractor assigned to team: ${bestMatchTeam.name}`);
  
  // Notify team leader and members
  await client.post('/notifications/send', {
    recipients: [
      { type: 'TEAM_LEADER', teamUUID: bestMatchTeam.uuid },
      { type: 'TEAM_MEMBERS', teamUUID: bestMatchTeam.uuid }
    ],
    message: {
      title: '새로운 팀원 합류',
      body: `${newContractor.name}님이 ${bestMatchTeam.name}에 합류했습니다.`,
      type: 'TEAM_UPDATE',
      priority: 'NORMAL'
    }
  });
}
```

### 3.3 Buddy System Assignment

```typescript
// Assign experienced buddy for new contractor
const buddyAssignment = await client.post(`/contractors/${newContractor.uuid}/buddy/assign`, {
  buddySelectionCriteria: {
    sameSpecialization: true,
    minimumExperience: 5, // years
    sameTeam: true,
    goodPerformanceRecord: true,
    volunteerMentor: true
  },
  
  mentorshipDuration: 30, // days
  
  mentorshipGoals: [
    '현장 규칙 및 절차 교육',
    '업무 프로세스 가이드',
    '팀 문화 적응 도움',
    '안전 수칙 실무 교육',
    '기술적 노하우 전수'
  ],
  
  checkInSchedule: {
    frequency: 'DAILY',
    duration: 15, // minutes
    time: '17:30' // End of work day
  },
  
  reportingSchedule: {
    frequency: 'WEEKLY',
    reportTo: 'TEAM_LEADER',
    includeProgressAssessment: true
  }
});

if (buddyAssignment.data.buddyFound) {
  console.log(`Buddy assigned: ${buddyAssignment.data.buddyName}`);
  
  // Send introduction notification
  await client.post('/notifications/send', {
    recipients: [
      { type: 'CONTRACTOR', uuid: newContractor.uuid },
      { type: 'CONTRACTOR', uuid: buddyAssignment.data.buddyUUID }
    ],
    message: {
      title: '버디 시스템 매칭',
      body: `새로운 동료와 멘토가 매칭되었습니다. 서로 인사해 주세요!`,
      type: 'BUDDY_SYSTEM'
    }
  });
}
```

---

## Phase 4: Daily Operations and Attendance

### 4.1 Daily Attendance Workflow

```typescript
// Check-in process (typically done via mobile app)
const checkIn = async (contractorUUID, tongPlaceUUID, location) => {
  const checkInResponse = await client.contractor.checkIn(contractorUUID, tongPlaceUUID, {
    location: location,
    notes: '정상 출근',
    workType: 'REBAR_ASSEMBLY',
    plannedTasks: [
      '3층 철근 배근 작업',
      '4층 철근 가공 준비',
      '일일 안전점검 참여'
    ]
  });
  
  // Verify location is within acceptable range
  if (checkInResponse.locationVerified) {
    console.log('✅ Check-in successful');
    
    // Get daily safety briefing
    const dailyBriefing = await client.get(`/safety-educations/daily-briefing/${tongPlaceUUID}`, {
      params: {
        date: new Date().toISOString().split('T')[0],
        specialization: 'REBAR_WORKER'
      }
    });
    
    return {
      success: true,
      briefing: dailyBriefing.data,
      workAssignments: checkInResponse.todaysAssignments
    };
  } else {
    console.log('❌ Check-in failed - location verification failed');
    return { success: false, reason: 'LOCATION_VERIFICATION_FAILED' };
  }
};

// Example check-in
const morningCheckIn = await checkIn(newContractor.uuid, 'site-uuid-here', {
  latitude: 37.5665,
  longitude: 126.9780
});
```

### 4.2 Work Progress Tracking

```typescript
// Update work progress throughout the day
const updateWorkProgress = await client.post(`/contractor-attendances/${newContractor.uuid}/progress/update`, {
  timestamp: new Date(),
  workType: 'REBAR_ASSEMBLY',
  progressUpdate: {
    taskCompleted: '3층 북측 철근 배근 완료',
    progressPercentage: 35,
    qualityCheck: 'PASSED',
    materialsUsed: [
      { type: 'REBAR_D16', quantity: 150, unit: 'meters' },
      { type: 'WIRE_TIE', quantity: 200, unit: 'pieces' },
      { type: 'SPACER_BLOCK', quantity: 50, unit: 'pieces' }
    ],
    nextTasks: [
      '3층 남측 철근 배근 작업',
      '4층 철근 반입 및 정리'
    ],
    issues: [],
    safetyObservations: '작업 구역 정리정돈 양호, 안전장비 착용 상태 양호'
  },
  photosAttached: ['progress_photo_1.jpg', 'progress_photo_2.jpg'],
  supervisorApproval: false // Will be approved by supervisor
});
```

### 4.3 Safety Check-ins and Hazard Reporting

```typescript
// Hourly safety check-in
const safetyCheckIn = await client.post(`/safety/hourly-checkin`, {
  contractorUUID: newContractor.uuid,
  timestamp: new Date(),
  location: {
    zone: '3층 북측 작업구역',
    specificLocation: '철근 가공 작업대'
  },
  
  safetyStatus: {
    personalProtection: {
      hardHat: 'WEARING',
      safetyVest: 'WEARING', 
      safetyShoes: 'WEARING',
      safetyHarness: 'WEARING',
      gloves: 'WEARING'
    },
    
    workEnvironment: {
      housekeeping: 'GOOD', // 정리정돈 상태
      weatherConditions: 'CLEAR',
      visibilityLevel: 'GOOD',
      noiseLevel: 'ACCEPTABLE',
      emergencyExitClear: true
    },
    
    equipmentCondition: {
      toolsInspected: true,
      defectsFound: false,
      maintenanceNeeded: false
    }
  },
  
  hazardsObserved: [], // No hazards
  suggestions: '작업 조명 개선이 필요할 것 같습니다'
});
```

### 4.4 End-of-Day Check-out

```typescript
// Check-out process
const checkOut = async (contractorUUID, tongPlaceUUID) => {
  const checkOutResponse = await client.contractor.checkOut(contractorUUID, tongPlaceUUID, {
    notes: '정상 퇴근',
    workCompleted: '3층 북측 철근 배근 100% 완료, 3층 남측 30% 진행',
    
    // Daily work summary
    workSummary: {
      totalWorkHours: 8,
      productivityRating: 85,
      qualityRating: 95,
      safetyCompliance: 100,
      
      completedTasks: [
        '3층 북측 구역 철근 배근 완료',
        '철근 품질 검사 통과',
        '작업 구역 정리정돈 완료'
      ],
      
      pendingTasks: [
        '3층 남측 철근 배근 계속',
        '4층 철근 자재 준비'
      ],
      
      materialsConsumed: [
        { type: 'REBAR_D16', quantity: 200, unit: 'meters' },
        { type: 'WIRE_TIE', quantity: 300, unit: 'pieces' }
      ]
    },
    
    // Tomorrow's preparation
    tomorrowPreparation: {
      plannedStartTime: '08:00',
      expectedTasks: ['3층 남측 철근 배근 완료', '4층 작업 시작'],
      requiredMaterials: ['D16 철근 100m', '스페이서 블록 30개'],
      specialRequirements: []
    },
    
    feedback: '작업이 순조롭게 진행되었습니다. 날씨가 좋아 효율적이었습니다.'
  });
  
  return checkOutResponse;
};

const eveningCheckOut = await checkOut(newContractor.uuid, 'site-uuid-here');
console.log('Work day completed:', eveningCheckOut.totalHours);
```

---

## Phase 5: Performance Monitoring and Evaluation

### 5.1 Daily Performance Tracking

```typescript
// Get contractor's daily performance metrics
const dailyPerformance = await client.get(`/contractors/${newContractor.uuid}/performance/daily`, {
  params: {
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  }
});

console.log('Daily Performance:', {
  attendanceRate: dailyPerformance.data.attendanceRate,
  productivityScore: dailyPerformance.data.productivityScore,
  qualityScore: dailyPerformance.data.qualityScore,
  safetyScore: dailyPerformance.data.safetyScore
});
```

### 5.2 Weekly Performance Review

```typescript
// Weekly performance review process
const weeklyReview = await client.post(`/contractors/${newContractor.uuid}/performance/weekly-review`, {
  reviewPeriod: {
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    endDate: new Date()
  },
  
  reviewer: 'TEAM_LEADER',
  reviewerUUID: 'team-leader-uuid',
  
  performanceMetrics: {
    attendance: {
      daysWorked: 6,
      totalScheduledDays: 6,
      lateArrivals: 0,
      earlyDepartures: 0,
      rating: 'EXCELLENT'
    },
    
    productivity: {
      tasksCompleted: 15,
      tasksAssigned: 16,
      averageQuality: 92,
      efficiencyRating: 'GOOD',
      improvementAreas: ['속도 향상 가능']
    },
    
    safety: {
      safetyViolations: 0,
      hazardReports: 2,
      safetyTrainingCompliance: 100,
      ppeUsage: 100,
      rating: 'EXCELLENT'
    },
    
    teamwork: {
      collaborationRating: 'GOOD',
      communicationRating: 'GOOD',
      mentorshipParticipation: 'ACTIVE',
      feedback: '팀원들과 잘 어울리고 도움을 요청하는 것을 주저하지 않음'
    }
  },
  
  developmentGoals: [
    {
      goal: '작업 속도 10% 향상',
      targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      actionItems: [
        '추가 기술 교육 참여',
        '숙련자와의 작업 시간 늘리기',
        '효율적인 도구 사용법 학습'
      ]
    }
  ],
  
  recognition: [
    '안전 규칙 완벽 준수',
    '동료들과의 원활한 협력',
    '적극적인 학습 자세'
  ],
  
  overallRating: 'GOOD',
  recommended: true
});

console.log('Weekly review completed:', weeklyReview.data.reviewId);
```

### 5.3 Monthly Performance Assessment

```typescript
// Monthly comprehensive performance assessment
const monthlyAssessment = await client.post(`/contractors/${newContractor.uuid}/performance/monthly-assessment`, {
  assessmentPeriod: {
    month: 8,
    year: 2024
  },
  
  quantitativeMetrics: {
    attendanceRate: 96.7, // %
    productivityIndex: 87.5, // %
    qualityScore: 91.2, // %
    safetyScore: 100, // %
    customerSatisfaction: 89.0, // %
    teamLeaderRating: 8.5 // out of 10
  },
  
  qualitativeAssessment: {
    strengths: [
      '뛰어난 안전 의식',
      '성실한 근무 태도',
      '빠른 학습 능력',
      '팀워크 우수'
    ],
    
    areasForImprovement: [
      '작업 속도 향상',
      '복잡한 도면 해석 능력',
      '리더십 기술 개발'
    ],
    
    trainingRecommendations: [
      {
        program: 'Advanced Rebar Techniques',
        priority: 'HIGH',
        estimatedDuration: '2 days',
        expectedOutcome: '작업 효율성 15% 향상'
      },
      {
        program: 'Blueprint Reading Advanced',
        priority: 'MEDIUM',
        estimatedDuration: '1 day',
        expectedOutcome: '도면 해석 정확도 향상'
      }
    ]
  },
  
  careerDevelopmentPlan: {
    currentLevel: 'SKILLED_WORKER',
    nextTargetLevel: 'SENIOR_WORKER',
    estimatedTimeToPromotion: '6 months',
    
    requirements: [
      '추가 기술 교육 이수',
      '리더십 역량 개발',
      '멘토링 경험 축적',
      '프로젝트 완료 3건 이상'
    ]
  },
  
  compensationReview: {
    currentHourlyRate: 25000, // KRW
    marketRate: 27000, // KRW
    recommendedAdjustment: 1000, // KRW increase
    adjustmentReason: '우수한 성과 및 시장 요율 반영',
    effectiveDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  },
  
  contractRenewal: {
    recommended: true,
    renewalType: 'STANDARD_EXTENSION',
    proposedDuration: '6 months',
    terms: {
      salaryIncrease: 4, // %
      additionalBenefits: ['교통비 지원', '안전장비 무상 제공'],
      performanceBonusEligible: true
    }
  }
});

console.log('Monthly assessment completed. Overall rating:', monthlyAssessment.data.overallRating);
```

---

## Phase 6: Contract Completion and Offboarding

### 6.1 Pre-completion Preparation

```typescript
// Prepare for contract completion
const completionPreparation = await client.post(`/contractors/${newContractor.uuid}/completion/prepare`, {
  expectedCompletionDate: new Date('2024-12-15'),
  completionReason: 'CONTRACT_END',
  
  finalProjectAssignments: [
    {
      project: '마감 공사 지원',
      duration: '2 weeks',
      role: 'SENIOR_WORKER',
      responsibilities: ['신입 작업자 지도', '품질 검수 지원', '정리정돈 감독']
    }
  ],
  
  knowledgeTransfer: {
    documentationRequired: true,
    mentorshipHandover: true,
    specialSkillsTransfer: [
      '복잡한 철근 가공 기법',
      '품질 검사 포인트',
      '효율적인 작업 순서'
    ]
  },
  
  finalEvaluationSchedule: {
    date: new Date('2024-12-10'),
    evaluators: ['SITE_MANAGER', 'SAFETY_MANAGER', 'TEAM_LEADER'],
    assessmentAreas: ['OVERALL_PERFORMANCE', 'SAFETY_RECORD', 'TEAM_CONTRIBUTION']
  }
});
```

### 6.2 Final Performance Evaluation

```typescript
// Conduct final comprehensive evaluation
const finalEvaluation = await client.post(`/contractors/${newContractor.uuid}/evaluation/final`, {
  evaluationPeriod: {
    startDate: new Date('2024-03-01'),
    endDate: new Date('2024-12-15')
  },
  
  overallPerformanceMetrics: {
    totalWorkDays: 180,
    attendanceRate: 97.2, // %
    averageProductivity: 89.5, // %
    averageQuality: 92.8, // %
    safetyRecord: {
      incidents: 0,
      nearMisses: 1,
      safetyViolations: 0,
      trainingCompliance: 100 // %
    }
  },
  
  projectContributions: [
    {
      project: '3-5층 철근공사',
      role: 'PRIMARY_WORKER',
      contribution: '전체 철근 작업의 25% 담당',
      qualityRating: 'EXCELLENT',
      impactAssessment: '프로젝트 일정 단축에 기여'
    },
    {
      project: '신입자 멘토링',
      role: 'MENTOR',
      contribution: '신입 작업자 3명 교육',
      successRate: '100%',
      impactAssessment: '팀 전체 생산성 향상에 기여'
    }
  ],
  
  skillDevelopmentProgress: {
    initialSkillLevel: 'INTERMEDIATE',
    finalSkillLevel: 'ADVANCED',
    newSkillsAcquired: [
      '복잡한 철근 구조물 시공',
      '품질 검사 및 관리',
      '신입자 교육 및 지도'
    ],
    certificationEarned: [
      '고급 철근 시공 기능사',
      '현장 안전 관리 수료증'
    ]
  },
  
  leadershipAssessment: {
    mentorshipCapability: 'EXCELLENT',
    teamLeadershipPotential: 'HIGH',
    problemSolvingSkills: 'GOOD',
    communicationSkills: 'GOOD',
    decisionMakingAbility: 'DEVELOPING'
  },
  
  finalRecommendations: {
    rehireRecommended: true,
    promotionEligible: true,
    referenceLetterProvided: true,
    specialRecognitions: [
      '모범 안전 작업자',
      '우수 멘토링 기여자',
      '프로젝트 기여 우수자'
    ]
  }
});

console.log('Final evaluation completed:', finalEvaluation.data.overallGrade);
```

### 6.3 Equipment Return and Settlement

```typescript
// Process equipment return
const equipmentReturn = await client.post(`/contractors/${newContractor.uuid}/equipment/return`, {
  returnDate: new Date(),
  returnedItems: [
    {
      type: 'HARD_HAT',
      serialNumber: 'HH-001234',
      condition: 'GOOD',
      damageAssessment: 'NORMAL_WEAR',
      replacementCost: 0
    },
    {
      type: 'SAFETY_HARNESS',
      serialNumber: 'SH-003456',
      condition: 'GOOD',
      lastInspectionPassed: true,
      replacementCost: 0
    },
    {
      type: 'SAFETY_SHOES',
      serialNumber: 'SS-009012',
      condition: 'WORN',
      damageAssessment: 'EXCESSIVE_WEAR',
      replacementCost: 50000 // KRW
    }
  ],
  totalDamageCharge: 50000, // KRW
  equipmentManager: '장비관리자 이씨',
  contractorSignature: 'digital_signature_data'
});

// Process final financial settlement
const finalSettlement = await client.post(`/contractors/${newContractor.uuid}/settlement/final`, {
  settlementPeriod: {
    startDate: new Date('2024-12-01'),
    endDate: new Date('2024-12-15')
  },
  
  earnings: {
    regularHours: 120,
    overtimeHours: 15,
    holidayHours: 8,
    bonusPayments: 200000, // Performance bonus
    totalGrossPay: 3450000 // KRW
  },
  
  deductions: {
    equipmentDamage: 50000,
    taxWithholding: 345000,
    socialInsurance: 138000,
    totalDeductions: 533000
  },
  
  finalNetPay: 2917000, // KRW
  
  benefits: {
    severancePay: 500000,
    unusedVacationPay: 150000,
    completionBonus: 300000,
    totalBenefits: 950000
  },
  
  totalAmount: 3867000, // KRW
  paymentMethod: 'BANK_TRANSFER',
  paymentDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
});

console.log('Final settlement:', finalSettlement.data.totalAmount, 'KRW');
```

### 6.4 Digital Access Revocation and Data Archive

```typescript
// Revoke all digital access
const accessRevocation = await client.post(`/contractors/${newContractor.uuid}/access/revoke`, {
  revocationDate: new Date(),
  revocationReason: 'CONTRACT_COMPLETION',
  
  accessToRevoke: {
    physicalAccess: {
      accessCard: true,
      biometricData: true,
      zones: 'ALL'
    },
    digitalAccess: {
      mobileApp: true,
      webPortal: true,
      apiAccess: true
    },
    communicationAccess: {
      siteRadio: true,
      emergencyAlerts: true,
      teamChannels: true
    }
  },
  
  dataRetention: {
    personalData: '7_YEARS', // Korean labor law requirement
    performanceRecords: '5_YEARS',
    safetyRecords: 'PERMANENT',
    certificationRecords: 'PERMANENT'
  },
  
  archiveSettings: {
    archiveLocation: 'SECURE_CLOUD_STORAGE',
    encryptionLevel: 'HIGH',
    accessControlLevel: 'RESTRICTED',
    authorizedPersonnel: ['HR_MANAGER', 'LEGAL_TEAM']
  }
});

console.log('Access revocation completed successfully');
```

### 6.5 Exit Interview and Feedback Collection

```typescript
// Conduct exit interview
const exitInterview = await client.post(`/contractors/${newContractor.uuid}/exit-interview`, {
  interviewDate: new Date(),
  interviewer: 'HR_MANAGER',
  
  satisfactionSurvey: {
    overallExperience: 4, // 1-5 scale
    workEnvironment: 5,
    safetyManagement: 5,
    teamRelationships: 4,
    managementSupport: 4,
    compensationFairness: 4,
    careerDevelopment: 3,
    workLifeBalance: 4
  },
  
  feedback: {
    positiveAspects: [
      '안전한 작업 환경',
      '좋은 팀워크',
      '체계적인 교육 프로그램',
      '공정한 대우'
    ],
    improvementSuggestions: [
      '더 다양한 기술 교육 기회',
      '승진 기회 확대',
      '작업 도구 최신화',
      '휴식 공간 개선'
    ],
    wouldRecommendCompany: true,
    wouldWorkAgain: true
  },
  
  futureContact: {
    allowFutureContact: true,
    preferredContactMethod: 'MOBILE_PHONE',
    availableForRehire: true,
    availableForReferences: true
  }
});
```

### 6.6 Certificate of Employment and References

```typescript
// Generate employment certificate
const employmentCertificate = await client.post(`/contractors/${newContractor.uuid}/certificate/employment`, {
  certificateType: 'COMPREHENSIVE',
  language: 'KOREAN',
  
  employmentDetails: {
    companyName: '(주)건설회사',
    employmentPeriod: {
      startDate: '2024-03-01',
      endDate: '2024-12-15'
    },
    position: '철근공',
    workLocation: '서울 강남구 아파트 건설현장',
    
    workDescription: [
      '철근 가공 및 조립 작업',
      '품질 검사 및 관리',
      '신입자 교육 및 지도',
      '안전 규칙 준수 및 관리'
    ],
    
    performanceSummary: '우수한 기술력과 성실한 근무태도로 프로젝트 성공에 기여',
    specialAchievements: [
      '무사고 근무',
      '우수 멘토링 기여자 선정',
      '프로젝트 일정 단축 기여'
    ]
  },
  
  certificationLevel: 'DETAILED',
  includePerformanceRating: true,
  includeSalaryInformation: false, // Privacy protection
  authorizedBy: 'HR_MANAGER',
  digitalSignature: true
});

// Generate reference letter
const referenceLetter = await client.post(`/contractors/${newContractor.uuid}/reference-letter`, {
  referencePerson: {
    name: '김현장',
    position: '현장소장',
    relationship: 'DIRECT_SUPERVISOR',
    contactInfo: 'site.manager@company.co.kr'
  },
  
  recommendationStrength: 'HIGHLY_RECOMMEND',
  
  keyStrengths: [
    '뛰어난 기술 능력',
    '우수한 안전 의식',
    '팀워크 및 리더십',
    '학습 능력 및 적응력'
  ],
  
  specificExamples: [
    '복잡한 철근 구조물을 정확하고 신속하게 시공',
    '9개월간 무사고 근무로 팀 안전 기록에 기여',
    '3명의 신입자를 성공적으로 멘토링하여 팀 생산성 향상'
  ],
  
  overallRecommendation: 'Mr. Kim is an exceptional rebar worker who would be a valuable asset to any construction team. His technical skills, safety consciousness, and leadership abilities make him highly recommendable for senior positions in construction projects.'
});

console.log('Documentation completed - contractor offboarding finished');
```

---

## Workflow Automation and Integration

### Automated Notifications

```typescript
// Set up automated notifications for key lifecycle events
const notificationRules = await client.post('/automation/notification-rules', {
  contractorUUID: newContractor.uuid,
  
  rules: [
    {
      event: 'VERIFICATION_COMPLETED',
      recipients: ['CONTRACTOR', 'HR_MANAGER'],
      template: 'VERIFICATION_SUCCESS',
      channels: ['EMAIL', 'SMS']
    },
    {
      event: 'SAFETY_EDUCATION_DUE',
      recipients: ['CONTRACTOR', 'SAFETY_MANAGER'],
      template: 'EDUCATION_REMINDER',
      channels: ['MOBILE_PUSH', 'SMS'],
      advanceNotice: '3 days'
    },
    {
      event: 'PERFORMANCE_REVIEW_SCHEDULED',
      recipients: ['CONTRACTOR', 'TEAM_LEADER'],
      template: 'REVIEW_SCHEDULE',
      channels: ['EMAIL', 'MOBILE_PUSH']
    },
    {
      event: 'CONTRACT_EXPIRING',
      recipients: ['CONTRACTOR', 'HR_MANAGER'],
      template: 'CONTRACT_EXPIRATION',
      channels: ['EMAIL', 'SMS'],
      advanceNotice: '30 days'
    }
  ]
});
```

### Performance Analytics Integration

```typescript
// Set up real-time performance analytics
const analyticsConfig = await client.post(`/analytics/contractor-tracking/setup`, {
  contractorUUID: newContractor.uuid,
  
  metricsToTrack: [
    'ATTENDANCE_RATE',
    'PRODUCTIVITY_INDEX',
    'QUALITY_SCORE',
    'SAFETY_COMPLIANCE',
    'TEAM_COLLABORATION'
  ],
  
  reportingSchedule: {
    daily: { enabled: true, recipients: ['TEAM_LEADER'] },
    weekly: { enabled: true, recipients: ['TEAM_LEADER', 'HR_MANAGER'] },
    monthly: { enabled: true, recipients: ['SITE_MANAGER', 'HR_MANAGER'] }
  },
  
  alertThresholds: {
    attendanceRate: { min: 90, alertLevel: 'WARNING' },
    productivityIndex: { min: 75, alertLevel: 'ATTENTION' },
    qualityScore: { min: 80, alertLevel: 'CRITICAL' },
    safetyCompliance: { min: 95, alertLevel: 'CRITICAL' }
  }
});
```

## Success Metrics

The contractor lifecycle management is successful when:

✅ **Registration & Verification**: 100% completion within 3 business days  
✅ **Safety Certification**: All mandatory training completed before site access  
✅ **Team Integration**: Successful assignment and buddy system establishment  
✅ **Daily Operations**: Consistent attendance and performance tracking  
✅ **Performance Management**: Regular reviews and development planning  
✅ **Contract Completion**: Professional offboarding and documentation

## Korean Construction Industry Compliance

This workflow ensures compliance with:

- **근로기준법** (Labor Standards Act) - Employment terms and conditions
- **산업안전보건법** (Industrial Safety and Health Act) - Safety training and compliance
- **건설기술진흥법** (Construction Technology Promotion Act) - Skills and certifications
- **개인정보보호법** (Personal Information Protection Act) - Data privacy and retention

## Next Steps

After implementing contractor lifecycle management:

1. **Scale to Multiple Sites**: Extend workflow to multiple construction sites
2. **Advanced Analytics**: Implement predictive analytics for performance optimization
3. **Mobile App Enhancement**: Develop contractor-specific mobile features
4. **Integration Expansion**: Connect with payroll, HR, and equipment management systems
5. **AI-Powered Matching**: Implement AI for optimal team assignments and career development