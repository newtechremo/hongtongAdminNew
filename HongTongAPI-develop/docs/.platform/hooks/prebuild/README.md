# Platform Hooks: Prebuild

## Overview
This directory contains AWS Elastic Beanstalk platform hooks that execute during the prebuild phase of deployment. These hooks run before the application is deployed but after the environment is created.

## Component Analysis

### Files
- `00-yarn.sh` - Main prebuild script for package management setup

## Technical Architecture

### 00-yarn.sh Script
**Purpose**: Configure package management environment and install dependencies during AWS Elastic Beanstalk deployment

**Key Operations**:
1. **GPG Key Management**: Updates RPM GPG keys for security
2. **Yarn Installation**: Installs Yarn package manager from official repository
3. **Node.js Setup**: Prepares environment for Node.js applications
4. **Dependency Installation**: Sets up directory structure for package installation

**Technical Details**:
```bash
#!/bin/bash
# GPG Key update
rpm --import /etc/pki/rpm-gpg/RPM*

# install yarn
curl --silent --location https://dl.yarnpkg.com/rpm/yarn.repo | tee /etc/yum.repos.d/yarn.repo;
yum -y install yarn;

# Prepare application directory
app="$(/opt/elasticbeanstalk/bin/get-config platformconfig -k AppStagingDir)";
cd "${app}";
mkdir "node_modules"
```

## Dependencies

### External Dependencies
- **AWS Elastic Beanstalk**: Platform configuration and deployment context
- **RPM Package Manager**: System package management
- **YUM**: Package installer for RPM-based systems
- **Yarn Official Repository**: Package manager source

### Internal Dependencies
- Uses Elastic Beanstalk's platform configuration API
- Depends on system-level package management tools
- Requires internet connectivity for package downloads

## Core Implementation

### Script Execution Flow
1. **Security Setup**: Import GPG keys for package verification
2. **Repository Configuration**: Add Yarn repository to system
3. **Package Installation**: Install Yarn package manager
4. **Environment Preparation**: Navigate to application directory and create node_modules folder

### AWS Integration
- **Platform Hook**: Executes during Elastic Beanstalk's prebuild phase
- **Configuration Access**: Uses `/opt/elasticbeanstalk/bin/get-config` to access platform settings
- **Staging Directory**: Dynamically determines application staging location

## Business Logic

### Deployment Preparation
- **Package Manager Setup**: Ensures Yarn is available for dependency installation
- **Directory Structure**: Creates necessary directories for Node.js modules
- **Security Compliance**: Validates packages through GPG key verification

### Error Handling
- Silent installation flags reduce verbose output
- Uses official repositories for security and reliability
- Bash script structure provides basic error propagation

## Integration Points

### With AWS Elastic Beanstalk
- **Hook Lifecycle**: Part of prebuild phase in deployment pipeline
- **Platform Configuration**: Integrates with EB platform configuration system
- **Staging Environment**: Operates in application staging directory

### With Application Deployment
- **Prerequisite Setup**: Prepares environment before application deployment
- **Package Management**: Enables Yarn-based dependency installation
- **Node.js Environment**: Supports Node.js application requirements

## Technical Specifications

### System Requirements
- **OS**: Amazon Linux (RPM-based)
- **Package Manager**: YUM
- **Network**: Internet connectivity for package downloads
- **Permissions**: Root/sudo access for system package installation

### Script Configuration
- **Execution Order**: 00-prefix ensures early execution
- **Shell**: Bash shell required
- **File Permissions**: Executable permissions required

## Reconstruction Guidelines

### Environment Setup
1. Create `.platform/hooks/prebuild/` directory
2. Add `00-yarn.sh` script with executable permissions
3. Ensure script follows AWS Elastic Beanstalk hook conventions

### Script Modification
If modifications are needed:
1. **Maintain Order**: Keep 00-prefix for execution priority
2. **Error Handling**: Add appropriate error checking
3. **Logging**: Consider adding logging for troubleshooting
4. **Testing**: Test in staging environment before production

### Alternative Implementations
- Could use npm instead of Yarn
- Could include additional Node.js version management
- Could add application-specific prebuild steps

## Security Considerations

### Current Security Measures
- **GPG Key Validation**: Imports and validates package signatures
- **Official Repositories**: Uses official Yarn repository
- **Secure Transport**: HTTPS for all downloads

### Potential Improvements
- Add checksum verification for downloaded packages
- Implement retry logic for network failures
- Add timeout configurations for download operations

## Performance Considerations

### Current Performance
- **Silent Installation**: Reduces output overhead
- **Minimal Dependencies**: Only installs essential packages
- **Efficient Ordering**: 00-prefix ensures early execution

### Optimization Opportunities
- Cache package installations across deployments
- Implement parallel download strategies
- Add conditional installation based on existing packages

## Maintenance Notes

### Regular Maintenance
- Monitor Yarn repository updates
- Update GPG keys as needed
- Review AWS Elastic Beanstalk best practices

### Troubleshooting
- Check network connectivity for package downloads
- Verify GPG key validity
- Ensure proper file permissions on script

## Domain Context

### System Integration
- **Priority Level**: P3 (Configuration/Utility)
- **Domain**: Infrastructure/Deployment
- **Technology Stack**: AWS Elastic Beanstalk, Yarn, Node.js

### Business Impact
- **Deployment Reliability**: Ensures consistent package management setup
- **Development Efficiency**: Standardizes build environment
- **Operational Stability**: Reduces deployment failures from missing dependencies

---

*This documentation covers the prebuild hooks component of the HongTong API deployment infrastructure. For related deployment configurations, see the broader platform documentation.*