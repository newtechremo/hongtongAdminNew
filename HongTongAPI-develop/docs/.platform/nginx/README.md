# Nginx Platform Configuration (.platform/nginx)

## Component Overview

**Location**: `.platform/nginx/`  
**Type**: Configuration Directory  
**Priority**: P3 (Configuration/Utility)  
**Purpose**: Nginx web server configuration for AWS Elastic Beanstalk deployment of 현장통 (TongPlace) API server

## Directory Structure

```
.platform/nginx/
└── conf.d/                    # Configuration fragments directory
    ├── proxy.conf             # Client request size limits (100MB)
    └── timeout.conf           # Connection timeout settings (60s)
```

## Technical Architecture

### AWS Elastic Beanstalk Integration
- **Platform Hook**: Automatically processed during deployment
- **Configuration Loading**: Files merged into main nginx configuration
- **Environment Support**: Development, staging, production environments
- **Deployment Path**: `.platform/nginx/` → `/etc/nginx/`

### Configuration Strategy
- **Modular Design**: Separate configuration concerns into focused files
- **Production-Ready**: Optimized for high-volume API server deployment
- **Mobile-Optimized**: Tuned for field worker mobile app usage
- **Scalable**: Supports AWS Auto Scaling Group environments

### Server Role
- **Reverse Proxy**: Front-end proxy for NestJS application
- **Load Balancer**: Distributes requests across application instances
- **Static Asset Server**: Serves client-side assets and well-known files
- **SSL Termination**: Handles HTTPS encryption (managed by AWS)

## Dependencies

### Internal Dependencies
- **conf.d/proxy.conf**: Client request body size configuration
- **conf.d/timeout.conf**: Connection and request timeout settings

### External Dependencies
- **AWS Elastic Beanstalk**: Platform deployment and management
- **NestJS Application**: Backend API server (upstream)
- **AWS Application Load Balancer**: Traffic distribution
- **AWS Auto Scaling**: Instance scaling and health management

## Core Implementation Details

### Request Processing Flow
```mermaid
graph LR
    A[Client Request] --> B[AWS ALB]
    B --> C[Nginx Proxy]
    C --> D[NestJS App]
    D --> E[MySQL/MongoDB]
    E --> D
    D --> C
    C --> B
    B --> A
```

### Configuration Hierarchy
1. **Main Nginx Config**: System-level configuration
2. **Platform Config**: AWS Elastic Beanstalk managed
3. **Custom Config**: This directory's configuration files
4. **Application Config**: NestJS application settings

### Key Configuration Values
- **Maximum Upload Size**: 100MB for document and image uploads
- **Connection Timeouts**: 60 seconds across all connection types
- **Keep-Alive**: 60 seconds for persistent connections
- **Proxy Buffering**: Optimized for API response handling

## Business Logic and Rules

### File Upload Support
- **Document Management**: Supports large document uploads for 위험성평가 (risk assessment)
- **Safety Materials**: Handles 안전교육 (safety education) content uploads
- **TBM Images**: Processes Tool Box Meeting photo uploads
- **Excel Templates**: Supports template file processing

### Mobile App Optimization
- **Field Network Conditions**: Timeout settings account for construction site connectivity
- **Battery Efficiency**: Connection keep-alive reduces mobile battery drain
- **Offline Support**: Timeout settings balance responsiveness with resilience

### High Availability
- **Health Checks**: Nginx health monitoring for load balancer
- **Graceful Degradation**: Timeout settings prevent cascade failures
- **Resource Protection**: Prevents server resource exhaustion

## Integration Points

### NestJS Application
- **Upstream Configuration**: Proxies to Node.js application server
- **API Endpoints**: Handles all REST API requests
- **WebSocket Support**: Proxies WebSocket connections for real-time features
- **File Upload Integration**: Supports multer-s3 file upload processing

### AWS Services
- **Elastic Beanstalk**: Platform deployment and configuration management
- **Application Load Balancer**: Traffic distribution and SSL termination
- **Auto Scaling**: Instance scaling based on load
- **CloudWatch**: Monitoring and logging integration

### Client Applications
- **Mobile Apps**: iOS and Android 현장통 applications
- **Web Dashboard**: Administrative web interface
- **API Clients**: Third-party integrations and internal tools

## Technical Specifications

### Performance Characteristics
- **Concurrent Connections**: Optimized for mobile app usage patterns
- **Memory Usage**: Efficient buffering and timeout management
- **CPU Usage**: Minimal overhead with optimized configuration
- **Bandwidth**: Supports large file uploads and downloads

### Security Features
- **Request Size Limits**: Prevents abuse and resource exhaustion
- **Timeout Protection**: Prevents connection holding attacks
- **Proxy Security**: Hides backend server details
- **AWS Integration**: Leverages AWS security services

### Scalability
- **Horizontal Scaling**: Supports multiple instances behind load balancer
- **Vertical Scaling**: Efficient resource usage per instance
- **Auto Scaling**: Integrates with AWS Auto Scaling Groups
- **Load Distribution**: Even request distribution across instances

## Reconstruction Guidelines

### Directory Setup
1. **Create Platform Directory**:
   ```bash
   mkdir -p .platform/nginx/conf.d
   ```

2. **Deploy Configuration Files**:
   - Place proxy.conf in conf.d/
   - Place timeout.conf in conf.d/
   - Ensure proper file permissions

3. **Validate Configuration**:
   ```bash
   nginx -t  # In deployment environment
   ```

### Configuration Testing
- **Load Testing**: Verify performance under expected load
- **File Upload Testing**: Test with maximum file sizes
- **Timeout Testing**: Verify timeout behavior
- **Mobile App Testing**: Test with mobile network conditions

### Deployment Process
1. **Version Control**: Track configuration changes
2. **Environment Testing**: Test in staging environment
3. **Gradual Rollout**: Deploy to production with monitoring
4. **Rollback Plan**: Maintain previous configuration versions

## Domain Context

### 현장통 (TongPlace) System
- **Construction Sites**: Optimized for 현장 (construction site) operations
- **Field Workers**: Supports 근로자 (worker) mobile app usage
- **Document Processing**: Handles 문서 (document) workflow systems
- **Safety Management**: Supports 안전 (safety) education and monitoring

### Business Process Support
- **Attendance System**: Optimized for 출퇴근 (attendance) mobile app
- **Document Workflow**: Supports 승인 (approval) and 문서 관리 (document management)
- **Real-time Communication**: WebSocket support for instant messaging
- **File Sharing**: Supports contractor and partner company exchanges

## Monitoring and Maintenance

### Key Metrics
- **Request Rate**: Monitor API request volume
- **Response Time**: Track proxy response times
- **Error Rate**: Monitor 4xx and 5xx errors
- **Upload Success**: Track file upload completion rates

### Health Monitoring
- **Nginx Status**: Monitor process health
- **Connection Count**: Track active connections
- **Memory Usage**: Monitor nginx memory consumption
- **CPU Usage**: Track processing overhead

### Maintenance Tasks
- **Configuration Review**: Regular assessment of settings
- **Performance Tuning**: Adjust based on usage patterns
- **Security Updates**: Apply nginx security patches
- **Capacity Planning**: Scale configuration with system growth

## Security Considerations

### Request Security
- **Size Limits**: 100MB prevents resource exhaustion attacks
- **Timeout Protection**: Prevents slowloris-style attacks
- **Proxy Headers**: Secure upstream communication
- **Access Control**: Integrated with AWS security groups

### Production Security
- **SSL/TLS**: Handled by AWS Application Load Balancer
- **Rate Limiting**: Can be configured for API protection
- **DDoS Protection**: Integrated with AWS Shield
- **Monitoring**: CloudWatch integration for security events

## Performance Optimization

### Caching Strategy
- **Static Assets**: Efficient serving of client-side files
- **API Responses**: Minimal caching for dynamic content
- **File Uploads**: Optimized buffering for large files
- **Connection Pooling**: Efficient upstream connections

### Resource Management
- **Memory Efficiency**: Optimized buffer sizes
- **Connection Limits**: Balanced for performance and stability
- **CPU Usage**: Minimal processing overhead
- **Bandwidth**: Efficient data transfer

---

**Last Updated**: 2024-07-14  
**Component Classification**: Platform Configuration (P3)  
**Domain**: Infrastructure/Web Server  
**Related Components**: `.platform/hooks/`, `src/main.ts`, `client/`