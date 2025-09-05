# Advanced Analytics and Reporting APIs - Batch 31

## Overview

This documentation covers **Batch 31** of the HyeonJangTong API project, focusing on **Advanced Analytics and Reporting APIs** that support business intelligence, operational monitoring, and data-driven decision-making for construction management in the Korean market.

## Business Context

The Advanced Analytics and Reporting APIs enable construction industry stakeholders to:

- **Monitor Performance**: Track contractor and site performance across multiple dimensions
- **Ensure Compliance**: Monitor workforce diversity and regulatory compliance
- **Optimize Operations**: Identify bottlenecks and optimization opportunities
- **Make Data-Driven Decisions**: Access comprehensive business intelligence for strategic planning
- **Track Business Growth**: Monitor transaction patterns and business development metrics

## API Endpoints Summary

### Contractor Attendance Analytics (3 endpoints)

#### 1. Cross-Site Attendance Analytics
- **Endpoint**: `GET /contractor-attendance-counts/all-tong-places/contractor/:contractorUUID`
- **Purpose**: Comprehensive attendance analytics across all construction sites for a specific contractor
- **Key Features**: Cross-site performance metrics, site comparison analytics, temporal analysis
- **Documentation**: [01-GET-contractor-attendance-counts-all-tong-places-contractor-contractorUUID.md](./01-GET-contractor-attendance-counts-all-tong-places-contractor-contractorUUID.md)

#### 2. Site-Specific Contractor Attendance
- **Endpoint**: `GET /contractor-attendance-counts/:tongPlaceUUID/:contractorUUID`
- **Purpose**: Detailed attendance analytics for specific contractor at specific construction site
- **Key Features**: Site-specific performance indicators, productivity metrics, compliance tracking
- **Documentation**: [02-GET-contractor-attendance-counts-tongPlaceUUID-contractorUUID.md](./02-GET-contractor-attendance-counts-tongPlaceUUID-contractorUUID.md)

#### 3. Gender Diversity Analytics
- **Endpoint**: `GET /contractor-attendance-counts/contractor/:contractorUUID/gender-ratio`
- **Purpose**: Workforce diversity monitoring and compliance reporting
- **Key Features**: Gender distribution analysis, compliance monitoring, ESG reporting support
- **Documentation**: [03-GET-contractor-attendance-counts-contractor-contractorUUID-gender-ratio.md](./03-GET-contractor-attendance-counts-contractor-contractorUUID-gender-ratio.md)

### Business Intelligence and Transaction Analytics (2 endpoints)

#### 4. Contractor Transaction Analytics
- **Endpoint**: `GET /create-tong-places-transaction/contractor/find-count`
- **Purpose**: Business growth metrics and contractor engagement analysis
- **Key Features**: Transaction volume tracking, contractor engagement metrics, business development insights
- **Documentation**: [04-GET-create-tong-places-transaction-contractor-find-count.md](./04-GET-create-tong-places-transaction-contractor-find-count.md)

#### 5. Administrative Transaction Analytics
- **Endpoint**: `GET /create-tong-places-transaction/back-office/find-count`
- **Purpose**: Administrative workflow monitoring and operational efficiency analysis
- **Key Features**: Administrative workload tracking, workflow optimization, operational metrics
- **Documentation**: [05-GET-create-tong-places-transaction-back-office-find-count.md](./05-GET-create-tong-places-transaction-back-office-find-count.md)

### Additional Business Intelligence Endpoint

#### Business Intelligence Dashboard
- **Endpoint**: `GET /business-intelligence/dashboard-analytics`
- **Purpose**: Executive-level KPIs and comprehensive business intelligence
- **Key Features**: Multi-dimensional analytics, predictive insights, executive reporting
- **Documentation**: Already documented in `/docs/API/endpoints/business-intelligence/GET-business-intelligence-dashboard-analytics.md`

## Korean Construction Industry Context

### Regulatory Compliance
- **Labor Standards Act**: Workforce management and compliance monitoring
- **Construction Industry Safety**: Safety compliance tracking and reporting
- **Equal Employment Opportunity**: Gender diversity and inclusive employment monitoring
- **Ministry of Land Requirements**: Regulatory reporting and compliance documentation

### Industry-Specific Features
- **Construction Project Lifecycle**: Analytics aligned with Korean construction phases
- **Seasonal Patterns**: Weather and cultural event impact analysis
- **Regional Variations**: Geographic performance comparison across Korean regions
- **Safety Standards**: KOSHA (Korea Occupational Safety and Health Agency) compliance

### Business Intelligence Applications
- **Performance Benchmarking**: Industry standard comparisons
- **Resource Optimization**: Workforce and equipment allocation
- **Risk Assessment**: Project and contractor risk evaluation
- **Strategic Planning**: Data-driven business development

## Authentication and Authorization

### Authentication Requirements
All endpoints require JWT Bearer token authentication:
```
Authorization: Bearer <jwt_token>
```

### Authorization Models

#### Role-Based Access Control
- **JWTUserGuard**: General authenticated user access
- **JWTBackOfficeAdminGuard**: Administrative access for sensitive operations
- **RoleGuard**: Hierarchical permission validation

#### Permission Hierarchy
```typescript
{
  Contractor: {
    roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
    hierarchyStrength: 0
  },
  PartnerCompany: {
    roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
    hierarchyStrength: 1
  },
  TongPlace: {
    roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
    hierarchyStrength: 2
  }
}
```

## Data Analytics Framework

### Performance Metrics
1. **Attendance Analytics**: Workforce participation, productivity, safety compliance
2. **Site Performance**: Cross-site comparison, operational efficiency
3. **Contractor Assessment**: Performance scoring, reliability metrics
4. **Diversity Tracking**: Workforce composition, compliance monitoring
5. **Transaction Analysis**: Business growth, engagement patterns

### Business Intelligence Categories
1. **Operational Intelligence**: Real-time performance monitoring
2. **Strategic Intelligence**: Long-term trend analysis and forecasting
3. **Compliance Intelligence**: Regulatory adherence and risk assessment
4. **Financial Intelligence**: Cost optimization and revenue analysis
5. **Workforce Intelligence**: Human resource analytics and optimization

## Performance and Scalability

### Database Optimization
- **Indexes**: Optimized indexes for analytical queries
- **Partitioning**: Time-based data partitioning for efficient querying
- **Aggregation**: Pre-computed aggregations for common metrics
- **Connection Pooling**: Optimized database connections for concurrent analytics

### Caching Strategy
- **Redis Caching**: Multi-layer caching for frequently accessed analytics
- **Cache Invalidation**: Smart invalidation based on data updates
- **Cache Warming**: Proactive cache warming for predictable queries
- **TTL Management**: Appropriate cache expiration based on data freshness requirements

### Scalability Features
- **Async Processing**: Background processing for complex analytics
- **Load Balancing**: Distributed query processing
- **Rate Limiting**: API throttling with extended quotas for analytical queries
- **Resource Monitoring**: Query performance monitoring and optimization

## Security and Compliance

### Data Protection
- **Access Controls**: Strict role-based access to analytical data
- **Data Masking**: Sensitive information protection
- **Audit Logging**: Comprehensive access and query logging
- **Privacy Compliance**: GDPR/PIPL compliance for personal data

### API Security
- **Rate Limiting**: Prevent abuse while supporting legitimate analytical needs
- **Input Validation**: Comprehensive query parameter validation
- **SQL Injection Prevention**: Parameterized queries and ORM usage
- **Error Handling**: Secure error messages without information disclosure

## Integration Points

### Dashboard Integration
- **Executive Dashboards**: Real-time KPI monitoring
- **Operational Dashboards**: Day-to-day operational metrics
- **Compliance Dashboards**: Regulatory compliance monitoring
- **Performance Dashboards**: Contractor and site performance tracking

### External Systems
- **ERP Integration**: Enterprise resource planning system connectivity
- **Government Systems**: Regulatory reporting and compliance integration
- **Third-Party BI Tools**: Business intelligence platform integration
- **Mobile Applications**: Mobile dashboard and notification support

### Data Pipeline
- **Real-Time Processing**: Live data processing for immediate insights
- **Batch Processing**: Scheduled processing for complex analytics
- **Data Warehouse**: Historical data analysis and reporting
- **ETL Pipelines**: Data extraction, transformation, and loading

## Usage Examples

### Executive Dashboard
```javascript
// Comprehensive business intelligence
const biData = await fetch('/v1/business-intelligence/dashboard-analytics', {
  headers: { 'Authorization': 'Bearer ' + executiveToken }
});

// Cross-site contractor performance
const crossSiteData = await fetch(
  '/v1/contractor-attendance-counts/all-tong-places/contractor/' + contractorUUID,
  { headers: { 'Authorization': 'Bearer ' + managerToken } }
);
```

### Compliance Monitoring
```javascript
// Gender diversity compliance
const diversityMetrics = await fetch(
  '/v1/contractor-attendance-counts/contractor/' + contractorUUID + '/gender-ratio',
  { headers: { 'Authorization': 'Bearer ' + adminToken } }
);

// Transaction volume monitoring
const transactionCount = await fetch(
  '/v1/create-tong-places-transaction/back-office/find-count?isAdmin=true',
  { headers: { 'Authorization': 'Bearer ' + backOfficeToken } }
);
```

### Operational Analytics
```javascript
// Site-specific performance analysis
const sitePerformance = await fetch(
  '/v1/contractor-attendance-counts/' + tongPlaceUUID + '/' + contractorUUID,
  { headers: { 'Authorization': 'Bearer ' + siteManagerToken } }
);
```

## Error Handling

All endpoints follow consistent error response patterns:

### Common Error Responses
- **400 Bad Request**: Invalid query parameters or request format
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Insufficient permissions for requested analytics
- **404 Not Found**: Requested resource or entity not found
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: Server-side processing error
- **503 Service Unavailable**: Analytics service temporarily unavailable

### Error Response Format
```json
{
  "statusCode": 400,
  "message": "Descriptive error message",
  "error": "Error Type"
}
```

## Development Notes

### Transaction Management
All database operations use transaction management for data consistency:
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // Analytics operations
  },
  getSerializedErrorHandler(this.logger),
);
```

### Date and Timezone Handling
- Proper timezone handling for multi-regional construction sites
- ISO 8601 date format standardization
- Local timezone conversion for site-specific analytics

### Logging and Monitoring
- Comprehensive request/response logging
- Performance monitoring for analytical queries
- Error tracking and alerting
- Business intelligence access audit trails

## Future Enhancements

### Advanced Analytics
- **Machine Learning Integration**: Predictive analytics and pattern recognition
- **Real-Time Streaming**: Live data processing and alerts
- **Natural Language Processing**: Query generation from natural language
- **Advanced Visualization**: Interactive charts and reporting tools

### Integration Expansion
- **IoT Integration**: Sensor data integration for comprehensive analytics
- **Mobile Analytics**: Mobile-specific performance metrics
- **Third-Party Services**: External data source integration
- **API Federation**: Multi-system analytical queries

### Performance Optimization
- **Query Optimization**: Advanced query performance tuning
- **Data Compression**: Optimized data storage and transmission
- **Edge Computing**: Distributed analytics processing
- **AI-Powered Optimization**: Intelligent query optimization

## Related Documentation

- [Attendance Management APIs](../attendance-management/)
- [Business Intelligence APIs](../business-intelligence/)
- [Admin Analytics APIs](../admin-analytics/)
- [Contractor Analytics APIs](../contractor-analytics/)
- [System Architecture Documentation](../../../../prompt/documentation_bottomup/system_architecture.md)

## Support and Maintenance

For questions about these APIs or to report issues:
1. Check the individual endpoint documentation for detailed implementation notes
2. Review the error handling guidelines for troubleshooting
3. Consult the performance optimization recommendations for scalability concerns
4. Follow the security guidelines for compliance requirements

---

**Documentation Version**: 1.0  
**Last Updated**: 2025-08-28  
**Batch**: 31 - Advanced Analytics and Reporting APIs  
**Status**: Complete