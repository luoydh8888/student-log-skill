#!/usr/bin/env python3
"""
模拟日志生成器
生成带结构化字段的日志，模拟真实的微服务日志
"""

import json
import random
from datetime import datetime, timedelta
import os
import sys

# 模拟日志场景
log_scenarios = {
    "api_request": {
        "weight": 40,  # 出现频率权重
        "level": "INFO",
        "message": "API request completed",
        "fields": ["api", "method", "status", "duration", "trace_id"]
    },
    "database_error": {
        "weight": 10,
        "level": "ERROR",
        "message": "Database connection failed",
        "fields": ["error", "db", "trace_id", "pod"]
    },
    "timeout": {
        "weight": 15,
        "level": "WARN",
        "message": "Request timeout",
        "fields": ["api", "timeout_ms", "trace_id", "downstream"]
    },
    "user_login": {
        "weight": 20,
        "level": "INFO",
        "message": "User login successful",
        "fields": ["user_id", "ip", "trace_id"]
    },
    "cache_miss": {
        "weight": 10,
        "level": "WARN",
        "message": "Cache miss, fallback to database",
        "fields": ["key", "trace_id", "cache"]
    },
    "payment_error": {
        "weight": 5,
        "level": "ERROR",
        "message": "Payment processing failed",
        "fields": ["order_id", "error", "amount", "trace_id"]
    }
}

# 模拟数据
services = ["user-service", "order-service", "payment-service", "inventory-service"]
apis = {
    "user-service": ["/api/users", "/api/login", "/api/logout", "/api/profile"],
    "order-service": ["/api/orders", "/api/orders/{id}", "/api/orders/create"],
    "payment-service": ["/api/payments", "/api/refunds"],
    "inventory-service": ["/api/stock", "/api/products"]
}
methods = ["GET", "POST", "PUT", "DELETE"]
dbs = ["mysql-master", "mysql-slave-1", "mysql-slave-2", "redis-cache"]
downstreams = ["payment-service", "order-service", "inventory-service", "user-service"]
errors = [
    "Connection refused",
    "Connection timeout",
    "Invalid query syntax",
    "Deadlock detected",
    "Out of memory",
    "Insufficient balance",
    "Payment gateway error"
]
caches = ["redis-cache", "memcached-1", "memcached-2"]
ips = [f"192.168.1.{random.randint(1, 254)}" for _ in range(10)]


def weighted_choice(scenarios):
    """根据权重随机选择场景"""
    scenarios_list = list(scenarios.items())
    weights = [s["weight"] for _, s in scenarios_list]
    return random.choices(scenarios_list, weights=weights, k=1)[0]


def generate_timestamp(offset_minutes=0):
    """生成时间戳"""
    return int((datetime.now() - timedelta(minutes=random.randint(0, offset_minutes))).timestamp() * 1000)


def generate_trace_id():
    """生成 trace_id"""
    return f"trace-{random.randint(1000000, 9999999)}"


def generate_user_id():
    """生成用户 ID"""
    return f"user_{random.randint(10000, 99999)}"


def generate_order_id():
    """生成订单 ID"""
    return f"ORD-{random.randint(100000, 999999)}"


def generate_log(offset_minutes=60):
    """生成单条日志"""
    scenario_name, scenario = weighted_choice(log_scenarios)
    service = random.choice(services)

    log = {
        "timestamp": generate_timestamp(offset_minutes),
        "level": scenario["level"],
        "service": service,
        "message": scenario["message"],
        "trace_id": generate_trace_id(),
        "pod": f"{service}-{random.randint(1, 3)}"
    }

    # 添加场景特定字段
    for field in scenario["fields"]:
        if field == "api":
            log[field] = random.choice(apis.get(service, ["/api/unknown"]))
        elif field == "method":
            log[field] = random.choice(methods)
        elif field == "status":
            if scenario["level"] == "ERROR":
                log[field] = random.choice([500, 502, 503, 504])
            elif scenario["level"] == "WARN":
                log[field] = random.choice([200, 404, 408])
            else:
                log[field] = random.choice([200, 201, 204])
        elif field == "duration":
            if scenario["level"] == "WARN" and "timeout" in scenario["message"].lower():
                log[field] = random.randint(3000, 10000)
            else:
                log[field] = random.randint(10, 500)
        elif field == "error":
            log[field] = random.choice(errors)
        elif field == "db":
            log[field] = random.choice(dbs)
        elif field == "timeout_ms":
            log[field] = random.randint(3000, 10000)
        elif field == "downstream":
            log[field] = random.choice(downstreams)
        elif field == "user_id":
            log[field] = generate_user_id()
        elif field == "ip":
            log[field] = random.choice(ips)
        elif field == "key":
            log[field] = f"cache:{random.choice(['user', 'order', 'product'])}:{random.randint(1, 1000)}"
        elif field == "cache":
            log[field] = random.choice(caches)
        elif field == "order_id":
            log[field] = generate_order_id()
        elif field == "amount":
            log[field] = random.uniform(10, 1000)

    return log


def generate_logs(count=1000, output_dir="data/logs"):
    """批量生成日志"""
    os.makedirs(output_dir, exist_ok=True)

    # 为每个服务生成日志
    for service in services:
        service_logs = []
        for _ in range(count // len(services)):
            log = generate_log(60)
            log["service"] = service  # 强制指定服务
            service_logs.append(log)

        # 保存为 JSON Lines 格式
        output_file = os.path.join(output_dir, f"{service}.log")
        with open(output_file, "w", encoding="utf-8") as f:
            for log in service_logs:
                f.write(json.dumps(log, ensure_ascii=False) + "\n")

        print(f"[OK] Generated {len(service_logs)} logs to {output_file}")

    # 生成一个汇总日志（包含所有服务）
    all_logs = []
    for _ in range(count):
        all_logs.append(generate_log(60))

    output_file = os.path.join(output_dir, "all-services.log")
    with open(output_file, "w", encoding="utf-8") as f:
        for log in all_logs:
            f.write(json.dumps(log, ensure_ascii=False) + "\n")

    print(f"[OK] Generated {len(all_logs)} logs to {output_file}")

    # 生成统计信息
    stats = {
        "total_logs": len(all_logs),
        "by_service": {},
        "by_level": {},
        "generated_at": datetime.now().isoformat()
    }

    for log in all_logs:
        service = log["service"]
        level = log["level"]
        stats["by_service"][service] = stats["by_service"].get(service, 0) + 1
        stats["by_level"][level] = stats["by_level"].get(level, 0) + 1

    stats_file = os.path.join(output_dir, "stats.json")
    with open(stats_file, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2, ensure_ascii=False)

    print(f"[OK] Generated statistics to {stats_file}")
    print(f"\n[STATS] Log statistics:")
    print(f"   Total: {stats['total_logs']} logs")
    print(f"   By service: {stats['by_service']}")
    print(f"   By level: {stats['by_level']}")


if __name__ == "__main__":
    # 解析命令行参数
    count = 1000
    if len(sys.argv) > 1:
        count = int(sys.argv[1])

    print(f"[INFO] Starting generation of {count} simulated logs...")
    generate_logs(count)
    print(f"\n[INFO] Completed! Logs saved to data/logs/ directory")
