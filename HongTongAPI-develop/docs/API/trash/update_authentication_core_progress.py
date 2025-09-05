#!/usr/bin/env python3
"""
Update API Documentation Progress - Authentication Core Batch
Adds 3 newly documented core authentication and file management APIs to progress tracking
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
    
    # New APIs from authentication core batch (3 APIs)
    new_apis = [
        {
            "method": "POST",
            "path": "/v1/auth-temporary-authorization-code/request-code/{purpose}",
            "documentPath": "authentication-core/POST-auth-temporary-authorization-code-request-code-purpose.md",
            "completedAt": "2025-08-25 03:30"
        },
        {
            "method": "PATCH",
            "path": "/v1/auth-temporary-authorization-code/certificate/{purpose}",
            "documentPath": "authentication-core/PATCH-auth-temporary-authorization-code-certificate-purpose.md",
            "completedAt": "2025-08-25 03:30"
        },
        {
            "method": "PATCH",
            "path": "/v1/files/{fileUUID}",
            "documentPath": "authentication-core/PATCH-files-fileUUID.md",
            "completedAt": "2025-08-25 03:30"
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
        "lastUpdated": "2025-08-25 03:30",
        "currentBatch": "Authentication Core - Security & File Management APIs",
        "batchDescription": "3 critical authentication and file management APIs including SMS verification, JWT authentication, and secure document access control"
    })
    
    # Write updated progress
    with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w', encoding='utf-8') as f:
        json.dump(progress, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Progress Updated: {total_documented}/{total_apis} APIs documented ({completion_percentage:.1f}%)")
    print(f"🔐 Authentication Core Batch: +3 APIs")
    print(f"🎯 Remaining: {total_apis - total_documented} APIs for 100% completion")

if __name__ == "__main__":
    update_progress()