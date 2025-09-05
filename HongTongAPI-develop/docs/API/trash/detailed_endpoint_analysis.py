#!/usr/bin/env python3
"""
Detailed endpoint analysis to identify truly undocumented APIs by examining
actual endpoint implementations and cross-referencing with existing documentation.
"""

import os
import re
import json
from pathlib import Path

def normalize_path(path):
    """Normalize API path for comparison."""
    # Remove version prefix
    path = re.sub(r'^/v\d+', '', path)
    # Remove leading/trailing slashes
    path = path.strip('/')
    # Replace parameter patterns
    path = re.sub(r':\w+', '{param}', path)
    return path

def extract_endpoints_with_context(file_path):
    """Extract HTTP endpoints with additional context."""
    endpoints = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        
        content = ''.join(lines)
        
        # Extract controller metadata
        controller_match = re.search(r'@Controller\([^)]*\)', content)
        controller_path = ""
        version = "1"
        
        if controller_match:
            controller_text = controller_match.group(0)
            path_match = re.search(r'path:\s*[\'"]([^\'"]*)[\'"]', controller_text)
            if path_match:
                controller_path = path_match.group(1)
            version_match = re.search(r'version:\s*[\'"](\d+)[\'"]', controller_text)
            if version_match:
                version = version_match.group(1)
        
        # Extract endpoints with line context
        for i, line in enumerate(lines):
            method_match = re.match(r'\s*@(Get|Post|Patch|Delete|Put)\([\'"]?([^\'"]*)[\'"]?\)', line.strip())
            if method_match:
                method = method_match.group(1).upper()
                route = method_match.group(2)
                
                # Look for the actual method definition
                method_name = None
                for j in range(i + 1, min(i + 5, len(lines))):
                    async_match = re.search(r'async\s+(\w+)\s*\(', lines[j])
                    if async_match:
                        method_name = async_match.group(1)
                        break
                    normal_match = re.search(r'(\w+)\s*\([^)]*\)\s*{', lines[j])
                    if normal_match and not normal_match.group(1) in ['if', 'for', 'while', 'catch']:
                        method_name = normal_match.group(1)
                        break
                
                # Construct full path
                if route.startswith('/'):
                    route = route[1:]
                
                full_path = f"/v{version}"
                if controller_path:
                    full_path += f"/{controller_path}"
                if route:
                    full_path += f"/{route}"
                
                # Clean multiple slashes
                full_path = re.sub(r'/+', '/', full_path)
                
                endpoints.append({
                    'method': method,
                    'path': full_path,
                    'normalized_path': normalize_path(full_path),
                    'raw_route': route,
                    'controller_file': file_path,
                    'controller_path': controller_path,
                    'method_name': method_name,
                    'line_number': i + 1,
                    'implementation_exists': method_name is not None
                })
    
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
    
    return endpoints

def find_all_documented_patterns():
    """Find all documented endpoint patterns from documentation files."""
    documented_patterns = set()
    docs_dir = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints"
    
    if not os.path.exists(docs_dir):
        return documented_patterns
    
    for root, dirs, files in os.walk(docs_dir):
        for file in files:
            if file.endswith('.md') and not file.startswith('README') and not file.startswith('BATCH'):
                file_path = os.path.join(root, file)
                
                # Extract from filename
                filename_pattern = file.replace('.md', '')
                if '-' in filename_pattern:
                    parts = filename_pattern.split('-', 1)
                    method = parts[0].upper()
                    path_segment = parts[1]
                    
                    # Convert filename to path pattern
                    api_path = path_segment.replace('-', '/')
                    normalized = normalize_path('/' + api_path)
                    documented_patterns.add(f"{method}:{normalized}")
                
                # Also extract from file content
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                        
                        # Look for endpoint definitions in the content
                        endpoint_matches = re.findall(r'(GET|POST|PATCH|DELETE|PUT)\s+([/\w\-:{}]+)', content, re.IGNORECASE)
                        for match in endpoint_matches:
                            method, path = match
                            normalized = normalize_path(path)
                            documented_patterns.add(f"{method.upper()}:{normalized}")
                
                except Exception as e:
                    continue
    
    return documented_patterns

def analyze_endpoints_detailed():
    """Perform detailed endpoint analysis."""
    
    # Find all controller files
    handler_dir = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler"
    controller_files = []
    
    for root, dirs, files in os.walk(handler_dir):
        for file in files:
            if file.endswith('.controller.ts'):
                controller_files.append(os.path.join(root, file))
    
    print(f"Analyzing {len(controller_files)} controller files...")
    
    # Extract all endpoints with context
    all_endpoints = []
    for controller_file in controller_files:
        endpoints = extract_endpoints_with_context(controller_file)
        all_endpoints.extend(endpoints)
    
    print(f"Extracted {len(all_endpoints)} total endpoints")
    
    # Find documented patterns
    documented_patterns = find_all_documented_patterns()
    print(f"Found {len(documented_patterns)} documented patterns")
    
    # Identify truly undocumented endpoints
    undocumented = []
    
    for endpoint in all_endpoints:
        if not endpoint['implementation_exists']:
            continue  # Skip stub endpoints
        
        endpoint_pattern = f"{endpoint['method']}:{endpoint['normalized_path']}"
        
        # Check if documented
        is_documented = False
        for doc_pattern in documented_patterns:
            if doc_pattern == endpoint_pattern:
                is_documented = True
                break
            
            # Flexible matching for similar patterns
            doc_method, doc_path = doc_pattern.split(':', 1)
            if (doc_method == endpoint['method'] and 
                (doc_path in endpoint['normalized_path'] or endpoint['normalized_path'] in doc_path)):
                is_documented = True
                break
        
        if not is_documented:
            undocumented.append(endpoint)
    
    # Categorize undocumented endpoints
    categories = {
        'system_integration': [],
        'file_management': [],
        'permission_management': [],
        'administrative': [],
        'analytics': [],
        'workflow': [],
        'other': []
    }
    
    for endpoint in undocumented:
        controller = endpoint['controller_path']
        path = endpoint['path'].lower()
        
        if any(term in controller for term in ['file', 'upload', 'download']):
            categories['file_management'].append(endpoint)
        elif any(term in controller for term in ['permission', 'role', 'auth']):
            categories['permission_management'].append(endpoint)
        elif any(term in controller for term in ['admin', 'back-office', 'system']):
            categories['administrative'].append(endpoint)
        elif any(term in controller for term in ['count', 'analytics', 'report']):
            categories['analytics'].append(endpoint)
        elif any(term in controller for term in ['approval', 'workflow', 'process']):
            categories['workflow'].append(endpoint)
        elif any(term in controller for term in ['integration', 'external', 'api']):
            categories['system_integration'].append(endpoint)
        else:
            categories['other'].append(endpoint)
    
    # Print detailed results
    print(f"\n=== DETAILED ANALYSIS RESULTS ===")
    print(f"Total Endpoints: {len(all_endpoints)}")
    print(f"Implemented Endpoints: {len([e for e in all_endpoints if e['implementation_exists']])}")
    print(f"Documented Patterns: {len(documented_patterns)}")
    print(f"Undocumented Endpoints: {len(undocumented)}")
    
    print(f"\n=== UNDOCUMENTED ENDPOINTS BY CATEGORY ===")
    for category, endpoints in categories.items():
        if endpoints:
            print(f"\n{category.upper().replace('_', ' ')} ({len(endpoints)} endpoints):")
            for endpoint in endpoints[:5]:
                print(f"  {endpoint['method']} {endpoint['path']} ({endpoint['controller_path']})")
            if len(endpoints) > 5:
                print(f"  ... and {len(endpoints) - 5} more")
    
    # Select high-priority endpoints for Batch 32
    batch_32_candidates = []
    
    # Priority order
    priority_categories = [
        'system_integration',
        'file_management', 
        'permission_management',
        'administrative',
        'workflow',
        'analytics',
        'other'
    ]
    
    for category in priority_categories:
        remaining_slots = 35 - len(batch_32_candidates)
        if remaining_slots <= 0:
            break
            
        # Add endpoints from this category
        category_endpoints = categories[category]
        batch_32_candidates.extend(category_endpoints[:remaining_slots])
    
    print(f"\n=== BATCH 32 CANDIDATES ({len(batch_32_candidates)} endpoints) ===")
    for i, endpoint in enumerate(batch_32_candidates, 1):
        print(f"{i:2d}. {endpoint['method']} {endpoint['path']}")
        print(f"    Controller: {endpoint['controller_path']}")
        print(f"    Method: {endpoint['method_name']}")
        print(f"    File: {os.path.basename(endpoint['controller_file'])}")
        print()
    
    # Save results
    results = {
        'analysis_summary': {
            'total_endpoints': len(all_endpoints),
            'implemented_endpoints': len([e for e in all_endpoints if e['implementation_exists']]),
            'documented_patterns': len(documented_patterns),
            'undocumented_endpoints': len(undocumented)
        },
        'categories': {k: len(v) for k, v in categories.items()},
        'batch_32_candidates': batch_32_candidates[:35],
        'all_undocumented': undocumented
    }
    
    with open('detailed_endpoint_analysis.json', 'w') as f:
        json.dump(results, f, indent=2, default=str)
    
    print(f"Detailed analysis saved to detailed_endpoint_analysis.json")
    return results

if __name__ == "__main__":
    analyze_endpoints_detailed()