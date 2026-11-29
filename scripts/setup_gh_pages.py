import urllib.request
import urllib.error
import json
import subprocess
import sys

def get_git_token():
    proc = subprocess.Popen(
        ['git', 'credential', 'fill'],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )
    out, _ = proc.communicate(input="protocol=https\nhost=github.com\n\n")
    for line in out.splitlines():
        if line.startswith('password='):
            return line.split('=', 1)[1]
    return None

def api_req(url, token, method="GET", data=None):
    headers = {
        "Authorization": f"Bearer {token}",
        "User-Agent": "Kirtsoy-Agent",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28"
    }
    body = json.dumps(data).encode("utf-8") if data is not None else None
    if body is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    with urllib.request.urlopen(req) as resp:
        raw = resp.read().decode()
        return json.loads(raw) if raw else {}

def main():
    token = get_git_token()
    if not token:
        print("No GitHub token found")
        sys.exit(1)

    owner = "kirtsoy"
    old_repo = "hoobe-app"
    new_repo = "kirtsoy.github.io"

    if "--status" in sys.argv:
        runs = api_req(f"https://api.github.com/repos/{owner}/{new_repo}/actions/runs?per_page=1", token)
        r = runs["workflow_runs"][0]
        print(f"Workflow: {r['name']} | status: {r['status']} | conclusion: {r['conclusion']} | url: {r['html_url']}")
        return

    # 1. Check if kirtsoy.github.io already exists; if not, rename hoobe-app -> kirtsoy.github.io
    try:
        api_req(f"https://api.github.com/repos/{owner}/{new_repo}", token)
        print(f"Repo {owner}/{new_repo} already exists")
    except urllib.error.HTTPError as e:
        if e.code == 404:
            print(f"Renaming {owner}/{old_repo} -> {owner}/{new_repo}...")
            res = api_req(
                f"https://api.github.com/repos/{owner}/{old_repo}",
                token,
                method="PATCH",
                data={"name": new_repo}
            )
            print("Renamed to:", res.get("html_url"))
        else:
            raise

    # 2. Enable GitHub Pages with workflow build_type
    pages_url = f"https://api.github.com/repos/{owner}/{new_repo}/pages"
    try:
        info = api_req(pages_url, token)
        print("Pages already enabled:", info.get("html_url"), "build_type:", info.get("build_type"))
        if info.get("build_type") != "workflow":
            api_req(pages_url, token, method="PUT", data={"build_type": "workflow"})
            print("Updated build_type to workflow")
    except urllib.error.HTTPError as e:
        if e.code == 404:
            res = api_req(pages_url, token, method="POST", data={"build_type": "workflow"})
            print("Enabled GitHub Pages:", res.get("html_url"))
        else:
            print("Pages error:", e.code, e.read().decode())
            sys.exit(1)

if __name__ == "__main__":
    main()
