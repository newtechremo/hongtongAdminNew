# Background Jobs Domain

## Overview

The background jobs domain manages asynchronous task processing using BullMQ (Redis-based message queue system). This infrastructure handles critical business processes that need to run outside the main request-response cycle.

## Queue System Architecture

The system uses **BullMQ** with Redis for reliable job processing, featuring:
- **Automatic retries** with exponential backoff
- **Job persistence** and failure tracking
- **Monitoring dashboard** available at `/queues` (requires basic auth)
- **Scalable processing** across multiple worker instances

## Queue Processors

### 1. Payment Processor
- **Queue**: `cluster` (payment)
- **Purpose**: Handles payment processing, billing, and transaction management
- **Location**: `src/handler/scehdule-queue/payment.processor.ts`

### 2. Attendance Processor  
- **Queue**: `attendance`
- **Purpose**: Processes attendance records, approvals, and time tracking calculations
- **Location**: `src/handler/scehdule-queue/attendance.processor.ts`

### 3. FCM Processor
- **Queue**: `fcm`
- **Purpose**: Handles Firebase Cloud Messaging for push notifications
- **Location**: `src/handler/scehdule-queue/fcm.processor.ts`

### 4. Initialization Processor
- **Queue**: `initialization`
- **Purpose**: Handles TongPlace initialization, template setup, and onboarding workflows
- **Location**: `src/handler/scehdule-queue/initialization.processor.ts`

### 5. User Removal Processor
- **Queue**: `userRemove`
- **Purpose**: Handles user account cleanup, data anonymization, and cascading deletions
- **Location**: `src/handler/scehdule-queue/user-remove.processor.ts`

### 6. TongPlace State Processor
- **Queue**: `tongPlaceState`
- **Purpose**: Manages TongPlace lifecycle states and transitions
- **Location**: `src/handler/scehdule-queue/tong-place-state.processor.ts`

## Queue Configuration

All queues are configured with:
- **Max retry attempts**: 3
- **Backoff strategy**: Exponential (1s initial delay)
- **Size limit**: 100KB per job
- **Event stream**: 50,000 events retained
- **Connection**: Redis with clustering support

## Monitoring and Management

- **Dashboard**: `/queues` endpoint provides Bull Board interface
- **Authentication**: Basic auth protected
- **Metrics**: Job completion rates, failure tracking, processing times
- **Queue visibility**: Real-time monitoring of job states

## Related Documentation

Background job endpoints and management APIs will be documented here as they are exposed through the API layer.

## Technical Notes

- Queue names use prefixed patterns for organization
- All processors support dependency injection
- Error handling includes proper logging and alerting
- Jobs support both immediate and scheduled execution