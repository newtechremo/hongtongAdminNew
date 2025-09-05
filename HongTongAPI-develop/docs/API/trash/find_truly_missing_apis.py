#!/usr/bin/env python3
"""
Find truly missing APIs by comparing actual endpoints in controllers
with actual documentation files on disk, ignoring the potentially 
inconsistent progress tracking file.
"""

import os
import re
import json
import glob
from pathlib import Path

def find_all_documentation_files():
    """Find all actual API documentation files"""
    docs_dir = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints'
    documented_apis = set()
    
    for root, dirs, files in os.walk(docs_dir):
        for file in files:
            if file.endswith('.md') and file != 'README.md':
                # Parse filename to extract method and path
                # Format: METHOD-path-with-dashes.md
                if '-' in file:
                    parts = file.replace('.md', '').split('-', 1)
                    if len(parts) >= 2:
                        method = parts[0]
                        # Convert dash-separated path back to actual path
                        path_part = parts[1]
                        # This is approximate - we'll need to map back
                        documented_apis.add(file)
    
    return documented_apis

def extract_simple_endpoints_from_controller(file_path):
    """Simple endpoint extraction focusing on unique identification"""
    endpoints = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
    except:
        return endpoints
    
    # Find all HTTP method decorators
    patterns = [
        r'@Get\s*\(\s*[\'"`]?([^\'"`\)]*)[\'"`]?\s*\)\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(',
        r'@Post\s*\(\s*[\'"`]?([^\'"`\)]*)[\'"`]?\s*\)\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(',
        r'@Put\s*\(\s*[\'"`]?([^\'"`\)]*)[\'"`]?\s*\)\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(',
        r'@Patch\s*\(\s*[\'"`]?([^\'"`\)]*)[\'"`]?\s*\)\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(',
        r'@Delete\s*\(\s*[\'"`]?([^\'"`\)]*)[\'"`]?\s*\)\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(',
    ]
    
    methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
    
    for i, pattern in enumerate(patterns):
        matches = re.finditer(pattern, content, re.MULTILINE | re.DOTALL)
        for match in matches:
            route = match.group(1) if match.group(1) else ''
            function_name = match.group(2)
            
            endpoints.append({
                'method': methods[i],
                'route': route,
                'function': function_name,
                'controller': os.path.basename(file_path),
                'controller_path': file_path
            })
    
    return endpoints

def create_endpoint_signature(method, controller, function, route):
    """Create a unique signature for an endpoint"""
    controller_name = controller.replace('.controller.ts', '')
    return f"{method}:{controller_name}:{function}:{route}"

def find_potential_doc_file(method, controller, function, route):
    """Try to find potential documentation file names for an endpoint"""
    controller_name = controller.replace('.controller.ts', '').replace('-', '')
    
    # Common patterns for doc file names
    route_clean = route.replace(':', '').replace('/', '-').strip('-')
    if not route_clean:
        route_clean = 'root'
    
    potential_names = [
        f"{method}-{controller_name}-{route_clean}.md",
        f"{method}-{route_clean}.md",
        f"{method}-{controller_name}.md",
        f"{method}-{function}.md",
    ]
    
    return potential_names

def main():
    """Find truly missing APIs"""
    
    # Find all controller files
    controller_files = []
    src_handler_path = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler'
    
    for root, dirs, files in os.walk(src_handler_path):
        for file in files:
            if file.endswith('.controller.ts'):
                controller_files.append(os.path.join(root, file))
    
    print(f"Analyzing {len(controller_files)} controller files...")
    
    # Extract all endpoints
    all_endpoints = []
    for controller_file in controller_files:
        endpoints = extract_simple_endpoints_from_controller(controller_file)
        all_endpoints.extend(endpoints)
    
    print(f"Found {len(all_endpoints)} total endpoints in controllers")
    
    # Find all documentation files
    documented_files = find_all_documentation_files()
    print(f"Found {len(documented_files)} documentation files")
    
    # Get all actual doc files with their paths
    docs_dir = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints'
    all_doc_files = []
    for root, dirs, files in os.walk(docs_dir):
        for file in files:
            if file.endswith('.md') and file != 'README.md':
                all_doc_files.append(os.path.join(root, file))
    
    print(f"Found {len(all_doc_files)} total .md files")
    
    # Manual mapping check - let's see some examples
    print("\\n=== SAMPLE ENDPOINTS ===")
    for i, ep in enumerate(all_endpoints[:10]):
        print(f"{ep['method']} {ep['route']} ({ep['function']}) in {ep['controller']}")
        if i >= 9:
            break
    
    print("\\n=== SAMPLE DOC FILES ===")
    for i, doc in enumerate(all_doc_files[:10]):
        print(f"{os.path.basename(doc)}")
        if i >= 9:
            break
    
    # For now, let's focus on a specific problematic controller to understand the pattern
    print("\\n=== FOCUSING ON SPECIFIC CONTROLLERS ===")
    
    # Let's check the users controller which had many undocumented
    users_endpoints = [ep for ep in all_endpoints if 'users.controller.ts' in ep['controller']]
    print(f"\\nUsers controller has {len(users_endpoints)} endpoints:")
    for ep in users_endpoints[:5]:
        print(f"  {ep['method']} {ep['route']} ({ep['function']})")
    
    # Check what docs exist that might be users-related
    users_docs = [doc for doc in all_doc_files if 'users' in doc.lower() or 'user' in os.path.basename(doc).lower()]
    print(f"\\nFound {len(users_docs)} potentially users-related docs:")
    for doc in users_docs[:5]:
        print(f"  {os.path.basename(doc)}")
    
    # Let's also check simpler controllers
    simple_controllers = ['status.controller.ts', 'files.controller.ts', 'profiles.controller.ts']
    for controller in simple_controllers:
        controller_endpoints = [ep for ep in all_endpoints if controller in ep['controller']]
        if controller_endpoints:
            print(f"\\n{controller} has {len(controller_endpoints)} endpoints:")
            for ep in controller_endpoints:
                print(f"  {ep['method']} {ep['route']} ({ep['function']})")
    
    # Save detailed results for further analysis
    result = {
        'summary': {
            'total_endpoints_found': len(all_endpoints),
            'total_doc_files': len(all_doc_files),
            'controllers_analyzed': len(controller_files)
        },
        'endpoints': all_endpoints,
        'documentation_files': [os.path.basename(f) for f in all_doc_files],
        'sample_analysis': {
            'users_endpoints': len(users_endpoints),
            'users_docs': len(users_docs)
        }
    }
    
    output_file = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/missing_apis_analysis.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(result, f, indent=2, ensure_ascii=False)
    
    print(f"\\nDetailed results saved to {output_file}")
    
    return result

if __name__ == '__main__':
    main()