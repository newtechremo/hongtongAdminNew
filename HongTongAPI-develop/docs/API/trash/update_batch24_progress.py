#!/usr/bin/env python3
"""Update API documentation progress with Batch 24 newly documented APIs"""

import json
from datetime import datetime

# Load current progress
with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'r') as f:
    progress = json.load(f)

# New APIs from Batch 24
new_apis = [
    {
        "method": "GET",
        "path": "/attendance/counts/resource/attendance/count/sum/infos/tongPlaceUUID",
        "documentPath": "attendance-management-advanced/GET-attendance-counts-resource-attendance-count-sum-infos-tongPlaceUUID.md",
        "completedAt": "2025-08-25 00:30"
    },
    {
        "method": "POST",
        "path": "/auth/temporary/authorization/code/request/code/purpose",
        "documentPath": "authentication-core/POST-auth-temporary-authorization-code-request-code-purpose.md",
        "completedAt": "2025-08-25 00:45"
    },
    {
        "method": "PATCH",
        "path": "/auth/temporary/authorization/code/certificate/purpose",
        "documentPath": "authentication-core/PATCH-auth-temporary-authorization-code-certificate-purpose.md",
        "completedAt": "2025-08-25 00:45"
    },
    {
        "method": "GET",
        "path": "/attendance/accidents/tongPlaceAttendanceUUID",
        "documentPath": "safety-incident-response/GET-attendance-accidents-tongPlaceAttendanceUUID.md",
        "completedAt": "2025-08-25 01:00"
    },
    {
        "method": "PATCH",
        "path": "/attendance/accidents/update/measure/resource/resourceUUID",
        "documentPath": "safety-incident-response/PATCH-attendance-accidents-update-measure-resource-resourceUUID.md",
        "completedAt": "2025-08-25 01:00"
    },
    {
        "method": "GET",
        "path": "/attendance/accidents/get/list/tongPlaceUUID",
        "documentPath": "safety-incident-response/GET-attendance-accidents-get-list-tongPlaceUUID.md",
        "completedAt": "2025-08-25 01:00"
    },
    {
        "method": "GET",
        "path": "/contractor/attendance/counts/all/tong/places/contractor/contractorUUID",
        "documentPath": "contractor-analytics/GET-contractor-attendance-counts-all-tong-places-contractor-contractorUUID.md",
        "completedAt": "2025-08-25 01:15"
    },
    {
        "method": "GET", 
        "path": "/contractor/attendance/counts/contractor/contractorUUID/each/tong/places/detail",
        "documentPath": "contractor-analytics/GET-contractor-attendance-counts-contractor-contractorUUID-each-tong-places-detail.md",
        "completedAt": "2025-08-25 01:15"
    }
]

# Add to completedAPIs array
progress["completedAPIs"].extend(new_apis)

# Update metadata
progress["documented"] = len(progress["completedAPIs"])
progress["lastUpdated"] = "2025-08-25 01:20"

# Update statistics
progress["statistics"]["actualCompletionRate"] = f"{(progress['documented'] / progress['totalAPIs']) * 100:.1f}%"
progress["statistics"]["remainingAPIs"] = progress["totalAPIs"] - progress["documented"]

# Add new completed domains
new_domains = [
    "attendance-management-advanced",
    "authentication-core", 
    "safety-incident-response",
    "contractor-analytics"
]

for domain in new_domains:
    if domain not in progress["completedDomains"]:
        progress["completedDomains"].append(domain)

# Write updated progress
with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w') as f:
    json.dump(progress, f, indent=2, ensure_ascii=False)

print(f"Progress updated successfully!")
print(f"Total documented APIs: {progress['documented']}")
print(f"Completion rate: {progress['statistics']['actualCompletionRate']}")
print(f"Remaining APIs: {progress['statistics']['remainingAPIs']}")