# Platform Hooks: Predeploy

## Overview
This directory contains AWS Elastic Beanstalk platform hooks that execute during the predeploy phase of deployment. These hooks run after the application code is staged but before the application is started.

## Component Analysis

### Files
- `00-yarn.sh` - Main predeploy script for dependency installation and system setup

## Technical Architecture

### 00-yarn.sh Script
**Purpose**: Install application dependencies and required system libraries during AWS Elastic Beanstalk deployment

**Key Operations**:
1. **System Dependencies**: Installs native libraries for image processing and graphics
2. **Dependency Management**: Removes existing node_modules and reinstalls fresh dependencies
3. **Development Dependencies**: Installs both production and development packages
4. **Verification**: Lists installed packages for debugging

**Technical Details**:
```bash
#!/bin/bash
# install node_modules with yarn
echo "Inside about to run yarn."
yum -y install gcc gcc-c++ cairo cairomm-devel cairo-devel pango pango-devel pangomm pangomm-devel libjpeg-turbo-devel giflib-devel
rm -rf node_modules
yarn install --force --production=false;
cd node_modules
ls
cd ..
```

## Dependencies

### System Dependencies
- **Build Tools**: gcc, gcc-c++ for native module compilation
- **Graphics Libraries**: 
  - Cairo: Vector graphics library
  - Pango: Text layout and rendering
  - JPEG/GIF: Image processing libraries
- **Development Headers**: cairomm-devel, cairo-devel, pango-devel, pangomm-devel

### External Dependencies
- **AWS Elastic Beanstalk**: Platform deployment context
- **YUM Package Manager**: System package installation
- **Yarn**: Node.js package manager (installed in prebuild phase)

### Internal Dependencies
- **package.json**: Application dependency definitions
- **yarn.lock**: Dependency version lockfile
- **Node.js runtime**: Required for package installation

## Core Implementation

### Script Execution Flow
1. **System Libraries**: Install native libraries required for image processing
2. **Clean Install**: Remove existing node_modules directory
3. **Dependency Installation**: Install all dependencies including devDependencies
4. **Verification**: List installed packages for debugging purposes

### Native Library Support
The script installs several graphics and image processing libraries:
- **Cairo**: 2D graphics library with cross-platform support
- **Pango**: Text layout and rendering library
- **JPEG/GIF Support**: Image format processing capabilities
- **Build Tools**: GCC compiler suite for native module compilation

## Business Logic

### Application Support
- **Image Processing**: Supports applications requiring image manipulation
- **PDF Generation**: Enables PDF creation and processing capabilities
- **Canvas Operations**: Supports HTML5 Canvas operations on server-side
- **Font Rendering**: Provides text rendering capabilities

### Development Environment
- **Full Dependencies**: Installs both production and development packages
- **Fresh Installation**: Ensures clean dependency state for each deployment
- **Build Support**: Provides tools for compiling native Node.js modules

## Integration Points

### With AWS Elastic Beanstalk
- **Hook Lifecycle**: Part of predeploy phase in deployment pipeline
- **Application Context**: Executes in application staging directory
- **Deployment Process**: Prepares dependencies before application start

### With Application Deployment
- **Dependency Resolution**: Ensures all required packages are available
- **Native Module Support**: Enables compilation of native dependencies
- **Development Tools**: Provides full development environment for build processes

## Technical Specifications

### System Requirements
- **OS**: Amazon Linux (RPM-based)
- **Package Manager**: YUM for system packages, Yarn for Node.js packages
- **Network**: Internet connectivity for package downloads
- **Permissions**: Root/sudo access for system package installation

### Installation Configuration
- **Force Flag**: `--force` ensures fresh installation
- **Production Mode**: `--production=false` includes development dependencies
- **Clean State**: Removes existing node_modules before installation

## Reconstruction Guidelines

### Environment Setup
1. Create `.platform/hooks/predeploy/` directory
2. Add `00-yarn.sh` script with executable permissions
3. Ensure system has required compilers and libraries

### Script Modification
If modifications are needed:
1. **Package Updates**: Keep native library versions current
2. **Error Handling**: Add error checking for critical operations
3. **Logging**: Enhanced logging for troubleshooting dependency issues
4. **Performance**: Consider caching strategies for faster deployments

### Alternative Implementations
- Could use npm instead of Yarn
- Could implement selective dependency installation
- Could add dependency vulnerability checking

## Security Considerations

### Current Security Measures
- **Official Repositories**: Uses official YUM and Yarn repositories
- **Dependency Integrity**: Yarn uses lockfile for version consistency
- **Clean Installation**: Fresh node_modules prevents cached vulnerabilities

### Potential Improvements
- Add dependency vulnerability scanning
- Implement checksum verification for system packages
- Add timeout configurations for installation operations

## Performance Considerations

### Current Performance
- **Parallel Installation**: Yarn installs dependencies in parallel
- **Force Flag**: Ensures consistent state but may increase time
- **Full Dependencies**: Includes development dependencies for build tools

### Optimization Opportunities
- Implement dependency caching between deployments
- Use production-only installs for production environments
- Add progress reporting for long-running installations

## Maintenance Notes

### Regular Maintenance
- Monitor for security updates in system libraries
- Update native library versions as needed
- Review dependency list for unused packages

### Troubleshooting
- Check for native module compilation errors
- Verify system library compatibility
- Monitor disk space during installation

## Domain Context

### System Integration
- **Priority Level**: P3 (Configuration/Utility)
- **Domain**: Infrastructure/Deployment
- **Technology Stack**: AWS Elastic Beanstalk, Node.js, Native Libraries

### Business Impact
- **Application Functionality**: Enables image processing and PDF generation features
- **Development Efficiency**: Provides full development environment
- **Deployment Reliability**: Ensures consistent dependency state

## Application Use Cases

### Image Processing
- **Document Generation**: PDF creation and manipulation
- **Image Manipulation**: Resizing, conversion, and processing
- **Chart Generation**: Server-side chart and graph creation

### Development Support
- **Build Tools**: Compilation of native Node.js modules
- **Testing Environment**: Full development dependencies for testing
- **Development Tools**: Support for development and debugging tools

---

*This documentation covers the predeploy hooks component of the HongTong API deployment infrastructure. These hooks prepare the application environment with all necessary dependencies before the application starts.*