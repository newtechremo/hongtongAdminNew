# GET /v1/permissions/audit-log

## Overview
**Endpoint**: `GET /v1/permissions/audit-log`  
**Method**: GET  
**Authentication**: Required (JWT User Token + Admin Rights)  
**Authorization**: Multi-level administrative access control with compliance requirements

## Description
Comprehensive audit logging API for permission and access control events across the HyeonJangTong platform. This endpoint provides detailed audit trails essential for Korean privacy law compliance (개인정보보호법), construction industry regulations, and multi-organizational security oversight. Critical for regulatory compliance, security investigations, and compliance reporting.

## Query Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `startDate` | string | No | Start date for audit log query (ISO 8601) | `2024-01-01T00:00:00Z` |
| `endDate` | string | No | End date for audit log query (ISO 8601) | `2024-01-31T23:59:59Z` |
| `userUUID` | string | No | Filter by specific user UUID | `user-uuid` |
| `organizationUUID` | string | No | Filter by organization UUID | `org-uuid` |
| `organizationType` | string | No | Filter by organization type | `CONTRACTOR\|PARTNER_COMPANY\|TONGPLACE` |
| `eventType` | string | No | Filter by event type | `PERMISSION_GRANTED\|PERMISSION_REVOKED\|ACCESS_ATTEMPT` |
| `resourceType` | string | No | Filter by resource type | `FILE\|USER\|PERMISSION\|DOCUMENT` |
| `complianceLevel` | string | No | Filter by compliance level | `HIGH\|MEDIUM\|LOW` |
| `severityLevel` | string | No | Filter by security severity | `CRITICAL\|HIGH\|MEDIUM\|LOW\|INFO` |
| `ipAddress` | string | No | Filter by source IP address | `192.168.1.100` |
| `page` | integer | No | Page number (1-based) | `1` |
| `limit` | integer | No | Number of records per page (max 1000) | `50` |
| `sortBy` | string | No | Sort field | `timestamp\|userUUID\|eventType` |
| `sortOrder` | string | No | Sort order | `ASC\|DESC` |

## Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer JWT token with admin permissions |
| `Content-Type` | string | No | application/json |
| `X-Audit-Reason` | string | Yes | Reason for accessing audit logs (compliance requirement) |

## Security Requirements

### Administrative Access Control
- **Admin Token Required**: JWT token with administrative privileges
- **Multi-Level Authorization**: Hierarchical admin access validation
- **Organization Scope**: Admins can only access logs for their authorized organizations
- **Compliance Justification**: Must provide reason for audit log access

### Admin Permission Levels
| Admin Level | Access Scope | Audit Log Access |
|-------------|-------------|-----------------|
| **SYSTEM_ADMIN** | All organizations and users | Full audit log access |
| **ORGANIZATION_ADMIN** | Single organization | Organization-specific logs |
| **COMPLIANCE_OFFICER** | Compliance-related events | Compliance and privacy events only |
| **SECURITY_ADMIN** | Security events | Security incidents and violations |

## Response Format

### Success Response (200 OK)
```json
{
  "auditLogs": [
    {
      "id": "audit-log-uuid",
      "timestamp": "2024-01-20T14:30:00.123Z",
      "eventType": "PERMISSION_GRANTED",
      "eventCategory": "ACCESS_CONTROL",
      "severity": "MEDIUM",
      "complianceLevel": "HIGH",
      "actor": {
        "userUUID": "actor-user-uuid",
        "userName": "권한관리자",
        "role": "MANAGER",
        "organizationUUID": "actor-org-uuid",
        "organizationType": "CONTRACTOR",
        "organizationName": "건설회사명"
      },
      "target": {
        "userUUID": "target-user-uuid",
        "userName": "대상사용자",
        "resourceUUID": "resource-uuid",
        "resourceType": "TONGPLACE_PERMISSION",
        "resourceName": "현장 권한 프로필",
        "organizationUUID": "target-org-uuid",
        "organizationType": "TONGPLACE",
        "organizationName": "건설현장명"
      },
      "action": {
        "actionType": "GRANT_PERMISSION",
        "actionDescription": "현장 관리자 권한 부여",
        "previousState": {
          "role": "COMMON_MEMBER",
          "permissions": ["READ", "SITE_ACCESS"]
        },
        "newState": {
          "role": "MANAGER",
          "permissions": ["READ", "WRITE", "SITE_ACCESS", "TEAM_MANAGEMENT"]
        },
        "changeDetails": {
          "addedPermissions": ["WRITE", "TEAM_MANAGEMENT"],
          "removedPermissions": [],
          "roleChanged": true,
          "fromRole": "COMMON_MEMBER",
          "toRole": "MANAGER"
        }
      },
      "context": {
        "sessionId": "session-uuid",
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "location": {
          "country": "KR",
          "city": "Seoul",
          "coordinates": {
            "latitude": 37.5665,
            "longitude": 126.9780
          }
        },
        "deviceInfo": {
          "deviceType": "DESKTOP",
          "operatingSystem": "Windows",
          "browser": "Chrome"
        }
      },
      "compliance": {
        "gdprRelevant": false,
        "koreaPersonalInfoActRelevant": true,
        "constructionSafetyRelevant": true,
        "dataCategories": ["PERSONAL_IDENTIFIERS", "WORKPLACE_DATA"],
        "legalBasis": "LEGITIMATE_INTEREST",
        "retentionPeriod": "7_YEARS",
        "dataProcessingPurpose": "CONSTRUCTION_SITE_ACCESS_MANAGEMENT"
      },
      "risk": {
        "riskScore": 6.5,
        "riskFactors": [
          "CROSS_ORGANIZATION_ACCESS",
          "ELEVATED_PERMISSIONS"
        ],
        "mitigationActions": [
          "AUTOMATIC_REVIEW_SCHEDULED",
          "SECURITY_ALERT_SENT"
        ]
      },
      "metadata": {
        "correlationId": "operation-correlation-id",
        "parentEventId": "parent-audit-log-uuid",
        "relatedEvents": ["related-event-1", "related-event-2"],
        "tags": ["permission_management", "site_access", "role_escalation"],
        "customFields": {
          "constructionPhase": "FOUNDATION",
          "safetyLevel": "HIGH_RISK_ZONE",
          "projectId": "project-uuid"
        }
      }
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 25,
    "totalRecords": 1230,
    "recordsPerPage": 50,
    "hasNextPage": true,
    "hasPreviousPage": false
  },
  "aggregations": {
    "eventTypeCounts": {
      "PERMISSION_GRANTED": 450,
      "PERMISSION_REVOKED": 120,
      "ACCESS_DENIED": 89,
      "LOGIN_SUCCESS": 340,
      "FILE_ACCESS": 231
    },
    "severityCounts": {
      "CRITICAL": 12,
      "HIGH": 85,
      "MEDIUM": 230,
      "LOW": 450,
      "INFO": 453
    },
    "complianceCounts": {
      "HIGH": 567,
      "MEDIUM": 398,
      "LOW": 265
    },
    "riskDistribution": {
      "highRisk": 45,
      "mediumRisk": 189,
      "lowRisk": 996
    }
  },
  "complianceSummary": {
    "totalComplianceEvents": 567,
    "gdprRelevantEvents": 123,
    "koreaPersonalInfoActEvents": 445,
    "constructionSafetyEvents": 234,
    "dataRetentionCompliance": {
      "compliantRecords": 1200,
      "nonCompliantRecords": 30,
      "complianceRate": 97.6
    }
  }
}
```

### Error Responses

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Administrative authentication required",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient administrative privileges for audit log access",
  "error": "Forbidden",
  "details": {
    "requiredRole": "ORGANIZATION_ADMIN",
    "currentRole": "MANAGER",
    "missingPermissions": ["AUDIT_LOG_ACCESS"]
  }
}
```

#### 400 Bad Request - Missing Audit Reason
```json
{
  "statusCode": 400,
  "message": "X-Audit-Reason header is required for compliance",
  "error": "Bad Request",
  "complianceRequirement": "Korean Personal Information Protection Act Article 25"
}
```

## Korean Compliance and Legal Requirements

### 개인정보보호법 (Personal Information Protection Act) Compliance
- **Article 25 - Access Log Management**: Comprehensive logging of all personal data access
- **Article 29 - Data Processing Records**: Detailed records of data processing activities
- **Article 34 - Data Breach Notification**: Automatic breach detection and notification capabilities
- **Article 39 - Audit and Inspection**: Support for regulatory audit and inspection requirements

### 정보통신망법 (Information Communications Network Act)
- **Article 28 - Personal Information Processing**: Detailed logging of personal information processing
- **Article 30 - Technical and Administrative Measures**: Implementation of technical safeguards
- **Article 32 - Data Retention and Destruction**: Compliance with data retention requirements

### 건설기술진흥법 (Construction Technology Promotion Act)
- **기술자 관리**: Technical personnel management audit trails
- **품질관리**: Quality management process logging
- **안전관리**: Safety management audit requirements

## Advanced Audit Features

### Real-Time Security Monitoring
```typescript
interface SecurityAuditEvent {
  // Immediate threat detection
  threatDetection: {
    anomalyScore: number;
    threatIndicators: ThreatIndicator[];
    automaticResponse: SecurityResponse[];
  };
  
  // Behavioral analysis
  behaviorAnalysis: {
    baselineDeviation: number;
    suspiciousPatterns: Pattern[];
    riskEscalation: boolean;
  };
  
  // Compliance automation
  complianceAutomation: {
    automatedReporting: boolean;
    regulatoryNotification: boolean;
    dataSubjectNotification: boolean;
  };
}
```

### Multi-Dimensional Audit Analysis
1. **Temporal Analysis**: Time-based pattern recognition
2. **Behavioral Analysis**: User behavior anomaly detection
3. **Cross-Organization Analysis**: Multi-organization security correlation
4. **Compliance Analysis**: Automated compliance violation detection
5. **Risk Analysis**: Dynamic risk assessment and scoring
6. **Threat Intelligence**: Integration with external threat intelligence feeds

### Korean Construction Industry Specific Events
```typescript
enum ConstructionAuditEventType {
  // Site access events
  SITE_ENTRY_GRANTED = "SITE_ENTRY_GRANTED",
  SITE_EXIT_LOGGED = "SITE_EXIT_LOGGED",
  SAFETY_VIOLATION_DETECTED = "SAFETY_VIOLATION_DETECTED",
  
  // Equipment and tool access
  EQUIPMENT_ACCESS_GRANTED = "EQUIPMENT_ACCESS_GRANTED",
  TOOL_CHECKOUT = "TOOL_CHECKOUT",
  SAFETY_EQUIPMENT_ISSUED = "SAFETY_EQUIPMENT_ISSUED",
  
  // Document and quality control
  QUALITY_DOCUMENT_ACCESSED = "QUALITY_DOCUMENT_ACCESSED",
  SAFETY_DOCUMENT_MODIFIED = "SAFETY_DOCUMENT_MODIFIED",
  INSPECTION_REPORT_CREATED = "INSPECTION_REPORT_CREATED",
  
  // Emergency and safety
  EMERGENCY_ACCESS_GRANTED = "EMERGENCY_ACCESS_GRANTED",
  SAFETY_INCIDENT_LOGGED = "SAFETY_INCIDENT_LOGGED",
  EVACUATION_PROCEDURE_TRIGGERED = "EVACUATION_PROCEDURE_TRIGGERED"
}
```

## Usage Examples

### Basic Audit Log Query
```bash
curl -X GET \
  "https://api.hongtong.com/v1/permissions/audit-log?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z&eventType=PERMISSION_GRANTED&page=1&limit=50" \
  -H "Authorization: Bearer your-admin-jwt-token" \
  -H "X-Audit-Reason: Monthly compliance review for construction site access control"
```

### Compliance-Focused Query
```bash
curl -X GET \
  "https://api.hongtong.com/v1/permissions/audit-log?complianceLevel=HIGH&organizationType=TONGPLACE&severityLevel=CRITICAL" \
  -H "Authorization: Bearer your-compliance-officer-token" \
  -H "X-Audit-Reason: Regulatory audit preparation for Korean Personal Information Protection Act compliance"
```

### React Audit Dashboard Component
```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';

interface AuditLogProps {
  adminRole: string;
  organizationUUID?: string;
}

interface AuditEvent {
  id: string;
  timestamp: string;
  eventType: string;
  severity: string;
  actor: {
    userName: string;
    organizationName: string;
  };
  target: {
    userName?: string;
    resourceName?: string;
  };
  action: {
    actionDescription: string;
  };
  compliance: {
    koreaPersonalInfoActRelevant: boolean;
    constructionSafetyRelevant: boolean;
  };
}

const AuditLogDashboard: React.FC<AuditLogProps> = ({
  adminRole,
  organizationUUID
}) => {
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    eventType: '',
    severityLevel: '',
    complianceLevel: ''
  });

  const fetchAuditLogs = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams();
      
      // Add organization filter if user is not system admin
      if (adminRole !== 'SYSTEM_ADMIN' && organizationUUID) {
        queryParams.append('organizationUUID', organizationUUID);
      }

      // Add filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          queryParams.append(key, value);
        }
      });

      const response = await fetch(
        `/v1/permissions/audit-log?${queryParams.toString()}`,
        {
          headers: {
            'Authorization': `Bearer ${getAuthToken()}`,
            'X-Audit-Reason': 'Security monitoring and compliance dashboard review'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`감사 로그 조회 실패: ${response.statusText}`);
      }

      const data = await response.json();
      setAuditLogs(data.auditLogs);

    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  }, [filters, adminRole, organizationUUID]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return '#dc3545';
      case 'HIGH': return '#fd7e14';
      case 'MEDIUM': return '#ffc107';
      case 'LOW': return '#28a745';
      default: return '#6c757d';
    }
  };

  return (
    <div className="audit-log-dashboard">
      <h2>감사 로그 및 컴플라이언스 모니터링</h2>
      
      {/* Filters */}
      <div className="audit-filters">
        <div className="filter-row">
          <input
            type="datetime-local"
            placeholder="시작 일시"
            value={filters.startDate}
            onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
          />
          <input
            type="datetime-local"
            placeholder="종료 일시"
            value={filters.endDate}
            onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
          />
          
          <select
            value={filters.eventType}
            onChange={(e) => setFilters(prev => ({ ...prev, eventType: e.target.value }))}
          >
            <option value="">모든 이벤트 유형</option>
            <option value="PERMISSION_GRANTED">권한 부여</option>
            <option value="PERMISSION_REVOKED">권한 철회</option>
            <option value="ACCESS_DENIED">접근 거부</option>
            <option value="FILE_ACCESS">파일 접근</option>
            <option value="LOGIN_SUCCESS">로그인 성공</option>
          </select>

          <select
            value={filters.severityLevel}
            onChange={(e) => setFilters(prev => ({ ...prev, severityLevel: e.target.value }))}
          >
            <option value="">모든 심각도</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={filters.complianceLevel}
            onChange={(e) => setFilters(prev => ({ ...prev, complianceLevel: e.target.value }))}
          >
            <option value="">모든 컴플라이언스 레벨</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="loading">감사 로그 로딩 중...</div>
      ) : (
        <div className="audit-log-table">
          <table>
            <thead>
              <tr>
                <th>시간</th>
                <th>이벤트 유형</th>
                <th>심각도</th>
                <th>수행자</th>
                <th>대상</th>
                <th>작업</th>
                <th>컴플라이언스</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map(log => (
                <tr key={log.id}>
                  <td>{format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}</td>
                  <td>{log.eventType}</td>
                  <td>
                    <span 
                      className="severity-badge"
                      style={{ backgroundColor: getSeverityColor(log.severity) }}
                    >
                      {log.severity}
                    </span>
                  </td>
                  <td>
                    <div>
                      <strong>{log.actor.userName}</strong>
                      <br />
                      <small>{log.actor.organizationName}</small>
                    </div>
                  </td>
                  <td>
                    {log.target.userName || log.target.resourceName || 'N/A'}
                  </td>
                  <td>{log.action.actionDescription}</td>
                  <td>
                    <div className="compliance-indicators">
                      {log.compliance.koreaPersonalInfoActRelevant && (
                        <span className="compliance-badge personal-info">개보법</span>
                      )}
                      {log.compliance.constructionSafetyRelevant && (
                        <span className="compliance-badge safety">안전법</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AuditLogDashboard;
```

### Python Compliance Reporting Integration
```python
import requests
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
import pandas as pd
import json

class ComplianceAuditManager:
    def __init__(self, base_url: str, auth_token: str, admin_role: str):
        self.base_url = base_url.rstrip('/')
        self.auth_token = auth_token
        self.admin_role = admin_role
        self.session = requests.Session()
        self.session.headers.update({
            'Authorization': f'Bearer {auth_token}',
            'Content-Type': 'application/json'
        })
    
    def get_compliance_audit_logs(
        self,
        start_date: datetime,
        end_date: datetime,
        audit_reason: str,
        organization_uuid: Optional[str] = None,
        compliance_level: str = "HIGH"
    ) -> Optional[Dict[str, Any]]:
        """
        컴플라이언스 감사 로그 조회
        
        Args:
            start_date: 조회 시작 일시
            end_date: 조회 종료 일시
            audit_reason: 감사 로그 접근 사유 (법적 요구사항)
            organization_uuid: 조직 UUID (선택사항)
            compliance_level: 컴플라이언스 레벨
            
        Returns:
            감사 로그 데이터 또는 None
        """
        try:
            params = {
                'startDate': start_date.isoformat() + 'Z',
                'endDate': end_date.isoformat() + 'Z',
                'complianceLevel': compliance_level,
                'sortBy': 'timestamp',
                'sortOrder': 'DESC',
                'limit': 1000
            }
            
            if organization_uuid:
                params['organizationUUID'] = organization_uuid
            
            # Korean Personal Information Protection Act compliance
            headers = self.session.headers.copy()
            headers['X-Audit-Reason'] = audit_reason
            
            response = requests.get(
                f"{self.base_url}/v1/permissions/audit-log",
                params=params,
                headers=headers
            )
            
            if response.status_code == 200:
                return response.json()
            elif response.status_code == 403:
                print(f"❌ 접근 권한 부족: {response.json().get('message', '관리자 권한이 필요합니다')}")
                return None
            else:
                print(f"❌ API 호출 실패: {response.status_code} - {response.text}")
                return None
                
        except requests.exceptions.RequestException as e:
            print(f"❌ 네트워크 오류: {e}")
            return None
    
    def generate_compliance_report(
        self,
        period_days: int = 30,
        output_format: str = "json"
    ) -> Optional[Dict[str, Any]]:
        """
        컴플라이언스 보고서 생성 (개인정보보호법 및 건설업 규정)
        
        Args:
            period_days: 보고 기간 (일)
            output_format: 출력 형식 ('json', 'excel', 'csv')
            
        Returns:
            컴플라이언스 보고서 데이터
        """
        end_date = datetime.now()
        start_date = end_date - timedelta(days=period_days)
        
        audit_data = self.get_compliance_audit_logs(
            start_date=start_date,
            end_date=end_date,
            audit_reason=f"Monthly compliance report generation - {period_days} day period",
            compliance_level="HIGH"
        )
        
        if not audit_data:
            print("❌ 감사 로그 조회 실패로 보고서 생성 불가")
            return None
        
        # 컴플라이언스 분석
        compliance_analysis = self._analyze_compliance_events(audit_data)
        
        # 위험 분석
        risk_analysis = self._analyze_security_risks(audit_data)
        
        # 건설업 특화 분석
        construction_analysis = self._analyze_construction_compliance(audit_data)
        
        report = {
            'reportMetadata': {
                'generatedAt': datetime.now().isoformat(),
                'periodStart': start_date.isoformat(),
                'periodEnd': end_date.isoformat(),
                'totalEvents': len(audit_data.get('auditLogs', [])),
                'generatedBy': self.admin_role
            },
            'complianceAnalysis': compliance_analysis,
            'riskAnalysis': risk_analysis,
            'constructionComplianceAnalysis': construction_analysis,
            'recommendations': self._generate_compliance_recommendations(
                compliance_analysis, risk_analysis, construction_analysis
            )
        }
        
        if output_format == "excel":
            self._export_to_excel(report, f"compliance_report_{period_days}days.xlsx")
        elif output_format == "csv":
            self._export_to_csv(report, f"compliance_report_{period_days}days.csv")
        
        return report
    
    def _analyze_compliance_events(self, audit_data: Dict[str, Any]) -> Dict[str, Any]:
        """개인정보보호법 컴플라이언스 분석"""
        events = audit_data.get('auditLogs', [])
        
        # 개인정보 관련 이벤트 분석
        personal_info_events = [
            event for event in events 
            if event.get('compliance', {}).get('koreaPersonalInfoActRelevant', False)
        ]
        
        # 데이터 처리 목적별 분석
        processing_purposes = {}
        for event in personal_info_events:
            purpose = event.get('compliance', {}).get('dataProcessingPurpose', 'UNKNOWN')
            processing_purposes[purpose] = processing_purposes.get(purpose, 0) + 1
        
        # 위험도 분석
        high_risk_events = [
            event for event in personal_info_events
            if event.get('risk', {}).get('riskScore', 0) >= 7.0
        ]
        
        return {
            'totalPersonalInfoEvents': len(personal_info_events),
            'highRiskPersonalInfoEvents': len(high_risk_events),
            'processingPurposeBreakdown': processing_purposes,
            'complianceRate': (len(personal_info_events) - len(high_risk_events)) / len(personal_info_events) * 100
            if personal_info_events else 100,
            'dataRetentionCompliance': audit_data.get('complianceSummary', {}).get('dataRetentionCompliance', {})
        }
    
    def _analyze_security_risks(self, audit_data: Dict[str, Any]) -> Dict[str, Any]:
        """보안 위험 분석"""
        events = audit_data.get('auditLogs', [])
        
        # 고위험 이벤트 분석
        critical_events = [
            event for event in events
            if event.get('severity') == 'CRITICAL'
        ]
        
        # 이상 행동 패턴 분석
        anomalous_events = [
            event for event in events
            if event.get('risk', {}).get('riskScore', 0) >= 8.0
        ]
        
        # IP 주소 분석
        ip_addresses = {}
        for event in events:
            ip = event.get('context', {}).get('ipAddress', 'unknown')
            ip_addresses[ip] = ip_addresses.get(ip, 0) + 1
        
        return {
            'totalCriticalEvents': len(critical_events),
            'anomalousEventCount': len(anomalous_events),
            'uniqueIpAddresses': len(ip_addresses),
            'topIpAddresses': sorted(ip_addresses.items(), key=lambda x: x[1], reverse=True)[:10],
            'riskDistribution': audit_data.get('aggregations', {}).get('riskDistribution', {})
        }
    
    def _analyze_construction_compliance(self, audit_data: Dict[str, Any]) -> Dict[str, Any]:
        """건설업 특화 컴플라이언스 분석"""
        events = audit_data.get('auditLogs', [])
        
        # 건설 안전 관련 이벤트
        safety_events = [
            event for event in events
            if event.get('compliance', {}).get('constructionSafetyRelevant', False)
        ]
        
        # 현장 접근 제어 이벤트
        site_access_events = [
            event for event in events
            if 'SITE_ACCESS' in event.get('eventType', '') or 
               'TONGPLACE' in event.get('target', {}).get('organizationType', '')
        ]
        
        return {
            'totalSafetyEvents': len(safety_events),
            'siteAccessEvents': len(site_access_events),
            'safetyComplianceRate': len([e for e in safety_events if e.get('risk', {}).get('riskScore', 0) < 5.0]) / len(safety_events) * 100 
            if safety_events else 100
        }

# 사용 예시
compliance_manager = ComplianceAuditManager(
    base_url="https://api.hongtong.com",
    auth_token="admin-jwt-token",
    admin_role="COMPLIANCE_OFFICER"
)

# 월간 컴플라이언스 보고서 생성
monthly_report = compliance_manager.generate_compliance_report(
    period_days=30,
    output_format="json"
)

if monthly_report:
    print("✅ 월간 컴플라이언스 보고서 생성 완료")
    print(f"총 감사 이벤트: {monthly_report['reportMetadata']['totalEvents']}")
    print(f"개인정보 관련 이벤트: {monthly_report['complianceAnalysis']['totalPersonalInfoEvents']}")
    print(f"건설 안전 관련 이벤트: {monthly_report['constructionComplianceAnalysis']['totalSafetyEvents']}")
    print(f"전체 컴플라이언스 점수: {monthly_report['complianceAnalysis']['complianceRate']:.2f}%")
```

## Performance and Monitoring

### Response Time Targets
- **Simple Queries**: < 500ms
- **Complex Aggregations**: < 2s
- **Large Dataset Queries**: < 5s (with pagination)

### Storage and Retention
- **Real-time Storage**: All events stored immediately
- **Data Retention**: 7 years (Korean legal requirement)
- **Archival System**: Automated archival after 2 years
- **Backup Strategy**: Daily backups with geo-redundancy

## Security and Privacy Features

### Data Protection
- **Encryption at Rest**: AES-256 encryption for all audit data
- **Encryption in Transit**: TLS 1.3 for all API communications
- **Access Logging**: All audit log access attempts are logged
- **Data Anonymization**: Personal identifiers anonymized after retention period

### Compliance Automation
- **Regulatory Reporting**: Automated compliance reports for Korean regulators
- **Breach Detection**: Automatic detection and notification of potential breaches
- **Data Subject Rights**: Support for data subject access requests

---

## Related Endpoints
- [GET File Sharing Audit Log](./GET-file-sharing-audit-log.md)
- [GET User Access Audit Log](./GET-user-access-audit-log.md)
- [POST Compliance Report Generation](./POST-compliance-report-generation.md)
- [GET Security Incident Log](./GET-security-incident-log.md)

## Status
✅ **PRODUCTION READY** - Fully implemented with comprehensive Korean privacy law compliance, construction industry regulations, and enterprise-grade audit capabilities

## Compliance Certifications
- ✅ Korean Personal Information Protection Act (개인정보보호법)
- ✅ Information Communications Network Act (정보통신망법)
- ✅ Construction Technology Promotion Act (건설기술진흥법)
- ✅ Occupational Safety and Health Act (산업안전보건법)
- ✅ ISO 27001 Information Security Management
- ✅ ISO 27017 Cloud Security