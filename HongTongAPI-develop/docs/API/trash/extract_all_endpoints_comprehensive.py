#!/usr/bin/env python3
"""
Comprehensive endpoint extraction script to identify truly undocumented APIs
for Batch 32 documentation project.
"""

import os
import re
import json
from pathlib import Path

def extract_endpoints_from_controller(file_path):
    """Extract HTTP endpoints from a TypeScript controller file."""
    endpoints = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Extract controller path and version
        controller_match = re.search(r'@Controller\(.*path:\s*[\'"]([^\'"]*)[\'"].*\)', content)
        version_match = re.search(r'version:\s*[\'"](\d+)[\'"]', content)
        
        controller_path = controller_match.group(1) if controller_match else ""
        version = version_match.group(1) if version_match else "1"
        
        # Find all HTTP method decorators with their routes
        method_pattern = r'@(Get|Post|Patch|Delete|Put)\([\'"]?([^\'"]*)[\'"]?\)'
        method_matches = re.finditer(method_pattern, content, re.IGNORECASE)
        
        for match in method_matches:
            method = match.group(1).upper()
            route = match.group(2)
            
            # Clean and construct full path
            if route.startswith('/'):
                route = route[1:]
            
            full_path = f"/v{version}/{controller_path}"
            if route:
                full_path += f"/{route}"
            
            # Clean multiple slashes
            full_path = re.sub(r'/+', '/', full_path)
            
            endpoints.append({
                'method': method,
                'path': full_path,
                'raw_route': route,
                'controller_file': file_path,
                'controller_path': controller_path
            })
    
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
    
    return endpoints

def find_documented_endpoints():
    """Find all documented endpoints from the docs directory."""
    documented = set()
    docs_dir = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints"
    
    if not os.path.exists(docs_dir):
        return documented
    
    for root, dirs, files in os.walk(docs_dir):
        for file in files:
            if file.endswith('.md') and not file.startswith('README'):
                # Extract method and path from filename
                # Format: METHOD-path-segments.md
                parts = file.replace('.md', '').split('-', 1)
                if len(parts) >= 2:
                    method = parts[0]
                    path_part = parts[1]
                    
                    # Convert filename format to API path
                    # Replace - with / and handle parameters
                    api_path = '/' + path_part.replace('-', '/')
                    documented.add(f"{method} {api_path}")
    
    return documented

def main():
    """Main function to extract all endpoints and identify undocumented ones."""
    
    # Find all controller files
    handler_dir = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler"
    controller_files = []
    
    for root, dirs, files in os.walk(handler_dir):
        for file in files:
            if file.endswith('.controller.ts'):
                controller_files.append(os.path.join(root, file))
    
    print(f"Found {len(controller_files)} controller files")
    
    # Extract all endpoints
    all_endpoints = []
    for controller_file in controller_files:
        endpoints = extract_endpoints_from_controller(controller_file)
        all_endpoints.extend(endpoints)
    
    print(f"Extracted {len(all_endpoints)} total endpoints")
    
    # Find documented endpoints
    documented = find_documented_endpoints()
    print(f"Found {len(documented)} documented endpoints")
    
    # Identify undocumented endpoints
    undocumented = []
    
    for endpoint in all_endpoints:
        endpoint_signature = f"{endpoint['method']} {endpoint['path']}"
        
        # Check various possible documentation patterns
        is_documented = False
        for doc_sig in documented:
            if endpoint['method'] in doc_sig and endpoint['controller_path'] in doc_sig:
                is_documented = True
                break
        
        if not is_documented:
            undocumented.append(endpoint)
    
    # Group undocumented endpoints by controller
    controller_groups = {}
    for endpoint in undocumented:
        controller_name = endpoint['controller_path'] or 'root'
        if controller_name not in controller_groups:
            controller_groups[controller_name] = []
        controller_groups[controller_name].append(endpoint)
    
    # Output results
    results = {
        'summary': {
            'total_controllers': len(controller_files),
            'total_endpoints': len(all_endpoints),
            'documented_endpoints': len(documented),
            'undocumented_endpoints': len(undocumented),
            'undocumented_controllers': len(controller_groups)
        },
        'undocumented_by_controller': controller_groups,
        'all_endpoints': all_endpoints
    }
    
    # Save results
    with open('comprehensive_endpoint_analysis.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    # Print summary
    print("\n=== COMPREHENSIVE ENDPOINT ANALYSIS ===")
    print(f"Total Controllers: {results['summary']['total_controllers']}")
    print(f"Total Endpoints: {results['summary']['total_endpoints']}")
    print(f"Documented Endpoints: {results['summary']['documented_endpoints']}")
    print(f"Undocumented Endpoints: {results['summary']['undocumented_endpoints']}")
    
    print("\n=== UNDOCUMENTED ENDPOINTS BY CONTROLLER ===")
    for controller, endpoints in controller_groups.items():
        print(f"\n{controller} ({len(endpoints)} endpoints):")
        for endpoint in endpoints[:5]:  # Show first 5
            print(f"  {endpoint['method']} {endpoint['path']}")
        if len(endpoints) > 5:
            print(f"  ... and {len(endpoints) - 5} more")
    
    print(f"\n=== HIGH-PRIORITY UNDOCUMENTED ENDPOINTS FOR BATCH 32 ===")
    
    # Prioritize endpoints based on business value
    priority_controllers = [
        'teams', 'files', 'job-titles', 'tong-place-approve', 
        'referral-codes', 'subscribe-plans', 'quota-templates',
        'tong-place-permission-profiles', 'contractor-permission-profiles',
        'partner-company-permission-profiles', 'file-share-tong-place-permission-profiles',
        'file-share-contractor-permission-profiles', 'file-share-partner-company-permission-profiles'
    ]
    
    batch_32_candidates = []
    for controller in priority_controllers:
        if controller in controller_groups:
            batch_32_candidates.extend(controller_groups[controller][:10])  # Max 10 per controller
    
    # Add some endpoints from other controllers if we need more
    other_endpoints = []
    for controller, endpoints in controller_groups.items():
        if controller not in priority_controllers:
            other_endpoints.extend(endpoints)
    
    # Sort by controller complexity and add to fill batch
    batch_32_candidates.extend(other_endpoints[:35-len(batch_32_candidates)])
    
    print(f"\nSelected {len(batch_32_candidates[:35])} endpoints for Batch 32:")
    for i, endpoint in enumerate(batch_32_candidates[:35], 1):
        print(f"{i:2d}. {endpoint['method']} {endpoint['path']} ({endpoint['controller_path']})")

if __name__ == "__main__":
    main()