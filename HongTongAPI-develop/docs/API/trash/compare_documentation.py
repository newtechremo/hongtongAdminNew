#!/usr/bin/env python3
"""
Script to compare extracted endpoints with documented endpoints
"""
import json
import os
import re
from pathlib import Path

def load_extracted_endpoints():
    """Load the extracted endpoints from JSON file"""
    with open('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/extracted_endpoints.json', 'r') as f:
        return json.load(f)

def load_documented_endpoints():
    """Load documented endpoints from the progress file"""
    documented = []
    
    try:
        with open('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/API_DOCUMENTATION_PROGRESS.json', 'r') as f:
            progress_data = json.load(f)
            
        # Extract documented endpoints from progress data
        if 'domains' in progress_data:
            for domain_name, domain_data in progress_data['domains'].items():
                if 'apis' in domain_data:
                    for api in domain_data['apis']:
                        if api.get('status') == 'documented':
                            documented.append({
                                'method': api['method'],
                                'path': api['endpoint'],
                                'domain': domain_name
                            })
    except Exception as e:
        print(f"Error reading progress file: {e}")
    
    return documented

def extract_endpoints_from_batch_files():
    """Extract documented endpoints from batch documentation files"""
    documented = []
    docs_dir = Path('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints')
    
    if not docs_dir.exists():
        return documented
    
    # Walk through all markdown files in endpoints directory
    for md_file in docs_dir.rglob('*.md'):
        try:
            with open(md_file, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Look for endpoint patterns in filename
            filename = md_file.name
            # Pattern: METHOD-endpoint-path.md
            method_match = re.match(r'^(GET|POST|PUT|PATCH|DELETE)-(.+)\.md$', filename)
            if method_match:
                method = method_match.group(1)
                endpoint_part = method_match.group(2)
                
                # Try to extract the actual endpoint from content
                # Look for common patterns in the documentation
                endpoint_patterns = [
                    r'#{1,3}\s*Endpoint[:\s]*`?([A-Z]+)\s+([^`\n]+)`?',
                    r'#{1,3}\s*API[:\s]*`?([A-Z]+)\s+([^`\n]+)`?',
                    r'`([A-Z]+)\s+([^`]+)`',
                    r'**Endpoint:**\s*`?([A-Z]+)\s+([^`\n]+)`?',
                ]
                
                endpoint_found = False
                for pattern in endpoint_patterns:
                    matches = re.findall(pattern, content)
                    if matches:
                        for match in matches:
                            if match[0] == method:
                                documented.append({
                                    'method': match[0],
                                    'path': match[1].strip(),
                                    'file': filename
                                })
                                endpoint_found = True
                                break
                    if endpoint_found:
                        break
                
                # If no endpoint found in content, construct from filename
                if not endpoint_found:
                    # Convert filename to path
                    path_parts = endpoint_part.replace('-', '/').split('/')
                    constructed_path = '/' + '/'.join(path_parts)
                    documented.append({
                        'method': method,
                        'path': constructed_path,
                        'file': filename
                    })
                    
        except Exception as e:
            print(f"Error processing {md_file}: {e}")
    
    return documented

def normalize_path(path):
    """Normalize path for comparison"""
    if not path:
        return ""
    
    # Remove leading/trailing slashes and normalize
    path = path.strip('/')
    
    # Handle parameter patterns
    path = re.sub(r':(\w+)', r'{\1}', path)  # :param -> {param}
    path = re.sub(r'\{(\w+)\}', r':\1', path)  # {param} -> :param
    
    return '/' + path if path else ''

def find_undocumented_endpoints():
    """Find endpoints that are not documented"""
    extracted = load_extracted_endpoints()
    documented_from_files = extract_endpoints_from_batch_files()
    
    print(f"Total extracted endpoints: {len(extracted)}")
    print(f"Total documented endpoints from files: {len(documented_from_files)}")
    
    # Create sets for comparison
    extracted_set = set()
    documented_set = set()
    
    # Normalize extracted endpoints
    for endpoint in extracted:
        method = endpoint['method']
        path = normalize_path(endpoint['path'])
        if path:  # Skip empty paths
            extracted_set.add(f"{method} {path}")
    
    # Normalize documented endpoints
    for endpoint in documented_from_files:
        method = endpoint['method']
        path = normalize_path(endpoint['path'])
        if path:  # Skip empty paths
            documented_set.add(f"{method} {path}")
    
    print(f"Normalized extracted endpoints: {len(extracted_set)}")
    print(f"Normalized documented endpoints: {len(documented_set)}")
    
    # Find undocumented
    undocumented_set = extracted_set - documented_set
    
    print(f"Undocumented endpoints: {len(undocumented_set)}")
    
    # Convert back to detailed format
    undocumented = []
    for endpoint_str in sorted(undocumented_set):
        method, path = endpoint_str.split(' ', 1)
        
        # Find original endpoint data
        for orig in extracted:
            if orig['method'] == method and normalize_path(orig['path']) == path:
                undocumented.append({
                    'method': method,
                    'path': path,
                    'originalPath': orig['path'],
                    'file': orig['file']
                })
                break
    
    return undocumented, extracted, documented_from_files

def categorize_by_business_domain(undocumented):
    """Categorize undocumented endpoints by business domain"""
    domains = {
        'admin-analytics': [],
        'attendance-management': [],
        'contractor-management': [],
        'partner-company-management': [],
        'document-management': [],
        'emergency-sirens': [],
        'payment-processing': [],
        'user-management': [],
        'tong-place-management': [],
        'permission-management': [],
        'safety-education': [],
        'file-management': [],
        'team-management': [],
        'approval-workflow': [],
        'system-administration': [],
        'quota-management': [],
        'referral-codes': [],
        'other': []
    }
    
    for endpoint in undocumented:
        path = endpoint['path'].lower()
        file_name = endpoint['file'].lower()
        
        # Categorize based on path or file name
        if 'admin' in path or 'admin' in file_name:
            if any(x in path for x in ['dau', 'mau', 'yau', 'analytics']):
                domains['admin-analytics'].append(endpoint)
            else:
                domains['system-administration'].append(endpoint)
        elif 'attendance' in path or 'attendance' in file_name:
            domains['attendance-management'].append(endpoint)
        elif 'contractor' in path or 'contractor' in file_name:
            domains['contractor-management'].append(endpoint)
        elif 'partner-company' in path or 'partner-company' in file_name:
            domains['partner-company-management'].append(endpoint)
        elif 'document' in path or 'document' in file_name:
            domains['document-management'].append(endpoint)
        elif 'emergency' in path or 'siren' in path or 'emergency' in file_name:
            domains['emergency-sirens'].append(endpoint)
        elif 'payment' in path or 'payment' in file_name:
            domains['payment-processing'].append(endpoint)
        elif 'user' in path or 'user' in file_name:
            domains['user-management'].append(endpoint)
        elif 'tong-place' in path or 'tong-place' in file_name:
            domains['tong-place-management'].append(endpoint)
        elif 'permission' in path or 'permission' in file_name:
            domains['permission-management'].append(endpoint)
        elif 'safety' in path or 'education' in path or 'safety' in file_name:
            domains['safety-education'].append(endpoint)
        elif 'file' in path or 'file' in file_name:
            domains['file-management'].append(endpoint)
        elif 'team' in path or 'team' in file_name:
            domains['team-management'].append(endpoint)
        elif 'approval' in path or 'approval' in file_name:
            domains['approval-workflow'].append(endpoint)
        elif 'quota' in path or 'quota' in file_name:
            domains['quota-management'].append(endpoint)
        elif 'referral' in path or 'referral' in file_name:
            domains['referral-codes'].append(endpoint)
        else:
            domains['other'].append(endpoint)
    
    return domains

def prioritize_endpoints(undocumented):
    """Prioritize endpoints by business impact"""
    critical = []
    high = []
    medium = []
    low = []
    
    for endpoint in undocumented:
        path = endpoint['path'].lower()
        method = endpoint['method']
        
        # Critical: Core business functions
        if any(x in path for x in ['attendance', 'payment', 'emergency', 'safety']):
            if method in ['POST', 'PATCH', 'DELETE']:
                critical.append(endpoint)
            else:
                high.append(endpoint)
        # High: Important operations
        elif any(x in path for x in ['contractor', 'partner-company', 'tong-place', 'user']):
            if method in ['POST', 'PATCH', 'DELETE']:
                high.append(endpoint)
            else:
                medium.append(endpoint)
        # Medium: Administrative/reporting
        elif any(x in path for x in ['admin', 'analytics', 'report', 'quota']):
            medium.append(endpoint)
        # Low: Utility/edge cases
        else:
            low.append(endpoint)
    
    return {
        'critical': critical,
        'high': high,
        'medium': medium,
        'low': low
    }

def main():
    undocumented, extracted, documented = find_undocumented_endpoints()
    
    # Categorize by domain
    domains = categorize_by_business_domain(undocumented)
    
    # Prioritize by business impact
    priorities = prioritize_endpoints(undocumented)
    
    # Generate comprehensive report
    report = {
        'summary': {
            'total_endpoints': len(extracted),
            'documented_endpoints': len(documented),
            'undocumented_endpoints': len(undocumented),
            'documentation_progress': f"{len(documented)}/{len(extracted)} ({len(documented)/len(extracted)*100:.1f}%)"
        },
        'undocumented_by_domain': {
            domain: len(endpoints) for domain, endpoints in domains.items() if endpoints
        },
        'undocumented_by_priority': {
            priority: len(endpoints) for priority, endpoints in priorities.items()
        },
        'detailed_undocumented': undocumented,
        'domains': domains,
        'priorities': priorities
    }
    
    # Save report
    with open('/mnt/d/claude_project/tongpeople/HongTongAPI-develop/undocumented_analysis.json', 'w') as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    
    # Print summary
    print(f"\n=== UNDOCUMENTED API ANALYSIS ===")
    print(f"Total Endpoints: {report['summary']['total_endpoints']}")
    print(f"Documented: {report['summary']['documented_endpoints']}")
    print(f"Undocumented: {report['summary']['undocumented_endpoints']}")
    print(f"Progress: {report['summary']['documentation_progress']}")
    
    print(f"\n=== BY BUSINESS DOMAIN ===")
    for domain, count in sorted(report['undocumented_by_domain'].items(), key=lambda x: x[1], reverse=True):
        if count > 0:
            print(f"{domain}: {count} endpoints")
    
    print(f"\n=== BY PRIORITY ===")
    for priority, count in report['undocumented_by_priority'].items():
        print(f"{priority.upper()}: {count} endpoints")
    
    print(f"\n=== TOP 20 UNDOCUMENTED ENDPOINTS ===")
    for i, endpoint in enumerate(undocumented[:20]):
        print(f"{i+1:2d}. {endpoint['method']} {endpoint['path']} ({endpoint['file']})")
    
    print(f"\nDetailed analysis saved to: undocumented_analysis.json")

if __name__ == "__main__":
    main()