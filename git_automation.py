#!/usr/bin/env python3

"""This script automates the process of committing and pushing changes to a Git repository.
It checks for changes, stages them, commits with a provided or auto-generated message, and pushes
to the current branch. If no commit message is provided, it generates one with a timestamp.

chmod +x git_automation.py

./git_automation.py "Your commit message here"

"""

# import necessary modules

import json
import os
import subprocess
import sys
import urllib.request
from datetime import datetime


def update_projects_fallback():
    """Fetch GitHub repos and update projects/projects.json only if response is a valid repo list."""
    os.makedirs("projects", exist_ok=True)
    url = "https://api.github.com/users/Fredrick-Maina/repos?sort=updated"
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.github.v3+json", "User-Agent": "portfolio-updater"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            if resp.status != 200:
                print(f"Warning: GitHub API returned HTTP {resp.status}; keeping existing projects/projects.json.")
                return
            payload = resp.read().decode("utf-8")
            parsed = json.loads(payload)
            if isinstance(parsed, list) and len(parsed) > 0:
                with open("projects/projects.json", "w", encoding="utf-8") as f:
                    json.dump(parsed, f, indent=2)
                    f.write("\n")
                print(f"Updated projects/projects.json with {len(parsed)} repositories.")
            else:
                print("Warning: GitHub API did not return a repo list; keeping existing projects/projects.json.")
    except Exception as exc:
        print(f"Warning: Could not refresh projects/projects.json ({exc}); keeping existing fallback.")

def run_git(*args):
    result = subprocess.run(
        ["git", *args],
        text=True,
        capture_output=True
    )

    if result.returncode != 0:
        print(f"Git error: {result.stderr.strip()}")
        sys.exit(result.returncode)

    return result.stdout.strip()

def main():
    # check git repo
    run_git("rev-parse" , "--is-inside-work-tree")

    print("Updating static JSON fallbacks for projects and documents...")
    # Update projects.json safely (never overwrite with rate-limit errors)
    update_projects_fallback()
    # Update documents.json (certs), reports/reports.json and vulnerabilities.json
    subprocess.run('''node -e '
const fs = require("fs");
const manifest = (dir, skip) => fs.readdirSync("./" + dir, { withFileTypes: true })
    .filter(e => e.isFile() && !e.name.endsWith(".json") && !skip.includes(e.name))
    .map(e => ({
        name: e.name,
        download_url: dir + "/" + e.name,
        view_url: dir + "/" + e.name
    }));
fs.mkdirSync("./Documents/reports", { recursive: true });
fs.writeFileSync("./Documents/documents.json", JSON.stringify(manifest("Documents", ["resume.pdf"]), null, 2));
fs.writeFileSync("./Documents/reports/reports.json", JSON.stringify(manifest("Documents/reports", []), null, 2));

const vulns = fs.readdirSync("./VULNERABILITIES").filter(f => f.endsWith(".md"));
fs.writeFileSync("./VULNERABILITIES/vulnerabilities.json", JSON.stringify(vulns, null, 2));
'
''', shell=True)

    #check for changes
    status = run_git("status", "--porcelain")

    if not status:
        print("No changes to commit.")
        return

    # Get commit message from command line
    if len(sys.argv) > 1:
        message = " ".join(sys.argv[1:])
    else:
        timestamp =datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        message = f"Auto-commit at {timestamp}"

    print("Changes:")
    print(status)
    print(f"\nCommit message: {message}")

    # Stage all changes
    run_git("add", ".")
    run_git("commit", "-m", message)

    #push
    branch = run_git("branch", "--show-current")
    run_git("push", "origin", branch)

    print(f"successfully committed and pushed changes to branch '{branch}'.")

if __name__ == "__main__":
    main()