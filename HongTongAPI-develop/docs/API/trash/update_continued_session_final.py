#!/usr/bin/env python3
"""Update API documentation progress with continued session final batch"""

import json
from datetime import datetime

# Load current progress
with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'r') as f:
    progress = json.load(f)

# New APIs from continued session final batch (8 APIs)
new_apis = [
    # TongPlace Attendance Management APIs (3)
    {
        "method": "GET",
        "path": "/tong/place/attendances/find/one/tong/place/with/contractor/tongPlaceUUID",
        "documentPath": "construction-site-management/GET-tong-place-attendances-find-one-tong-place-with-contractor-tongPlaceUUID.md",
        "completedAt": "2025-08-25 03:00"
    },
    {
        "method": "GET", 
        "path": "/tong/place/attendances/user/attendance/list",
        "documentPath": "attendance-history/GET-tong-place-attendances-user-attendance-list.md",
        "completedAt": "2025-08-25 03:00"
    },
    {
        "method": "POST",
        "path": "/tong/place/attendances/affiliation/change/attendance/beforeTongPlaceUUID",
        "documentPath": "workforce-mobility/POST-tong-place-attendances-affiliation-change-attendance-beforeTongPlaceUUID.md",
        "completedAt": "2025-08-25 03:00"
    },
    # Partner Company Attendance APIs (2)
    {
        "method": "GET",
        "path": "/partner/company/attendances/attendance/details/tongPlaceUUID",
        "documentPath": "partner-company-management/GET-partner-company-attendances-attendance-details-tongPlaceUUID.md",
        "completedAt": "2025-08-25 03:10"
    },
    {
        "method": "PATCH",
        "path": "/partner/company/attendances/approve/attendance/users/userUUID/purpose",
        "documentPath": "partner-company-management/PATCH-partner-company-attendances-approve-attendance-users-userUUID-purpose.md",
        "completedAt": "2025-08-25 03:10"
    },
    # Attendance Analytics & Information APIs (3)
    {
        "method": "GET",
        "path": "/partner/company/attendance/counts/tongPlaceUUID/partnerCompanyUUID",
        "documentPath": "attendance-analytics/GET-partner-company-attendance-counts-tongPlaceUUID-partnerCompanyUUID.md",
        "completedAt": "2025-08-25 03:20"
    },
    {
        "method": "GET",
        "path": "/tong/place/attendance/counts/tongPlaceUUID",
        "documentPath": "attendance-analytics/GET-tong-place-attendance-counts-tongPlaceUUID.md",
        "completedAt": "2025-08-25 03:20"
    },
    {
        "method": "GET",
        "path": "/tong/place/attendance/infos/tongPlaceUUID",
        "documentPath": "attendance-information/GET-tong-place-attendance-infos-tongPlaceUUID.md",
        "completedAt": "2025-08-25 03:20"
    }
]

# Add to completedAPIs array
progress["completedAPIs"].extend(new_apis)

# Update metadata
progress["documented"] = len(progress["completedAPIs"])
progress["lastUpdated"] = "2025-08-25 03:25"

# Update statistics
progress["statistics"]["actualCompletionRate"] = f"{(progress['documented'] / progress['totalAPIs']) * 100:.1f}%"
progress["statistics"]["remainingAPIs"] = progress["totalAPIs"] - progress["documented"]

# Add new completed domains
new_domains = [
    "construction-site-management",
    "attendance-history",
    "workforce-mobility", 
    "partner-company-management",
    "attendance-analytics",
    "attendance-information"
]

for domain in new_domains:
    if domain not in progress["completedDomains"]:
        progress["completedDomains"].append(domain)

# Write updated progress
with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w') as f:
    json.dump(progress, f, indent=2, ensure_ascii=False)

print(f"Continued session final progress updated successfully!")
print(f"Total documented APIs: {progress['documented']}")
print(f"Completion rate: {progress['statistics']['actualCompletionRate']}")
print(f"Remaining APIs: {progress['statistics']['remainingAPIs']}")

# Calculate comprehensive progress across all sessions
total_all_sessions = 24  # 16 from combined previous sessions + 8 from this continued session  
starting_point = 320
print(f"\nCOMPREHENSIVE ALL-SESSIONS PROGRESS:")
print(f"====================================")
print(f"Project starting point: {starting_point} APIs documented")
print(f"All sessions combined additions: {total_all_sessions} APIs")
print(f"Final achievement: {progress['documented']} APIs documented")
print(f"Total session progress: +{total_all_sessions} APIs")
print(f"Completion rate achieved: {progress['statistics']['actualCompletionRate']}")
print(f"Remaining to 100%: {progress['statistics']['remainingAPIs']}")
print(f"Progress to completion: {progress['documented']}/455 APIs")
print(f"\nSESSION BREAKDOWN:")
print(f"- Previous sessions: +16 APIs")
print(f"- This continued session: +8 APIs") 
print(f"- Total documented: {progress['documented']} APIs")