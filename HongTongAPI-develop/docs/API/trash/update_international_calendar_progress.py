#!/usr/bin/env python3
"""
Update API Documentation Progress - International Calendar System
Adds 3 newly documented national holidays and Google Calendar integration APIs to progress tracking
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
    
    # New APIs from international calendar system batch (3 APIs)
    new_apis = [
        {
            "method": "GET",
            "path": "/v1/national-holli-days/meta-data",
            "documentPath": "international-calendar/GET-national-holidays-metadata.md",
            "completedAt": "2025-08-25 04:45"
        },
        {
            "method": "PATCH",
            "path": "/v1/national-holli-days/meta-data",
            "documentPath": "international-calendar/PATCH-national-holidays-metadata-upsert.md",
            "completedAt": "2025-08-25 04:45"
        },
        {
            "method": "GET",
            "path": "/v1/national-holli-days/list/{nationalCode}",
            "documentPath": "international-calendar/GET-national-holidays-by-country.md",
            "completedAt": "2025-08-25 04:45"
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
        "lastUpdated": "2025-08-25 04:45",
        "currentBatch": "International Calendar - Google Calendar Integration & Holiday Management",
        "batchDescription": "3 critical national holidays APIs for Google Calendar integration, international workforce scheduling, and cross-cultural construction project management"
    })
    
    # Write updated progress
    with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w', encoding='utf-8') as f:
        json.dump(progress, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Progress Updated: {total_documented}/{total_apis} APIs documented ({completion_percentage:.1f}%)")
    print(f"🌍 International Calendar System: +3 APIs")
    print(f"📈 Beyond 80% Milestone: {completion_percentage:.1f}%")
    print(f"🎯 Remaining: {total_apis - total_documented} APIs for 100% completion")
    
    # Calculate how many APIs needed for next milestone
    next_milestone = 85
    apis_needed_for_next_milestone = int((next_milestone * total_apis / 100)) - total_documented
    if apis_needed_for_next_milestone <= 0:
        next_milestone = 90
        apis_needed_for_next_milestone = int((next_milestone * total_apis / 100)) - total_documented
    
    print(f"📊 Next Milestone ({next_milestone}%): {apis_needed_for_next_milestone} APIs needed")

if __name__ == "__main__":
    update_progress()