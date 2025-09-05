const fs = require('fs');
const path = require('path');

function extractEndpoints() {
    const endpoints = [];
    const controllersDir = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler';
    
    function processFile(filePath) {
        const content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n');
        
        let currentController = '';
        let currentMethod = '';
        let currentRoute = '';
        
        // Extract controller route
        const controllerMatch = content.match(/@Controller\(\s*\{\s*version:\s*['"]([^'"]*)['"]\s*,\s*path:\s*([^}]*)\s*\}\s*\)/);
        if (controllerMatch) {
            const version = controllerMatch[1];
            const pathMatch = controllerMatch[2];
            // Extract RESOURCE_ENUM value if present
            if (pathMatch.includes('RESOURCE_ENUM')) {
                const resourceMatch = content.match(/RESOURCE_ENUM\[['"]([^'"]*)['"]\]/g);
                if (resourceMatch && resourceMatch.length > 1) {
                    const basePath = resourceMatch[1].replace(/RESOURCE_ENUM\[['"]|['"]\]/g, '');
                    currentController = `/v${version}${basePath}`;
                }
            } else {
                currentController = `/v${version}${pathMatch.replace(/['"]/g, '')}`;
            }
        }
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            // Check for POST or PATCH decorators
            const methodMatch = line.match(/@(Post|Patch)\(['"]([^'"]*)['"]\)/);
            if (methodMatch) {
                currentMethod = methodMatch[1].toUpperCase();
                currentRoute = methodMatch[2];
                
                // Find the actual method definition
                let methodName = '';
                for (let j = i + 1; j < lines.length && j < i + 20; j++) {
                    const nextLine = lines[j].trim();
                    const funcMatch = nextLine.match(/async\s+(\w+)\s*\(/);
                    if (funcMatch) {
                        methodName = funcMatch[1];
                        break;
                    }
                }
                
                endpoints.push({
                    method: currentMethod,
                    controllerPath: currentController,
                    route: currentRoute,
                    fullPath: `${currentController}${currentRoute}`,
                    methodName: methodName,
                    file: filePath,
                    line: i + 1
                });
            }
        }
    }
    
    function walkDir(dir) {
        const files = fs.readdirSync(dir);
        
        for (const file of files) {
            const fullPath = path.join(dir, file);
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory()) {
                walkDir(fullPath);
            } else if (file.endsWith('.controller.ts')) {
                processFile(fullPath);
            }
        }
    }
    
    walkDir(controllersDir);
    
    return endpoints;
}

const endpoints = extractEndpoints();

console.log('# Complete POST and PATCH Endpoint Inventory\n');
console.log(`Total Endpoints Found: ${endpoints.length}`);
console.log(`POST Methods: ${endpoints.filter(e => e.method === 'POST').length}`);
console.log(`PATCH Methods: ${endpoints.filter(e => e.method === 'PATCH').length}\n`);

// Group by controller
const byController = {};
endpoints.forEach(endpoint => {
    const controllerFile = path.basename(endpoint.file);
    if (!byController[controllerFile]) {
        byController[controllerFile] = [];
    }
    byController[controllerFile].push(endpoint);
});

Object.keys(byController).sort().forEach(controller => {
    console.log(`\n## ${controller}`);
    byController[controller].forEach(endpoint => {
        console.log(`- **${endpoint.method}** \`${endpoint.fullPath}\` - ${endpoint.methodName}`);
    });
});

// Create JSON output for further processing
fs.writeFileSync('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/endpoints_inventory.json', 
    JSON.stringify(endpoints, null, 2));

console.log('\n\n---\nDetailed JSON inventory saved to: endpoints_inventory.json');