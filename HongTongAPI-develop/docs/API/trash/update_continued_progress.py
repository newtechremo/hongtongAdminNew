#!/usr/bin/env python3
"""Update API documentation progress with continued session newly documented APIs"""

import json
from datetime import datetime

# Load current progress
with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'r') as f:
    progress = json.load(f)

# New APIs from continued session
new_apis = [
    {
        "method": "GET",
        "path": "/contractor/attendances/attendance/details/tongPlaceUUID",
        "documentPath": "contractor-attendance-management/GET-contractor-attendances-attendance-details-tongPlaceUUID.md",
        "completedAt": "2025-08-25 02:00"
    },
    {
        "method": "PATCH",
        "path": "/contractor/attendances/approve/attendance/users/userUUID/purpose",
        "documentPath": "contractor-attendance-management/PATCH-contractor-attendances-approve-attendance-users-userUUID-purpose.md",
        "completedAt": "2025-08-25 02:00"
    }
]

# Add to completedAPIs array
progress["completedAPIs"].extend(new_apis)

# Update metadata
progress["documented"] = len(progress["completedAPIs"])
progress["lastUpdated"] = "2025-08-25 02:05"

# Update statistics
progress["statistics"]["actualCompletionRate"] = f"{(progress['documented'] / progress['totalAPIs']) * 100:.1f}%"
progress["statistics"]["remainingAPIs"] = progress["totalAPIs"] - progress["documented"]

# Add new completed domain
if "contractor-attendance-management" not in progress["completedDomains"]:
    progress["completedDomains"].append("contractor-attendance-management")

# Write updated progress
with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w') as f:
    json.dump(progress, f, indent=2, ensure_ascii=False)

print(f"Progress updated successfully!")
print(f"Total documented APIs: {progress['documented']}")
print(f"Completion rate: {progress['statistics']['actualCompletionRate']}")
print(f"Remaining APIs: {progress['statistics']['remainingAPIs']}")

# Create comprehensive status report
total_session_apis = 10  # 8 from Batch 24 + 2 from continued session
print(f"\nCOMPREHENSIVE SESSION PROGRESS:")
print(f"==============================")
print(f"Starting point: 320 APIs documented")
print(f"Session additions: {total_session_apis} APIs")
print(f"Final total: {progress['documented']} APIs documented")
print(f"Progress made: +{total_session_apis} APIs")
print(f"Completion rate achieved: {progress['statistics']['actualCompletionRate']}")
print(f"APIs remaining: {progress['statistics']['remainingAPIs']}")
print(f"Progress to 100%: {progress['documented']}/455 APIs")