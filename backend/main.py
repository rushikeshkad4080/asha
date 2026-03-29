from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import json
import random
from datetime import datetime

app = FastAPI()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow all for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

tasks_db = []
logs_db = []

# ------------------------
# REQUEST MODEL
# ------------------------
class InputText(BaseModel):
    text: str


# ------------------------
# LLM TASK EXTRACTION
# ------------------------
def extract_tasks(text):
    prompt = f"""
You are an AI that extracts structured tasks.

STRICT RULES:
- Output ONLY valid JSON
- No explanation
- No extra text

Format:
[
  {{
    "task": "string",
    "owner": "string",
    "deadline": "string",
    "status": "pending",
    "reason": ""
  }}
]

Text:
{text}
"""

    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "mistral",
                "prompt": prompt,
                "stream": False
            }
        )

        raw = response.json()["response"]

        print("LLM RAW OUTPUT:", raw)  # 🔥 DEBUG

        # 🔥 EXTRACT JSON SAFELY
        start = raw.find("[")
        end = raw.rfind("]") + 1
        json_str = raw[start:end]

        tasks = json.loads(json_str)

        return tasks

    except Exception as e:
        print("ERROR:", e)
        return []


# ------------------------
# PROCESS ENDPOINT
# ------------------------
@app.post("/process")
def process_text(input: InputText):
    global tasks_db
    tasks_db = extract_tasks(input.text)

    if not tasks_db:
        return {"error": "Task extraction failed"}

    return {"tasks": tasks_db}


# ------------------------
# RUN AGENT SYSTEM
# ------------------------
@app.get("/run")
def run_system():
    global tasks_db, logs_db

    if not tasks_db:
        return {"error": "No tasks to run"}

    log_event("🚀 WORKFLOW STARTED")

    # STEP 1 — Assignment Confirmation
    for task in tasks_db:
        log_event(f"📌 Task Assigned: '{task['task']}' → {task['owner']}")

    # STEP 2 — Sequential Execution
    for i, task in enumerate(tasks_db):

        log_event(f"⚙️ Starting Task {i+1}: {task['task']} (Owner: {task['owner']})")

        task["status"] = "running"

        # STEP 3 — Simulate execution
        success = random.choice([True, True, False])

        if success:
            task["status"] = "completed"
            task["reason"] = f"Completed by {task['owner']}"
            log_event(f"✅ Completed by {task['owner']}")

        else:
            task["status"] = "failed"
            task["reason"] = "Initial failure"
            log_event(f"❌ Failed: {task['task']}")

            # STEP 4 — RECOVERY (Branching 🔥)
            log_event("🔁 Retry initiated...")

            retry_success = random.choice([True, False])

            if retry_success:
                task["status"] = "completed"
                task["reason"] = f"Recovered and completed by {task['owner']}"
                log_event(f"♻️ Recovered: Completed by {task['owner']}")

            else:
                # STEP 5 — ESCALATION 🔥
                task["status"] = "failed"
                task["reason"] = "Escalated to manager"
                log_event(f"🚨 Escalated: {task['task']} → Manager")

    log_event("🏁 WORKFLOW COMPLETED")

    return {"tasks": tasks_db}


# ------------------------
# LOGGING SYSTEM
# ------------------------
def log_event(event):
    logs_db.append({
        "time": str(datetime.now()),
        "event": event
    })


@app.get("/logs")
def get_logs():
    return logs_db


# ------------------------
# HEALTH MONITOR
# ------------------------
@app.get("/health")
def health():
    if not tasks_db:
        return {"health_score": 0, "risk": "No tasks"}

    completed = sum(1 for t in tasks_db if t["status"] == "completed")
    failed = sum(1 for t in tasks_db if t["status"] == "failed")

    score = int((completed / len(tasks_db)) * 100)

    risk = "Low"
    if failed > 0:
        risk = "Medium"
    if failed > len(tasks_db) // 2:
        risk = "High"

    return {
        "health_score": score,
        "risk": risk
    }