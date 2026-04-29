from __future__ import annotations

from datetime import datetime
from functools import wraps
import json
from pathlib import Path
from uuid import uuid4

from flask import Flask, jsonify, request
from flask_cors import CORS


ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "data.json"

app = Flask(__name__)
CORS(app)


def seed_data() -> dict:
    return {
        "users": [
            {
                "id": "u-admin",
                "name": "平台管理员",
                "email": "admin@devtrade.local",
                "password": "123456",
                "role": "admin",
                "skills": [],
            },
            {
                "id": "u-worker-1",
                "name": "陈舟",
                "email": "chen@devtrade.local",
                "password": "123456",
                "role": "worker",
                "skills": ["Vue", "Node.js", "支付接口"],
            },
            {
                "id": "u-worker-2",
                "name": "林沐",
                "email": "lin@devtrade.local",
                "password": "123456",
                "role": "worker",
                "skills": ["Flask", "Python", "ERP"],
            },
            {
                "id": "u-client-1",
                "name": "宁波海链科技",
                "email": "client@devtrade.local",
                "password": "123456",
                "role": "client",
                "skills": [],
            },
        ],
        "demands": [
            {
                "id": "d-1001",
                "title": "跨境电商订单管理系统",
                "clientId": "u-client-1",
                "clientName": "宁波海链科技",
                "budget": 28000,
                "deadline": "2026-05-18",
                "priority": "高",
                "status": "开发中",
                "progress": 55,
                "workerId": "u-worker-1",
                "workerName": "陈舟",
                "tags": ["Vue", "Node.js", "支付接口"],
                "description": "商品、订单、物流轨迹、退款审核和 PayPal 对账模块。",
                "deliveryNote": "订单模块已完成，正在联调支付回调。",
                "createdAt": "2026-04-29T10:00:00",
                "updatedAt": "2026-04-29T10:00:00",
            },
            {
                "id": "d-1002",
                "title": "工厂库存盘点后台",
                "clientId": "u-client-1",
                "clientName": "宁波海链科技",
                "budget": 16000,
                "deadline": "2026-05-25",
                "priority": "中",
                "status": "待分配",
                "progress": 0,
                "workerId": "",
                "workerName": "",
                "tags": ["Flask", "扫码", "报表"],
                "description": "导入库存、扫码盘点、差异报表和角色权限。",
                "deliveryNote": "等待管理员分配 worker。",
                "createdAt": "2026-04-29T11:20:00",
                "updatedAt": "2026-04-29T11:20:00",
            },
        ],
        "updates": [
            {
                "id": "up-1",
                "demandId": "d-1001",
                "authorId": "u-worker-1",
                "authorName": "陈舟",
                "content": "完成订单列表、订单详情和物流轨迹接口。",
                "createdAt": "2026-04-29T15:30:00",
            }
        ],
    }


def load_data() -> dict:
    if not DATA_FILE.exists():
        save_data(seed_data())
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def save_data(data: dict) -> None:
    DATA_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def public_user(user: dict) -> dict:
    return {key: value for key, value in user.items() if key != "password"}


def current_user(data: dict) -> dict | None:
    user_id = request.headers.get("X-User-Id")
    return next((user for user in data["users"] if user["id"] == user_id), None)


def require_auth(*roles: str):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            data = load_data()
            user = current_user(data)
            if not user:
                return jsonify({"message": "请先登录"}), 401
            if roles and user["role"] not in roles:
                return jsonify({"message": "没有权限执行该操作"}), 403
            return fn(data, user, *args, **kwargs)

        return wrapper

    return decorator


def scoped_demands(data: dict, user: dict) -> list[dict]:
    if user["role"] == "admin":
        return data["demands"]
    if user["role"] == "worker":
        return [item for item in data["demands"] if item.get("workerId") == user["id"]]
    return [item for item in data["demands"] if item.get("clientId") == user["id"]]


def find_demand(data: dict, demand_id: str) -> dict | None:
    return next((item for item in data["demands"] if item["id"] == demand_id), None)


def can_view(user: dict, demand: dict) -> bool:
    return (
        user["role"] == "admin"
        or demand.get("workerId") == user["id"]
        or demand.get("clientId") == user["id"]
    )


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "time": datetime.utcnow().isoformat()})


@app.post("/api/auth/login")
def login():
    data = load_data()
    payload = request.get_json(force=True)
    email = payload.get("email", "").strip().lower()
    password = payload.get("password", "")
    user = next(
        (
            item
            for item in data["users"]
            if item["email"].lower() == email and item["password"] == password
        ),
        None,
    )
    if not user:
        return jsonify({"message": "邮箱或密码不正确"}), 401
    return jsonify({"user": public_user(user), "token": user["id"]})


@app.get("/api/users/workers")
@require_auth("admin")
def list_workers(data: dict, user: dict):
    workers = [public_user(item) for item in data["users"] if item["role"] == "worker"]
    for worker in workers:
        assigned = [
            item
            for item in data["demands"]
            if item.get("workerId") == worker["id"] and item["status"] != "已完成"
        ]
        worker["activeCount"] = len(assigned)
    return jsonify({"workers": workers})


@app.get("/api/demands")
@require_auth()
def list_demands(data: dict, user: dict):
    return jsonify({"demands": scoped_demands(data, user)})


@app.post("/api/demands")
@require_auth("client", "admin")
def create_demand(data: dict, user: dict):
    payload = request.get_json(force=True)
    client_id = payload.get("clientId") if user["role"] == "admin" else user["id"]
    client = next((item for item in data["users"] if item["id"] == client_id), user)
    now = datetime.utcnow().isoformat()
    demand = {
        "id": f"d-{uuid4().hex[:8]}",
        "title": payload.get("title", "").strip(),
        "clientId": client["id"],
        "clientName": client["name"],
        "budget": int(payload.get("budget") or 0),
        "deadline": payload.get("deadline", ""),
        "priority": payload.get("priority", "中"),
        "status": "待分配",
        "progress": 0,
        "workerId": "",
        "workerName": "",
        "tags": payload.get("tags", []),
        "description": payload.get("description", "").strip(),
        "deliveryNote": "等待管理员分配 worker。",
        "createdAt": now,
        "updatedAt": now,
    }
    if not demand["title"] or not demand["description"]:
        return jsonify({"message": "需求标题和描述不能为空"}), 400
    data["demands"].insert(0, demand)
    save_data(data)
    return jsonify({"demand": demand}), 201


@app.patch("/api/demands/<demand_id>/assign")
@require_auth("admin")
def assign_demand(data: dict, user: dict, demand_id: str):
    demand = find_demand(data, demand_id)
    if not demand:
        return jsonify({"message": "需求不存在"}), 404
    payload = request.get_json(force=True)
    worker = next(
        (item for item in data["users"] if item["id"] == payload.get("workerId") and item["role"] == "worker"),
        None,
    )
    if not worker:
        return jsonify({"message": "请选择有效 worker"}), 400
    demand["workerId"] = worker["id"]
    demand["workerName"] = worker["name"]
    demand["status"] = "开发中"
    demand["progress"] = max(demand.get("progress", 0), 10)
    demand["deliveryNote"] = f"已分配给 {worker['name']}，等待开发进度更新。"
    demand["updatedAt"] = datetime.utcnow().isoformat()
    save_data(data)
    return jsonify({"demand": demand})


@app.patch("/api/demands/<demand_id>/progress")
@require_auth("worker", "admin")
def update_progress(data: dict, user: dict, demand_id: str):
    demand = find_demand(data, demand_id)
    if not demand:
        return jsonify({"message": "需求不存在"}), 404
    if user["role"] == "worker" and demand.get("workerId") != user["id"]:
        return jsonify({"message": "只能更新分配给自己的需求"}), 403
    payload = request.get_json(force=True)
    progress = max(0, min(100, int(payload.get("progress", demand.get("progress", 0)))))
    demand["progress"] = progress
    demand["deliveryNote"] = payload.get("deliveryNote", demand.get("deliveryNote", "")).strip()
    if progress >= 100:
        demand["status"] = "待验收"
    elif demand["status"] == "待分配":
        demand["status"] = "开发中"
    demand["updatedAt"] = datetime.utcnow().isoformat()
    update = {
        "id": f"up-{uuid4().hex[:8]}",
        "demandId": demand["id"],
        "authorId": user["id"],
        "authorName": user["name"],
        "content": payload.get("content", demand["deliveryNote"]).strip(),
        "createdAt": demand["updatedAt"],
    }
    if update["content"]:
        data["updates"].insert(0, update)
    save_data(data)
    return jsonify({"demand": demand, "update": update})


@app.patch("/api/demands/<demand_id>/accept")
@require_auth("client", "admin")
def accept_delivery(data: dict, user: dict, demand_id: str):
    demand = find_demand(data, demand_id)
    if not demand:
        return jsonify({"message": "需求不存在"}), 404
    if user["role"] == "client" and demand.get("clientId") != user["id"]:
        return jsonify({"message": "只能验收自己的需求"}), 403
    demand["status"] = "已完成"
    demand["progress"] = 100
    demand["deliveryNote"] = "客户已验收，项目完成归档。"
    demand["updatedAt"] = datetime.utcnow().isoformat()
    save_data(data)
    return jsonify({"demand": demand})


@app.get("/api/demands/<demand_id>/updates")
@require_auth()
def list_updates(data: dict, user: dict, demand_id: str):
    demand = find_demand(data, demand_id)
    if not demand:
        return jsonify({"message": "需求不存在"}), 404
    if not can_view(user, demand):
        return jsonify({"message": "没有权限查看该需求"}), 403
    updates = [item for item in data["updates"] if item["demandId"] == demand_id]
    return jsonify({"updates": updates})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
