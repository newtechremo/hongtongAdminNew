# Client Static Files Documentation

## Overview
The `client` directory contains static files and client-side resources for the HongTong (현장통) construction site management system. This directory serves as the static content repository for payment integration, legal documents, and API documentation.

## Purpose
This folder provides essential static resources for:
- Payment processing integration with Toss Payments
- Legal compliance documents (privacy policy, terms of service)
- API documentation and client mapping
- ERD visualization assets

## Technical Architecture

### Directory Structure
```
client/
├── APIAndClientMap.md          # API endpoint mapping documentation
├── api-map.svg                 # API visualization diagram
├── checkout.html               # Toss Payments checkout page
├── fail.html                   # Payment failure page
├── images/                     # Static image assets
│   └── user-state.png         # User state diagram
├── personal-information-policy.html  # Privacy policy (Korean)
├── success.html                # Payment success page
└── terms-of-service.html       # Terms of service (Korean)
```

### File Analysis

#### Payment Integration Files
- **checkout.html** (Priority: P1)
  - Toss Payments widget integration
  - Test client key: `test_ck_pP2YxJ4K879WDBJ7GexvVRGZwXLO`
  - Features: Coupon system, payment methods, agreement UI
  - API endpoints: `/v1/payments/test/orderId`, `/v1/payments/confirm`

- **success.html** (Priority: P1)
  - Payment success handler
  - Validates payment parameters (paymentKey, orderId, amount)
  - Confirms payment with backend API
  - Displays transaction details

- **fail.html** (Priority: P1)
  - Payment failure handler
  - Displays error codes and messages
  - Simple error reporting interface

#### Legal Documents
- **personal-information-policy.html** (Priority: P2)
  - Korean privacy policy (개인정보수집이용및제공동의서)
  - Company: ㈜통하는사람들 (TongHaSaramDeul Co., Ltd.)
  - Service: 현장통 2.0 (HongTong 2.0)
  - Comprehensive data collection and usage terms

- **terms-of-service.html** (Priority: P2)
  - Korean terms of service (현장통2.0 이용약관)
  - Service usage conditions and user obligations

#### Documentation Assets
- **APIAndClientMap.md** (Priority: P3)
  - API endpoint mapping to client components
  - Platform-specific usage (app vs web)
  - Client component folder mapping

- **api-map.svg** (Priority: P3)
  - Visual API structure diagram
  - Generated ERD visualization

- **images/user-state.png** (Priority: P3)
  - User state diagram visualization
  - Reference image for system documentation

## Dependencies

### External Dependencies
- **Toss Payments SDK**: `https://js.tosspayments.com/v1/payment-widget`
- **Modern Web Browser**: HTML5, ES6+ JavaScript support

### Internal Dependencies
- **Payment API**: `/v1/payments/*` endpoints
- **NestJS Backend**: API integration
- **Static File Serving**: Express.js static middleware

## Core Implementation Details

### Payment Flow
1. **Checkout Process**: User initiates payment via checkout.html
2. **Order Creation**: Backend creates order ID via `/v1/payments/test/orderId`
3. **Payment Widget**: Toss Payments widget processes payment
4. **Success/Failure**: Redirects to success.html or fail.html
5. **Confirmation**: Backend confirms payment via `/v1/payments/confirm`

### Security Features
- **Test Environment**: Using test client key for development
- **Parameter Validation**: Success page validates payment parameters
- **Error Handling**: Comprehensive error reporting on failure

### Internationalization
- **Korean Language**: All legal documents in Korean
- **User-Friendly Interface**: Korean labels and descriptions
- **Cultural Compliance**: Follows Korean privacy and payment regulations

## Business Logic and Rules

### Payment Processing Rules
- Coupon system with 5,000 KRW discount
- Base amount: 7,000 KRW
- Customer information validation required
- Payment method flexibility (card, bank transfer, etc.)

### Legal Compliance
- **Personal Information Protection**: GDPR-style Korean privacy law compliance
- **Data Retention**: Specific retention periods for different data types
- **Third-Party Sharing**: Explicit consent for data sharing with partners
- **User Rights**: Data access, modification, and deletion rights

### Service Integration
- **Multi-Platform Support**: Mobile app and web interface
- **API Mapping**: Detailed endpoint-to-component mapping
- **Version Control**: Integrated with main application versioning

## Integration Points

### Backend Integration
- **Payment Service**: `/src/handler/payments/` module
- **Static File Serving**: Express.js static middleware
- **API Endpoints**: RESTful payment and user management APIs

### Frontend Integration
- **Mobile App**: React Native components reference these files
- **Web Client**: Direct HTML file serving
- **Payment Widget**: Toss Payments JavaScript SDK integration

### External Service Integration
- **Toss Payments**: Payment processing service
- **AWS S3**: Static file storage (if deployed)
- **CDN**: Content delivery network for assets

## Technical Specifications

### File Formats
- **HTML**: Standard HTML5 with embedded CSS and JavaScript
- **SVG**: Scalable vector graphics for diagrams
- **PNG**: Raster images for screenshots and diagrams
- **Markdown**: Documentation format

### Browser Compatibility
- **Modern Browsers**: Chrome, Firefox, Safari, Edge
- **Mobile Browsers**: iOS Safari, Android Chrome
- **JavaScript**: ES6+ features used

### Performance Considerations
- **Static Files**: Minimal server processing required
- **CDN Friendly**: All files suitable for CDN distribution
- **Lightweight**: Optimized for fast loading

## Reconstruction Guidelines

### Development Environment Setup
1. Ensure static file serving is configured in main application
2. Configure payment test keys for development
3. Set up proper CORS policies for payment widget
4. Implement SSL/TLS for payment security

### Production Deployment
1. Replace test payment keys with production keys
2. Configure domain whitelist for payment widget
3. Set up proper CSP headers for security
4. Implement file compression and caching

### Maintenance Procedures
1. **Legal Document Updates**: Coordinate with legal team for policy changes
2. **Payment Integration**: Monitor Toss Payments API changes
3. **Security Updates**: Regularly update payment widget versions
4. **Documentation Sync**: Keep API mapping current with backend changes

### Testing Requirements
1. **Payment Flow Testing**: End-to-end payment process validation
2. **Legal Document Review**: Ensure compliance with current regulations
3. **Cross-Browser Testing**: Verify compatibility across platforms
4. **Security Testing**: Validate payment parameter handling

## Configuration Requirements

### Environment Variables
- Payment service URLs
- Client keys (test/production)
- API base URLs
- CORS origins

### Security Configuration
- CSP headers for payment widget
- HTTPS enforcement
- Parameter validation
- Error handling policies

## Monitoring and Logging

### Payment Monitoring
- Track payment success/failure rates
- Monitor widget load times
- Log security events

### Legal Compliance Monitoring
- Track policy acceptance rates
- Monitor data access requests
- Log consent management events

This documentation provides a comprehensive overview of the client static files, focusing on their role in payment processing, legal compliance, and system integration within the HongTong construction management platform.