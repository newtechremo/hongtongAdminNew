#!/usr/bin/env python3
"""
Update API Documentation Progress - Contractor Analytics Batch
Adds 3 newly documented contractor attendance analytics APIs to progress tracking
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
    
    # New APIs from contractor analytics batch (3 APIs)
    new_apis = [
        {
            "method": "GET",
            "path": "/v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}",
            "documentPath": "contractor-site-analytics/GET-contractor-attendance-counts-single-site.md",
            "completedAt": "2025-08-25 03:15"
        },
        {
            "method": "GET", 
            "path": "/v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}",
            "documentPath": "contractor-site-analytics/GET-contractor-attendance-counts-all-sites.md",
            "completedAt": "2025-08-25 03:15"
        },
        {
            "method": "GET",
            "path": "/v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail", 
            "documentPath": "contractor-site-analytics/GET-contractor-attendance-counts-detailed-breakdown.md",
            "completedAt": "2025-08-25 03:15"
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
        "lastUpdated": "2025-08-25 03:15",
        "currentBatch": "Contractor Analytics - Business Intelligence APIs",
        "batchDescription": "3 high-priority contractor attendance analytics APIs for construction workforce management and operational intelligence"
    })
    
    # Write updated progress
    with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w', encoding='utf-8') as f:
        json.dump(progress, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Progress Updated: {total_documented}/{total_apis} APIs documented ({completion_percentage:.1f}%)")
    print(f"📊 Contractor Analytics Batch: +3 APIs")
    print(f"🎯 Remaining: {total_apis - total_documented} APIs for 100% completion")

if __name__ == "__main__":
    update_progress()