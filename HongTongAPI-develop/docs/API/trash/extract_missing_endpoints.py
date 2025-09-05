#!/usr/bin/env python3
"""
Script to extract all POST and PATCH endpoints from controllers
and identify missing documentation by cross-referencing with existing docs
"""

import os
import re
import json
from pathlib import Path

def extract_endpoints_from_controller(file_path):
    """Extract POST and PATCH endpoints from a controller file"""
    endpoints = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Find controller path
        controller_match = re.search(r"@Controller\(.*?path:\s*RESOURCE_ENUM\[['\"](.*?)['\"]\]", content, re.MULTILINE | re.DOTALL)
        if not controller_match:
            controller_match = re.search(r"@Controller\(['\"]([^'\"]*)['\"]", content)
        
        base_path = ""
        if controller_match:
            base_path = controller_match.group(1)
        
        # Extract POST and PATCH methods
        method_pattern = r"@(Post|Patch)\((.*?)\)\s*(?:async\s+)?(\w+)\s*\("
        matches = re.findall(method_pattern, content, re.MULTILINE | re.DOTALL)
        
        for method, route_param, method_name in matches:
            # Clean route parameter
            route = route_param.strip().replace("'", "").replace('"', "").replace('`', "")
            if not route or route == '()':
                route = '/'
            
            # Build full route
            if base_path:
                if route == '/':
                    full_route = f"{base_path}"
                else:
                    full_route = f"{base_path}{route}" if route.startswith('/') else f"{base_path}/{route}"
            else:
                full_route = route
            
            endpoints.append({
                'method': method.upper(),
                'route': full_route,
                'controller_method': method_name,
                'file': file_path
            })
    
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
    
    return endpoints

def get_existing_docs():
    """Get list of existing documentation files"""
    docs_dir = Path('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints')
    existing_docs = []
    
    for file_path in docs_dir.rglob('*.md'):
        if file_path.name != 'README.md':
            # Extract HTTP method and route from filename
            filename = file_path.name
            if filename.startswith(('POST-', 'PATCH-')):
                method = filename.split('-')[0]
                route_part = filename.replace(f'{method}-', '').replace('.md', '')
                existing_docs.append({
                    'method': method,
                    'route_part': route_part,
                    'file': str(file_path)
                })
    
    return existing_docs

def normalize_route(route):
    """Normalize route for comparison"""
    # Remove version prefix
    route = re.sub(r'^/v\d+', '', route)
    # Replace parameter patterns
    route = re.sub(r':(\w+)', r'{\1}', route)
    return route.lower()

def find_missing_endpoints():
    """Find endpoints that exist in controllers but lack documentation"""
    
    # Extract all endpoints from controllers
    handler_dir = Path('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler')
    all_endpoints = []
    
    for controller_file in handler_dir.rglob('*.controller.ts'):
        endpoints = extract_endpoints_from_controller(controller_file)
        all_endpoints.extend(endpoints)
    
    # Get existing documentation
    existing_docs = get_existing_docs()
    
    # Find missing endpoints
    missing_endpoints = []
    
    for endpoint in all_endpoints:
        if endpoint['method'] in ['POST', 'PATCH']:
            # Check if documentation exists for this endpoint
            found_doc = False
            normalized_route = normalize_route(endpoint['route'])
            
            for doc in existing_docs:
                if doc['method'] == endpoint['method']:
                    # Try to match route patterns
                    doc_route = doc['route_part'].lower()
                    
                    # Simple matching - could be improved
                    if (normalized_route in doc_route or 
                        doc_route in normalized_route or
                        # Match by controller method name
                        endpoint['controller_method'].lower() in doc_route):
                        found_doc = True
                        break
            
            if not found_doc:
                missing_endpoints.append(endpoint)
    
    return missing_endpoints, all_endpoints, existing_docs

def main():
    """Main function"""
    print("Extracting endpoints and identifying missing documentation...")
    
    missing_endpoints, all_endpoints, existing_docs = find_missing_endpoints()
    
    print(f"\nTotal POST/PATCH endpoints found: {len([e for e in all_endpoints if e['method'] in ['POST', 'PATCH']])}")
    print(f"Existing documentation files: {len(existing_docs)}")
    print(f"Missing documentation: {len(missing_endpoints)}")
    
    print(f"\n=== MISSING POST ENDPOINTS ===")
    post_missing = [e for e in missing_endpoints if e['method'] == 'POST']
    print(f"Count: {len(post_missing)}")
    for endpoint in post_missing[:10]:  # Show first 10
        print(f"POST {endpoint['route']} - {endpoint['controller_method']} ({os.path.basename(endpoint['file'])})")
    
    print(f"\n=== MISSING PATCH ENDPOINTS ===")
    patch_missing = [e for e in missing_endpoints if e['method'] == 'PATCH']
    print(f"Count: {len(patch_missing)}")
    for endpoint in patch_missing[:10]:  # Show first 10
        print(f"PATCH {endpoint['route']} - {endpoint['controller_method']} ({os.path.basename(endpoint['file'])})")
    
    # Write detailed results to file
    results = {
        'summary': {
            'total_endpoints': len([e for e in all_endpoints if e['method'] in ['POST', 'PATCH']]),
            'post_endpoints': len([e for e in all_endpoints if e['method'] == 'POST']),
            'patch_endpoints': len([e for e in all_endpoints if e['method'] == 'PATCH']),
            'existing_docs': len(existing_docs),
            'missing_post': len(post_missing),
            'missing_patch': len(patch_missing),
            'total_missing': len(missing_endpoints)
        },
        'missing_post_endpoints': post_missing,
        'missing_patch_endpoints': patch_missing,
        'all_endpoints': [e for e in all_endpoints if e['method'] in ['POST', 'PATCH']]
    }
    
    output_file = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/missing_endpoints_analysis.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    
    print(f"\nDetailed results written to: {output_file}")

if __name__ == "__main__":
    main()