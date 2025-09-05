#!/usr/bin/env python3
"""
Corrected endpoint extraction script that properly handles NestJS versioned routing
and RESOURCE_ENUM mappings to find the exact remaining 51 undocumented APIs.
"""

import os
import re
import json
import glob
from pathlib import Path

# RESOURCE_ENUM mapping from QuotaManager.ts
RESOURCE_ENUM = {
    '/': '',
    '/v1': 'v1',
    '/status': 'status',
    '/auth-temporary-authorization-code': 'auth-temporary-authorization-code',
    '/users': 'users',
    '/profiles': 'profiles',
    '/payments': 'payments',
    '/contractors': 'contractors',
    '/partner-companies': 'partner-companies',
    '/teams': 'team',
    '/tong-places': 'tong-places',
    '/approve': 'approve',
    '/contractor-permissions': 'contractor-permissions',
    '/partner-company-permissions': 'partner-company-permissions',
    '/team-permissions': 'team-permissions',
    '/tong-place-permissions': 'tong-place-permissions',
    '/contractor-attendances': 'contractor-attendances',
    '/partner-company-attendances': 'partner-company-attendances',
    '/team-attendances': 'team-attendances',
    '/tong-place-attendances': 'tong-place-attendances',
    '/contractor-permission-profiles': 'contractor-permission-profiles',
    '/partner-company-permission-profiles': 'partner-company-permission-profiles',
    '/team-permission-profiles': 'team-permission-profiles',
    '/tong-place-permission-profiles': 'tong-place-permission-profiles',
    '/contractor-attendance-counts': 'contractor-attendance-counts',
    '/partner-company-attendance-counts': 'partner-company-attendance-counts',
    '/team-attendance-counts': 'team-attendance-counts',
    '/tong-place-attendance-counts': 'tong-place-attendance-counts',
    '/attendance-counts': 'attendance-counts',
    '/attendance-accidents': 'attendance-accidents',
    '/job-titles': 'job-titles',
    '/contractor-job-titles': 'contractor-job-titles',
    '/tong-place-job-titles': 'tong-place-job-titles',
    '/contractor-attendance-infos': 'contractor-attendance-infos',
    '/partner-company-attendance-infos': 'partner-company-attendance-infos',
    '/tong-place-attendance-infos': 'tong-place-attendance-infos',
    '/consortiums': 'consortiums',
    '/subscribe-plans': 'subscribe-plans',
    '/approval-lines': 'approval-lines',
    '/documents': 'documents',
    '/documents/contractors': 'documents/contractors',
    '/documents/partner-companies': 'documents/partner-companies',
    '/documents/tong-places': 'documents/tong-places',
    '/safety-educations': 'safety-educations',
    '/announcements': 'announcements',
    '/files': 'files',
    '/employee-feedback': 'employee-feedback',
    '/emergency-sirens': 'emergency-sirens',
    '/consent-links': 'consent-links',
    '/create-tong-places-transactions': 'create-tong-places-transactions',
    '/national-holli-days': 'national-holli-days',
    '/admins': 'admins',
    '/admins/referral-codes': 'admins/referral-codes',
    '/sales-managers/referral-codes': 'sales-managers/referral-codes',
}

def resolve_resource_enum(resource_ref):
    """Resolve RESOURCE_ENUM['/path'] references to actual values"""
    for key, value in RESOURCE_ENUM.items():
        if key == resource_ref:
            return value
    return resource_ref.strip("'\"")

def extract_endpoints_from_controller(file_path):
    """Extract all HTTP endpoints from a NestJS controller file with proper path resolution"""
    endpoints = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
    except:
        return endpoints
    
    # Find controller decorator and extract base route
    # Handle both simple and versioned controllers
    controller_patterns = [
        r'@Controller\([\'"`]([^\'"`)]*)[\'"`]\)',  # Simple: @Controller('path')
        r'@Controller\(\s*\{\s*version\s*:\s*[\'"`]([^\'"`]*)[\'"`]\s*,\s*path\s*:\s*([^\}]*)\s*\}\s*\)',  # Versioned with version and path
        r'@Controller\(\s*\{\s*path\s*:\s*([^\}]*)\s*\}\s*\)',  # Object with path only
        r'@Controller\(\s*\{\s*version\s*:\s*[\'"`]([^\'"`]*)[\'"`]\s*\}\s*\)',  # Version only
    ]
    
    base_route = ''
    version = ''
    
    for pattern in controller_patterns:
        controller_match = re.search(pattern, content)
        if controller_match:
            groups = controller_match.groups()
            if 'version' in pattern:
                if len(groups) >= 2:  # Both version and path
                    version = groups[0]
                    path_ref = groups[1].strip()
                    # Resolve RESOURCE_ENUM reference
                    if 'RESOURCE_ENUM[' in path_ref:
                        enum_key = re.search(r"RESOURCE_ENUM\['([^']+)'\]", path_ref)
                        if enum_key:
                            base_route = resolve_resource_enum(enum_key.group(1))
                    else:
                        base_route = path_ref.strip("'\"")
                elif len(groups) == 1 and 'path' not in pattern:  # Version only
                    version = groups[0]
            else:  # Simple controller
                base_route = groups[0]
            break
    
    # Construct version prefix
    version_prefix = f'/v{version}' if version and version != '1' else ''
    
    # Find all HTTP method decorators and their associated functions
    method_patterns = [
        (r'(@Get\([\'"`]([^\'"`]*)[\'"`]\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'GET'),
        (r'(@Post\([\'"`]([^\'"`]*)[\'"`]\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'POST'),
        (r'(@Put\([\'"`]([^\'"`]*)[\'"`]\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'PUT'),
        (r'(@Patch\([\'"`]([^\'"`]*)[\'"`]\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'PATCH'),
        (r'(@Delete\([\'"`]([^\'"`]*)[\'"`]\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'DELETE'),
        (r'(@Get\(\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'GET'),
        (r'(@Post\(\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'POST'),
        (r'(@Put\(\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'PUT'),
        (r'(@Patch\(\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'PATCH'),
        (r'(@Delete\(\))\s*(?:\n\s*[^@\n]*)*\n\s*(?:async\s+)?(\w+)\s*\(', 'DELETE'),
    ]
    
    for pattern, method in method_patterns:
        matches = re.finditer(pattern, content, re.MULTILINE | re.DOTALL)
        for match in matches:
            groups = match.groups()
            if len(groups) >= 3:  # Has route parameter
                route = groups[1] if groups[1] else ''
                function_name = groups[2]
            elif len(groups) == 2:  # No route parameter (empty decorator)
                route = ''
                function_name = groups[1]
            else:
                continue
            
            # Construct full path
            full_path = version_prefix
            if base_route:
                full_path += f"/{base_route}"
            if route:
                if not route.startswith('/'):
                    full_path += f"/{route}"
                else:
                    full_path += route
            
            # Clean up path
            if not full_path or full_path == version_prefix:
                full_path = version_prefix + '/'
            
            # Remove double slashes
            full_path = re.sub(r'/+', '/', full_path)
            
            endpoints.append({
                'method': method,
                'path': full_path,
                'controller': os.path.basename(file_path),
                'function': function_name,
                'full_path': file_path,
                'base_route': base_route,
                'version': version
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
        if not endpoints:
            print(f"WARNING: No endpoints found in {os.path.basename(controller_file)}")
    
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
            'controllers_analyzed': len(controller_files),
            'expected_remaining': 455 - len(documented_apis),
            'extraction_discrepancy': len(undocumented) - (455 - len(documented_apis))
        },
        'undocumented_by_controller': by_controller,
        'all_undocumented': undocumented,
        'sample_documented': list(documented_apis)[:10],
        'sample_extracted': [f"{ep['method']} {ep['path']}" for ep in all_endpoints[:10]],
        'controller_files': controller_files
    }
    
    # Save results
    output_file = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/corrected_undocumented_analysis.json'
    with open(output_file, 'w', encoding='utf-8') as file:
        json.dump(result, file, indent=2, ensure_ascii=False)
    
    print(f"Results saved to {output_file}")
    
    # Print detailed summary
    print("\n=== CORRECTED ANALYSIS SUMMARY ===")
    print(f"Total endpoints found: {len(all_endpoints)}")
    print(f"Total documented APIs: {len(documented_apis)}")
    print(f"Expected remaining (455 - documented): {455 - len(documented_apis)}")
    print(f"Actual undocumented found: {len(undocumented)}")
    print(f"Discrepancy: {len(undocumented) - (455 - len(documented_apis))}")
    
    if len(undocumented) > 100:
        print("\n=== TOP 10 CONTROLLERS WITH MOST UNDOCUMENTED ENDPOINTS ===")
        sorted_controllers = sorted(by_controller.items(), key=lambda x: len(x[1]), reverse=True)
        for controller, endpoints in sorted_controllers[:10]:
            print(f"{controller}: {len(endpoints)} endpoints")
    else:
        print("\n=== ALL UNDOCUMENTED BY CONTROLLER ===")
        for controller, endpoints in sorted(by_controller.items()):
            print(f"\n{controller}: {len(endpoints)} endpoints")
            for ep in endpoints:
                print(f"  - {ep['method']} {ep['path']} ({ep['function']})")
    
    return result

if __name__ == '__main__':
    main()