#!/usr/bin/env python3
"""
Update API Documentation Progress - Construction Site Safety WebSocket
Adds 1 newly documented construction site safety WebSocket gateway to progress tracking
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
    
    # New API from Construction Site Safety WebSocket (1 WebSocket Gateway with 6 methods)
    new_apis = [
        {
            "method": "WebSocket",
            "path": "/tong-places",
            "documentPath": "construction-site-safety/TONGPLACES_WEBSOCKET_GATEWAY_SYSTEM.md",
            "completedAt": "2025-08-25 05:15"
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
        "lastUpdated": "2025-08-25 05:15",
        "currentBatch": "Construction Site Safety - Emergency Response WebSocket Gateway",
        "batchDescription": "Mission-critical WebSocket gateway for construction site safety, emergency response, real-time location tracking, and OSHA-compliant worker safety coordination"
    })
    
    # Write updated progress
    with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w', encoding='utf-8') as f:
        json.dump(progress, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Progress Updated: {total_documented}/{total_apis} APIs documented ({completion_percentage:.1f}%)")
    print(f"🚨 Construction Site Safety WebSocket: +1 Mission-Critical Gateway")
    print(f"🏗️ Safety Systems: Emergency response & worker coordination")
    print(f"🎯 Remaining: {total_apis - total_documented} APIs for 100% completion")
    
    # Calculate progress to next milestone
    next_milestone = 85
    apis_needed_for_next_milestone = int((next_milestone * total_apis / 100)) - total_documented
    if apis_needed_for_next_milestone <= 0:
        print(f"🎉 85% MILESTONE ACHIEVED! ({completion_percentage:.1f}%)")
        next_milestone = 90
        apis_needed_for_next_milestone = int((next_milestone * total_apis / 100)) - total_documented
        print(f"🎯 Next Target (90%): {apis_needed_for_next_milestone} APIs needed")
    else:
        print(f"📊 Next Milestone (85%): {apis_needed_for_next_milestone} APIs needed")

if __name__ == "__main__":
    update_progress()