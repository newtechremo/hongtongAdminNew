# .ebextensions - AWS Elastic Beanstalk Configuration

## Component Overview
The `.ebextensions` folder contains AWS Elastic Beanstalk configuration files that customize the deployment environment for the HongTong API server. These configurations are executed during the deployment process to ensure proper server setup and environment configuration.

## Purpose
- Configure AWS Elastic Beanstalk deployment environment
- Set up server timezone and load balancer settings
- Install and configure Yarn package manager
- Customize the application build and start process

## Technical Architecture

### Configuration Files Structure
```
.ebextensions/
├── 00-set-timezone.config      # Timezone and load balancer configuration
├── 01-yarn.config              # Yarn package manager setup
└── 02-custom-start-command.config  # Custom installation commands
```

### File Execution Order
Files are executed in alphabetical order (00 → 01 → 02), ensuring proper dependency resolution.

## Core Implementation Details

### 1. Timezone Configuration (00-set-timezone.config)
```yaml
option_settings:
  aws:elasticbeanstalk:application:environment:
    TZ: UTC
  aws:elbv2:loadbalancer:
    IdleTimeout: 60
```

**Purpose:**
- Sets application timezone to UTC for consistent time handling
- Configures load balancer idle timeout to 60 seconds

**Business Impact:**
- Ensures consistent timestamp handling across all attendance records
- Prevents connection timeout issues during file uploads and processing

### 2. Yarn Package Manager Setup (01-yarn.config)
```yaml
commands:
  01_install_yarn:
    command: npm install -g yarn

option_settings:
  - option_name: NPM_USE_YARN
    value: true
```

**Purpose:**
- Installs Yarn globally on the deployment server
- Configures Elastic Beanstalk to use Yarn instead of npm

**Technical Benefits:**
- Faster dependency installation due to Yarn's parallel processing
- Consistent lockfile-based dependency resolution
- Better caching mechanisms

### 3. Custom Installation Process (02-custom-start-command.config)
```yaml
container_commands:
  01_install_yarn:
    command: npm install -g yarn
  02_custom_install_command:
    command: yarn install --force --production=false
```

**Purpose:**
- Ensures Yarn is available during container setup
- Installs all dependencies including devDependencies
- Uses `--force` flag to override potential conflicts

**Configuration Details:**
- `--production=false`: Includes development dependencies needed for build process
- `--force`: Bypasses cache and dependency conflicts
- Executed after application code is deployed

## Dependencies

### Internal Dependencies
- Requires `package.json` and `yarn.lock` files in project root
- Depends on Node.js runtime being available in Elastic Beanstalk environment

### External Dependencies
- **AWS Elastic Beanstalk**: Platform service for deployment
- **AWS ELB v2**: Load balancer for traffic distribution
- **Yarn Package Manager**: Alternative to npm for dependency management

## Integration Points

### 1. Deployment Pipeline Integration
- Configurations are automatically applied during EB deployment
- Works with AWS CodeBuild and CodePipeline
- Integrated with buildspec.yml for complete CI/CD process

### 2. Application Runtime Integration
- Timezone setting affects all Date/Time operations in the application
- Load balancer timeout works with NestJS application timeout settings
- Yarn-installed dependencies are used by the running application

### 3. Monitoring Integration
- Load balancer metrics are available in CloudWatch
- Application logs include timezone-aware timestamps
- Deployment success/failure is tracked in EB events

## Technical Specifications

### Environment Variables Set
- `TZ=UTC`: System timezone
- `NPM_USE_YARN=true`: Package manager preference

### Load Balancer Configuration
- **IdleTimeout**: 60 seconds
- **Target**: Application Load Balancer (ALB)
- **Protocol**: HTTP/HTTPS

### Installation Commands
- **Global Yarn Install**: `npm install -g yarn`
- **Dependency Installation**: `yarn install --force --production=false`
- **Execution Context**: Container commands (after code deployment)

## Business Logic and Rules

### 1. Timezone Standardization
- All server operations use UTC timezone
- Ensures consistent attendance tracking across different regions
- Prevents timezone-related bugs in shift calculations

### 2. Dependency Management
- Development dependencies are installed in production for build process
- Yarn's deterministic resolution ensures consistent builds
- Force flag prevents deployment failures due to minor conflicts

### 3. Performance Optimization
- 60-second idle timeout balances resource usage and user experience
- Yarn's parallel installation reduces deployment time
- Proper package manager selection improves build reliability

## Reconstruction Guidelines

### File Structure Recreation
1. **Create .ebextensions directory** in project root
2. **Name files with numeric prefixes** (00-, 01-, 02-)
3. **Use .config extension** for all configuration files
4. **Follow YAML format** for all configuration content

### Configuration Recreation
```yaml
# 00-set-timezone.config
option_settings:
  aws:elasticbeanstalk:application:environment:
    TZ: UTC
  aws:elbv2:loadbalancer:
    IdleTimeout: 60

# 01-yarn.config  
commands:
  01_install_yarn:
    command: npm install -g yarn
option_settings:
  - option_name: NPM_USE_YARN
    value: true

# 02-custom-start-command.config
container_commands:
  01_install_yarn:
    command: npm install -g yarn
  02_custom_install_command:
    command: yarn install --force --production=false
```

### Deployment Verification
- Verify timezone is set correctly: `date` command in EC2 instance
- Check Yarn installation: `yarn --version`
- Confirm dependencies are installed: `ls node_modules/`
- Monitor load balancer metrics in CloudWatch

### Troubleshooting
- **Yarn installation fails**: Check npm version and node version compatibility
- **Dependency conflicts**: Review --force flag usage and lockfile integrity
- **Timezone issues**: Verify TZ environment variable in application logs
- **Load balancer timeout**: Monitor connection patterns and adjust if needed

## Related Components
- **buildspec.yml**: AWS CodeBuild configuration
- **package.json**: Node.js package configuration
- **yarn.lock**: Dependency lock file
- **src/main.ts**: Application entry point with timezone-aware logging

## Security Considerations
- No sensitive information is stored in configuration files
- Uses AWS IAM roles for deployment permissions
- Load balancer timeout prevents resource exhaustion attacks
- Yarn installation from official npm registry only

## Performance Impact
- **Deployment Time**: Yarn reduces installation time by ~30%
- **Runtime Memory**: No additional memory overhead
- **Network**: Load balancer idle timeout optimizes connection reuse
- **Build Time**: Development dependencies enable faster builds

---

*This documentation covers the AWS Elastic Beanstalk configuration for the HongTong API deployment. These configurations are critical for proper server setup and should be maintained carefully during deployment process changes.*