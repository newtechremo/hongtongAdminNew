/**
 * System Configuration for HyeonJangTong API Documentation Synchronization
 * 
 * This comprehensive configuration system manages all settings for the automated
 * documentation synchronization pipeline, including environment-specific configurations,
 * Korean construction industry settings, and deployment parameters.
 * 
 * @version 1.0.0
 * @author HyeonJangTong Documentation Team
 */

import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// ==========================================
// Configuration Interfaces
// ==========================================

export interface SystemConfiguration {
  environment: Environment;
  orchestrator: OrchestratorConfiguration;
  changeDetection: ChangeDetectionConfiguration;
  koreanAI: KoreanAIConfiguration;
  documentation: DocumentationConfiguration;
  quality: QualityConfiguration;
  cicd: CICDConfiguration;
  developerTools: DeveloperToolsConfiguration;
  deployment: DeploymentConfiguration;
  monitoring: MonitoringConfiguration;
  security: SecurityConfiguration;
  performance: PerformanceConfiguration;
  korean: KoreanConfiguration;
}

export interface OrchestratorConfiguration {
  enabled: boolean;
  realtimeMonitoring: boolean;
  autoExecution: boolean;
  executionTimeout: number;
  maxConcurrentExecutions: number;
  retryConfiguration: RetryConfiguration;
  healthCheck: HealthCheckConfiguration;
  logging: LoggingConfiguration;
}

export interface ChangeDetectionConfiguration {
  enabled: boolean;
  realtimeWatching: boolean;
  debounceDelay: number;
  includePaths: string[];
  excludePaths: string[];
  filePatterns: FilePatternConfiguration;
  snapshotStorage: SnapshotStorageConfiguration;
  advancedAnalysis: AdvancedAnalysisConfiguration;
}

export interface KoreanAIConfiguration {
  enabled: boolean;
  openaiApiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
  terminologyDatabase: TerminologyDatabaseConfiguration;
  regulatoryDatabase: RegulatoryDatabaseConfiguration;
  culturalContext: CulturalContextConfiguration;
  businessIntelligence: BusinessIntelligenceConfiguration;
}

export interface DocumentationConfiguration {
  enabled: boolean;
  templatesPath: string;
  outputPath: string;
  formats: DocumentationFormat[];
  qualityThresholds: QualityThresholdConfiguration;
  codeExamples: CodeExampleConfiguration;
  multilingual: MultilingualConfiguration;
  customization: CustomizationConfiguration;
}

export interface QualityConfiguration {
  enabled: boolean;
  worldClassThreshold: number;
  qualityGates: QualityGateConfiguration[];
  testingConfiguration: TestingConfiguration;
  metricsCollection: MetricsCollectionConfiguration;
  benchmarking: BenchmarkingConfiguration;
}

export interface CICDConfiguration {
  enabled: boolean;
  gitIntegration: GitIntegrationConfiguration;
  preCommitHooks: boolean;
  postCommitHooks: boolean;
  webhookConfiguration: WebhookConfiguration;
  pipelineConfiguration: PipelineConfiguration;
  environmentMapping: EnvironmentMappingConfiguration;
}

export interface DeveloperToolsConfiguration {
  enabled: boolean;
  typeScriptSDK: TypeScriptSDKConfiguration;
  postmanCollection: PostmanConfiguration;
  openAPISpec: OpenAPIConfiguration;
  developerPortal: DeveloperPortalConfiguration;
  additionalTools: AdditionalToolConfiguration[];
  autoDeployment: boolean;
}

export interface DeploymentConfiguration {
  environments: EnvironmentConfiguration[];
  deploymentStrategies: DeploymentStrategyConfiguration;
  rollbackConfiguration: RollbackConfiguration;
  healthChecks: DeploymentHealthCheckConfiguration;
  notifications: NotificationConfiguration;
}

export interface MonitoringConfiguration {
  enabled: boolean;
  metricsCollection: boolean;
  alerting: AlertingConfiguration;
  dashboard: DashboardConfiguration;
  logging: MonitoringLoggingConfiguration;
  performance: PerformanceMonitoringConfiguration;
}

export interface SecurityConfiguration {
  authentication: AuthenticationConfiguration;
  authorization: AuthorizationConfiguration;
  encryption: EncryptionConfiguration;
  accessControl: AccessControlConfiguration;
  auditLogging: AuditLoggingConfiguration;
}

export interface KoreanConfiguration {
  language: LanguageConfiguration;
  constructionIndustry: ConstructionIndustryConfiguration;
  cultural: CulturalConfiguration;
  regulatory: RegulatoryConfiguration;
  terminology: TerminologyConfiguration;
  localization: LocalizationConfiguration;
}

// ==========================================
// System Configuration Factory
// ==========================================

export class SystemConfigurationFactory {
  private static instance: SystemConfiguration | null = null;

  /**
   * Get the singleton system configuration
   */
  static getConfiguration(): SystemConfiguration {
    if (!this.instance) {
      this.instance = this.loadConfiguration();
    }
    return this.instance;
  }

  /**
   * Load configuration from environment and files
   */
  private static loadConfiguration(): SystemConfiguration {
    const environment = this.determineEnvironment();
    
    console.log(`🔧 Loading system configuration for environment: ${environment}`);

    const baseConfig = this.loadBaseConfiguration(environment);
    const envSpecificConfig = this.loadEnvironmentSpecificConfiguration(environment);
    const secretsConfig = this.loadSecretsConfiguration(environment);
    
    const configuration = this.mergeConfigurations(baseConfig, envSpecificConfig, secretsConfig);
    
    this.validateConfiguration(configuration);
    
    console.log('✅ System configuration loaded and validated');
    
    return configuration;
  }

  /**
   * Determine current environment
   */
  private static determineEnvironment(): Environment {
    const nodeEnv = process.env.NODE_ENV?.toLowerCase();
    
    switch (nodeEnv) {
      case 'production':
        return Environment.PRODUCTION;
      case 'staging':
        return Environment.STAGING;
      case 'development':
        return Environment.DEVELOPMENT;
      case 'test':
        return Environment.TEST;
      case 'local':
        return Environment.LOCAL;
      default:
        console.warn(`⚠️ Unknown NODE_ENV: ${nodeEnv}, defaulting to development`);
        return Environment.DEVELOPMENT;
    }
  }

  /**
   * Load base configuration
   */
  private static loadBaseConfiguration(environment: Environment): Partial<SystemConfiguration> {
    return {
      environment,
      orchestrator: {
        enabled: true,
        realtimeMonitoring: true,
        autoExecution: environment !== Environment.PRODUCTION, // Manual approval for production
        executionTimeout: 3600000, // 1 hour
        maxConcurrentExecutions: environment === Environment.PRODUCTION ? 1 : 3,
        retryConfiguration: {
          maxRetries: 3,
          backoffStrategy: 'exponential',
          baseDelay: 1000
        },
        healthCheck: {
          enabled: true,
          interval: 60000,
          timeout: 30000
        },
        logging: {
          level: environment === Environment.PRODUCTION ? 'info' : 'debug',
          console: true,
          file: true,
          structured: true
        }
      },
      changeDetection: {
        enabled: true,
        realtimeWatching: true,
        debounceDelay: 500,
        includePaths: ['src/**/*.controller.ts', 'src/**/*.dto.ts', 'src/**/*.service.ts'],
        excludePaths: ['node_modules/**', 'dist/**', 'coverage/**'],
        filePatterns: {
          controllers: '**/*.controller.ts',
          dtos: '**/*.dto.ts',
          services: '**/*.service.ts',
          guards: '**/*.guard.ts',
          entities: '**/*.entity.ts'
        },
        snapshotStorage: {
          path: './sync-automation/snapshots',
          retentionDays: 30,
          compressionEnabled: true
        },
        advancedAnalysis: {
          typeScriptAnalysis: true,
          dependencyTracking: true,
          businessImpactAssessment: true
        }
      },
      koreanAI: {
        enabled: true,
        openaiApiKey: process.env.OPENAI_API_KEY || '',
        model: 'gpt-4',
        temperature: 0.3,
        maxTokens: 4096,
        terminologyDatabase: {
          path: './sync-automation/data/korean-construction-terminology.json',
          autoUpdate: true,
          validationEnabled: true
        },
        regulatoryDatabase: {
          path: './sync-automation/data/korean-construction-regulations.json',
          updateFrequency: 'monthly',
          complianceChecking: true
        },
        culturalContext: {
          enabled: true,
          businessEtiquetteRules: true,
          communicationPatterns: true,
          hierarchicalConsiderations: true
        },
        businessIntelligence: {
          workflowAnalysis: true,
          stakeholderMapping: true,
          processOptimization: true
        }
      },
      documentation: {
        enabled: true,
        templatesPath: './sync-automation/templates',
        outputPath: './docs/API/generated',
        formats: [DocumentationFormat.MARKDOWN, DocumentationFormat.HTML, DocumentationFormat.PDF],
        qualityThresholds: {
          technicalAccuracy: 95,
          koreanContentQuality: 90,
          exampleVerification: 95,
          developerExperience: 85,
          completeness: 90
        },
        codeExamples: {
          languages: ['typescript', 'javascript', 'python', 'curl'],
          testableExamples: true,
          koreanComments: true,
          businessScenarios: true
        },
        multilingual: {
          enabled: true,
          primaryLanguage: 'korean',
          secondaryLanguage: 'english',
          translationQuality: 'professional'
        },
        customization: {
          branding: true,
          styling: true,
          customSections: true,
          koreanTemplates: true
        }
      },
      quality: {
        enabled: true,
        worldClassThreshold: 95,
        qualityGates: [
          {
            name: 'Technical Accuracy',
            threshold: 95,
            blocking: true,
            checks: ['endpoint-validation', 'schema-verification', 'example-testing']
          },
          {
            name: 'Korean Content Quality',
            threshold: 90,
            blocking: true,
            checks: ['grammar-check', 'terminology-validation', 'cultural-appropriateness']
          },
          {
            name: 'Developer Experience',
            threshold: 85,
            blocking: false,
            checks: ['integration-time', 'clarity-assessment', 'completeness-check']
          }
        ],
        testingConfiguration: {
          unitTesting: true,
          integrationTesting: true,
          e2eTesting: environment !== Environment.LOCAL,
          performanceTesting: environment === Environment.PRODUCTION,
          koreanContentTesting: true
        },
        metricsCollection: {
          enabled: true,
          realtime: true,
          historical: true,
          benchmarking: true
        },
        benchmarking: {
          enabled: true,
          industryStandards: true,
          competitorComparison: false, // Disabled for privacy
          internalBenchmarks: true
        }
      }
    };
  }

  /**
   * Load environment-specific configuration
   */
  private static loadEnvironmentSpecificConfiguration(environment: Environment): Partial<SystemConfiguration> {
    const configPath = path.join(__dirname, `./environments/${environment.toLowerCase()}.json`);
    
    if (fs.existsSync(configPath)) {
      try {
        const envConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        console.log(`📄 Loaded environment-specific configuration: ${configPath}`);
        return envConfig;
      } catch (error) {
        console.warn(`⚠️ Failed to load environment config from ${configPath}:`, error.message);
      }
    }
    
    return {};
  }

  /**
   * Load secrets configuration
   */
  private static loadSecretsConfiguration(environment: Environment): Partial<SystemConfiguration> {
    return {
      security: {
        authentication: {
          jwtSecret: process.env.JWT_SECRET || 'default-jwt-secret-change-in-production',
          tokenExpiry: '24h'
        },
        encryption: {
          algorithm: 'aes-256-gcm',
          keyDerivation: 'pbkdf2',
          iterations: 100000
        }
      },
      deployment: {
        environments: [
          {
            name: 'development',
            baseUrl: process.env.DEV_BASE_URL || 'https://dev-api.hongtong.co.kr',
            credentials: {
              apiKey: process.env.DEV_API_KEY,
              secretKey: process.env.DEV_SECRET_KEY
            }
          },
          {
            name: 'staging',
            baseUrl: process.env.STAGING_BASE_URL || 'https://staging-api.hongtong.co.kr',
            credentials: {
              apiKey: process.env.STAGING_API_KEY,
              secretKey: process.env.STAGING_SECRET_KEY
            }
          },
          {
            name: 'production',
            baseUrl: process.env.PROD_BASE_URL || 'https://api.hongtong.co.kr',
            credentials: {
              apiKey: process.env.PROD_API_KEY,
              secretKey: process.env.PROD_SECRET_KEY
            }
          }
        ]
      },
      developerTools: {
        typeScriptSDK: {
          npmRegistry: process.env.NPM_REGISTRY || 'https://registry.npmjs.org',
          publishToken: process.env.NPM_PUBLISH_TOKEN
        },
        postmanCollection: {
          apiKey: process.env.POSTMAN_API_KEY,
          workspaceId: process.env.POSTMAN_WORKSPACE_ID
        }
      }
    };
  }

  /**
   * Merge multiple configuration objects
   */
  private static mergeConfigurations(...configs: Partial<SystemConfiguration>[]): SystemConfiguration {
    const merged = {} as SystemConfiguration;
    
    for (const config of configs) {
      this.deepMerge(merged, config);
    }
    
    return merged;
  }

  /**
   * Deep merge configuration objects
   */
  private static deepMerge(target: any, source: any): void {
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        this.deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }

  /**
   * Validate configuration completeness and correctness
   */
  private static validateConfiguration(config: SystemConfiguration): void {
    const errors: string[] = [];
    
    // Validate critical settings
    if (!config.koreanAI?.openaiApiKey) {
      errors.push('OpenAI API key is required for Korean AI functionality');
    }
    
    if (!config.documentation?.templatesPath || !fs.existsSync(config.documentation.templatesPath)) {
      errors.push('Documentation templates path does not exist');
    }
    
    if (config.quality?.worldClassThreshold < 80 || config.quality?.worldClassThreshold > 100) {
      errors.push('World class threshold must be between 80 and 100');
    }
    
    if (config.environment === Environment.PRODUCTION) {
      if (!config.security?.authentication?.jwtSecret || config.security.authentication.jwtSecret.includes('default')) {
        errors.push('Production environment requires proper JWT secret');
      }
      
      if (!config.deployment?.environments?.find(env => env.name === 'production')?.credentials?.apiKey) {
        errors.push('Production environment requires API credentials');
      }
    }
    
    if (errors.length > 0) {
      console.error('❌ Configuration validation failed:');
      errors.forEach(error => console.error(`  - ${error}`));
      throw new Error(`Configuration validation failed: ${errors.join(', ')}`);
    }
    
    console.log('✅ Configuration validation passed');
  }

  /**
   * Reload configuration (for hot reloading)
   */
  static reloadConfiguration(): SystemConfiguration {
    this.instance = null;
    return this.getConfiguration();
  }

  /**
   * Save current configuration to file
   */
  static saveConfiguration(config: SystemConfiguration, environment: Environment): void {
    const configPath = path.join(__dirname, `./environments/${environment.toLowerCase()}.json`);
    const configDir = path.dirname(configPath);
    
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }
    
    // Remove sensitive data before saving
    const sanitizedConfig = this.sanitizeConfiguration(config);
    
    fs.writeFileSync(configPath, JSON.stringify(sanitizedConfig, null, 2));
    console.log(`💾 Configuration saved to: ${configPath}`);
  }

  /**
   * Remove sensitive data from configuration
   */
  private static sanitizeConfiguration(config: SystemConfiguration): any {
    const sanitized = JSON.parse(JSON.stringify(config));
    
    // Remove sensitive fields
    if (sanitized.koreanAI?.openaiApiKey) {
      sanitized.koreanAI.openaiApiKey = '[REDACTED]';
    }
    
    if (sanitized.security?.authentication?.jwtSecret) {
      sanitized.security.authentication.jwtSecret = '[REDACTED]';
    }
    
    if (sanitized.deployment?.environments) {
      sanitized.deployment.environments.forEach((env: any) => {
        if (env.credentials) {
          Object.keys(env.credentials).forEach(key => {
            env.credentials[key] = '[REDACTED]';
          });
        }
      });
    }
    
    return sanitized;
  }
}

// ==========================================
// Configuration Helper Functions
// ==========================================

export function getSystemConfig(): SystemConfiguration {
  return SystemConfigurationFactory.getConfiguration();
}

export function isProductionEnvironment(): boolean {
  return getSystemConfig().environment === Environment.PRODUCTION;
}

export function isDevelopmentEnvironment(): boolean {
  return getSystemConfig().environment === Environment.DEVELOPMENT;
}

export function getKoreanAIConfig(): KoreanAIConfiguration {
  return getSystemConfig().koreanAI;
}

export function getQualityConfig(): QualityConfiguration {
  return getSystemConfig().quality;
}

export function validateEnvironmentVariables(): void {
  const requiredVars = [
    'OPENAI_API_KEY',
    'JWT_SECRET'
  ];
  
  const missing = requiredVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

// ==========================================
// Enums and Type Definitions
// ==========================================

export enum Environment {
  LOCAL = 'LOCAL',
  DEVELOPMENT = 'DEVELOPMENT',
  TEST = 'TEST',
  STAGING = 'STAGING',
  PRODUCTION = 'PRODUCTION'
}

export enum DocumentationFormat {
  MARKDOWN = 'MARKDOWN',
  HTML = 'HTML',
  PDF = 'PDF',
  JSON = 'JSON'
}

// Configuration interface stubs (comprehensive definitions would be extensive)
interface RetryConfiguration {
  maxRetries: number;
  backoffStrategy: string;
  baseDelay: number;
}

interface HealthCheckConfiguration {
  enabled: boolean;
  interval: number;
  timeout: number;
}

interface LoggingConfiguration {
  level: string;
  console: boolean;
  file: boolean;
  structured: boolean;
}

interface FilePatternConfiguration {
  controllers: string;
  dtos: string;
  services: string;
  guards: string;
  entities: string;
}

interface SnapshotStorageConfiguration {
  path: string;
  retentionDays: number;
  compressionEnabled: boolean;
}

interface AdvancedAnalysisConfiguration {
  typeScriptAnalysis: boolean;
  dependencyTracking: boolean;
  businessImpactAssessment: boolean;
}

interface TerminologyDatabaseConfiguration {
  path: string;
  autoUpdate: boolean;
  validationEnabled: boolean;
}

interface RegulatoryDatabaseConfiguration {
  path: string;
  updateFrequency: string;
  complianceChecking: boolean;
}

interface CulturalContextConfiguration {
  enabled: boolean;
  businessEtiquetteRules: boolean;
  communicationPatterns: boolean;
  hierarchicalConsiderations: boolean;
}

interface BusinessIntelligenceConfiguration {
  workflowAnalysis: boolean;
  stakeholderMapping: boolean;
  processOptimization: boolean;
}

interface QualityThresholdConfiguration {
  technicalAccuracy: number;
  koreanContentQuality: number;
  exampleVerification: number;
  developerExperience: number;
  completeness: number;
}

interface CodeExampleConfiguration {
  languages: string[];
  testableExamples: boolean;
  koreanComments: boolean;
  businessScenarios: boolean;
}

interface MultilingualConfiguration {
  enabled: boolean;
  primaryLanguage: string;
  secondaryLanguage: string;
  translationQuality: string;
}

interface CustomizationConfiguration {
  branding: boolean;
  styling: boolean;
  customSections: boolean;
  koreanTemplates: boolean;
}

interface QualityGateConfiguration {
  name: string;
  threshold: number;
  blocking: boolean;
  checks: string[];
}

interface TestingConfiguration {
  unitTesting: boolean;
  integrationTesting: boolean;
  e2eTesting: boolean;
  performanceTesting: boolean;
  koreanContentTesting: boolean;
}

interface MetricsCollectionConfiguration {
  enabled: boolean;
  realtime: boolean;
  historical: boolean;
  benchmarking: boolean;
}

interface BenchmarkingConfiguration {
  enabled: boolean;
  industryStandards: boolean;
  competitorComparison: boolean;
  internalBenchmarks: boolean;
}

interface GitIntegrationConfiguration {
  repositoryPath: string;
  remoteUrl: string;
  defaultBranch: string;
  credentials: any;
}

interface WebhookConfiguration {
  enabled: boolean;
  url: string;
  secret: string;
  events: string[];
}

interface PipelineConfiguration {
  timeout: number;
  parallelExecution: boolean;
  stageConfiguration: any;
}

interface EnvironmentMappingConfiguration {
  [branch: string]: string;
}

interface TypeScriptSDKConfiguration {
  packageName: string;
  npmRegistry: string;
  publishToken?: string;
  outputPath: string;
}

interface PostmanConfiguration {
  apiKey?: string;
  workspaceId?: string;
  collectionId?: string;
}

interface OpenAPIConfiguration {
  outputPath: string;
  version: string;
  includeExamples: boolean;
}

interface DeveloperPortalConfiguration {
  baseUrl: string;
  apiKey?: string;
  theme: string;
}

interface AdditionalToolConfiguration {
  name: string;
  type: string;
  configuration: any;
}

interface EnvironmentConfiguration {
  name: string;
  baseUrl: string;
  credentials?: any;
}

interface DeploymentStrategyConfiguration {
  strategy: string;
  rolloutPercentage?: number;
  canaryConfiguration?: any;
}

interface RollbackConfiguration {
  autoRollback: boolean;
  rollbackTriggers: string[];
  maxRollbackAttempts: number;
}

interface DeploymentHealthCheckConfiguration {
  enabled: boolean;
  healthEndpoint: string;
  timeout: number;
  retries: number;
}

interface NotificationConfiguration {
  enabled: boolean;
  channels: string[];
  templates: any;
}

interface AlertingConfiguration {
  enabled: boolean;
  thresholds: any;
  channels: string[];
}

interface DashboardConfiguration {
  enabled: boolean;
  url?: string;
  refreshInterval: number;
}

interface MonitoringLoggingConfiguration {
  level: string;
  retention: number;
  structured: boolean;
}

interface PerformanceMonitoringConfiguration {
  enabled: boolean;
  metrics: string[];
  sampling: number;
}

interface AuthenticationConfiguration {
  jwtSecret: string;
  tokenExpiry: string;
}

interface AuthorizationConfiguration {
  roles: string[];
  permissions: any;
}

interface EncryptionConfiguration {
  algorithm: string;
  keyDerivation: string;
  iterations: number;
}

interface AccessControlConfiguration {
  enabled: boolean;
  rules: any[];
}

interface AuditLoggingConfiguration {
  enabled: boolean;
  events: string[];
  retention: number;
}

interface PerformanceConfiguration {
  caching: any;
  optimization: any;
  limits: any;
}

interface LanguageConfiguration {
  primary: string;
  secondary: string;
  encoding: string;
}

interface ConstructionIndustryConfiguration {
  terminologySource: string;
  regulatorySource: string;
  businessRules: string;
}

interface CulturalConfiguration {
  considerations: string[];
  adaptations: any;
}

interface RegulatoryConfiguration {
  compliance: string[];
  monitoring: boolean;
}

interface TerminologyConfiguration {
  database: string;
  validation: boolean;
}

interface LocalizationConfiguration {
  enabled: boolean;
  regions: string[];
}

export default SystemConfigurationFactory;