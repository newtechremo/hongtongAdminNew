const fs = require('fs');
const path = require('path');

// Load the extracted endpoints
const extractedEndpoints = JSON.parse(fs.readFileSync('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/endpoints_inventory.json'));

// Scan documentation files more thoroughly
function scanDocumentationFiles() {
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
                // Parse filename to extract endpoint info
                const methodMatch = file.match(/^(POST|PATCH)-(.+)\.md$/);
                if (methodMatch) {
                    const method = methodMatch[1];
                    const endpointPath = methodMatch[2];
                    
                    // Try to read the actual endpoint from the file content
                    try {
                        const content = fs.readFileSync(fullPath, 'utf8');
                        
                        // Look for endpoint definition in content
                        const endpointMatches = content.match(/##?\s*Endpoint[:\s]*\n?\s*`?(POST|PATCH)\s+([^\`\n]+)`?/i) ||
                                              content.match(/\*\*Endpoint\*\*[:\s]*`?(POST|PATCH)\s+([^\`\n]+)`?/i) ||
                                              content.match(/`(POST|PATCH)\s+([^\`]+)`/i);
                        
                        let actualEndpoint = endpointPath;
                        if (endpointMatches) {
                            actualEndpoint = endpointMatches[2].trim();
                        }
                        
                        documentedEndpoints.push({
                            method: method,
                            endpoint: actualEndpoint,
                            fileEndpoint: endpointPath,
                            filename: file,
                            fullPath: fullPath,
                            category: path.basename(dir)
                        });
                    } catch (error) {
                        // If we can't read the file, just use the filename
                        documentedEndpoints.push({
                            method: method,
                            endpoint: endpointPath,
                            fileEndpoint: endpointPath,
                            filename: file,
                            fullPath: fullPath,
                            category: path.basename(dir)
                        });
                    }
                }
            }
        }
    }
    
    walkDocsDir(docsDir);
    return documentedEndpoints;
}

const documentedEndpoints = scanDocumentationFiles();

console.log('# Precise Documentation Gap Analysis\n');
console.log(`## Summary`);
console.log(`- **Total Controller POST/PATCH Endpoints**: ${extractedEndpoints.length}`);
console.log(`- **Total Documentation Files Found**: ${documentedEndpoints.length}`);
console.log(`- **POST Documentation Files**: ${documentedEndpoints.filter(d => d.method === 'POST').length}`);
console.log(`- **PATCH Documentation Files**: ${documentedEndpoints.filter(d => d.method === 'PATCH').length}\n`);

// Create enhanced mapping for comparison
function normalizeEndpoint(endpoint) {
    return endpoint
        .toLowerCase()
        .replace(/^\/+/, '') // Remove leading slashes
        .replace(/v\d+\//, '') // Remove version prefix
        .replace(/[:\-]/g, '') // Remove colons and hyphens
        .replace(/\s+/g, '') // Remove spaces
        .replace(/([a-z])([a-z])/g, '$1$2') // Handle camelCase
        .replace(/uuid/g, 'UUID') // Normalize UUID
        .replace(/id/g, 'Id'); // Normalize Id
}

function createMatchingKeys(endpoint) {
    const normalized = normalizeEndpoint(endpoint.route || endpoint.endpoint);
    const controllerPath = normalizeEndpoint(endpoint.controllerPath || '');
    
    return [
        normalized,
        controllerPath + normalized,
        normalized.replace(/uuid/gi, 'UUID'),
        normalized.replace(/uuid/gi, ''),
        normalized.replace(/id/gi, ''),
        endpoint.route ? normalizeEndpoint(endpoint.route) : normalized,
        endpoint.endpoint ? normalizeEndpoint(endpoint.endpoint) : normalized
    ].filter(Boolean);
}

// Create mapping indices
const documentedMap = new Map();
documentedEndpoints.forEach(doc => {
    const keys = createMatchingKeys(doc);
    keys.forEach(key => {
        const mapKey = `${doc.method}:${key}`;
        if (!documentedMap.has(mapKey)) {
            documentedMap.set(mapKey, []);
        }
        documentedMap.get(mapKey).push(doc);
    });
});

// Find matches and missing endpoints
const missing = [];
const matched = [];
const duplicateMatches = [];

extractedEndpoints.forEach(extracted => {
    const keys = createMatchingKeys(extracted);
    let foundMatch = false;
    let matches = [];
    
    keys.forEach(key => {
        const mapKey = `${extracted.method}:${key}`;
        if (documentedMap.has(mapKey)) {
            matches.push(...documentedMap.get(mapKey));
            foundMatch = true;
        }
    });
    
    if (foundMatch) {
        if (matches.length === 1) {
            matched.push({
                extracted: extracted,
                documented: matches[0],
                confidence: 'high'
            });
        } else {
            // Multiple matches - need manual review
            duplicateMatches.push({
                extracted: extracted,
                documented: matches,
                confidence: 'review'
            });
        }
    } else {
        missing.push(extracted);
    }
});

console.log(`## Matching Results`);
console.log(`- **Confirmed Matches**: ${matched.length}`);
console.log(`- **Multiple Matches (Need Review)**: ${duplicateMatches.length}`);
console.log(`- **Missing Documentation**: ${missing.length}\n`);

// Business priority classification
function classifyPriority(endpoint) {
    const path = (endpoint.fullPath || '').toLowerCase();
    const method = (endpoint.methodName || '').toLowerCase();
    
    // Critical: Core CRUD operations on main entities
    if (method.includes('create') || method.includes('update') || method.includes('manage') || method.includes('approve')) {
        if (path.includes('tong-place') || path.includes('contractor') || path.includes('user') || path.includes('attendance')) {
            return 'CRITICAL';
        }
    }
    
    // High: Important business operations
    if (method.includes('sign') || method.includes('auth') || path.includes('permission') || path.includes('emergency')) {
        return 'HIGH';
    }
    
    // Medium: Secondary features
    if (path.includes('profile') || path.includes('file') || path.includes('safety') || path.includes('document')) {
        return 'MEDIUM';
    }
    
    return 'LOW';
}

// Classify missing endpoints by priority
missing.forEach(endpoint => {
    endpoint.priority = classifyPriority(endpoint);
});

const byPriority = {
    CRITICAL: missing.filter(e => e.priority === 'CRITICAL'),
    HIGH: missing.filter(e => e.priority === 'HIGH'),
    MEDIUM: missing.filter(e => e.priority === 'MEDIUM'),
    LOW: missing.filter(e => e.priority === 'LOW')
};

console.log(`## Missing Endpoints by Priority\n`);

Object.keys(byPriority).forEach(priority => {
    console.log(`### ${priority} Priority (${byPriority[priority].length} endpoints)\n`);
    
    // Group by controller for better organization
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
            console.log(`- **${endpoint.method}** \`${endpoint.fullPath}\` - \`${endpoint.methodName}\``);
        });
        console.log('');
    });
});

// Generate final recommendation
console.log(`## Recommended Next 13 Endpoints for Documentation\n`);
const recommended = [
    ...byPriority.CRITICAL.slice(0, 8),
    ...byPriority.HIGH.slice(0, 3),
    ...byPriority.MEDIUM.slice(0, 2)
].slice(0, 13);

recommended.forEach((endpoint, idx) => {
    console.log(`${idx + 1}. **[${endpoint.priority}]** ${endpoint.method} \`${endpoint.fullPath}\`  
   - Method: \`${endpoint.methodName}\`  
   - File: \`${path.basename(endpoint.file)}\`  
   - Line: ${endpoint.line}\n`);
});

// Save comprehensive analysis
const analysis = {
    summary: {
        totalExtracted: extractedEndpoints.length,
        totalDocumented: documentedEndpoints.length,
        confirmed: matched.length,
        multipleMatches: duplicateMatches.length,
        missing: missing.length
    },
    missing: missing,
    matched: matched,
    duplicateMatches: duplicateMatches,
    byPriority: byPriority,
    recommended: recommended
};

fs.writeFileSync('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/precise_gap_analysis.json', 
    JSON.stringify(analysis, null, 2));

console.log('\n---');
console.log('✅ **Analysis Complete!**');
console.log(`📊 **Detailed analysis saved to**: \`precise_gap_analysis.json\``);
console.log(`🎯 **Ready to document ${missing.length} missing POST/PATCH endpoints**`);
console.log(`🔥 **Top priority**: ${byPriority.CRITICAL.length} CRITICAL endpoints`);

// Summary statistics for the user
console.log(`\n## Final Statistics`);
console.log(`- **Total Coverage**: ${((matched.length / extractedEndpoints.length) * 100).toFixed(1)}%`);
console.log(`- **CRITICAL Missing**: ${byPriority.CRITICAL.length}`);
console.log(`- **HIGH Missing**: ${byPriority.HIGH.length}`);
console.log(`- **MEDIUM Missing**: ${byPriority.MEDIUM.length}`);
console.log(`- **LOW Missing**: ${byPriority.LOW.length}`);