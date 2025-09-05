#!/usr/bin/env python3

import os
import re
import json
from typing import Dict, List, Set, Tuple
from pathlib import Path

def extract_controller_endpoints(controller_path: str) -> List[Dict]:
    """Extract API endpoints from a controller file"""
    endpoints = []
    
    try:
        with open(controller_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        # Extract class name and route prefix
        class_match = re.search(r'export class (\w+Controller)', content)
        if not class_match:
            return endpoints
            
        class_name = class_match.group(1)
        
        # Extract @Controller decorator
        controller_match = re.search(r'@Controller\(([^)]+)\)', content)
        base_path = ''
        if controller_match:
            controller_param = controller_match.group(1)
            if 'path:' in controller_param:
                path_match = re.search(r'path:\s*[\'"`]([^\'"`]+)[\'"`]', controller_param)
                if path_match:
                    base_path = path_match.group(1)
            elif controller_param.strip().startswith("'") or controller_param.strip().startswith('"'):
                base_path = controller_param.strip().strip('\'"')
        
        # Extract API methods
        method_pattern = r'@(Get|Post|Put|Patch|Delete)\(([^)]*)\)\s*(?:@[^@]*\s*)*async\s+(\w+)\s*\('
        method_matches = re.findall(method_pattern, content, re.IGNORECASE | re.MULTILINE | re.DOTALL)
        
        for http_method, path_param, method_name in method_matches:
            endpoint_path = base_path
            
            # Handle path parameter
            if path_param.strip():
                path_param = path_param.strip().strip('\'"')
                if path_param.startswith('/'):
                    endpoint_path = base_path + path_param
                else:
                    endpoint_path = base_path + '/' + path_param
            
            endpoints.append({
                'controller': class_name,
                'method': http_method.upper(),
                'path': endpoint_path,
                'function': method_name,
                'file': controller_path
            })
    
    except Exception as e:
        print(f"Error processing {controller_path}: {e}")
    
    return endpoints

def find_documented_endpoints(docs_dir: str) -> Set[str]:
    """Find all documented endpoints by scanning documentation files"""
    documented = set()
    
    for root, dirs, files in os.walk(docs_dir):
        for file in files:
            if file.endswith('.md'):
                # Extract HTTP method and path from filename
                filename = file.replace('.md', '')
                if any(method in filename.upper() for method in ['GET-', 'POST-', 'PUT-', 'PATCH-', 'DELETE-']):
                    documented.add(filename)
    
    return documented

def categorize_endpoint_priority(endpoint: Dict) -> str:
    """Categorize endpoint priority based on business value"""
    path = endpoint['path'].lower()
    method = endpoint['method']
    
    # HIGH PRIORITY - Core business operations
    high_priority_patterns = [
        'attendance', 'document', 'safety', 'emergency', 'payment', 
        'auth', 'user', 'contractor', 'partner-company', 'tong-place'
    ]
    
    # LOW PRIORITY - Utilities, testing, admin tools
    low_priority_patterns = [
        'test', 'debug', 'health', 'status', 'admin', 'backup'
    ]
    
    # MEDIUM PRIORITY - Management, analytics, configurations
    medium_priority_patterns = [
        'profile', 'permission', 'quota', 'template', 'referral', 
        'organization', 'job-title', 'team', 'file-share', 'announcement',
        'consortium', 'consent', 'feedback', 'holiday', 'subscription'
    ]
    
    # Check for high priority
    if any(pattern in path for pattern in high_priority_patterns):
        return 'HIGH'
    
    # Check for low priority  
    if any(pattern in path for pattern in low_priority_patterns):
        return 'LOW'
    
    # Check for medium priority
    if any(pattern in path for pattern in medium_priority_patterns):
        return 'MEDIUM'
    
    return 'MEDIUM'  # Default to medium for unclassified

def main():
    base_dir = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop'
    controllers_dir = os.path.join(base_dir, 'src', 'handler')
    docs_dir = os.path.join(base_dir, 'docs', 'API', 'endpoints')
    
    print("Scanning controller files...")
    all_endpoints = []
    
    # Find all controller files
    for root, dirs, files in os.walk(controllers_dir):
        for file in files:
            if file.endswith('.controller.ts'):
                controller_path = os.path.join(root, file)
                endpoints = extract_controller_endpoints(controller_path)
                all_endpoints.extend(endpoints)
    
    print(f"Found {len(all_endpoints)} total endpoints")
    
    # Find documented endpoints
    print("Scanning documentation files...")
    documented_endpoints = find_documented_endpoints(docs_dir)
    print(f"Found {len(documented_endpoints)} documented endpoints")
    
    # Identify undocumented endpoints
    undocumented = []
    for endpoint in all_endpoints:
        # Create documentation filename pattern
        doc_filename = f"{endpoint['method']}-{endpoint['path'].replace('/', '-')}"
        doc_filename = doc_filename.replace('--', '-').strip('-')
        
        # Check if documented
        is_documented = any(doc_filename in doc for doc in documented_endpoints)
        
        if not is_documented:
            endpoint['priority'] = categorize_endpoint_priority(endpoint)
            undocumented.append(endpoint)
    
    print(f"Found {len(undocumented)} undocumented endpoints")
    
    # Group by priority
    by_priority = {'HIGH': [], 'MEDIUM': [], 'LOW': []}
    for endpoint in undocumented:
        by_priority[endpoint['priority']].append(endpoint)
    
    # Sort by priority and domain
    for priority in by_priority:
        by_priority[priority].sort(key=lambda x: (x['path'], x['method']))
    
    # Generate report
    report = {
        'summary': {
            'total_endpoints': len(all_endpoints),
            'documented_endpoints': len(documented_endpoints),
            'undocumented_endpoints': len(undocumented),
            'completion_percentage': round((len(documented_endpoints) / len(all_endpoints)) * 100, 1) if all_endpoints else 0
        },
        'undocumented_by_priority': {
            'HIGH': len(by_priority['HIGH']),
            'MEDIUM': len(by_priority['MEDIUM']), 
            'LOW': len(by_priority['LOW'])
        },
        'endpoints_by_priority': by_priority
    }
    
    # Save full report
    with open('undocumented_endpoints_analysis.json', 'w') as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    
    print("\n=== UNDOCUMENTED ENDPOINTS ANALYSIS ===")
    print(f"Total Endpoints: {report['summary']['total_endpoints']}")
    print(f"Documented: {report['summary']['documented_endpoints']}")
    print(f"Undocumented: {report['summary']['undocumented_endpoints']}")
    print(f"Completion: {report['summary']['completion_percentage']}%")
    
    print(f"\nUndocumented by Priority:")
    print(f"  HIGH: {report['undocumented_by_priority']['HIGH']}")
    print(f"  MEDIUM: {report['undocumented_by_priority']['MEDIUM']}")
    print(f"  LOW: {report['undocumented_by_priority']['LOW']}")
    
    # Print MEDIUM priority endpoints for Batch 34
    print(f"\n=== MEDIUM PRIORITY ENDPOINTS (Batch 34 Candidates) ===")
    medium_endpoints = by_priority['MEDIUM'][:15]  # Top 15 for batch
    
    for i, endpoint in enumerate(medium_endpoints, 1):
        print(f"{i:2d}. {endpoint['method']:6} {endpoint['path']}")
        print(f"    Controller: {endpoint['controller']}")
        print(f"    Function: {endpoint['function']}")
        print(f"    File: {endpoint['file'].replace(base_dir, '.')}")
        print()

if __name__ == "__main__":
    main()