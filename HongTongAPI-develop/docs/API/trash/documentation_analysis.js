const fs = require('fs');
const path = require('path');

function analyzeDocumentation() {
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
                    const endpoint = methodMatch[2];
                    
                    documentedEndpoints.push({
                        method: method,
                        endpoint: endpoint,
                        filename: file,
                        fullPath: fullPath,
                        category: path.basename(dir)
                    });
                }
            }
        }
    }
    
    walkDocsDir(docsDir);
    return documentedEndpoints;
}

// Load the extracted endpoints from previous script
const extractedEndpoints = JSON.parse(fs.readFileSync('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/endpoints_inventory.json'));
const documentedEndpoints = analyzeDocumentation();

console.log('# Documentation Analysis Report\n');
console.log(`## Summary`);
console.log(`- **Extracted POST/PATCH Endpoints**: ${extractedEndpoints.length}`);
console.log(`- **Documented POST/PATCH Endpoints**: ${documentedEndpoints.length}`);
console.log(`- **Potential Missing Documentation**: ${extractedEndpoints.length - documentedEndpoints.length}\n`);

// Create mappings for comparison
const documentedMap = new Map();
documentedEndpoints.forEach(doc => {
    // Normalize the endpoint for comparison
    const normalizedEndpoint = doc.endpoint
        .replace(/-/g, '/')
        .replace(/([A-Z][a-z]+)/g, (match) => match.toLowerCase())
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .toLowerCase();
    
    const key = `${doc.method}:${normalizedEndpoint}`;
    documentedMap.set(key, doc);
});

// Find missing endpoints
const missing = [];
const documented = [];

extractedEndpoints.forEach(extracted => {
    // Try to match with various normalization strategies
    const route = extracted.route.replace(/^\//, ''); // Remove leading slash
    const controllerPath = extracted.controllerPath.replace(/^\/v\d+/, ''); // Remove version prefix
    
    // Try different matching patterns
    const possibleKeys = [
        `${extracted.method}:${route}`,
        `${extracted.method}:${controllerPath}${route}`.replace(/\/+/g, '/'),
        `${extracted.method}:${route.replace(/:/g, '-')}`,
        `${extracted.method}:${route.replace(/\//g, '-')}`,
        `${extracted.method}:${route.replace(/:/g, '').replace(/\//g, '-')}`,
    ];
    
    let found = false;
    for (const key of possibleKeys) {
        if (documentedMap.has(key.toLowerCase())) {
            documented.push({
                extracted: extracted,
                documented: documentedMap.get(key.toLowerCase()),
                matchKey: key
            });
            found = true;
            break;
        }
    }
    
    if (!found) {
        missing.push(extracted);
    }
});

console.log(`## Missing Documentation (${missing.length} endpoints)\n`);

// Group missing by controller
const missingByController = {};
missing.forEach(endpoint => {
    const controllerFile = path.basename(endpoint.file);
    if (!missingByController[controllerFile]) {
        missingByController[controllerFile] = [];
    }
    missingByController[controllerFile].push(endpoint);
});

Object.keys(missingByController).sort().forEach(controller => {
    console.log(`### ${controller}`);
    missingByController[controller].forEach(endpoint => {
        console.log(`- **${endpoint.method}** \`${endpoint.fullPath}\` - \`${endpoint.methodName}\``);
    });
    console.log('');
});

console.log(`## Documented Endpoints (${documented.length} endpoints)\n`);
documented.forEach(match => {
    console.log(`✓ **${match.extracted.method}** \`${match.extracted.fullPath}\` → \`${match.documented.filename}\``);
});

// Save detailed analysis
const analysis = {
    summary: {
        extractedCount: extractedEndpoints.length,
        documentedCount: documentedEndpoints.length,
        missingCount: missing.length,
        documentedMatchedCount: documented.length
    },
    missing: missing,
    documented: documented,
    documentedEndpoints: documentedEndpoints
};

fs.writeFileSync('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/documentation_gap_analysis.json', 
    JSON.stringify(analysis, null, 2));

console.log('\n---\nDetailed analysis saved to: documentation_gap_analysis.json');

// Priority classification
console.log('\n## Priority Classification for Missing Endpoints\n');

const businessCriticalPatterns = [
    'create', 'update', 'patch', 'post', 'sign-in', 'sign-up', 'approve', 'manage'
];

const highPriorityPatterns = [
    'tong-place', 'contractor', 'partner-company', 'user', 'permission', 'attendance'
];

const mediumPriorityPatterns = [
    'safety', 'document', 'emergency', 'profile', 'file', 'team'
];

missing.forEach(endpoint => {
    const path = endpoint.fullPath.toLowerCase();
    const method = endpoint.methodName.toLowerCase();
    
    let priority = 'LOW';
    
    if (businessCriticalPatterns.some(pattern => method.includes(pattern) || path.includes(pattern))) {
        if (highPriorityPatterns.some(pattern => path.includes(pattern))) {
            priority = 'CRITICAL';
        } else {
            priority = 'HIGH';
        }
    } else if (mediumPriorityPatterns.some(pattern => path.includes(pattern))) {
        priority = 'MEDIUM';
    }
    
    endpoint.priority = priority;
});

// Group by priority
const byPriority = {
    CRITICAL: missing.filter(e => e.priority === 'CRITICAL'),
    HIGH: missing.filter(e => e.priority === 'HIGH'),
    MEDIUM: missing.filter(e => e.priority === 'MEDIUM'),
    LOW: missing.filter(e => e.priority === 'LOW')
};

Object.keys(byPriority).forEach(priority => {
    console.log(`### ${priority} Priority (${byPriority[priority].length} endpoints)`);
    byPriority[priority].forEach(endpoint => {
        console.log(`- **${endpoint.method}** \`${endpoint.fullPath}\` - \`${endpoint.methodName}\``);
    });
    console.log('');
});

console.log(`\n## Recommended Next 13 Endpoints to Document\n`);
const recommended = [
    ...byPriority.CRITICAL.slice(0, 8),
    ...byPriority.HIGH.slice(0, 3),
    ...byPriority.MEDIUM.slice(0, 2)
].slice(0, 13);

recommended.forEach((endpoint, idx) => {
    console.log(`${idx + 1}. **${endpoint.method}** \`${endpoint.fullPath}\` - \`${endpoint.methodName}\` [${endpoint.priority}]`);
});