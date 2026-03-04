# MCP 工具 API 参考

本文档描述 student-log MCP Server 提供的三个工具的详细参数和返回值。

---

## 1. search_log

### 功能描述
查询日志数据，支持多维度过滤。

### 请求参数

| 参数名 | 类型 | 必填 | 默认值 | 描述 |
|-------|------|:----:|--------|------|
| service | string | 否 | null | 服务名称（如：user-service, order-service）。不指定则查询所有服务 |
| level | string | 否 | null | 日志级别（ERROR, WARN, INFO）。不指定则查询所有级别 |
| trace_id | string | 否 | null | 链路追踪 ID。精确匹配 |
| query | string | 否 | null | 关键词搜索，支持通配符 `*`。如 `*timeout*` 匹配包含 timeout 的任何内容 |
| start_time | number | 否 | null | 开始时间戳（毫秒，13 位整数）。不指定则不限制 |
| end_time | number | 否 | null | 结束时间戳（毫秒，13 位整数）。不指定则不限制 |
| limit | number | 否 | 100 | 返回条数限制 |

### 返回值

```json
{
  "success": true,
  "count": 50,
  "total": 150,
  "logs": [
    {
      "timestamp": 1699999999999,
      "level": "ERROR",
      "service": "user-service",
      "message": "Database connection failed",
      "trace_id": "trace-1234567",
      "pod": "user-service-1",
      "error": "Connection refused",
      "db": "mysql-master"
    },
    ...
  ]
}
```

### 字段说明

**返回对象字段**：
- `success`: 操作是否成功
- `count`: 本次返回的日志条数
- `total`: 匹配条件的日志总条数（可能 > count）
- `logs`: 日志数组

**日志对象字段**：
- `timestamp`: 时间戳（毫秒）
- `level`: 日志级别（ERROR/WARN/INFO）
- `service`: 服务名称
- `message`: 日志消息
- `trace_id`: 链路追踪 ID
- `pod`: Pod 名称
- 其他字段根据日志场景可能包含：`api`, `method`, `status`, `duration`, `error`, `db`, `user_id`, `ip` 等

### 使用示例

#### 示例 1：查询特定服务的错误日志
```json
{
  "service": "user-service",
  "level": "ERROR",
  "limit": 100
}
```

#### 示例 2：查询包含 timeout 的日志
```json
{
  "query": "*timeout*",
  "start_time": 1699996399999,
  "end_time": 1699999999999,
  "limit": 50
}
```

#### 示例 3：根据 trace_id 查询
```json
{
  "trace_id": "trace-1234567"
}
```

#### 示例 4：查询所有服务的日志
```json
{
  "level": "ERROR",
  "start_time": 1699996399999,
  "end_time": 1699999999999,
  "limit": 100
}
```

---

## 2. get_services

### 功能描述
获取可用的服务列表。

### 请求参数

无参数。

### 返回值

```json
{
  "success": true,
  "services": [
    "user-service",
    "order-service",
    "payment-service",
    "inventory-service"
  ]
}
```

### 字段说明

- `success`: 操作是否成功
- `services`: 服务名称列表

### 使用示例

```json
{}
```

---

## 3. get_log_stats

### 功能描述
获取日志统计信息，包括按级别、服务、消息的分布。

### 请求参数

| 参数名 | 类型 | 必填 | 默认值 | 描述 |
|-------|------|:----:|--------|------|
| service | string | 否 | null | 服务名称。不指定则统计所有服务 |
| start_time | number | 否 | null | 开始时间戳（毫秒）。不指定则不限制 |
| end_time | number | 否 | null | 结束时间戳（毫秒）。不指定则不限制 |

### 返回值

```json
{
  "success": true,
  "stats": {
    "total": 1000,
    "by_level": {
      "ERROR": 150,
      "WARN": 200,
      "INFO": 650
    },
    "by_service": {
      "user-service": 250,
      "order-service": 300,
      "payment-service": 200,
      "inventory-service": 250
    },
    "top_messages": [
      ["API request completed", 400],
      ["User login successful", 150],
      ["Cache miss, fallback to database", 100]
    ]
  }
}
```

### 字段说明

- `success`: 操作是否成功
- `stats`: 统计对象
  - `total`: 日志总数
  - `by_level`: 按级别统计
  - `by_service`: 按服务统计
  - `top_messages`: 按消息统计的 Top 10（消息和次数的二维数组）

### 使用示例

#### 示例 1：统计所有服务
```json
{}
```

#### 示例 2：统计特定服务
```json
{
  "service": "user-service"
}
```

#### 示例 3：统计指定时间范围
```json
{
  "start_time": 1699996399999,
  "end_time": 1699999999999
}
```

---

## 错误处理

### 错误返回格式

```json
{
  "success": false,
  "error": "错误信息"
}
```

### 常见错误

| 错误信息 | 原因 | 解决方案 |
|---------|------|---------|
| `Service not found` | 指定的服务不存在 | 调用 `get_services` 获取可用服务列表 |
| `Invalid timestamp` | 时间戳格式错误 | 确保使用 13 位毫秒级时间戳 |
| `Log file not found` | 日志文件不存在 | 先运行 `generate_logs.py` 生成日志 |

---

## 工具调用顺序

### 典型查询流程

```
1. get_services
   └─ 获取可用服务列表

2. 展示参数摘要，等待用户确认

3. search_log
   └─ 执行查询，获取日志

4. get_log_stats
   └─ 获取统计信息

5. 生成分析报告
```

### 链路追踪流程

```
1. search_log(trace_id=xxx)
   └─ 根据 trace_id 查询日志

2. 分析调用链路
   └─ 按时间排序，识别错误节点

3. 生成链路追踪报告
```

---

## 性能考虑

- **limit 参数**：建议不要超过 1000，避免返回大量数据
- **时间范围**：时间范围越大，查询越慢，建议在合理范围内查询
- **并发查询**：目前 MCP Server 是单线程的，不支持并发查询
