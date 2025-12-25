import requests
import json
import sys
from datetime import datetime

API_URL = "http://localhost:3000/api/report"

def get_status():
    try:
        response = requests.get(API_URL)
        if response.status_code != 200:
            print(f"Error: Could not connect to Dashboard (Status: {response.status_code})")
            return

        data = response.json()
        
        if not data:
            print("No devices have reported status yet.")
            return

        print(f"--- Vibe Coding Status Report ({datetime.now().strftime('%Y-%m-%d %H:%M:%S')}) ---\n")
        
        for device_name, info in data.items():
            last_updated = info.get('last_updated', 'Unknown')
            print(f"🖥️  Device: {device_name}")
            print(f"   Last Active: {last_updated}")
            
            repos = info.get('repos', [])
            if not repos:
                print("   (No repositories tracked)")
            
            for repo in repos:
                status_icon = "✅" if repo.get('is_clean') else "⚠️ "
                name = repo.get('name')
                branch = repo.get('branch', 'unknown')
                
                print(f"   {status_icon} {name} (branch: {branch})")
                
                if not repo.get('is_clean'):
                    # Show summary of changes (indented)
                    summary = repo.get('status_summary', '').split('\n')
                    for line in summary:
                        if line:
                            print(f"      {line}")
                
                if repo.get('has_unpushed'):
                     print("      ⬆️  Has unpushed commits")
            
            print("") # Empty line between devices

    except Exception as e:
        print(f"Error fetching status: {e}")
        print("Make sure the Next.js dashboard is running (npm run dev).")

if __name__ == "__main__":
    get_status()
