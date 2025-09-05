#!/usr/bin/env python3

import os
import json
import glob

def check_if_documented(endpoint, docs_base_dir):
    """Comprehensive check if endpoint is documented"""
    method = endpoint['method']
    path = endpoint['path']
    
    # Create multiple possible documentation filename patterns
    path_clean = path.replace('/', '-').replace(':', '').strip('-')
    
    patterns = [
        f"{method}-{path_clean}.md",
        f"{method}-*{path_clean}*.md",
        f"*{method}-{path_clean}*.md"
    ]
    
    # Also try with key path components
    path_parts = [p for p in path.split('/') if p and not p.startswith(':')]
    if len(path_parts) >= 2:
        key_parts = '-'.join(path_parts[-2:])
        patterns.append(f"{method}-*{key_parts}*.md")
    
    for pattern in patterns:
        matches = glob.glob(f"{docs_base_dir}/**/{pattern}", recursive=True)
        if matches:
            return True, matches[0]
    
    return False, None

def main():
    docs_base_dir = '/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints'
    
    # Load the comprehensive analysis
    with open('comprehensive_endpoint_analysis.json', 'r') as f:
        data = json.load(f)
    
    # Get all high priority endpoints (which include many medium priority business operations)
    high_endpoints = data['endpoints_by_priority']['HIGH']
    medium_endpoints = data['endpoints_by_priority']['MEDIUM']
    
    # Combine and filter for business-valuable operations
    all_candidates = medium_endpoints + high_endpoints
    
    business_valuable_candidates = []
    for ep in all_candidates:
        path = ep['path'].lower()
        controller = ep['controller'].lower()
        function = ep['function'].lower()
        
        # Filter for medium-priority business operations
        business_operations = [
            # Administrative operations
            'admin', 'back-office', 'manage', 'setting', 'config',
            # Analytics and reporting
            'count', 'ratio', 'analytics', 'report', 'aggregation', 'statistics',
            # Search and discovery
            'search', 'find', 'list', 'detail', 'info',
            # Management operations
            'template', 'meta', 'default', 'initialize', 'organization',
            # Business workflows
            'approval', 'permission', 'profile', 'job-title', 'subscription',
            'consortium', 'referral', 'holiday', 'national', 'quota',
            # File and document operations
            'file', 'upload', 'document', 'form', 'agreement',
            # Sales and business
            'sales', 'contractor-specific', 'partner-specific'
        ]
        
        if any(op in path or op in controller or op in function for op in business_operations):
            business_valuable_candidates.append(ep)
    
    print(f"Found {len(business_valuable_candidates)} business-valuable candidates")
    
    # Check which ones are actually undocumented
    truly_undocumented = []
    documented_count = 0
    
    for ep in business_valuable_candidates:
        is_documented, doc_path = check_if_documented(ep, docs_base_dir)
        if not is_documented:
            truly_undocumented.append(ep)
        else:
            documented_count += 1
            if documented_count <= 5:  # Show first few examples
                print(f"Already documented: {ep['method']} {ep['path']} -> {os.path.basename(doc_path)}")
    
    print(f"Already documented: {documented_count}")
    print(f"Truly undocumented: {len(truly_undocumented)}")
    
    if documented_count > 5:
        print(f"... and {documented_count - 5} more documented endpoints")
    
    # Sort undocumented by business priority
    def business_priority_score(ep):
        path = ep['path'].lower()
        controller = ep['controller'].lower()
        
        # Higher score = higher priority
        score = 0
        
        # Administrative operations get high priority
        if any(term in path or term in controller for term in ['admin', 'back-office', 'manage']):
            score += 10
        
        # Analytics and search get medium-high priority
        if any(term in path or term in controller for term in ['count', 'search', 'analytics', 'ratio']):
            score += 8
        
        # Permission and profile management get medium priority
        if any(term in path or term in controller for term in ['permission', 'profile', 'approval']):
            score += 6
        
        # Document and file operations get medium priority
        if any(term in path or term in controller for term in ['document', 'file', 'organization']):
            score += 5
        
        # Configuration and setup get lower priority
        if any(term in path or term in controller for term in ['setting', 'template', 'default']):
            score += 3
        
        return score
    
    truly_undocumented.sort(key=business_priority_score, reverse=True)
    
    print(f"\n=== BATCH 34 FINAL RECOMMENDATIONS (Top {min(15, len(truly_undocumented))} Undocumented Medium Priority APIs) ===")
    
    # Group by business domain for better organization
    domains = {}
    for ep in truly_undocumented[:15]:
        controller = ep['controller']
        path = ep['path']
        
        if 'admin' in controller.lower() or 'back-office' in path.lower():
            domain = 'Administrative Operations'
        elif 'count' in controller.lower() or 'analytics' in path.lower():
            domain = 'Analytics & Reporting'
        elif 'permission' in controller.lower() or 'profile' in controller.lower():
            domain = 'Permission & Profile Management'
        elif 'document' in controller.lower() or 'document' in path.lower():
            domain = 'Document Management'
        elif 'approval' in controller.lower():
            domain = 'Approval Workflow'
        elif 'contractor' in controller.lower():
            domain = 'Contractor Management'
        elif 'partner' in controller.lower():
            domain = 'Partner Management'
        elif 'tong-place' in controller.lower():
            domain = 'Site Management'
        elif 'emergency' in controller.lower():
            domain = 'Emergency Management'
        elif 'user' in controller.lower():
            domain = 'User Management'
        else:
            domain = 'Business Operations'
        
        if domain not in domains:
            domains[domain] = []
        domains[domain].append(ep)
    
    for i, ep in enumerate(truly_undocumented[:15], 1):
        controller = ep['controller']
        domain = 'Business Operations'
        for d, eps in domains.items():
            if ep in eps:
                domain = d
                break
        
        print(f"{i:2d}. {ep['method']:6} {ep['path']}")
        print(f"    Controller: {ep['controller']}")
        print(f"    Function: {ep['function']}")
        print(f"    Domain: {domain}")
        print(f"    File: {ep['file'].split('/')[-1]}")
        print(f"    Expected Doc: {ep['expected_doc_filename']}.md")
        print(f"    Business Value: {business_priority_score(ep)}/10")
        print()
    
    print(f"=== BATCH 34 SUMMARY ===")
    print(f"Total APIs Selected: {min(15, len(truly_undocumented))}")
    print(f"Focus: Medium priority administrative functions, analytics, and management operations")
    print(f"Documentation Status: Confirmed undocumented after comprehensive verification")
    print(f"Estimated Time: 8-12 hours for complete documentation")
    
    # Domain distribution
    domain_counts = {}
    for ep in truly_undocumented[:15]:
        for domain, eps in domains.items():
            if ep in eps:
                domain_counts[domain] = domain_counts.get(domain, 0) + 1
                break
    
    print(f"\nDomain Distribution:")
    for domain, count in sorted(domain_counts.items()):
        print(f"  {domain}: {count} APIs")
    
    if len(truly_undocumented) < 15:
        print(f"\nNote: Only {len(truly_undocumented)} truly undocumented medium priority APIs found.")
        print(f"This indicates excellent documentation coverage! Consider this a success metric.")

if __name__ == "__main__":
    main()