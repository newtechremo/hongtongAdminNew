#!/usr/bin/env python3
"""
Update API Documentation Progress - Data Privacy Compliance Batch
Adds 5 newly documented consent management APIs to progress tracking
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
    
    # New APIs from data privacy compliance batch (5 APIs)
    new_apis = [
        {
            "method": "POST",
            "path": "/v1/consent-links",
            "documentPath": "data-privacy-compliance/POST-consent-links.md",
            "completedAt": "2025-08-25 04:00"
        },
        {
            "method": "GET",
            "path": "/v1/consent-links",
            "documentPath": "data-privacy-compliance/GET-consent-links.md", 
            "completedAt": "2025-08-25 04:00"
        },
        {
            "method": "GET",
            "path": "/v1/consent-links/{id}",
            "documentPath": "data-privacy-compliance/GET-consent-links-id.md",
            "completedAt": "2025-08-25 04:00"
        },
        {
            "method": "PATCH",
            "path": "/v1/consent-links/{id}",
            "documentPath": "data-privacy-compliance/PATCH-consent-links-id.md",
            "completedAt": "2025-08-25 04:00"
        },
        {
            "method": "DELETE",
            "path": "/v1/consent-links/{id}",
            "documentPath": "data-privacy-compliance/DELETE-consent-links-id.md",
            "completedAt": "2025-08-25 04:00"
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
        "lastUpdated": "2025-08-25 04:00",
        "currentBatch": "Data Privacy Compliance - GDPR & PIPA Consent Management",
        "batchDescription": "5 critical consent management APIs for GDPR Article 7 compliance, Korean PIPA regulations, and international data privacy requirements for 625,000+ construction workers"
    })
    
    # Write updated progress
    with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w', encoding='utf-8') as f:
        json.dump(progress, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Progress Updated: {total_documented}/{total_apis} APIs documented ({completion_percentage:.1f}%)")
    print(f"🔒 Data Privacy Compliance Batch: +5 APIs")
    print(f"🎯 Remaining: {total_apis - total_documented} APIs for 100% completion")

if __name__ == "__main__":
    update_progress()