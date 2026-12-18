import os
from dotenv import load_dotenv

load_dotenv()

TG_BOT_TOKEN = os.environ["TG_BOT_TOKEN"]
S7_API_TOKEN = os.environ["S7_API_TOKEN"]
BRIDGE_URL = os.environ.get("BRIDGE_URL", "ws://127.0.0.1:3921/ws")
ALLOWED_TG_IDS = {int(x) for x in os.environ.get("ALLOWED_TG_IDS", "").split(",") if x.strip()}

# Feature matrix — report ke al1-al4 / il1-il4 / gl1-gl4 ka mirror
KINDS = {
    "android": ["al1", "al2", "al3", "al4"],
    "iphone":  ["il1", "il2", "il3", "il4"],
    "group":   ["gl1", "gl2", "gl3", "gl4"],
}

PAIRING_CODE = "XEONKING"
