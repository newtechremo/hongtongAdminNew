# Well-Known Directory (client/.well-known)

## Component Overview

**Location**: `client/.well-known/`  
**Type**: Static Configuration Directory  
**Priority**: P3 (Configuration/Utility)  
**Purpose**: Standard web directory for mobile app deep linking and domain verification

## Directory Structure

```
client/.well-known/
├── apple-app-site-association    # iOS Universal Links configuration
└── assetlinks.json               # Android App Links configuration
```

## Technical Architecture

### Web Standards Compliance
- **RFC 8615**: Well-Known Uniform Resource Identifiers (URIs)
- **Standard Path**: `/.well-known/` served at domain root
- **HTTP Access**: Publicly accessible without authentication
- **Content-Type**: Application-specific MIME types

### Mobile Deep Linking
- **Universal Links (iOS)**: Seamless app/web integration
- **App Links (Android)**: Verified deep linking
- **Domain Ownership**: Proves app ownership of domain
- **Fallback Behavior**: Web fallback when app not installed

### Deployment Integration
- **Static Serving**: Served by nginx as static files
- **AWS Hosting**: Distributed via CDN/load balancer
- **HTTPS Required**: SSL/TLS required for mobile verification
- **DNS Verification**: Domain ownership validation

## Dependencies

### Internal Dependencies
- **nginx Configuration**: Static file serving setup
- **Domain Configuration**: Proper DNS and SSL setup

### External Dependencies
- **iOS App Store**: App ID verification for Universal Links
- **Google Play Store**: Package verification for App Links
- **Mobile Operating Systems**: iOS and Android deep linking systems
- **Certificate Authorities**: SSL certificate validation

## Core Implementation Details

### apple-app-site-association
```json
{
    "applinks": {
        "details": [
            {
                "appIDs": ["6480398386.com.tongpeoples.user","7PAHZ447D3.com.tongpeoples.user"],
                "paths": ["*"]
            }
        ]
    }
}
```

**Configuration Analysis**:
- **App IDs**: Two registered iOS app identifiers
  - `6480398386.com.tongpeoples.user` - Production app
  - `7PAHZ447D3.com.tongpeoples.user` - Development/staging app
- **Paths**: `["*"]` allows all paths for deep linking
- **Team IDs**: `6480398386` and `7PAHZ447D3` are Apple Developer Team IDs

### assetlinks.json
```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": { 
    "namespace": "android_app", 
    "package_name": "com.tongpeoples.user",
    "sha256_cert_fingerprints": ["62:20:A5:77:4F:26:10:79:77:DB:87:E3:EF:D3:CD:FB:29:42:0E:25:2D:0C:A6:12:AB:50:C0:CE:E9:0E:5F:67"]
  }
},{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": { 
    "namespace": "android_app", 
    "package_name": "com.tongpeoples.user",
    "sha256_cert_fingerprints": ["FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C"]
  }
}]
```

**Configuration Analysis**:
- **Relation**: `delegate_permission/common.handle_all_urls` enables deep linking
- **Package**: `com.tongpeoples.user` - Android app package identifier
- **Certificates**: Two SHA256 fingerprints for different signing keys
  - First fingerprint: Development/debug certificate
  - Second fingerprint: Production/release certificate

## Business Logic and Rules

### Deep Linking Strategy
- **Universal Coverage**: All paths (`*`) can be deep linked
- **App Priority**: Mobile app opens when installed
- **Web Fallback**: Browser opens when app not installed
- **Seamless Experience**: No user intervention required

### Multi-Environment Support
- **Development**: Separate app IDs and certificates for testing
- **Production**: Production app IDs and release certificates
- **Staging**: Flexible configuration for staging environments

### Security Verification
- **Certificate Validation**: SHA256 fingerprints verify app authenticity
- **Domain Ownership**: Files prove domain ownership to mobile OS
- **App Store Verification**: App IDs must match published apps

## Integration Points

### Mobile Applications
- **iOS App**: Universal Links integration
  - App Bundle IDs: `com.tongpeoples.user`
  - Team IDs: `6480398386`, `7PAHZ447D3`
- **Android App**: App Links integration
  - Package Name: `com.tongpeoples.user`
  - Multiple signing certificates supported

### Web Server Integration
- **nginx Serving**: Static files served by nginx
- **HTTPS Requirement**: SSL/TLS required for mobile verification
- **Path Mapping**: `/.well-known/` path available at domain root

### API Integration
- **Deep Link Handling**: API endpoints support deep link parameters
- **Authentication**: Deep links can include authentication tokens
- **Resource Access**: Direct linking to specific resources

## Technical Specifications

### File Requirements
- **Location**: Must be at `/.well-known/` path
- **HTTP Status**: Must return 200 OK
- **Content-Type**: 
  - `apple-app-site-association`: `application/json`
  - `assetlinks.json`: `application/json`
- **Caching**: Minimal caching for frequent updates

### Mobile OS Requirements
- **iOS**: iOS 9.0+ for Universal Links
- **Android**: Android 6.0+ for App Links
- **Verification**: OS verifies files during app installation
- **Updates**: Changes require app reinstallation or cache clearing

### Network Requirements
- **HTTPS**: Required for mobile verification
- **Domain**: Must be served from app's associated domain
- **Accessibility**: Publicly accessible without authentication
- **Response Time**: Fast response for mobile OS verification

## Reconstruction Guidelines

### File Creation Process
1. **Create Directory Structure**:
   ```bash
   mkdir -p client/.well-known
   ```

2. **Create apple-app-site-association**:
   ```json
   {
       "applinks": {
           "details": [
               {
                   "appIDs": ["6480398386.com.tongpeoples.user","7PAHZ447D3.com.tongpeoples.user"],
                   "paths": ["*"]
               }
           ]
       }
   }
   ```

3. **Create assetlinks.json**:
   ```json
   [
       {
           "relation": ["delegate_permission/common.handle_all_urls"],
           "target": {
               "namespace": "android_app",
               "package_name": "com.tongpeoples.user",
               "sha256_cert_fingerprints": ["YOUR_CERT_FINGERPRINT"]
           }
       }
   ]
   ```

### Configuration Updates
- **iOS App IDs**: Update when publishing new iOS apps
- **Android Certificates**: Update when changing signing keys
- **Path Configuration**: Modify paths for specific deep link patterns
- **Multi-Environment**: Maintain separate configurations per environment

### Verification Process
1. **iOS Verification**:
   - App Store Connect app configuration
   - Associated domains capability
   - File accessibility test
   
2. **Android Verification**:
   - Google Play Console app configuration
   - Digital Asset Links verification
   - Certificate fingerprint validation

## Domain Context

### 현장통 (TongPlace) Mobile Apps
- **iOS App**: 현장통 field worker application
- **Android App**: 현장통 construction site management
- **Deep Linking**: Direct access to specific features
  - 현장 (construction site) details
  - 출퇴근 (attendance) tracking
  - 문서 (document) viewing
  - 안전교육 (safety education) content

### User Experience Enhancement
- **Seamless Navigation**: Web links open in mobile app
- **Context Preservation**: Deep links maintain user context
- **Installation Promotion**: Web fallback promotes app installation
- **Cross-Platform**: Consistent experience across iOS and Android

## Security Considerations

### Certificate Management
- **Fingerprint Security**: SHA256 certificates verify app authenticity
- **Key Rotation**: Update fingerprints when rotating signing keys
- **Multi-Certificate**: Support for development and production certificates
- **Validation**: Regular verification of certificate accuracy

### Domain Security
- **HTTPS Requirement**: Prevents man-in-the-middle attacks
- **File Integrity**: Protect files from unauthorized modification
- **Access Control**: Ensure files are publicly accessible
- **Monitoring**: Monitor for unauthorized changes

## Monitoring and Maintenance

### Verification Monitoring
- **iOS Verification**: Monitor Universal Links functionality
- **Android Verification**: Check App Links validation
- **Certificate Expiry**: Track signing certificate expiration
- **Domain Changes**: Monitor domain and SSL certificate changes

### Maintenance Tasks
- **Regular Testing**: Test deep linking functionality
- **Certificate Updates**: Update fingerprints when keys change
- **App Updates**: Coordinate with mobile app releases
- **Documentation**: Maintain configuration documentation

### Troubleshooting
- **Link Failures**: Debug deep link processing
- **Certificate Issues**: Resolve fingerprint mismatches
- **Domain Problems**: Fix domain accessibility issues
- **Cache Issues**: Clear mobile OS verification cache

## Performance Optimization

### File Serving
- **Static Optimization**: Efficient static file serving
- **CDN Integration**: Content delivery network optimization
- **Compression**: Minimal compression for small files
- **Caching**: Appropriate cache headers

### Mobile Performance
- **Fast Verification**: Quick mobile OS verification
- **Minimal Size**: Small file sizes for fast download
- **Reliability**: High availability for mobile verification
- **Global Distribution**: CDN for worldwide access

---

**Last Updated**: 2024-07-14  
**Component Classification**: Platform Configuration (P3)  
**Domain**: Mobile Integration/Deep Linking  
**Related Components**: Mobile Apps, nginx configuration, SSL certificates