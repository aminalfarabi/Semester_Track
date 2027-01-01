import json
import os
import sys
from datetime import datetime
from pathlib import Path
import webview

if getattr(sys, "frozen", False):
    RESOURCE_DIR = Path(sys._MEIPASS)
    DATA_ROOT = Path.home() / "Documents" / "Uni_Academic_Tracker"
else:
    RESOURCE_DIR = Path(__file__).resolve().parent
    DATA_ROOT = RESOURCE_DIR

os.chdir(RESOURCE_DIR)

DATA_DIR = DATA_ROOT / "data"
BACKUP_DIR = DATA_DIR / "backups"
DATA_FILE = DATA_DIR / "app_data.json"

DATA_DIR.mkdir(parents=True, exist_ok=True)
BACKUP_DIR.mkdir(parents=True, exist_ok=True)


class AppAPI:
    def load_data(self):
        if DATA_FILE.exists():
            return json.loads(DATA_FILE.read_text(encoding="utf-8"))
        return None

    def save_data(self, data):
        formatted = json.dumps(data, indent=2, ensure_ascii=False)
        tmp = DATA_DIR / "app_data.tmp"
        tmp.write_text(formatted, encoding="utf-8")
        tmp.replace(DATA_FILE)

        today_str = datetime.now().strftime("%Y-%m-%d")
        (BACKUP_DIR / f"app_data_{today_str}.json").write_text(formatted, encoding="utf-8")
        return True


if __name__ == "__main__":
    api = AppAPI()
    webview.create_window(
        title="Semester Track — Uni Routine, Attendance & CT Tracker",
        url="index.html",
        js_api=api,
        width=1400,
        height=880,
    )
    webview.start()