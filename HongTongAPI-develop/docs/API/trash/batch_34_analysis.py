#!/usr/bin/env python3

import os
import json
import glob

def check_documentation_exists(endpoint, docs_base_dir):
    """Check if documentation exists for an endpoint"""
    expected_filename = endpoint['expected_doc_filename'] + '.md'
    
    # Search in all subdirectories
    search_pattern = f"{docs_base_dir}/**/{expected_filename}"
    matches = glob.glob(search_pattern, recursive=True)
    
    if matches:
        return True, matches[0]
    
    # Try partial matches for similar naming patterns
    path_parts = endpoint['path'].split('/')
    method = endpoint['method']
    
    # Create alternative search patterns
    search_patterns = []
    for i in range(2, len(path_parts) + 1):
        partial_path = '-'.join(path_parts[1:i]).replace(':', '')
        if partial_path:
            search_patterns.append(f"{docs_base_dir}/**/{method}-*{partial_path}*.md")
    
    for pattern in search_patterns:
        matches = glob.glob(pattern, recursive=True)
        if matches:
            return True, matches[0]
    
    return False, None

def reclassify_endpoints_for_batch34(endpoints_data):
    """Reclassify endpoints to find medium priority business-valuable APIs"""
    high_endpoints = endpoints_data['endpoints_by_priority']['HIGH']
    medium_endpoints = endpoints_data['endpoints_by_priority']['MEDIUM']
    
    # Start with existing medium priority
    batch_candidates = medium_endpoints.copy()
    
    # Add business-valuable high priority endpoints
    for ep in high_endpoints:
        path = ep['path'].lower()
        controller = ep['controller'].lower()
        function = ep['function'].lower()
        
        # Administrative and management operations
        admin_patterns = [
            'admin', 'back-office', 'sales-manager', 'management', 'organization',
            'profile', 'permission', 'approval', 'referral', 'quota', 'template',
            'subscription', 'consortium', 'feedback', 'job-title', 'holiday',
            'national', 'atomic', 'file-share', 'search'
        ]
        
        # Analytics and reporting
        analytics_patterns = [
            'analytics', 'count', 'aggregation', 'report', 'statistics', 'ratio',
            'dashboard', 'summary', 'list'
        ]
        
        # Configuration and setup
        config_patterns = [
            'setting', 'config', 'template', 'initialize', 'setup', 'create-tong',
            'meta-data', 'default'
        ]
        
        # Extended document workflows
        document_patterns = [
            'document', 'file', 'upload', 'form', 'agreement'
        ]
        
        if (any(pattern in path or pattern in controller or pattern in function 
               for pattern in admin_patterns + analytics_patterns + config_patterns) or
            (any(pattern in path or pattern in controller 
               for pattern in document_patterns) and 
             any(admin in path for admin in ['organization', 'list', 'search', 'aggregation']))):
            
            batch_candidates.append(ep)
    
    return batch_candidates

def main():
    docs_base_dir = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints'
    
    # Load analysis data
    with open('comprehensive_endpoint_analysis.json', 'r') as f:
        data = json.load(f)
    
    print("=== BATCH 34 MEDIUM PRIORITY API ANALYSIS ===")
    
    # Get potential batch 34 candidates
    batch_candidates = reclassify_endpoints_for_batch34(data)
    
    print(f"Total candidate endpoints: {len(batch_candidates)}")
    
    # Filter out documented endpoints
    undocumented_candidates = []
    for endpoint in batch_candidates:
        is_documented, doc_path = check_documentation_exists(endpoint, docs_base_dir)
        if not is_documented:
            undocumented_candidates.append(endpoint)
        else:
            print(f"Already documented: {endpoint['method']} {endpoint['path']} -> {doc_path}")
    
    print(f"Undocumented candidates: {len(undocumented_candidates)}")
    
    # Categorize by business domain
    domains = {}
    for ep in undocumented_candidates:
        controller = ep['controller']
        path = ep['path']
        
        # Determine business domain
        if 'permission' in controller.lower() or 'permission' in path.lower():
            domain = 'permission-management'
        elif 'profile' in controller.lower() or 'profile' in path.lower():
            domain = 'profile-management'
        elif 'admin' in controller.lower() or 'back-office' in path.lower():
            domain = 'administrative-operations'
        elif 'approval' in controller.lower():
            domain = 'approval-workflow'
        elif 'attendance' in controller.lower() and ('count' in path.lower() or 'info' in path.lower()):
            domain = 'attendance-analytics'
        elif 'document' in controller.lower() or 'document' in path.lower():
            domain = 'document-management'
        elif 'feedback' in controller.lower():
            domain = 'employee-feedback'
        elif 'job' in controller.lower() and 'title' in controller.lower():
            domain = 'job-title-management'
        elif 'holiday' in controller.lower() or 'national' in controller.lower():
            domain = 'calendar-management'
        elif 'quota' in controller.lower():
            domain = 'quota-management'
        elif 'referral' in controller.lower():
            domain = 'referral-management'
        elif 'subscription' in controller.lower() or 'subscribe' in controller.lower():
            domain = 'subscription-management'
        elif 'team' in controller.lower():
            domain = 'team-management'
        elif 'file' in controller.lower():
            domain = 'file-management'
        elif 'consortium' in controller.lower():
            domain = 'consortium-management'
        elif 'contractor' in controller.lower() and 'attendance' in controller.lower():
            domain = 'contractor-attendance-management'
        elif 'partner' in controller.lower() and 'attendance' in controller.lower():
            domain = 'partner-attendance-management'
        elif 'tong-place' in controller.lower() and 'attendance' in controller.lower():
            domain = 'tongplace-attendance-management'
        elif 'announcement' in controller.lower():
            domain = 'communication'
        elif 'auth' in controller.lower():
            domain = 'authentication'
        else:
            domain = 'miscellaneous'
        
        if domain not in domains:
            domains[domain] = []
        domains[domain].append(ep)
    
    # Prioritize business-critical domains for Batch 34
    priority_domains = [
        'administrative-operations',
        'approval-workflow', 
        'permission-management',
        'attendance-analytics',
        'document-management',
        'profile-management',
        'job-title-management',
        'employee-feedback',
        'quota-management',
        'team-management',
        'file-management',
        'calendar-management',
        'subscription-management'
    ]
    
    batch_34_final = []
    
    print(f"\n=== BATCH 34 CANDIDATES BY DOMAIN ===")
    for domain in priority_domains:
        if domain in domains and len(batch_34_final) < 15:
            endpoints = domains[domain]
            print(f"\n{domain.upper().replace('-', ' ')} ({len(endpoints)} endpoints):")
            
            # Sort by business value (prefer management/admin operations)
            endpoints.sort(key=lambda x: (
                0 if 'admin' in x['path'].lower() or 'manage' in x['path'].lower() else 1,
                0 if 'search' in x['function'].lower() else 1,
                x['path']
            ))
            
            for i, ep in enumerate(endpoints, 1):
                if len(batch_34_final) >= 15:
                    break
                    
                print(f"  {i}. {ep['method']:6} {ep['path']}")
                print(f"     Controller: {ep['controller']}")
                print(f"     Function: {ep['function']}")
                print(f"     Business Value: {domain.replace('-', ' ').title()}")
                
                batch_34_final.append(ep)
    
    # Handle remaining domains if we still need more
    remaining_domains = [d for d in domains.keys() if d not in priority_domains]
    for domain in remaining_domains:
        if len(batch_34_final) >= 15:
            break
        endpoints = domains[domain]
        for ep in endpoints:
            if len(batch_34_final) >= 15:
                break
            batch_34_final.append(ep)
    
    print(f"\n=== FINAL BATCH 34 RECOMMENDATIONS (15 MEDIUM PRIORITY APIs) ===")
    for i, ep in enumerate(batch_34_final[:15], 1):
        print(f"{i:2d}. {ep['method']:6} {ep['path']}")
        print(f"    Controller: {ep['controller']}")
        print(f"    Function: {ep['function']}")
        print(f"    File: {ep['file'].split('/')[-1]}")
        print(f"    Expected Doc: {ep['expected_doc_filename']}.md")
        print(f"    Business Value: Administrative/Management Operations")
        print()
    
    # Summary
    print(f"=== BATCH 34 SUMMARY ===")
    print(f"Selected APIs: {len(batch_34_final[:15])}")
    print(f"Primary Focus: Administrative functions, management tools, and business operations")
    print(f"Priority Level: Medium (supporting core business operations)")
    print(f"Estimated Documentation Time: 10-12 hours")
    
    domain_counts = {}
    for ep in batch_34_final[:15]:
        controller = ep['controller']
        domain = 'Unknown'
        if 'Permission' in controller:
            domain = 'Permission Management'
        elif 'Approval' in controller:
            domain = 'Approval Workflow'
        elif 'Attendance' in controller:
            domain = 'Attendance Analytics'
        elif 'Admin' in controller or 'User' in controller:
            domain = 'Administrative Operations'
        elif 'Document' in controller:
            domain = 'Document Management'
        elif 'Profile' in controller:
            domain = 'Profile Management'
        elif 'Feedback' in controller:
            domain = 'Employee Feedback'
        else:
            domain = controller.replace('Controller', '')
            
        domain_counts[domain] = domain_counts.get(domain, 0) + 1
    
    print(f"\nDomain Distribution:")
    for domain, count in sorted(domain_counts.items()):
        print(f"  {domain}: {count} APIs")

if __name__ == "__main__":
    main()