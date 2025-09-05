# Nginx Configuration Directory (.platform/nginx/conf.d)

## Component Overview

**Location**: `.platform/nginx/conf.d/`  
**Type**: Configuration Directory  
**Priority**: P3 (Configuration/Utility)  
**Purpose**: Nginx server configuration fragments for AWS Elastic Beanstalk deployment

## Directory Structure

```
.platform/nginx/conf.d/
├── proxy.conf          # Client request size limits
└── timeout.conf         # Connection and request timeout settings
```

## Technical Architecture

### Configuration Pattern
- **AWS Elastic Beanstalk Integration**: Deployed as part of `.platform/` directory structure
- **Nginx Configuration Loading**: Files automatically included in main nginx configuration
- **Modular Configuration**: Split into logical configuration fragments
- **Production-Ready Settings**: Optimized for high-volume API server deployment

### File Organization
- `proxy.conf` - Client request handling configuration
- `timeout.conf` - Connection timeout and keep-alive settings

## Dependencies

### Internal Dependencies
- None (standalone configuration files)

### External Dependencies
- **AWS Elastic Beanstalk**: Platform-specific deployment structure
- **Nginx**: Web server configuration system
- **Operating System**: Linux-based Elastic Beanstalk environment

## Core Implementation Details

### proxy.conf Configuration
```nginx
client_max_body_size 100M;
```

**Purpose**: Sets maximum allowed size for client request bodies
**Rationale**: Supports large file uploads (documents, images, Excel files)
**Business Context**: 현장통 system handles document uploads, TBM images, Excel templates

### timeout.conf Configuration
```nginx
client_header_timeout 60;
client_body_timeout 60;
send_timeout 60;
keepalive_timeout 60;
proxy_connect_timeout 60;
proxy_send_timeout 60;
proxy_read_timeout 60;
fastcgi_send_timeout 60;
fastcgi_read_timeout 60;
```

**Purpose**: Comprehensive timeout configuration for all connection types
**Rationale**: Prevents connection hanging, optimizes resource usage
**Business Context**: Mobile app connections, API stability for field workers

## Business Logic and Rules

### File Upload Requirements
- **Maximum Upload Size**: 100MB per request
- **Use Cases**: 
  - Document uploads (PDFs, images)
  - Excel template processing
  - TBM (Tool Box Meeting) images
  - Safety education materials

### Timeout Strategy
- **Uniform Timeout**: 60 seconds across all connection types
- **Mobile-Optimized**: Accounts for field network conditions
- **Resource Protection**: Prevents server resource exhaustion

## Integration Points

### AWS Elastic Beanstalk
- **Deployment Path**: `.platform/nginx/conf.d/` → `/etc/nginx/conf.d/`
- **Loading Order**: Included in main nginx configuration
- **Environment Support**: Development, staging, production environments

### NestJS Application
- **File Upload Integration**: Supports multer-s3 file uploads
- **API Endpoints**: Handles large payloads from document management
- **WebSocket Support**: Timeout settings affect Socket.IO connections

## Technical Specifications

### File Size Limits
- **Request Body**: 100MB maximum
- **Memory Usage**: Configured for temporary file storage
- **Upload Types**: Multipart form data, JSON payloads, binary files

### Connection Management
- **Keep-Alive**: 60 seconds for persistent connections
- **Client Timeouts**: 60 seconds for headers and body
- **Proxy Timeouts**: 60 seconds for upstream connections
- **FastCGI Timeouts**: 60 seconds for CGI processes

### Performance Characteristics
- **Concurrent Connections**: Optimized for mobile app usage
- **Memory Efficient**: Timeout settings prevent resource leaks
- **Scalable**: Supports AWS Auto Scaling Group scaling

## Reconstruction Guidelines

### File Creation Process
1. **Create Directory Structure**:
   ```bash
   mkdir -p .platform/nginx/conf.d
   ```

2. **Create proxy.conf**:
   ```nginx
   client_max_body_size 100M;
   ```

3. **Create timeout.conf**:
   ```nginx
   client_header_timeout 60;
   client_body_timeout 60;
   send_timeout 60;
   keepalive_timeout 60;
   proxy_connect_timeout 60;
   proxy_send_timeout 60;
   proxy_read_timeout 60;
   fastcgi_send_timeout 60;
   fastcgi_read_timeout 60;
   ```

### Configuration Validation
- **Syntax Check**: `nginx -t` in deployment environment
- **Load Testing**: Verify timeout settings under load
- **File Upload Testing**: Test with maximum file sizes

### Deployment Considerations
- **Environment Variables**: No dynamic configuration required
- **Rollback Strategy**: Version control for configuration changes
- **Monitoring**: Monitor timeout and upload metrics

## Domain Context

### 현장통 (TongPlace) System Integration
- **Document Management**: Supports large document uploads for 위험성평가 (risk assessment)
- **Safety Education**: Handles 안전교육 (safety education) material uploads
- **Attendance System**: Optimized for mobile 출퇴근 (attendance) app usage
- **File Sharing**: Supports contractor and partner company file exchanges

### Business Process Support
- **Field Operations**: Timeout settings account for construction site network conditions
- **Document Workflow**: Upload limits support complete document processing workflows
- **Mobile App Performance**: Connection settings optimized for field worker usage patterns

## Security Considerations

### File Upload Security
- **Size Limits**: 100MB prevents abuse and resource exhaustion
- **Timeout Protection**: Prevents slowloris-style attacks
- **Resource Management**: Prevents memory and connection exhaustion

### Connection Security
- **Timeout Settings**: Prevent connection holding attacks
- **Resource Limits**: Balanced security and usability
- **AWS Integration**: Leverages AWS security features

## Monitoring and Maintenance

### Key Metrics
- **Upload Success Rate**: Monitor file upload completion
- **Timeout Frequency**: Track connection timeout occurrences
- **Resource Usage**: Monitor memory and connection pool usage

### Maintenance Tasks
- **Regular Review**: Assess timeout settings effectiveness
- **Performance Tuning**: Adjust based on usage patterns
- **Capacity Planning**: Scale settings with system growth

---

**Last Updated**: 2024-07-14  
**Component Classification**: Platform Configuration (P3)  
**Domain**: Infrastructure/Deployment  
**Related Components**: `.platform/nginx/`, `src/aws/multerStorageService/`