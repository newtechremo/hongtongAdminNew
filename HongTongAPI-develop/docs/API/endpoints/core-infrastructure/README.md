# Core Infrastructure Domain

## Overview

The core infrastructure domain encompasses system-level endpoints that provide essential platform functionality, health monitoring, and operational management capabilities.

## System Health & Monitoring

### Health Check Endpoints
- **Root Health Check**: Basic connectivity and system status verification
- **System Status Management**: Operational status reporting and maintenance notifications
- **Redis Connectivity**: Cache and session store health monitoring

### Operational Status Management
The system maintains operational status through:
- **Normal Operation**: System running without issues
- **Maintenance Mode**: Planned maintenance with user notifications  
- **Applying Hotfix**: Emergency fixes with system availability
- **General Announcements**: Non-critical system notifications

## Core API Endpoints

### System Root
- **Location**: `src/handler/app.controller.ts`
- **Purpose**: Basic system connectivity test
- **Endpoint**: `GET /v1/`

### Status Management
- **Location**: `src/handler/status/status.controller.ts`  
- **Purpose**: System operational status and announcements
- **Key Features**:
  - Create system status updates
  - Manage maintenance notifications
  - Handle general announcements
  - File attachment support for status updates

## Infrastructure Components

### Redis Integration
- **Connection management** for caching and session storage
- **Health monitoring** for Redis connectivity
- **Clustering support** for high availability

### Configuration Management
- **Environment-based** configuration loading
- **Service discovery** and connection management
- **Security configuration** for cross-service communication

### Logging and Monitoring
- **Structured logging** with RemoLogger integration
- **Error tracking** and alerting
- **Performance monitoring** for system metrics

## Authentication & Authorization

Infrastructure endpoints use role-based access:
- **Public endpoints**: Basic health checks
- **Admin-protected**: Status management and system configuration
- **Internal services**: Inter-service communication endpoints

## File Management Integration

Status and announcement endpoints support:
- **File uploads** for maintenance notifications
- **S3 integration** for file storage
- **Access control** for system documents

## Future Expansion Areas

This domain is designed to accommodate:
- **Metrics endpoints** for system monitoring
- **Configuration APIs** for dynamic system settings  
- **Service registry** endpoints for microservice discovery
- **System diagnostics** and troubleshooting tools

## Related Documentation

System health and infrastructure endpoints will be documented here as they are formalized for external access.

## Technical Architecture

The infrastructure layer provides:
- **Cross-cutting concerns** like logging, monitoring, caching
- **System utilities** shared across business domains
- **Operational endpoints** for platform management
- **Health monitoring** for dependent services