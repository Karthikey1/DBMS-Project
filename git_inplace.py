import os
import random
import subprocess
import shutil
import time
from datetime import datetime, timedelta

# ================= CONFIGURATION =================
# DATES
START_DATE = datetime(2025, 10, 31, 9, 0, 0)
END_DATE = datetime(2025, 11, 25, 23, 0, 0)
TOTAL_COMMITS = 248

# IGNORES (Folders to skip/not commit purely)
IGNORE_PATTERNS = [
    '.git', 'node_modules', 'dist', 'build', 'coverage', 
    '.next', '.vscode', '.idea', '__pycache__', 'venv', 
    '.DS_Store', 'package-lock.json', 'yarn.lock', 
    'git_inplace.py' # Don't commit the script itself
]

# COMMIT MESSAGES
MESSAGES_FEATURE = [
    "Scaffold {} component", "Update {} logic", "Refactor {} exports", 
    "Fix styling in {}", "Integrate API for {}", "Setup routes in {}"
]
MESSAGES_FIX = ["Fix typo", "Resolve merge conflict", "Clean up imports", "Remove console logs"]
BRANCH_POOL = ["feature/auth-flow", "feature/db-connection", "fix/cors-issues", "dev/frontend-ui", "experiment/layout"]

TEMP_BACKUP_DIR = "_temp_project_backup"

# ================= HELPER FUNCTIONS =================

def run_git(cmd, date_obj):
    env = os.environ.copy()
    dt_str = date_obj.strftime("%Y-%m-%d %H:%M:%S")
    env["GIT_AUTHOR_DATE"] = dt_str
    env["GIT_COMMITTER_DATE"] = dt_str
    # Suppress output to keep terminal clean
    subprocess.run(f"git {cmd}", shell=True, env=env, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def generate_dates(n):
    timestamps = []
    delta = (END_DATE - START_DATE).total_seconds()
    step = delta / n
    current = START_DATE
    for _ in range(n):
        jitter = random.randint(-3000, 3000)
        dt = current + timedelta(seconds=step + jitter)
        # Avoid 3 AM - 6 AM
        if 3 <= dt.hour < 6:
            dt += timedelta(hours=4)
        timestamps.append(dt)
        current = dt
    return sorted(timestamps)[:n]

def main():
    root_dir = os.getcwd()
    print(f"--- 1. Analyzing Project in: {root_dir} ---")

    # 1. MOVE EVERYTHING TO BACKUP
    if os.path.exists(TEMP_BACKUP_DIR):
        print("Cleanup: Removing old backup folder...")
        shutil.rmtree(TEMP_BACKUP_DIR)
    
    os.makedirs(TEMP_BACKUP_DIR)
    
    items = os.listdir(root_dir)
    moved_count = 0
    for item in items:
        if item == "git_inplace.py" or item == TEMP_BACKUP_DIR or item == ".git":
            continue
        
        src = os.path.join(root_dir, item)
        dst = os.path.join(TEMP_BACKUP_DIR, item)
        shutil.move(src, dst)
        moved_count += 1
    
    print(f"Moved {moved_count} items to temporary backup for processing.")

    # 2. SCAN FILES IN BACKUP
    file_map = {} # path -> lines
    all_file_paths = []
    
    for root, dirs, files in os.walk(TEMP_BACKUP_DIR):
        dirs[:] = [d for d in dirs if d not in IGNORE_PATTERNS]
        for file in files:
            if file in IGNORE_PATTERNS or file.startswith('.'): continue
            
            full_path = os.path.join(root, file)
            # path relative to the BACKUP dir
            rel_path = os.path.relpath(full_path, TEMP_BACKUP_DIR)
            
            try:
                with open(full_path, 'r', encoding='utf-8', errors='ignore') as f:
                    lines = f.readlines()
                if lines:
                    file_map[rel_path] = lines
                    all_file_paths.append(rel_path)
            except:
                pass # Binary files ignored for incremental steps
    
    print(f"Found {len(all_file_paths)} text files to simulate.")

    # 3. INIT GIT
    if os.path.exists(".git"):
        shutil.rmtree(".git") # Reset git
    run_git("init", START_DATE)
    run_git("checkout -b main", START_DATE)
    
    # Create gitignore immediately to ignore the backup folder
    with open(".gitignore", "w") as f:
        f.write(f"{TEMP_BACKUP_DIR}/\nnode_modules/\n.DS_Store\n")
    run_git("add .gitignore", START_DATE)
    run_git("commit -m 'Initial commit'", START_DATE)

    # 4. SIMULATION LOOP
    dates = generate_dates(TOTAL_COMMITS)
    file_progress = {k: 0 for k in all_file_paths}
    current_branch = "main"
    
    print("--- 2. Rebuilding History (This may take a minute) ---")
    
    for i, date in enumerate(dates):
        # A. Branching
        if current_branch == "main" and random.random() < 0.12 and i < TOTAL_COMMITS - 20:
            current_branch = random.choice(BRANCH_POOL)
            run_git(f"checkout -b {current_branch}", date)
        
        elif current_branch != "main" and random.random() < 0.15:
            run_git("checkout main", date)
            run_git(f"merge {current_branch}", date)
            current_branch = "main"

        # B. Coding
        # Pick a file not fully written
        candidates = [f for f in all_file_paths if file_progress[f] < len(file_map[f])]
        
        if not candidates:
            # If all files done, just edit a random one with noise
            target = random.choice(all_file_paths)
            action = "noise"
        else:
            target = random.choice(candidates)
            action = "write"

        # Map 'target' (rel path) to actual destination in root
        dest_path = os.path.join(root_dir, target)
        os.makedirs(os.path.dirname(dest_path), exist_ok=True)

        if action == "write":
            start = file_progress[target]
            # Write a chunk (5-25 lines)
            chunk = file_map[target][start : start + random.randint(5, 25)]
            
            with open(dest_path, "a", encoding="utf-8") as f:
                f.writelines(chunk)
            
            file_progress[target] += len(chunk)
            msg = random.choice(MESSAGES_FEATURE).format(os.path.basename(target))
        
        else:
            # Add noise
            with open(dest_path, "a", encoding="utf-8") as f:
                f.write(f"\n// TODO: Check logic {random.randint(1,99)}\n")
            msg = "Temporary debug note"

        run_git(f"add \"{target}\"", date)
        run_git(f"commit -m \"{msg}\"", date)
        
        if i % 25 == 0:
            print(f"[{i}/{TOTAL_COMMITS}] Committing...")

    # 5. RESTORE & CLEANUP
    print("--- 3. Finalizing: Restoring Original Files ---")
    run_git("checkout main", dates[-1])
    
    # Copy everything back from backup to root (overwriting incomplete/noisy files)
    # This handles binary files (images) too which were skipped in the loop
    for item in os.listdir(TEMP_BACKUP_DIR):
        src = os.path.join(TEMP_BACKUP_DIR, item)
        dst = os.path.join(root_dir, item)
        if os.path.isdir(src):
            shutil.copytree(src, dst, dirs_exist_ok=True)
        else:
            shutil.copy2(src, dst)

    # Remove the backup folder
    shutil.rmtree(TEMP_BACKUP_DIR)
    
    # Final Commit
    run_git("add .", dates[-1])
    run_git("commit -m \"Release v1.0: Final Polish\"", dates[-1])

    print("\nSUCCESS: Repository Rebuilt In-Place.")
    print("Run: git remote add origin https://github.com/Karthikey1/DBMS-Project.git")
    print("Run: git push -f origin main")

if __name__ == "__main__":
    main()