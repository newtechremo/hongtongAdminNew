#!/usr/bin/env python3
"""
Update API Documentation Progress - AWS Integration Batch
Adds 2 newly documented AWS Cognito integration APIs to progress tracking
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
    
    # New APIs from AWS integration batch (2 APIs)
    new_apis = [
        {
            "method": "GET",
            "path": "/v1/contractors/access-tokens/cognito",
            "documentPath": "aws-integration/GET-contractors-access-tokens-cognito.md",
            "completedAt": "2025-08-25 03:45"
        },
        {
            "method": "GET",
            "path": "/v1/contractors/back-office/access-tokens/cognito",
            "documentPath": "aws-integration/GET-contractors-back-office-access-tokens-cognito.md",
            "completedAt": "2025-08-25 03:45"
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
        "lastUpdated": "2025-08-25 03:45",
        "currentBatch": "AWS Integration - Cognito Identity & File Access APIs",
        "batchDescription": "2 critical AWS Cognito integration APIs for secure file operations with organizational boundaries and administrative oversight"
    })
    
    # Write updated progress
    with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w', encoding='utf-8') as f:
        json.dump(progress, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Progress Updated: {total_documented}/{total_apis} APIs documented ({completion_percentage:.1f}%)")
    print(f"☁️ AWS Integration Batch: +2 APIs")
    print(f"🎯 Remaining: {total_apis - total_documented} APIs for 100% completion")

if __name__ == "__main__":
    update_progress()