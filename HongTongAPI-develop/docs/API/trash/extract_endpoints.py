#!/usr/bin/env python3
"""
Script to extract all API endpoints from NestJS controller files
"""
import os
import re
import json
from pathlib import Path

def extract_controller_info(file_path):
    """Extract controller base path and endpoints from a controller file"""
    endpoints = []
    base_path = ""
    controller_name = ""
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Extract controller decorator
        controller_match = re.search(r'@Controller\((.*?)\)', content, re.DOTALL)
        if controller_match:
            controller_def = controller_match.group(1)
            # Parse version and path from controller decorator
            if 'version:' in controller_def and 'path:' in controller_def:
                version_match = re.search(r'version:\s*[\'"](\d+)[\'"]', controller_def)
                path_match = re.search(r'path:\s*([^\s,}]+)', controller_def)
                if version_match and path_match:
                    version = version_match.group(1)
                    path_expr = path_match.group(1)
                    # Handle RESOURCE_ENUM expressions
                    if 'RESOURCE_ENUM' in path_expr:
                        # Extract the key from RESOURCE_ENUM['/key']
                        key_match = re.search(r"RESOURCE_ENUM\[['\"]([^'\"]+)['\"]\]", path_expr)
                        if key_match:
                            base_path = f"/v{version}{key_match.group(1)}"
            elif isinstance(controller_def, str) and controller_def.strip():
                # Simple string path
                base_path = controller_def.strip().strip('\'"')
        
        # Extract all HTTP method decorators
        methods = ['Get', 'Post', 'Put', 'Patch', 'Delete']
        method_pattern = r'@(' + '|'.join(methods) + r')\((.*?)\)'
        
        for match in re.finditer(method_pattern, content, re.DOTALL):
            method = match.group(1).upper()
            route_def = match.group(2).strip()
            
            # Extract route path
            route_path = ""
            if route_def:
                # Handle string routes like @Get('users')
                if route_def.startswith("'") or route_def.startswith('"'):
                    route_path = route_def.strip('\'"')
                else:
                    # Handle multiline or complex route definitions
                    route_match = re.search(r"['\"]([^'\"]*)['\"]", route_def)
                    if route_match:
                        route_path = route_match.group(1)
            
            # Build full endpoint path
            full_path = base_path
            if route_path:
                if not route_path.startswith('/'):
                    full_path += '/' + route_path
                else:
                    full_path += route_path
            
            endpoints.append({
                'method': method,
                'path': full_path,
                'route': route_path,
                'file': os.path.basename(file_path)
            })
    
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
    
    return endpoints

def main():
    handler_dir = Path("/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler")
    all_endpoints = []
    
    # Find all controller files
    controller_files = list(handler_dir.glob("**/*controller.ts"))
    
    print(f"Found {len(controller_files)} controller files")
    
    for file_path in controller_files:
        print(f"Processing: {file_path}")
        endpoints = extract_controller_info(file_path)
        all_endpoints.extend(endpoints)
    
    # Sort endpoints by path and method
    all_endpoints.sort(key=lambda x: (x['path'], x['method']))
    
    # Output results
    print(f"\nTotal endpoints found: {len(all_endpoints)}\n")
    
    # Save to JSON file
    output_file = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/extracted_endpoints.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(all_endpoints, f, indent=2, ensure_ascii=False)
    
    # Print summary by controller
    controller_summary = {}
    for endpoint in all_endpoints:
        controller = endpoint['file']
        if controller not in controller_summary:
            controller_summary[controller] = 0
        controller_summary[controller] += 1
    
    print("Endpoints by controller:")
    for controller, count in sorted(controller_summary.items()):
        print(f"  {controller}: {count} endpoints")
    
    print(f"\nResults saved to: {output_file}")
    
    # Print first 20 endpoints as sample
    print("\nFirst 20 endpoints:")
    for i, endpoint in enumerate(all_endpoints[:20]):
        print(f"  {endpoint['method']} {endpoint['path']} ({endpoint['file']})")

if __name__ == "__main__":
    main()