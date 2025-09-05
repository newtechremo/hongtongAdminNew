const fs = require('fs');
const path = require('path');

// Load extracted endpoints
const extractedEndpoints = JSON.parse(fs.readFileSync('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/endpoints_inventory.json'));

// Function to read documentation files and extract actual endpoints
function getDocumentedEndpoints() {
    const docsDir = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints';
    const documentedEndpoints = [];
    
    function walkDocsDir(dir) {
        const files = fs.readdirSync(dir);
        
        for (const file of files) {
            const fullPath = path.join(dir, file);
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory()) {
                walkDocsDir(fullPath);
            } else if (file.endsWith('.md')) {
                const methodMatch = file.match(/^(POST|PATCH)-(.+)\.md$/);
                if (methodMatch) {
                    const method = methodMatch[1];
                    const endpointPath = methodMatch[2];
                    
                    try {
                        const content = fs.readFileSync(fullPath, 'utf8');
                        
                        // Extract actual endpoint from content
                        let actualEndpoint = null;
                        
                        // Look for patterns like: # POST /v1/... or **URL**: `/v1/...`
                        const patterns = [
                            /^#\s*(POST|PATCH)\s+([^\s\n]+)/m,
                            /\*\*URL\*\*:\s*`([^`]+)`/,
                            /Endpoint[:\s]*\n?\s*`?(POST|PATCH)\s+([^\s\n`]+)`?/i,
                            /Route[:\s]*\n?\s*`?(POST|PATCH)\s+([^\s\n`]+)`?/i
                        ];
                        
                        for (const pattern of patterns) {
                            const match = content.match(pattern);
                            if (match) {
                                if (pattern === patterns[0]) {
                                    actualEndpoint = match[2];
                                } else if (pattern === patterns[1]) {
                                    actualEndpoint = match[1];
                                } else {
                                    actualEndpoint = match[2];
                                }
                                break;
                            }
                        }
                        
                        documentedEndpoints.push({
                            method: method,
                            endpoint: actualEndpoint || endpointPath,
                            filenameEndpoint: endpointPath,
                            filename: file,
                            fullPath: fullPath,
                            category: path.basename(dir),
                            content: content.slice(0, 1000) // Store snippet for verification
                        });
                    } catch (error) {
                        console.log(`Warning: Could not read file ${file}`);
                    }
                }
            }
        }
    }
    
    walkDocsDir(docsDir);
    return documentedEndpoints;
}

const documentedEndpoints = getDocumentedEndpoints();

// Enhanced matching logic
function normalizeForMatching(endpoint) {
    if (!endpoint) return '';
    return endpoint
        .toLowerCase()
        .replace(/^\/+/, '') // Remove leading slashes
        .replace(/v\d+\//, '') // Remove version prefix
        .replace(/\{([^}]+)\}/g, ':$1') // Convert {param} to :param
        .replace(/[{}]/g, '') // Remove any remaining braces
        .replace(/\s+/g, '') // Remove spaces
        .trim();
}

// Create mapping
const documentedMap = new Map();
documentedEndpoints.forEach(doc => {
    const normalizedEndpoint = normalizeForMatching(doc.endpoint);
    const normalizedFilename = normalizeForMatching(doc.filenameEndpoint.replace(/-/g, '/'));
    
    // Try multiple keys for better matching
    const keys = [
        `${doc.method}:${normalizedEndpoint}`,
        `${doc.method}:${normalizedFilename}`,
        `${doc.method}:${normalizedEndpoint.replace(/:/g, '')}`,
        `${doc.method}:${normalizedFilename.replace(/:/g, '')}`
    ];
    
    keys.forEach(key => {
        if (!documentedMap.has(key)) {
            documentedMap.set(key, []);
        }
        documentedMap.get(key).push(doc);
    });
});

// Find matches
const matches = [];
const missing = [];

extractedEndpoints.forEach(extracted => {
    const normalizedRoute = normalizeForMatching(extracted.route);
    const normalizedFull = normalizeForMatching(extracted.fullPath);
    
    const searchKeys = [
        `${extracted.method}:${normalizedRoute}`,
        `${extracted.method}:${normalizedFull}`,
        `${extracted.method}:${normalizedRoute.replace(/:/g, '')}`,
        `${extracted.method}:${normalizedFull.replace(/:/g, '')}`
    ];
    
    let found = false;
    for (const key of searchKeys) {
        if (documentedMap.has(key)) {
            const docs = documentedMap.get(key);
            matches.push({
                extracted: extracted,
                documented: docs[0], // Take the first match
                matchType: 'exact'
            });
            found = true;
            break;
        }
    }
    
    if (!found) {
        missing.push(extracted);
    }
});

// Business priority classification for missing endpoints
function classifyBusinessPriority(endpoint) {
    const path = (endpoint.fullPath || '').toLowerCase();
    const method = (endpoint.methodName || '').toLowerCase();
    const route = (endpoint.route || '').toLowerCase();
    
    // Critical: Core business operations
    const criticalOperations = ['create', 'update', 'manage', 'approve', 'sign'];
    const criticalEntities = ['tong-place', 'contractor', 'user', 'attendance', 'permission'];
    
    if (criticalOperations.some(op => method.includes(op)) && 
        criticalEntities.some(entity => path.includes(entity))) {
        return 'CRITICAL';
    }
    
    // High: Authentication, authorization, and safety
    const highPriorityPatterns = ['sign-in', 'sign-up', 'auth', 'emergency', 'safety', 'permission'];
    if (highPriorityPatterns.some(pattern => method.includes(pattern) || path.includes(pattern))) {
        return 'HIGH';
    }
    
    // Medium: File operations, profiles, secondary features
    const mediumPriorityPatterns = ['file', 'profile', 'document', 'upload', 'setting'];
    if (mediumPriorityPatterns.some(pattern => method.includes(pattern) || path.includes(pattern))) {
        return 'MEDIUM';
    }
    
    return 'LOW';
}

// Classify missing endpoints
missing.forEach(endpoint => {
    endpoint.priority = classifyBusinessPriority(endpoint);
});

// Group by priority
const byPriority = {
    CRITICAL: missing.filter(e => e.priority === 'CRITICAL'),
    HIGH: missing.filter(e => e.priority === 'HIGH'),
    MEDIUM: missing.filter(e => e.priority === 'MEDIUM'),
    LOW: missing.filter(e => e.priority === 'LOW')
};

// Generate comprehensive report
console.log('# COMPREHENSIVE POST/PATCH ENDPOINT INVENTORY & DOCUMENTATION GAP ANALYSIS');
console.log('## HongTongAPI Development Project - Final Report\n');

console.log('### Executive Summary');
console.log(`- **Total POST/PATCH Endpoints in Codebase**: ${extractedEndpoints.length}`);
console.log(`- **Total Documentation Files Found**: ${documentedEndpoints.length}`);
console.log(`- **Successfully Matched & Documented**: ${matches.length}`);
console.log(`- **Missing Documentation**: ${missing.length}`);
console.log(`- **Documentation Coverage**: ${((matches.length / extractedEndpoints.length) * 100).toFixed(1)}%\n`);

console.log('### Priority Breakdown of Missing Endpoints');
Object.keys(byPriority).forEach(priority => {
    console.log(`- **${priority}**: ${byPriority[priority].length} endpoints`);
});

console.log('\n### Successfully Documented Endpoints');
console.log(`The following ${matches.length} endpoints have been successfully documented:\n`);

// Group matches by controller for better organization
const matchesByController = {};
matches.forEach(match => {
    const controller = path.basename(match.extracted.file);
    if (!matchesByController[controller]) {
        matchesByController[controller] = [];
    }
    matchesByController[controller].push(match);
});

Object.keys(matchesByController).sort().forEach(controller => {
    console.log(`#### ${controller}`);
    matchesByController[controller].forEach(match => {
        console.log(`✅ **${match.extracted.method}** \`${match.extracted.fullPath}\` → \`${match.documented.filename}\``);
    });
    console.log('');
});

console.log('\n## MISSING ENDPOINTS REQUIRING DOCUMENTATION\n');

Object.keys(byPriority).forEach(priority => {
    if (byPriority[priority].length > 0) {
        console.log(`### ${priority} Priority (${byPriority[priority].length} endpoints)\n`);
        
        // Group by controller
        const byController = {};
        byPriority[priority].forEach(endpoint => {
            const controller = path.basename(endpoint.file);
            if (!byController[controller]) {
                byController[controller] = [];
            }
            byController[controller].push(endpoint);
        });
        
        Object.keys(byController).sort().forEach(controller => {
            console.log(`**${controller}:**`);
            byController[controller].forEach(endpoint => {
                console.log(`- **${endpoint.method}** \`${endpoint.fullPath}\` - \`${endpoint.methodName}\` (Line ${endpoint.line})`);
            });
            console.log('');
        });
    }
});

// Generate the final recommendation for next 13 endpoints
console.log('\n## 📋 RECOMMENDED NEXT 13 ENDPOINTS FOR DOCUMENTATION\n');
console.log('*Based on business criticality and impact analysis*\n');

const recommended = [
    ...byPriority.CRITICAL.slice(0, 8),
    ...byPriority.HIGH.slice(0, 3),
    ...byPriority.MEDIUM.slice(0, 2)
].slice(0, 13);

recommended.forEach((endpoint, idx) => {
    console.log(`${idx + 1}. **[${endpoint.priority}]** ${endpoint.method} \`${endpoint.fullPath}\``);
    console.log(`   - **Method**: \`${endpoint.methodName}\``);
    console.log(`   - **Controller**: \`${path.basename(endpoint.file)}\``);
    console.log(`   - **Line**: ${endpoint.line}\n`);
});

// Implementation guidance
console.log('\n## 🚀 IMPLEMENTATION GUIDANCE\n');
console.log('### Phase 1: Critical Business Operations (8 endpoints)');
console.log('Focus on core CRUD operations for main entities:');
byPriority.CRITICAL.slice(0, 8).forEach((endpoint, idx) => {
    console.log(`${idx + 1}. ${endpoint.method} \`${endpoint.fullPath}\``);
});

console.log('\n### Phase 2: Authentication & Safety (3 endpoints)');
console.log('Document authentication and emergency response endpoints:');
byPriority.HIGH.slice(0, 3).forEach((endpoint, idx) => {
    console.log(`${idx + 1}. ${endpoint.method} \`${endpoint.fullPath}\``);
});

console.log('\n### Phase 3: Secondary Features (2 endpoints)');
console.log('Complete with file management and profile operations:');
byPriority.MEDIUM.slice(0, 2).forEach((endpoint, idx) => {
    console.log(`${idx + 1}. ${endpoint.method} \`${endpoint.fullPath}\``);
});

console.log('\n## 📊 FINAL STATISTICS\n');
console.log(`| Metric | Count | Percentage |`);
console.log(`|--------|--------|------------|`);
console.log(`| Total Endpoints | ${extractedEndpoints.length} | 100.0% |`);
console.log(`| Documented | ${matches.length} | ${((matches.length / extractedEndpoints.length) * 100).toFixed(1)}% |`);
console.log(`| Missing Documentation | ${missing.length} | ${((missing.length / extractedEndpoints.length) * 100).toFixed(1)}% |`);
console.log(`| Critical Priority | ${byPriority.CRITICAL.length} | ${((byPriority.CRITICAL.length / missing.length) * 100).toFixed(1)}% of missing |`);
console.log(`| High Priority | ${byPriority.HIGH.length} | ${((byPriority.HIGH.length / missing.length) * 100).toFixed(1)}% of missing |`);

// Save comprehensive data
const finalAnalysis = {
    summary: {
        totalExtracted: extractedEndpoints.length,
        totalDocumented: documentedEndpoints.length,
        matched: matches.length,
        missing: missing.length,
        coverage: ((matches.length / extractedEndpoints.length) * 100).toFixed(1)
    },
    matches: matches,
    missing: missing,
    byPriority: byPriority,
    recommended: recommended,
    implementationPhases: {
        phase1_critical: byPriority.CRITICAL.slice(0, 8),
        phase2_high: byPriority.HIGH.slice(0, 3),
        phase3_medium: byPriority.MEDIUM.slice(0, 2)
    }
};

fs.writeFileSync('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/FINAL_COMPREHENSIVE_ENDPOINT_ANALYSIS.json', 
    JSON.stringify(finalAnalysis, null, 2));

console.log('\n---');
console.log('✅ **ANALYSIS COMPLETE!**');
console.log('📄 **Complete analysis saved to**: `FINAL_COMPREHENSIVE_ENDPOINT_ANALYSIS.json`');
console.log(`🎯 **Ready to document the final ${missing.length} POST/PATCH endpoints**`);
console.log(`🔥 **Immediate priority**: ${byPriority.CRITICAL.length} CRITICAL endpoints`);
console.log(`⭐ **Target for 100% coverage**: Document the recommended 13 endpoints above`);