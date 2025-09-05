#!/usr/bin/env python3
"""
Comprehensive gap analysis to identify endpoints that need documentation
improvement, are partially documented, or represent newer functionality.
"""

import os
import re
import json
from pathlib import Path
from datetime import datetime

def extract_controller_with_full_context(file_path):
    """Extract detailed information about each controller endpoint."""
    endpoints = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        
        content = ''.join(lines)
        
        # Get file modification time
        file_stat = os.stat(file_path)
        mod_time = datetime.fromtimestamp(file_stat.st_mtime)
        
        # Extract controller metadata
        controller_match = re.search(r'@Controller\([^)]*\)', content, re.DOTALL)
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
        
        # Extract all decorators and methods
        for i, line in enumerate(lines):
            # Match HTTP method decorators
            method_match = re.match(r'\s*@(Get|Post|Patch|Delete|Put)\([\'"]?([^\'"]*)[\'"]?\)', line.strip())
            if method_match:
                method = method_match.group(1).upper()
                route = method_match.group(2)
                
                # Extract surrounding context
                context_lines = []
                method_name = None
                api_operation = None
                guards = []
                
                # Look backwards for ApiOperation, Guards, etc.
                for j in range(max(0, i-20), i):
                    line_content = lines[j].strip()
                    if '@ApiOperation' in line_content:
                        api_op_match = re.search(r'summary:\s*[\'"`]([^\'"`]*)[\'"`]', line_content)
                        if api_op_match:
                            api_operation = api_op_match.group(1)
                    if '@UseGuards(' in line_content:
                        guard_match = re.search(r'@UseGuards\(([^)]+)\)', line_content)
                        if guard_match:
                            guards.append(guard_match.group(1))
                    context_lines.append(line_content)
                
                # Look forward for method implementation
                for j in range(i + 1, min(i + 10, len(lines))):
                    line_content = lines[j].strip()
                    if 'async' in line_content:
                        async_match = re.search(r'async\s+(\w+)\s*\(', line_content)
                        if async_match:
                            method_name = async_match.group(1)
                            break
                    elif '(' in line_content and '{' in line_content:
                        normal_match = re.search(r'(\w+)\s*\([^)]*\)\s*{', line_content)
                        if normal_match and normal_match.group(1) not in ['if', 'for', 'while', 'catch', 'try']:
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
                
                full_path = re.sub(r'/+', '/', full_path)
                
                # Analyze endpoint complexity
                complexity_indicators = {
                    'has_params': ':' in route,
                    'has_body': method in ['POST', 'PATCH', 'PUT'],
                    'has_guards': len(guards) > 0,
                    'has_file_upload': 'FileFieldsInterceptor' in ''.join(context_lines),
                    'has_transaction': 'executeQueryWithTransaction' in content,
                    'has_validation': '@Body()' in content or '@Param()' in content,
                    'is_admin_only': any('Admin' in guard for guard in guards),
                    'is_back_office': 'back-office' in route,
                }
                
                endpoints.append({
                    'method': method,
                    'path': full_path,
                    'raw_route': route,
                    'controller_file': file_path,
                    'controller_path': controller_path,
                    'method_name': method_name,
                    'line_number': i + 1,
                    'api_operation': api_operation,
                    'guards': guards,
                    'last_modified': mod_time.isoformat(),
                    'complexity': complexity_indicators,
                    'implementation_exists': method_name is not None
                })
    
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
    
    return endpoints

def find_documentation_quality():
    """Analyze existing documentation quality and coverage patterns."""
    docs_dir = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints"
    doc_analysis = {}
    
    if not os.path.exists(docs_dir):
        return doc_analysis
    
    for root, dirs, files in os.walk(docs_dir):
        for file in files:
            if file.endswith('.md') and not file.startswith('README') and not file.startswith('BATCH'):
                file_path = os.path.join(root, file)
                
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    # Analyze documentation completeness
                    quality_metrics = {
                        'has_description': bool(re.search(r'## Description|## Summary', content, re.IGNORECASE)),
                        'has_parameters': bool(re.search(r'## Parameters|### Parameters', content, re.IGNORECASE)),
                        'has_responses': bool(re.search(r'## Response|### Response', content, re.IGNORECASE)),
                        'has_examples': bool(re.search(r'## Example|### Example', content, re.IGNORECASE)),
                        'has_curl': 'curl' in content.lower(),
                        'word_count': len(content.split()),
                        'is_comprehensive': len(content) > 500,
                    }
                    
                    doc_analysis[file] = quality_metrics
                
                except Exception as e:
                    continue
    
    return doc_analysis

def analyze_comprehensive_gaps():
    """Find endpoints that need documentation attention."""
    
    # Find all controller files
    handler_dir = "/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler"
    controller_files = []
    
    for root, dirs, files in os.walk(handler_dir):
        for file in files:
            if file.endswith('.controller.ts'):
                controller_files.append(os.path.join(root, file))
    
    print(f"Analyzing {len(controller_files)} controller files...")
    
    # Extract all endpoints with detailed context
    all_endpoints = []
    for controller_file in controller_files:
        endpoints = extract_controller_with_full_context(controller_file)
        all_endpoints.extend(endpoints)
    
    implemented_endpoints = [e for e in all_endpoints if e['implementation_exists']]
    print(f"Found {len(all_endpoints)} total endpoints, {len(implemented_endpoints)} implemented")
    
    # Analyze documentation quality
    doc_quality = find_documentation_quality()
    print(f"Analyzed {len(doc_quality)} documentation files")
    
    # Categorize endpoints for documentation needs
    categories = {
        'completely_undocumented': [],
        'needs_better_documentation': [],
        'complex_endpoints': [],
        'admin_endpoints': [],
        'file_management': [],
        'integration_endpoints': [],
        'recently_modified': [],
        'high_business_value': []
    }
    
    # Get recently modified threshold (last 6 months)
    import datetime
    six_months_ago = datetime.datetime.now() - datetime.timedelta(days=180)
    
    for endpoint in implemented_endpoints:
        controller = endpoint['controller_path'] or 'root'
        path = endpoint['path'].lower()
        
        # Find corresponding documentation
        endpoint_signature = f"{endpoint['method']}-{endpoint['path'].replace('/', '-').replace(':', '').lower()}"
        has_documentation = False
        doc_quality_score = 0
        
        for doc_file, quality in doc_quality.items():
            if (endpoint['method'].lower() in doc_file.lower() and 
                any(part in doc_file.lower() for part in controller.split('-') if part)):
                has_documentation = True
                doc_quality_score = sum(quality.values()) / len(quality)
                break
        
        # Categorize based on different criteria
        if not has_documentation:
            categories['completely_undocumented'].append(endpoint)
        
        if has_documentation and doc_quality_score < 0.5:
            categories['needs_better_documentation'].append(endpoint)
        
        if sum(endpoint['complexity'].values()) >= 4:
            categories['complex_endpoints'].append(endpoint)
        
        if endpoint['complexity']['is_admin_only'] or endpoint['complexity']['is_back_office']:
            categories['admin_endpoints'].append(endpoint)
        
        if any(term in controller for term in ['file', 'upload', 'document', 'permission']):
            categories['file_management'].append(endpoint)
        
        if any(term in controller for term in ['external', 'integration', 'webhook', 'api']):
            categories['integration_endpoints'].append(endpoint)
        
        # Check if recently modified
        endpoint_date = datetime.datetime.fromisoformat(endpoint['last_modified'])
        if endpoint_date > six_months_ago:
            categories['recently_modified'].append(endpoint)
        
        # High business value indicators
        if (endpoint['complexity']['has_transaction'] or 
            'payment' in path or 'approval' in path or 'attendance' in path or
            'safety' in path or 'emergency' in path):
            categories['high_business_value'].append(endpoint)
    
    # Print analysis
    print(f"\n=== COMPREHENSIVE GAP ANALYSIS ===")
    total_candidates = 0
    for category, endpoints in categories.items():
        print(f"{category.upper().replace('_', ' ')}: {len(endpoints)} endpoints")
        total_candidates += len(endpoints)
    
    print(f"\nTotal candidates for improved documentation: {total_candidates}")
    
    # Select diverse set for Batch 32
    batch_32_selection = []
    
    # Prioritize completely undocumented first
    batch_32_selection.extend(categories['completely_undocumented'][:10])
    
    # Add complex endpoints that might benefit from better docs
    remaining_slots = 35 - len(batch_32_selection)
    if remaining_slots > 0:
        batch_32_selection.extend(categories['complex_endpoints'][:min(8, remaining_slots)])
    
    # Add admin/back-office endpoints
    remaining_slots = 35 - len(batch_32_selection)
    if remaining_slots > 0:
        batch_32_selection.extend(categories['admin_endpoints'][:min(7, remaining_slots)])
    
    # Add file management
    remaining_slots = 35 - len(batch_32_selection)
    if remaining_slots > 0:
        batch_32_selection.extend(categories['file_management'][:min(5, remaining_slots)])
    
    # Add high business value
    remaining_slots = 35 - len(batch_32_selection)
    if remaining_slots > 0:
        batch_32_selection.extend(categories['high_business_value'][:remaining_slots])
    
    # Remove duplicates
    seen = set()
    unique_batch_32 = []
    for endpoint in batch_32_selection:
        endpoint_key = f"{endpoint['method']}-{endpoint['path']}"
        if endpoint_key not in seen:
            seen.add(endpoint_key)
            unique_batch_32.append(endpoint)
    
    print(f"\n=== BATCH 32 COMPREHENSIVE SELECTION ({len(unique_batch_32)} endpoints) ===")
    for i, endpoint in enumerate(unique_batch_32[:35], 1):
        complexity_score = sum(endpoint['complexity'].values())
        print(f"{i:2d}. {endpoint['method']} {endpoint['path']}")
        print(f"    Controller: {endpoint['controller_path']}")
        print(f"    Method: {endpoint['method_name']}")
        print(f"    Complexity: {complexity_score}/8")
        print(f"    Guards: {', '.join(endpoint['guards']) if endpoint['guards'] else 'None'}")
        if endpoint['api_operation']:
            print(f"    Summary: {endpoint['api_operation']}")
        print()
    
    # Save comprehensive results
    results = {
        'analysis_summary': {
            'total_endpoints': len(all_endpoints),
            'implemented_endpoints': len(implemented_endpoints),
            'documentation_files': len(doc_quality),
            'total_candidates': total_candidates
        },
        'categories': {k: len(v) for k, v in categories.items()},
        'batch_32_selection': unique_batch_32[:35],
        'detailed_categories': categories
    }
    
    with open('comprehensive_gap_analysis.json', 'w') as f:
        json.dump(results, f, indent=2, default=str)
    
    print(f"Comprehensive analysis saved to comprehensive_gap_analysis.json")
    return results

if __name__ == "__main__":
    analyze_comprehensive_gaps()