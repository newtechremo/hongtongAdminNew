#!/usr/bin/env python3
"""Update API documentation progress with final session newly documented APIs"""

import json
from datetime import datetime

# Load current progress
with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'r') as f:
    progress = json.load(f)

# New APIs from final continued session (6 total)
new_apis = [
    # From create-tong-places-transaction controller (4 APIs)
    {
        "method": "PATCH",
        "path": "/create/tong/places/transaction/back/office/tong/places/allow/states",
        "documentPath": "business-workflow/PATCH-create-tong-places-transaction-back-office-tong-places-allow-states.md",
        "completedAt": "2025-08-25 02:30"
    },
    {
        "method": "PATCH", 
        "path": "/create/tong/places/transaction/contractor/tong/places/allow/states",
        "documentPath": "business-workflow/PATCH-create-tong-places-transaction-contractor-tong-places-allow-states.md",
        "completedAt": "2025-08-25 02:30"
    },
    {
        "method": "GET",
        "path": "/create/tong/places/transaction/contractor/find/count",
        "documentPath": "contractor-analytics/GET-create-tong-places-transaction-contractor-find-count.md",
        "completedAt": "2025-08-25 02:45"
    },
    {
        "method": "GET",
        "path": "/create/tong/places/transaction/app/search",
        "documentPath": "mobile-application/GET-create-tong-places-transaction-app-search.md", 
        "completedAt": "2025-08-25 02:45"
    },
    # From sales-manages-referral-codes controller (2 APIs)
    {
        "method": "GET",
        "path": "/sales/managers/referral/codes/list",
        "documentPath": "sales-management/GET-sales-managers-referral-codes-list.md",
        "completedAt": "2025-08-25 02:40"
    },
    {
        "method": "PATCH",
        "path": "/sales/managers/referral/codes",
        "documentPath": "sales-management/PATCH-sales-managers-referral-codes.md",
        "completedAt": "2025-08-25 02:40"
    }
]

# Add to completedAPIs array
progress["completedAPIs"].extend(new_apis)

# Update metadata
progress["documented"] = len(progress["completedAPIs"])
progress["lastUpdated"] = "2025-08-25 02:50"

# Update statistics
progress["statistics"]["actualCompletionRate"] = f"{(progress['documented'] / progress['totalAPIs']) * 100:.1f}%"
progress["statistics"]["remainingAPIs"] = progress["totalAPIs"] - progress["documented"]

# Add new completed domains
new_domains = [
    "business-workflow",
    "contractor-analytics", 
    "mobile-application",
    "sales-management"
]

for domain in new_domains:
    if domain not in progress["completedDomains"]:
        progress["completedDomains"].append(domain)

# Write updated progress
with open('docs/API/API_DOCUMENTATION_PROGRESS.json', 'w') as f:
    json.dump(progress, f, indent=2, ensure_ascii=False)

print(f"Final session progress updated successfully!")
print(f"Total documented APIs: {progress['documented']}")
print(f"Completion rate: {progress['statistics']['actualCompletionRate']}")
print(f"Remaining APIs: {progress['statistics']['remainingAPIs']}")

# Calculate total session progress
total_session_apis = 16  # 10 from previous session + 6 from this session
starting_point = 320
print(f"\nCOMPREHENSIVE COMBINED SESSION PROGRESS:")
print(f"========================================")
print(f"Session starting point: {starting_point} APIs documented")
print(f"Combined session additions: {total_session_apis} APIs")
print(f"Final total: {progress['documented']} APIs documented")
print(f"Total progress made: +{total_session_apis} APIs")
print(f"Completion rate achieved: {progress['statistics']['actualCompletionRate']}")
print(f"APIs remaining: {progress['statistics']['remainingAPIs']}")
print(f"Progress to 100%: {progress['documented']}/455 APIs")