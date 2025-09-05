/**
 * HyeonJangTong API Change Detection System
 * 
 * This system automatically detects changes in the NestJS codebase that affect API documentation,
 * prioritizes updates based on impact, and generates alerts for the documentation team.
 * 
 * Features:
 * - Controller endpoint monitoring
 * - DTO schema change detection  
 * - Guard and security change tracking
 * - Korean construction industry impact assessment
 * - Automated documentation update generation
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';
import * as ts from 'typescript';

// ==========================================
// Type Definitions and Interfaces
// ==========================================

export interface APIEndpoint {
  method: HttpMethod;
  path: string;
  handler: string;
  controller: string;
  guards: string[];
  parameters: EndpointParameter[];
  responseType: string;
  koreanBusinessContext: KoreanBusinessContext;
}

export interface EndpointParameter {
  name: string;
  type: string;
  source: 'body' | 'query' | 'param' | 'header';
  required: boolean;
  validation: ValidationRule[];
}

export interface ValidationRule {
  type: string;
  constraint: any;
  message?: string;
  koreanMessage?: string;
}

export interface KoreanBusinessContext {
  businessDomain: ConstructionBusinessDomain;
  safetyImpact: SafetyImpactLevel;
  regulatoryCompliance: RegulatoryRequirement[];
  workflowIntegration: WorkflowIntegrationLevel;
}

export interface APIChange {
  changeId: string;
  timestamp: Date;
  changeType: ChangeType;
  endpoint: APIEndpoint;
  impact: ChangeImpact;
  priority: ChangePriority;
  affectedDocumentation: string[];
  koreanContextChanges: KoreanContextChange[];
  automatedUpdates: AutomatedUpdate[];
}

export interface ChangeImpact {
  technicalImpact: TechnicalImpactLevel;
  businessImpact: BusinessImpactLevel;
  safetyImpact: SafetyImpactLevel;
  complianceImpact: ComplianceImpactLevel;
  developerImpact: DeveloperImpactLevel;
}

export interface KoreanContextChange {
  terminologyChanges: TerminologyChange[];
  businessProcessImpact: BusinessProcessImpact[];
  regulatoryImplications: RegulatoryImplication[];
  culturalContextUpdates: CulturalContextUpdate[];
}

export interface AutomatedUpdate {
  filePath: string;
  updateType: UpdateType;
  changes: DocumentationChange[];
  verificationRequired: boolean;
  koreanContentUpdates: KoreanContentUpdate[];
}

// ==========================================
// Enums and Constants
// ==========================================

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE'
}

export enum ChangeType {
  NEW_ENDPOINT = 'NEW_ENDPOINT',
  MODIFIED_ENDPOINT = 'MODIFIED_ENDPOINT',
  REMOVED_ENDPOINT = 'REMOVED_ENDPOINT',
  GUARD_CHANGE = 'GUARD_CHANGE',
  DTO_SCHEMA_CHANGE = 'DTO_SCHEMA_CHANGE',
  SECURITY_UPDATE = 'SECURITY_UPDATE',
  KOREAN_CONTEXT_UPDATE = 'KOREAN_CONTEXT_UPDATE'
}

export enum ChangePriority {
  CRITICAL = 'P0_CRITICAL',        // 4 hours max response
  HIGH = 'P1_HIGH',                // 24 hours max response  
  MEDIUM = 'P2_MEDIUM',            // 72 hours max response
  LOW = 'P3_LOW'                   // 1 week max response
}

export enum TechnicalImpactLevel {
  BREAKING = 'BREAKING',
  MAJOR = 'MAJOR', 
  MINOR = 'MINOR',
  PATCH = 'PATCH'
}

export enum BusinessImpactLevel {
  CRITICAL_WORKFLOW = 'CRITICAL_WORKFLOW',
  MAJOR_PROCESS = 'MAJOR_PROCESS',
  MINOR_IMPROVEMENT = 'MINOR_IMPROVEMENT',
  COSMETIC = 'COSMETIC'
}

export enum SafetyImpactLevel {
  LIFE_SAFETY_CRITICAL = 'LIFE_SAFETY_CRITICAL',
  SAFETY_SIGNIFICANT = 'SAFETY_SIGNIFICANT',
  SAFETY_RELATED = 'SAFETY_RELATED',
  NON_SAFETY = 'NON_SAFETY'
}

export enum ConstructionBusinessDomain {
  CONSTRUCTION_SITE_MANAGEMENT = '현장관리',
  CONTRACTOR_MANAGEMENT = '협력업체관리',
  SAFETY_EMERGENCY = '안전비상',
  DOCUMENT_APPROVAL = '문서승인',
  ATTENDANCE_TRACKING = '출입관리',
  PAYMENT_PROCESSING = '결제처리',
  RESOURCE_MANAGEMENT = '자원관리'
}

// ==========================================
// Main API Change Detection Class
// ==========================================

export class APIChangeDetector {
  private readonly srcPath: string;
  private readonly previousSnapshot: Map<string, APIEndpoint>;
  private readonly currentSnapshot: Map<string, APIEndpoint>;
  private readonly changeLog: APIChange[];

  constructor(srcPath: string = './src') {
    this.srcPath = srcPath;
    this.previousSnapshot = new Map();
    this.currentSnapshot = new Map();
    this.changeLog = [];
  }

  /**
   * Main detection method that scans for all API changes
   */
  async detectChanges(): Promise<APIChange[]> {
    console.log('🔍 Starting API change detection...');
    
    // Load previous snapshot if exists
    await this.loadPreviousSnapshot();
    
    // Scan current codebase
    await this.scanCurrentCodebase();
    
    // Compare and identify changes
    const changes = this.identifyChanges();
    
    // Assess Korean construction industry impact
    const enrichedChanges = await this.assessKoreanContextImpact(changes);
    
    // Generate automated update recommendations
    const finalChanges = await this.generateAutomatedUpdates(enrichedChanges);
    
    // Save current snapshot for future comparisons
    await this.saveCurrentSnapshot();
    
    console.log(`✅ Change detection complete. Found ${finalChanges.length} changes.`);
    
    return finalChanges;
  }

  /**
   * Scan the current codebase for all API endpoints
   */
  private async scanCurrentCodebase(): Promise<void> {
    console.log('📁 Scanning current codebase...');
    
    // Find all controller files
    const controllerFiles = await glob(`${this.srcPath}/**/*.controller.ts`);
    
    for (const filePath of controllerFiles) {
      const endpoints = await this.extractEndpointsFromController(filePath);
      endpoints.forEach(endpoint => {
        const key = `${endpoint.method}:${endpoint.path}`;
        this.currentSnapshot.set(key, endpoint);
      });
    }
    
    console.log(`📊 Found ${this.currentSnapshot.size} API endpoints in current codebase`);
  }

  /**
   * Extract API endpoints from a controller file
   */
  private async extractEndpointsFromController(filePath: string): Promise<APIEndpoint[]> {
    const content = fs.readFileSync(filePath, 'utf-8');
    const sourceFile = ts.createSourceFile(
      filePath,
      content,
      ts.ScriptTarget.Latest,
      true
    );

    const endpoints: APIEndpoint[] = [];
    const controllerName = this.extractControllerName(filePath);

    // Visit all nodes in the TypeScript AST
    const visit = (node: ts.Node) => {
      if (ts.isMethodDeclaration(node) && node.decorators) {
        const endpoint = this.extractEndpointFromMethod(node, controllerName, filePath);
        if (endpoint) {
          endpoints.push(endpoint);
        }
      }
      ts.forEachChild(node, visit);
    };

    visit(sourceFile);
    return endpoints;
  }

  /**
   * Extract endpoint information from a method declaration
   */
  private extractEndpointFromMethod(
    method: ts.MethodDeclaration, 
    controller: string, 
    filePath: string
  ): APIEndpoint | null {
    if (!method.decorators) return null;

    let httpMethod: HttpMethod | null = null;
    let path = '';
    const guards: string[] = [];

    // Analyze decorators
    for (const decorator of method.decorators) {
      if (ts.isCallExpression(decorator.expression)) {
        const decoratorName = decorator.expression.expression.getText();
        
        // HTTP method decorators
        if (['Get', 'Post', 'Put', 'Patch', 'Delete'].includes(decoratorName)) {
          httpMethod = decoratorName.toUpperCase() as HttpMethod;
          if (decorator.expression.arguments.length > 0) {
            path = this.extractStringLiteral(decorator.expression.arguments[0]);
          }
        }
        
        // Guard decorators
        if (decoratorName === 'UseGuards') {
          decorator.expression.arguments.forEach(arg => {
            guards.push(arg.getText());
          });
        }
      }
    }

    if (!httpMethod) return null;

    const methodName = method.name?.getText() || 'unknown';
    const parameters = this.extractParameters(method);
    const responseType = this.extractResponseType(method);
    const koreanBusinessContext = this.inferKoreanBusinessContext(controller, methodName, filePath);

    return {
      method: httpMethod,
      path,
      handler: methodName,
      controller,
      guards,
      parameters,
      responseType,
      koreanBusinessContext
    };
  }

  /**
   * Infer Korean construction business context from endpoint
   */
  private inferKoreanBusinessContext(
    controller: string, 
    method: string, 
    filePath: string
  ): KoreanBusinessContext {
    // Analyze controller and method names for Korean construction context
    const businessDomain = this.inferBusinessDomain(controller, filePath);
    const safetyImpact = this.inferSafetyImpact(controller, method);
    const regulatoryCompliance = this.inferRegulatoryCompliance(controller, method);
    const workflowIntegration = this.inferWorkflowIntegration(controller, method);

    return {
      businessDomain,
      safetyImpact,
      regulatoryCompliance,
      workflowIntegration
    };
  }

  /**
   * Infer business domain from controller information
   */
  private inferBusinessDomain(controller: string, filePath: string): ConstructionBusinessDomain {
    const path = filePath.toLowerCase();
    
    if (path.includes('tong-place') || path.includes('construction-site')) {
      return ConstructionBusinessDomain.CONSTRUCTION_SITE_MANAGEMENT;
    }
    if (path.includes('contractor') || path.includes('partner-compan')) {
      return ConstructionBusinessDomain.CONTRACTOR_MANAGEMENT;
    }
    if (path.includes('emergency') || path.includes('safety')) {
      return ConstructionBusinessDomain.SAFETY_EMERGENCY;
    }
    if (path.includes('document') || path.includes('approval')) {
      return ConstructionBusinessDomain.DOCUMENT_APPROVAL;
    }
    if (path.includes('attendance') || path.includes('출입')) {
      return ConstructionBusinessDomain.ATTENDANCE_TRACKING;
    }
    if (path.includes('payment') || path.includes('결제')) {
      return ConstructionBusinessDomain.PAYMENT_PROCESSING;
    }
    
    return ConstructionBusinessDomain.RESOURCE_MANAGEMENT;
  }

  /**
   * Infer safety impact level
   */
  private inferSafetyImpact(controller: string, method: string): SafetyImpactLevel {
    const safetyKeywords = ['emergency', 'siren', 'accident', 'safety', '비상', '안전', '사고'];
    const criticalKeywords = ['emergency-siren', 'accident-report', '비상대피'];
    
    const text = `${controller} ${method}`.toLowerCase();
    
    if (criticalKeywords.some(keyword => text.includes(keyword))) {
      return SafetyImpactLevel.LIFE_SAFETY_CRITICAL;
    }
    if (safetyKeywords.some(keyword => text.includes(keyword))) {
      return SafetyImpactLevel.SAFETY_SIGNIFICANT;
    }
    if (text.includes('attendance') || text.includes('출입')) {
      return SafetyImpactLevel.SAFETY_RELATED;
    }
    
    return SafetyImpactLevel.NON_SAFETY;
  }

  /**
   * Compare snapshots and identify changes
   */
  private identifyChanges(): APIChange[] {
    const changes: APIChange[] = [];
    const processedKeys = new Set<string>();

    // Check for new and modified endpoints
    for (const [key, currentEndpoint] of this.currentSnapshot) {
      processedKeys.add(key);
      const previousEndpoint = this.previousSnapshot.get(key);
      
      if (!previousEndpoint) {
        // New endpoint
        changes.push(this.createChange(ChangeType.NEW_ENDPOINT, currentEndpoint));
      } else if (this.hasEndpointChanged(previousEndpoint, currentEndpoint)) {
        // Modified endpoint
        changes.push(this.createChange(ChangeType.MODIFIED_ENDPOINT, currentEndpoint));
      }
    }

    // Check for removed endpoints
    for (const [key, previousEndpoint] of this.previousSnapshot) {
      if (!processedKeys.has(key) && !this.currentSnapshot.has(key)) {
        changes.push(this.createChange(ChangeType.REMOVED_ENDPOINT, previousEndpoint));
      }
    }

    return changes;
  }

  /**
   * Assess Korean construction industry context impact
   */
  private async assessKoreanContextImpact(changes: APIChange[]): Promise<APIChange[]> {
    console.log('🇰🇷 Assessing Korean construction industry impact...');
    
    return changes.map(change => {
      // Analyze terminology changes
      const terminologyChanges = this.analyzeTerminologyChanges(change);
      
      // Assess business process impact
      const businessProcessImpact = this.assessBusinessProcessImpact(change);
      
      // Check regulatory implications
      const regulatoryImplications = this.checkRegulatoryImplications(change);
      
      // Assess cultural context updates needed
      const culturalContextUpdates = this.assessCulturalContextUpdates(change);
      
      change.koreanContextChanges = [{
        terminologyChanges,
        businessProcessImpact,
        regulatoryImplications,
        culturalContextUpdates
      }];
      
      return change;
    });
  }

  /**
   * Generate automated update recommendations
   */
  private async generateAutomatedUpdates(changes: APIChange[]): Promise<APIChange[]> {
    console.log('🤖 Generating automated update recommendations...');
    
    for (const change of changes) {
      const affectedFiles = await this.findAffectedDocumentationFiles(change);
      const automatedUpdates: AutomatedUpdate[] = [];
      
      for (const filePath of affectedFiles) {
        const updates = await this.generateDocumentationUpdates(change, filePath);
        if (updates.length > 0) {
          automatedUpdates.push({
            filePath,
            updateType: this.determineUpdateType(change),
            changes: updates,
            verificationRequired: this.requiresVerification(change),
            koreanContentUpdates: this.generateKoreanContentUpdates(change)
          });
        }
      }
      
      change.automatedUpdates = automatedUpdates;
    }
    
    return changes;
  }

  /**
   * Create a change object with impact assessment
   */
  private createChange(changeType: ChangeType, endpoint: APIEndpoint): APIChange {
    const impact = this.assessChangeImpact(changeType, endpoint);
    const priority = this.determinePriority(impact, endpoint);
    
    return {
      changeId: this.generateChangeId(),
      timestamp: new Date(),
      changeType,
      endpoint,
      impact,
      priority,
      affectedDocumentation: [],
      koreanContextChanges: [],
      automatedUpdates: []
    };
  }

  /**
   * Assess the overall impact of a change
   */
  private assessChangeImpact(changeType: ChangeType, endpoint: APIEndpoint): ChangeImpact {
    const technicalImpact = this.assessTechnicalImpact(changeType, endpoint);
    const businessImpact = this.assessBusinessImpact(changeType, endpoint);
    const safetyImpact = endpoint.koreanBusinessContext.safetyImpact;
    const complianceImpact = this.assessComplianceImpact(changeType, endpoint);
    const developerImpact = this.assessDeveloperImpact(changeType, endpoint);
    
    return {
      technicalImpact,
      businessImpact,
      safetyImpact,
      complianceImpact,
      developerImpact
    };
  }

  /**
   * Determine change priority based on impact assessment
   */
  private determinePriority(impact: ChangeImpact, endpoint: APIEndpoint): ChangePriority {
    // Critical priority conditions
    if (impact.safetyImpact === SafetyImpactLevel.LIFE_SAFETY_CRITICAL) {
      return ChangePriority.CRITICAL;
    }
    if (impact.technicalImpact === TechnicalImpactLevel.BREAKING) {
      return ChangePriority.CRITICAL;
    }
    if (impact.complianceImpact === ComplianceImpactLevel.CRITICAL) {
      return ChangePriority.CRITICAL;
    }
    
    // High priority conditions
    if (impact.safetyImpact === SafetyImpactLevel.SAFETY_SIGNIFICANT) {
      return ChangePriority.HIGH;
    }
    if (impact.businessImpact === BusinessImpactLevel.CRITICAL_WORKFLOW) {
      return ChangePriority.HIGH;
    }
    if (impact.technicalImpact === TechnicalImpactLevel.MAJOR) {
      return ChangePriority.HIGH;
    }
    
    // Medium priority conditions
    if (impact.businessImpact === BusinessImpactLevel.MAJOR_PROCESS) {
      return ChangePriority.MEDIUM;
    }
    if (impact.technicalImpact === TechnicalImpactLevel.MINOR) {
      return ChangePriority.MEDIUM;
    }
    
    return ChangePriority.LOW;
  }

  /**
   * Generate unique change ID
   */
  private generateChangeId(): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const random = Math.random().toString(36).substring(2, 8);
    return `change-${timestamp}-${random}`;
  }

  /**
   * Save current snapshot for future comparisons
   */
  private async saveCurrentSnapshot(): Promise<void> {
    const snapshotData = {
      timestamp: new Date().toISOString(),
      endpoints: Array.from(this.currentSnapshot.entries())
    };
    
    const snapshotPath = path.join(__dirname, '../snapshots/api-snapshot.json');
    await fs.promises.mkdir(path.dirname(snapshotPath), { recursive: true });
    await fs.promises.writeFile(snapshotPath, JSON.stringify(snapshotData, null, 2));
    
    console.log(`💾 Saved API snapshot with ${this.currentSnapshot.size} endpoints`);
  }

  /**
   * Load previous snapshot if available
   */
  private async loadPreviousSnapshot(): Promise<void> {
    const snapshotPath = path.join(__dirname, '../snapshots/api-snapshot.json');
    
    try {
      const content = await fs.promises.readFile(snapshotPath, 'utf-8');
      const snapshotData = JSON.parse(content);
      
      this.previousSnapshot.clear();
      snapshotData.endpoints.forEach(([key, endpoint]: [string, APIEndpoint]) => {
        this.previousSnapshot.set(key, endpoint);
      });
      
      console.log(`📥 Loaded previous snapshot with ${this.previousSnapshot.size} endpoints`);
    } catch (error) {
      console.log('ℹ️  No previous snapshot found, treating all endpoints as new');
    }
  }

  // ==========================================
  // Utility Methods
  // ==========================================

  private extractControllerName(filePath: string): string {
    const filename = path.basename(filePath, '.controller.ts');
    return filename.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join('') + 'Controller';
  }

  private extractStringLiteral(node: ts.Node): string {
    if (ts.isStringLiteral(node)) {
      return node.text;
    }
    return node.getText().replace(/['"]/g, '');
  }

  private extractParameters(method: ts.MethodDeclaration): EndpointParameter[] {
    // Implementation for extracting parameters from method signature
    return [];
  }

  private extractResponseType(method: ts.MethodDeclaration): string {
    // Implementation for extracting response type information
    return 'unknown';
  }

  private hasEndpointChanged(previous: APIEndpoint, current: APIEndpoint): boolean {
    return JSON.stringify(previous) !== JSON.stringify(current);
  }

  private inferRegulatoryCompliance(controller: string, method: string): RegulatoryRequirement[] {
    // Implementation for inferring regulatory compliance requirements
    return [];
  }

  private inferWorkflowIntegration(controller: string, method: string): WorkflowIntegrationLevel {
    // Implementation for inferring workflow integration level
    return WorkflowIntegrationLevel.STANDARD;
  }

  private analyzeTerminologyChanges(change: APIChange): TerminologyChange[] {
    // Implementation for analyzing Korean terminology changes
    return [];
  }

  private assessBusinessProcessImpact(change: APIChange): BusinessProcessImpact[] {
    // Implementation for assessing Korean business process impact
    return [];
  }

  private checkRegulatoryImplications(change: APIChange): RegulatoryImplication[] {
    // Implementation for checking Korean regulatory implications
    return [];
  }

  private assessCulturalContextUpdates(change: APIChange): CulturalContextUpdate[] {
    // Implementation for assessing cultural context updates
    return [];
  }

  private async findAffectedDocumentationFiles(change: APIChange): Promise<string[]> {
    // Implementation for finding affected documentation files
    return [];
  }

  private async generateDocumentationUpdates(change: APIChange, filePath: string): Promise<DocumentationChange[]> {
    // Implementation for generating documentation updates
    return [];
  }

  private determineUpdateType(change: APIChange): UpdateType {
    // Implementation for determining update type
    return UpdateType.CONTENT_UPDATE;
  }

  private requiresVerification(change: APIChange): boolean {
    return change.priority === ChangePriority.CRITICAL || change.priority === ChangePriority.HIGH;
  }

  private generateKoreanContentUpdates(change: APIChange): KoreanContentUpdate[] {
    // Implementation for generating Korean content updates
    return [];
  }

  private assessTechnicalImpact(changeType: ChangeType, endpoint: APIEndpoint): TechnicalImpactLevel {
    if (changeType === ChangeType.REMOVED_ENDPOINT) return TechnicalImpactLevel.BREAKING;
    if (changeType === ChangeType.NEW_ENDPOINT) return TechnicalImpactLevel.MINOR;
    return TechnicalImpactLevel.PATCH;
  }

  private assessBusinessImpact(changeType: ChangeType, endpoint: APIEndpoint): BusinessImpactLevel {
    if (endpoint.koreanBusinessContext.safetyImpact === SafetyImpactLevel.LIFE_SAFETY_CRITICAL) {
      return BusinessImpactLevel.CRITICAL_WORKFLOW;
    }
    return BusinessImpactLevel.MINOR_IMPROVEMENT;
  }

  private assessComplianceImpact(changeType: ChangeType, endpoint: APIEndpoint): ComplianceImpactLevel {
    // Implementation for assessing compliance impact
    return ComplianceImpactLevel.LOW;
  }

  private assessDeveloperImpact(changeType: ChangeType, endpoint: APIEndpoint): DeveloperImpactLevel {
    // Implementation for assessing developer impact
    return DeveloperImpactLevel.LOW;
  }
}

// ==========================================
// Additional Type Definitions
// ==========================================

interface RegulatoryRequirement {
  law: string;
  requirement: string;
  impact: string;
}

interface TerminologyChange {
  term: string;
  context: string;
  impact: string;
}

interface BusinessProcessImpact {
  process: string;
  impact: string;
  mitigation: string;
}

interface RegulatoryImplication {
  regulation: string;
  implication: string;
  action: string;
}

interface CulturalContextUpdate {
  context: string;
  update: string;
  reason: string;
}

interface DocumentationChange {
  section: string;
  changeType: string;
  newContent: string;
  reason: string;
}

interface KoreanContentUpdate {
  section: string;
  koreanContent: string;
  context: string;
}

enum WorkflowIntegrationLevel {
  CRITICAL = 'CRITICAL',
  IMPORTANT = 'IMPORTANT', 
  STANDARD = 'STANDARD',
  MINIMAL = 'MINIMAL'
}

enum ComplianceImpactLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

enum DeveloperImpactLevel {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

enum UpdateType {
  CONTENT_UPDATE = 'CONTENT_UPDATE',
  STRUCTURE_UPDATE = 'STRUCTURE_UPDATE',
  EXAMPLE_UPDATE = 'EXAMPLE_UPDATE',
  KOREAN_CONTENT_UPDATE = 'KOREAN_CONTENT_UPDATE'
}

// ==========================================
// Export and Usage Example
// ==========================================

export default APIChangeDetector;

// Example usage:
// const detector = new APIChangeDetector('./src');
// const changes = await detector.detectChanges();
// console.log(`Found ${changes.length} API changes requiring documentation updates`);