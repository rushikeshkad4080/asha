import requests
import json
from datetime import datetime
from database import tasks, logs

OLLAMA_URL = "http://localhost:11434/api/generate"


# 🧠 CALL LLM (Mistral via Ollama)
def call_llm(prompt):
    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": "mistral",
                "prompt": prompt,
                "stream": False
            }
        )
        return response.json()["response"]
    except Exception as e:
        print("LLM Error:", e)
        return None


# 🧠 TASK EXTRACTION AGENT
def extract_tasks(text):
    prompt = f"""
    Extract tasks from the text.
    Return ONLY valid JSON list like:
    [{{"task":"", "owner":"", "deadline":""}}]

    Text: {text}
    """

    result = call_llm(prompt)

    try:
        parsed = json.loads(result)

        for t in parsed:
            t["status"] = "pending"
            t["reason"] = "Extracted from input"

        tasks.extend(parsed)

        logs.append({
            "time": str(datetime.now()),
            "event": "Task Extraction",
            "details": parsed
        })

        return parsed

    except Exception as e:
        logs.append({
            "time": str(datetime.now()),
            "event": "Extraction Failed",
            "details": str(result)
        })
        return []


# ⚙️ EXECUTION AGENT + SELF HEALING
def execute_tasks():
    for t in tasks:

        # 🔁 SELF-HEALING
        if not t.get("deadline"):
            t["deadline"] = "Tomorrow"
            t["reason"] = "Missing deadline → auto assigned Tomorrow"

            logs.append({
                "time": str(datetime.now()),
                "event": "Self-Healing",
                "details": t
            })

        # ⚙️ SIMULATED EXECUTION
        if "fail" in t["task"].lower():
            t["status"] = "failed"
            t["reason"] = "Execution failed due to invalid task"
        else:
            t["status"] = "completed"
            t["reason"] = "Executed successfully"

        logs.append({
            "time": str(datetime.now()),
            "event": "Execution",
            "details": t
        })

    return tasks


# 📊 WORKFLOW HEALTH
def get_health():
    total = len(tasks)

    if total == 0:
        return {
            "health_score": 100,
            "risk": "None",
            "total_tasks": 0,
            "completed": 0,
            "failed": 0
        }

    completed = len([t for t in tasks if t["status"] == "completed"])
    failed = len([t for t in tasks if t["status"] == "failed"])

    score = int((completed / total) * 100)

    if failed == 0:
        risk = "Low"
    elif failed < total / 2:
        risk = "Medium"
    else:
        risk = "High"

    return {
        "health_score": score,
        "risk": risk,
        "total_tasks": total,
        "completed": completed,
        "failed": failed
    }