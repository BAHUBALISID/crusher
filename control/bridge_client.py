"""Local WebSocket RPC client to the Node sidecar (same shape as Xeon's NodeBridge)."""
import asyncio
import json
import uuid
import websockets

from config import BRIDGE_URL, S7_API_TOKEN


async def rpc(action: str, payload: dict | None = None, timeout: float = 120.0) -> dict:
    """Send one JSON-RPC request to sidecar, return response."""
    async with websockets.connect(
        BRIDGE_URL,
        extra_headers={"Authorization": f"Bearer {S7_API_TOKEN}"},
        ping_interval=None,
    ) as ws:
        req_id = str(uuid.uuid4())
        await ws.send(json.dumps({"id": req_id, "action": action, "payload": payload or {}}))
        raw = await asyncio.wait_for(ws.recv(), timeout=timeout)
        return json.loads(raw)


async def stream_job(action: str, payload: dict, on_event):
    """Subscribe to a long-running sidecar action; sidecar sends multiple events."""
    async with websockets.connect(
        BRIDGE_URL,
        extra_headers={"Authorization": f"Bearer {S7_API_TOKEN}"},
        ping_interval=None,
    ) as ws:
        req_id = str(uuid.uuid4())
        await ws.send(json.dumps({"id": req_id, "action": action, "payload": payload}))
        while True:
            raw = await ws.recv()
            event = json.loads(raw)
            await on_event(event)
            if event.get("final"):
                break
