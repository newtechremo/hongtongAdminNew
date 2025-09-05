#!/usr/bin/env python3
"""
Update API Documentation Progress - System Health Endpoints
Adds 2 newly documented core system health check APIs to progress tracking
"""

import json
from datetime import datetime

def update_progress():
    # Read current progress
    try:
        with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'r', encoding='utf-8') as f:
            progress = json.load(f)
    except FileNotFoundError:
        progress = {"completedAPIs": []}
    
    # New APIs from system health batch (2 APIs)
    new_apis = [
        {
            "method": "GET",
            "path": "/v1",
            "documentPath": "system-health/GET-v1-system-health-check.md",
            "completedAt": "2025-08-25 04:30"
        },
        {
            "method": "GET",
            "path": "/",
            "documentPath": "system-health/GET-root-system-connectivity-test.md", 
            "completedAt": "2025-08-25 04:30"
        }
    ]
    
    # Add new APIs to progress
    progress["completedAPIs"].extend(new_apis)
    
    # Calculate updated statistics
    total_documented = len(progress["completedAPIs"])
    total_apis = 455
    completion_percentage = (total_documented / total_apis) * 100
    
    # Update metadata
    progress.update({
        "totalAPIs": total_apis,
        "documentedAPIs": total_documented,
        "remainingAPIs": total_apis - total_documented,
        "completionPercentage": round(completion_percentage, 1),
        "lastUpdated": "2025-08-25 04:30",
        "currentBatch": "System Health - Core Infrastructure Monitoring",
        "batchDescription": "2 fundamental system health check APIs for load balancer health checks, uptime monitoring, and infrastructure reliability supporting 625,000+ construction workers"
    })
    
    # Write updated progress
    with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w', encoding='utf-8') as f:
        json.dump(progress, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Progress Updated: {total_documented}/{total_apis} APIs documented ({completion_percentage:.1f}%)")
    print(f"💚 System Health Endpoints: +2 APIs")
    
    if completion_percentage >= 80.0:
        print(f"🎉 🎉 80% MILESTONE ACHIEVED! 🎉 🎉")
        print(f"🏆 Completion: {completion_percentage:.1f}% (Target: 80.0%)")
    else:
        print(f"🎯 Almost there: {completion_percentage:.1f}% (Target: 80.0%)")
    
    print(f"🚀 Remaining: {total_apis - total_documented} APIs for 100% completion")

if __name__ == "__main__":
    update_progress()