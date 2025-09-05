#!/usr/bin/env python3
"""
Comprehensive endpoint extraction script to find ALL endpoints in the codebase
and compare with documented APIs to identify the remaining 51 undocumented APIs.
"""

import os
import re
import json
import glob
from pathlib import Path

def extract_endpoints_from_controller(file_path):
    """Extract all HTTP endpoints from a NestJS controller file"""
    endpoints = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
    except:
        return endpoints
    
    # Find controller class and base route
    controller_match = re.search(r'@Controller\([\'"`]([^\'"`)]*)[\'"`]\)', content)
    base_route = controller_match.group(1) if controller_match else ''
    
    # Clean up base route
    if base_route.startswith('/'):
        base_route = base_route[1:]
    
    # Find all HTTP method decorators
    method_patterns = [
        (r'@Get\(\s*[\'"`]([^\'"`]*)[\'"`]\s*\)', 'GET'),
        (r'@Post\(\s*[\'"`]([^\'"`]*)[\'"`]\s*\)', 'POST'),
        (r'@Put\(\s*[\'"`]([^\'"`]*)[\'"`]\s*\)', 'PUT'),
        (r'@Patch\(\s*[\'"`]([^\'"`]*)[\'"`]\s*\)', 'PATCH'),
        (r'@Delete\(\s*[\'"`]([^\'"`]*)[\'"`]\s*\)', 'DELETE'),
        (r'@Get\(\)', 'GET'),
        (r'@Post\(\)', 'POST'),
        (r'@Put\(\)', 'PUT'),
        (r'@Patch\(\)', 'PATCH'),
        (r'@Delete\(\)', 'DELETE')
    ]
    
    # Extract function names for context
    function_matches = re.findall(r'(@(?:Get|Post|Put|Patch|Delete)(?:\([^)]*\))?)\s*\n\s*(?:async\s+)?(\w+)\s*\(', content, re.MULTILINE)
    
    for pattern, method in method_patterns:
        matches = re.finditer(pattern, content, re.MULTILINE)
        for match in matches:
            if len(match.groups()) > 0:  # Has route parameter
                route = match.group(1)
            else:  # No route parameter (empty decorator)
                route = ''
            
            # Construct full path
            full_path = ''
            if base_route:
                full_path = f"/{base_route}"
            if route:
                if not route.startswith('/'):
                    full_path += f"/{route}"
                else:
                    full_path += route
            if not full_path:
                full_path = '/'
                
            # Find associated function name
            function_name = ''
            decorator_pos = match.start()
            for func_match in function_matches:
                if func_match[0] in match.group(0):
                    function_name = func_match[1]
                    break
            
            endpoints.append({
                'method': method,
                'path': full_path,
                'controller': os.path.basename(file_path),
                'function': function_name,
                'full_path': file_path
            })
    
    return endpoints

def load_documented_apis():
    """Load the list of documented APIs from the progress file"""
    documented = set()
    
    try:
        progress_file = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/API_DOCUMENTATION_PROGRESS.json'
        with open(progress_file, 'r', encoding='utf-8') as file:
            data = json.load(file)
            
        if 'completedAPIs' in data:
            for api in data['completedAPIs']:
                if 'method' in api and 'path' in api:
                    # Normalize the path
                    path = api['path']
                    if not path.startswith('/'):
                        path = '/' + path
                    documented.add(f"{api['method']} {path}")
                    
    except Exception as e:
        print(f"Error loading documented APIs: {e}")
    
    return documented

def main():
    """Main function to extract all endpoints and compare with documented ones"""
    
    # Find all controller files
    controller_files = []
    src_handler_path = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler'
    
    for root, dirs, files in os.walk(src_handler_path):
        for file in files:
            if file.endswith('.controller.ts'):
                controller_files.append(os.path.join(root, file))
    
    # Also check main app controllers
    main_controllers = [
        '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/app.controller.ts',
        '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/app.default.controller.ts'
    ]
    
    for controller in main_controllers:
        if os.path.exists(controller) and controller not in controller_files:
            controller_files.append(controller)
    
    print(f"Found {len(controller_files)} controller files")
    
    # Extract all endpoints
    all_endpoints = []
    for controller_file in controller_files:
        endpoints = extract_endpoints_from_controller(controller_file)
        all_endpoints.extend(endpoints)
    
    print(f"Extracted {len(all_endpoints)} total endpoints")
    
    # Load documented APIs
    documented_apis = load_documented_apis()
    print(f"Found {len(documented_apis)} documented APIs")
    
    # Find undocumented endpoints
    undocumented = []
    for endpoint in all_endpoints:
        api_signature = f"{endpoint['method']} {endpoint['path']}"
        if api_signature not in documented_apis:
            undocumented.append(endpoint)
    
    print(f"Found {len(undocumented)} undocumented endpoints")
    
    # Group by controller for better analysis
    by_controller = {}
    for endpoint in undocumented:
        controller = endpoint['controller']
        if controller not in by_controller:
            by_controller[controller] = []
        by_controller[controller].append(endpoint)
    
    # Generate output
    result = {
        'summary': {
            'total_endpoints': len(all_endpoints),
            'documented_apis': len(documented_apis),
            'undocumented_endpoints': len(undocumented),
            'controllers_analyzed': len(controller_files)
        },
        'undocumented_by_controller': by_controller,
        'all_undocumented': undocumented,
        'controller_files': controller_files
    }
    
    # Save results
    output_file = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/final_undocumented_analysis.json'
    with open(output_file, 'w', encoding='utf-8') as file:
        json.dump(result, file, indent=2, ensure_ascii=False)
    
    print(f"Results saved to {output_file}")
    
    # Print summary
    print("\n=== SUMMARY ===")
    print(f"Total endpoints found: {len(all_endpoints)}")
    print(f"Documented APIs: {len(documented_apis)}")
    print(f"Undocumented endpoints: {len(undocumented)}")
    print(f"Controllers with undocumented endpoints: {len(by_controller)}")
    
    print("\n=== UNDOCUMENTED BY CONTROLLER ===")
    for controller, endpoints in sorted(by_controller.items()):
        print(f"{controller}: {len(endpoints)} endpoints")
        for ep in endpoints[:3]:  # Show first 3
            print(f"  - {ep['method']} {ep['path']} ({ep['function']})")
        if len(endpoints) > 3:
            print(f"  ... and {len(endpoints) - 3} more")
    
    return result

if __name__ == '__main__':
    main()