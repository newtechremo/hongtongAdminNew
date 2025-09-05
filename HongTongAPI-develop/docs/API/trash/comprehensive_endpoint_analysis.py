#!/usr/bin/env python3

import os
import re
import json
from typing import Dict, List, Set, Tuple
from pathlib import Path

def extract_nestjs_endpoints(controller_path: str) -> List[Dict]:
    """Extract API endpoints from NestJS controller files with proper parsing"""
    endpoints = []
    
    try:
        with open(controller_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        # Extract class name
        class_match = re.search(r'export class (\w+Controller)', content)
        if not class_match:
            return endpoints
            
        class_name = class_match.group(1)
        
        # Extract @Controller decorator with various patterns
        controller_patterns = [
            r'@Controller\(\s*{\s*version:\s*[\'"]1[\'"],\s*path:\s*RESOURCE_ENUM\[[\'"]([^\'\"]+)[\'"]\]\s*}\)',
            r'@Controller\(\s*{\s*version:\s*[\'"]1[\'"],\s*path:\s*[\'"]([^\'\"]+)[\'"]\s*}\)',
            r'@Controller\(\s*[\'"]([^\'\"]+)[\'"]\)',
            r'@Controller\(\s*RESOURCE_ENUM\[[\'"]([^\'\"]+)[\'"]\]\)',
            r'@Controller\(\)'
        ]
        
        base_path = ''
        for pattern in controller_patterns:
            controller_match = re.search(pattern, content)
            if controller_match:
                if controller_match.groups():
                    base_path = controller_match.group(1)
                    # Handle RESOURCE_ENUM patterns
                    if base_path.startswith('/'):
                        base_path = base_path[1:]  # Remove leading slash
                break
        
        # Extract HTTP method decorators and their paths
        # Match @Get, @Post, @Patch, @Put, @Delete with optional parameters
        method_patterns = [
            r'@(Get|Post|Put|Patch|Delete)\(\s*[\'"]([^\'\"]*)[\'\"]\s*\)\s*(?:@[^@]*\s*)*async\s+(\w+)\s*\(',
            r'@(Get|Post|Put|Patch|Delete)\(\s*`([^`]*)`\s*\)\s*(?:@[^@]*\s*)*async\s+(\w+)\s*\(',
            r'@(Get|Post|Put|Patch|Delete)\(\s*\)\s*(?:@[^@]*\s*)*async\s+(\w+)\s*\('
        ]
        
        for pattern in method_patterns:
            method_matches = re.findall(pattern, content, re.IGNORECASE | re.MULTILINE | re.DOTALL)
            for match in method_matches:
                if len(match) == 3:
                    http_method, path_param, method_name = match
                else:
                    http_method, method_name = match[0], match[-1]
                    path_param = ''
                
                # Build full endpoint path
                endpoint_path = f"/{base_path}" if base_path else ""
                
                if path_param:
                    if path_param.startswith('/'):
                        endpoint_path = endpoint_path + path_param
                    else:
                        endpoint_path = endpoint_path + '/' + path_param
                
                # Clean up path
                endpoint_path = endpoint_path.replace('//', '/').rstrip('/')
                if not endpoint_path:
                    endpoint_path = '/'
                
                endpoints.append({
                    'controller': class_name,
                    'method': http_method.upper(),
                    'path': endpoint_path,
                    'function': method_name,
                    'file': controller_path,
                    'base_path': f"/{base_path}" if base_path else "",
                    'route_param': path_param
                })
    
    except Exception as e:
        print(f"Error processing {controller_path}: {e}")
    
    return endpoints

def find_documented_endpoints(docs_dir: str) -> Set[str]:
    """Find all documented endpoints by scanning documentation files"""
    documented = set()
    
    for root, dirs, files in os.walk(docs_dir):
        for file in files:
            if file.endswith('.md') and file != 'README.md':
                # Extract HTTP method and path from filename
                filename = file.replace('.md', '')
                documented.add(filename)
    
    return documented

def create_doc_filename(endpoint: Dict) -> str:
    """Create expected documentation filename for an endpoint"""
    method = endpoint['method']
    path = endpoint['path']
    
    # Convert path to filename format
    doc_path = path.replace('/', '-').replace(':', '')
    doc_path = doc_path.strip('-')
    
    if not doc_path:
        doc_path = 'root'
    
    return f"{method}-{doc_path}"

def categorize_endpoint_priority(endpoint: Dict) -> str:
    """Categorize endpoint priority based on business value"""
    path = endpoint['path'].lower()
    method = endpoint['method']
    controller = endpoint['controller'].lower()
    
    # HIGH PRIORITY - Core business operations
    high_priority_patterns = [
        'attendance', 'document', 'safety', 'emergency', 'payment', 
        'auth', 'user', 'contractor', 'partner-company', 'tong-place'
    ]
    
    # LOW PRIORITY - Utilities, testing, admin tools, health checks
    low_priority_patterns = [
        'test', 'debug', 'health', 'status', 'admin', 'backup', 'root', 'system'
    ]
    
    # MEDIUM PRIORITY - Management, analytics, configurations
    medium_priority_patterns = [
        'profile', 'permission', 'quota', 'template', 'referral', 
        'organization', 'job-title', 'team', 'file-share', 'announcement',
        'consortium', 'consent', 'feedback', 'holiday', 'subscription',
        'approval-line', 'atomic-quota', 'national-holiday', 'employee-feedback'
    ]
    
    # Check for low priority first
    if any(pattern in path or pattern in controller for pattern in low_priority_patterns):
        return 'LOW'
    
    # Check for high priority
    if any(pattern in path or pattern in controller for pattern in high_priority_patterns):
        return 'HIGH'
    
    # Check for medium priority
    if any(pattern in path or pattern in controller for pattern in medium_priority_patterns):
        return 'MEDIUM'
    
    return 'MEDIUM'  # Default to medium for unclassified

def group_endpoints_by_domain(endpoints: List[Dict]) -> Dict[str, List[Dict]]:
    """Group endpoints by business domain"""
    domains = {}
    
    for endpoint in endpoints:
        controller = endpoint['controller'].replace('Controller', '')
        
        # Extract domain from controller name or path
        domain = None
        if 'Attendance' in controller:
            domain = 'attendance-management'
        elif 'Document' in controller:
            domain = 'document-management'
        elif 'Permission' in controller:
            domain = 'permission-management'
        elif 'Profile' in controller:
            domain = 'profile-management'
        elif 'TongPlace' in controller:
            domain = 'tongplace-management'
        elif 'Contractor' in controller:
            domain = 'contractor-management'
        elif 'PartnerCompany' in controller:
            domain = 'partner-company-management'
        elif 'Team' in controller:
            domain = 'team-management'
        elif 'JobTitle' in controller:
            domain = 'job-title-management'
        elif 'File' in controller:
            domain = 'file-management'
        elif 'Approval' in controller:
            domain = 'approval-workflow'
        elif 'Emergency' in controller:
            domain = 'emergency-safety'
        elif 'Safety' in controller:
            domain = 'safety-compliance'
        elif 'Payment' in controller:
            domain = 'payment-processing'
        elif 'User' in controller:
            domain = 'user-management'
        elif 'Admin' in controller:
            domain = 'administrative-operations'
        elif 'Announcement' in controller:
            domain = 'communication'
        else:
            domain = 'miscellaneous'
        
        if domain not in domains:
            domains[domain] = []
        domains[domain].append(endpoint)
    
    return domains

def main():
    base_dir = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop'
    controllers_dir = os.path.join(base_dir, 'src', 'handler')
    docs_dir = os.path.join(base_dir, 'docs', 'API', 'endpoints')
    
    print("Scanning NestJS controller files...")
    all_endpoints = []
    
    # Find all controller files
    for root, dirs, files in os.walk(controllers_dir):
        for file in files:
            if file.endswith('.controller.ts'):
                controller_path = os.path.join(root, file)
                endpoints = extract_nestjs_endpoints(controller_path)
                all_endpoints.extend(endpoints)
    
    print(f"Found {len(all_endpoints)} total endpoints")
    
    # Filter out empty endpoints (controllers with no actual routes)
    valid_endpoints = [ep for ep in all_endpoints if ep['path'] != '/']
    print(f"Found {len(valid_endpoints)} valid endpoints (excluding empty controllers)")
    
    # Find documented endpoints
    print("Scanning documentation files...")
    documented_endpoints = find_documented_endpoints(docs_dir)
    print(f"Found {len(documented_endpoints)} documented files")
    
    # Identify undocumented endpoints
    undocumented = []
    for endpoint in valid_endpoints:
        doc_filename = create_doc_filename(endpoint)
        
        # Check if documented (exact match or partial match)
        is_documented = any(doc_filename in doc or doc in doc_filename 
                          for doc in documented_endpoints)
        
        if not is_documented:
            endpoint['priority'] = categorize_endpoint_priority(endpoint)
            endpoint['expected_doc_filename'] = doc_filename
            undocumented.append(endpoint)
    
    print(f"Found {len(undocumented)} undocumented endpoints")
    
    # Group by priority
    by_priority = {'HIGH': [], 'MEDIUM': [], 'LOW': []}
    for endpoint in undocumented:
        by_priority[endpoint['priority']].append(endpoint)
    
    # Group by domain for better organization
    undocumented_by_domain = group_endpoints_by_domain(undocumented)
    medium_priority_by_domain = group_endpoints_by_domain(by_priority['MEDIUM'])
    
    # Sort by domain and then by endpoint path
    for priority in by_priority:
        by_priority[priority].sort(key=lambda x: (x['controller'], x['path'], x['method']))
    
    # Generate comprehensive report
    report = {
        'summary': {
            'total_endpoints': len(valid_endpoints),
            'documented_files': len(documented_endpoints),
            'undocumented_endpoints': len(undocumented),
            'completion_percentage': round(((len(valid_endpoints) - len(undocumented)) / len(valid_endpoints)) * 100, 1) if valid_endpoints else 0
        },
        'undocumented_by_priority': {
            'HIGH': len(by_priority['HIGH']),
            'MEDIUM': len(by_priority['MEDIUM']), 
            'LOW': len(by_priority['LOW'])
        },
        'endpoints_by_priority': by_priority,
        'undocumented_by_domain': undocumented_by_domain,
        'medium_priority_by_domain': medium_priority_by_domain
    }
    
    # Save full report
    with open('comprehensive_endpoint_analysis.json', 'w') as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    
    print("\n=== COMPREHENSIVE ENDPOINT ANALYSIS ===")
    print(f"Total Valid Endpoints: {report['summary']['total_endpoints']}")
    print(f"Documentation Files: {report['summary']['documented_files']}")
    print(f"Undocumented Endpoints: {report['summary']['undocumented_endpoints']}")
    print(f"Completion Rate: {report['summary']['completion_percentage']}%")
    
    print(f"\nUndocumented by Priority:")
    print(f"  HIGH: {report['undocumented_by_priority']['HIGH']}")
    print(f"  MEDIUM: {report['undocumented_by_priority']['MEDIUM']}")
    print(f"  LOW: {report['undocumented_by_priority']['LOW']}")
    
    # Show Medium Priority endpoints grouped by domain (for Batch 34)
    print(f"\n=== MEDIUM PRIORITY ENDPOINTS BY DOMAIN (Batch 34 Candidates) ===")
    
    batch_34_candidates = []
    for domain, endpoints in medium_priority_by_domain.items():
        if endpoints:
            print(f"\n{domain.upper().replace('-', ' ')} ({len(endpoints)} endpoints):")
            for i, endpoint in enumerate(endpoints[:5], 1):  # Show first 5 from each domain
                print(f"  {i}. {endpoint['method']:6} {endpoint['path']}")
                print(f"     Controller: {endpoint['controller']}")
                print(f"     Function: {endpoint['function']}")
                print(f"     Expected Doc: {endpoint['expected_doc_filename']}.md")
                batch_34_candidates.append(endpoint)
                if len(batch_34_candidates) >= 15:
                    break
        if len(batch_34_candidates) >= 15:
            break
    
    print(f"\n=== TOP 15 MEDIUM PRIORITY ENDPOINTS FOR BATCH 34 ===")
    for i, endpoint in enumerate(batch_34_candidates[:15], 1):
        print(f"{i:2d}. {endpoint['method']:6} {endpoint['path']}")
        print(f"    Controller: {endpoint['controller']}")
        print(f"    Function: {endpoint['function']}")
        print(f"    File: {endpoint['file'].replace(base_dir, '.')}")
        print(f"    Expected Doc: {endpoint['expected_doc_filename']}.md")
        print()

if __name__ == "__main__":
    main()