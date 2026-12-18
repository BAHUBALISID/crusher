"""Per-operator runtime state: paired number, active sessions, pending crush jobs."""

class OperatorState:
    def __init__(self):
        self.paired_number = None
        self.connected = False
        self.jobs = {}          # job_id -> {"target","kind","rounds","delay","done","total"}
        self.last_groups = []   # cached group list for quick selection

    def set_pair(self, number: str, code: str):
        self.paired_number = number
        self.connected = True
        self.pairing_code = code

    def new_job(self, job_id: str, target: str, kind: str, rounds: int, delay: int):
        self.jobs[job_id] = {
            "target": target, "kind": kind, "rounds": rounds,
            "delay": delay, "done": 0, "total": rounds,
        }

    def update_job(self, job_id: str, done: int):
        if job_id in self.jobs:
            self.jobs[job_id]["done"] = done


STATE = OperatorState()
