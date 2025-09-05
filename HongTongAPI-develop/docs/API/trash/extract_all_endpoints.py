#!/usr/bin/env python3
"""
Extract all API endpoints from NestJS controller files to identify missing documentation.
"""

import os
import re
import json
from pathlib import Path
from typing import Dict, List, Set, Tuple

def extract_endpoints_from_controller(file_path: str) -> List[Dict[str, str]]:
    """Extract endpoint information from a controller file."""
    endpoints = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return endpoints
    
    # Extract controller base path
    controller_match = re.search(r"@Controller\(['\"](.*?)['\"]?\)", content)
    base_path = controller_match.group(1) if controller_match else ""
    
    # Find all HTTP method decorators and their paths
    method_patterns = [
        (r"@Get\(['\"](.*?)['\"]?\)", "GET"),
        (r"@Post\(['\"](.*?)['\"]?\)", "POST"),  
        (r"@Put\(['\"](.*?)['\"]?\)", "PUT"),
        (r"@Patch\(['\"](.*?)['\"]?\)", "PATCH"),
        (r"@Delete\(['\"](.*?)['\"]?\)", "DELETE"),
        # Handle methods without explicit paths
        (r"@Get\(\)", "GET"),
        (r"@Post\(\)", "POST"),
        (r"@Put\(\)", "PUT"),
        (r"@Patch\(\)", "PATCH"),
        (r"@Delete\(\)", "DELETE"),
    ]
    
    for pattern, method in method_patterns:
        matches = re.finditer(pattern, content)
        for match in matches:
            endpoint_path = match.group(1) if match.groups() and match.group(1) else ""
            
            # Build full path
            if base_path and endpoint_path:
                full_path = f"/v1/{base_path}/{endpoint_path}"
            elif base_path:
                full_path = f"/v1/{base_path}"  
            elif endpoint_path:
                full_path = f"/v1/{endpoint_path}"
            else:
                full_path = "/v1/"
                
            # Clean up path
            full_path = re.sub(r'/+', '/', full_path)  # Remove duplicate slashes
            
            endpoints.append({
                "method": method,
                "path": full_path,
                "controller": os.path.basename(file_path),
                "base_controller": base_path
            })
    
    return endpoints

def get_documented_endpoints() -> Set[str]:
    """Get set of already documented endpoint identifiers."""
    documented = set()
    docs_dir = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints"
    
    for root, dirs, files in os.walk(docs_dir):
        for file in files:
            if file.endswith('.md') and not file.startswith('README'):
                # Extract method and path from filename
                # Example: GET-users-profiles.md -> GET /v1/users/profiles
                parts = file.replace('.md', '').split('-')
                if len(parts) >= 2:
                    method = parts[0]
                    path_parts = parts[1:]
                    path = "/v1/" + "/".join(path_parts)
                    documented.add(f"{method} {path}")
    
    return documented

def analyze_controllers():
    """Main analysis function."""
    src_dir = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler"
    all_endpoints = []
    
    # Find all controller files
    for root, dirs, files in os.walk(src_dir):
        for file in files:
            if file.endswith('.controller.ts') and not file.endswith('.spec.ts'):
                controller_path = os.path.join(root, file)
                endpoints = extract_endpoints_from_controller(controller_path)
                all_endpoints.extend(endpoints)
    
    # Get documented endpoints
    documented = get_documented_endpoints()
    
    # Categorize endpoints
    missing_endpoints = []
    documented_endpoints = []
    
    for endpoint in all_endpoints:
        endpoint_id = f"{endpoint['method']} {endpoint['path']}"
        
        # Check if documented (with some fuzzy matching)
        is_documented = False
        for doc_endpoint in documented:
            if endpoint_id == doc_endpoint:
                is_documented = True
                break
            # Fuzzy match - check if paths are similar
            elif endpoint['method'] == doc_endpoint.split()[0]:
                doc_path = ' '.join(doc_endpoint.split()[1:])
                if endpoint['path'].replace('/', '-') in doc_path.replace('/', '-'):
                    is_documented = True
                    break
        
        if is_documented:
            documented_endpoints.append(endpoint)
        else:
            missing_endpoints.append(endpoint)
    
    # Group by business domain
    domain_mapping = {
        'app': 'Core Infrastructure',
        'status': 'System Status',
        'users': 'User Management', 
        'admins': 'Admin Management',
        'profiles': 'Profile Management',
        'announcements': 'Communication',
        'emergency-sirens': 'Emergency Management',
        'approval-lines': 'Approval Workflow',
        'attendance-accidents': 'Safety Incident',
        'attendance-counts': 'Attendance Analytics',
        'contractor-attendance': 'Contractor Attendance',
        'contractor-permissions': 'Contractor Permissions',
        'contractors': 'Contractor Management',
        'partner-companies': 'Partner Company Management',
        'partner-company-attendance': 'Partner Company Attendance',  
        'partner-company-permissions': 'Partner Company Permissions',
        'tong-places': 'TongPlace Management',
        'tong-place-attendance': 'TongPlace Attendance',
        'tong-place-permissions': 'TongPlace Permissions',
        'create-tong-places-transaction': 'TongPlace Creation Workflow',
        'documents': 'Document Management',
        'employee-feedback': 'Employee Feedback',
        'files': 'File Management', 
        'file-share': 'File Sharing',
        'job-titles': 'Job Title Management',
        'national-holidays': 'Calendar & Holiday',
        'payments': 'Payment Processing',
        'quota-templates': 'Quota Management',
        'referral-codes': 'Referral Management',
        'safety-educations': 'Safety Education',
        'subscribe-plans': 'Subscription Management',
        'teams': 'Team Management',
        'auth-temporary-authorization-code': 'Authentication',
        'consent-links': 'Legal Compliance'
    }
    
    def get_domain(controller_name: str) -> str:
        for key, domain in domain_mapping.items():
            if key in controller_name.lower():
                return domain
        return 'Other'
    
    # Group missing endpoints by domain
    missing_by_domain = {}
    for endpoint in missing_endpoints:
        domain = get_domain(endpoint['base_controller'])
        if domain not in missing_by_domain:
            missing_by_domain[domain] = []
        missing_by_domain[domain].append(endpoint)
    
    # Generate report
    report = {
        'summary': {
            'total_endpoints': len(all_endpoints),
            'documented_endpoints': len(documented_endpoints), 
            'missing_endpoints': len(missing_endpoints),
            'completion_percentage': round((len(documented_endpoints) / len(all_endpoints)) * 100, 2)
        },
        'missing_by_domain': missing_by_domain,
        'missing_endpoints': missing_endpoints
    }
    
    return report

if __name__ == "__main__":
    report = analyze_controllers()
    
    # Save detailed report
    with open('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/missing_endpoints_analysis.json', 'w') as f:
        json.dump(report, f, indent=2)
    
    # Print summary
    print("=== MISSING API DOCUMENTATION ANALYSIS ===")
    print(f"Total Endpoints: {report['summary']['total_endpoints']}")
    print(f"Documented: {report['summary']['documented_endpoints']}")
    print(f"Missing: {report['summary']['missing_endpoints']}")
    print(f"Completion: {report['summary']['completion_percentage']}%")
    print()
    
    print("=== MISSING ENDPOINTS BY DOMAIN ===")
    for domain, endpoints in report['missing_by_domain'].items():
        print(f"\n{domain}: {len(endpoints)} endpoints")
        for endpoint in endpoints[:5]:  # Show first 5 
            print(f"  {endpoint['method']} {endpoint['path']}")
        if len(endpoints) > 5:
            print(f"  ... and {len(endpoints) - 5} more")