import os
import subprocess
import json
import requests
import sys

def get_git_status(repo_path):
    try:
        # Check if it's a git repo
        if not os.path.exists(os.path.join(repo_path, '.git')):
            return None

        # Get status
        status_output = subprocess.check_output(
            ['git', 'status', '--porcelain'], 
            cwd=repo_path
        ).decode('utf-8').strip()

        # Get branch
        branch_output = subprocess.check_output(
            ['git', 'branch', '--show-current'], 
            cwd=repo_path
        ).decode('utf-8').strip()

        # Check for unpushed commits
        # This is a bit simplified; assumes origin/main or tracking branch
        try:
            unpushed = subprocess.check_output(
                ['git', 'log', '@{u}..'], 
                cwd=repo_path, 
                stderr=subprocess.DEVNULL
            ).decode('utf-8').strip()
            has_unpushed = len(unpushed) > 0
        except:
            has_unpushed = False # No upstream or error

        return {
            "path": repo_path,
            "name": os.path.basename(repo_path),
            "branch": branch_output,
            "is_clean": len(status_output) == 0,
            "has_unpushed": has_unpushed,
            "status_summary": status_output
        }
    except Exception as e:
        print(f"Error checking {repo_path}: {e}")
        return None

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    config_path = os.path.join(script_dir, 'config.json')
    try:
        with open(config_path, 'r') as f:
            config = json.load(f)
    except FileNotFoundError:
        print(f"config.json not found at {config_path}")
        return

    report_data = {
        "device_name": config.get("device_name", "Unknown Device"),
        "repos": []
    }

    for path in config.get("repos", []):
        expanded_path = os.path.expanduser(path)
        status = get_git_status(expanded_path)
        if status:
            report_data["repos"].append(status)

    print(json.dumps(report_data, indent=2))
    
    # Send to API
    api_url = config.get("api_url")
    if api_url:
        try:
            print(f"Sending report to {api_url}...")
            response = requests.post(api_url, json=report_data)
            if response.status_code == 200:
                print("Report sent successfully.")
            else:
                print(f"Failed to send report. Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            print(f"Failed to connect to API: {e}")

if __name__ == "__main__":
    main()
