# 高级功能文档

本文档介绍 student-log-skill 的高级功能，包括异常检测、趋势分析、可视化等。

---

## 1. 异常检测

### 功能描述
自动检测日志中的异常模式，包括：
- **高错误率**：错误率超过 30%
- **重复错误**：同一错误出现超过 10 次
- **服务宕机**：同一服务短时间内大量错误（>50 条）
- **高响应时间**：平均响应时间超过 3000ms

### MCP 工具
```javascript
{
  name: 'log_anomaly_detection',
  description: '检测日志中的异常模式',
  inputSchema: {
    type: 'object',
    properties: {
      service: { type: 'string', description: '服务名称（可选）' },
      start_time: { type: 'number', description: '开始时间戳（毫秒）' },
      end_time: { type: 'number', description: '结束时间戳（毫秒）' },
    },
  },
}
```

### 使用示例

#### 查询所有服务的异常
```
检测一下最近 1 小时的日志异常
```

#### 查询特定服务的异常
```
检测 user-service 最近 30 分钟的日志异常
```

### 返回结果
```json
{
  "success": true,
  "anomalies": [
    {
      "type": "high_error_rate",
      "severity": "high",
      "description": "错误率过高: 35.2%",
      "value": 0.352,
      "threshold": 0.3
    },
    {
      "type": "repeated_error",
      "severity": "high",
      "description": "重复错误: \"Database connection failed\" 出现 15 次",
      "message": "Database connection failed",
      "count": 15,
      "threshold": 10
    }
  ],
  "summary": {
    "total_anomalies": 2,
    "by_severity": {
      "critical": 0,
      "high": 2,
      "medium": 0,
      "low": 0
    }
  }
}
```

---

## 2. 趋势分析

### 功能描述
分析日志量随时间的变化趋势，包括：
- **增长**（increasing）：日志量持续增长超过 50%
- **下降**（decreasing）：日志量持续下降超过 50%
- **稳定**（stable）：日志量变化不大

### MCP 工具
```javascript
{
  name: 'log_trend_analysis',
  description: '分析日志的时间趋势',
  inputSchema: {
    type: 'object',
    properties: {
      service: { type: 'string', description: '服务名称（可选）' },
      start_time: { type: 'number', description: '开始时间戳（毫秒）' },
      end_time: { type: 'number', description: '结束时间戳（毫秒）' },
      bucket_size_minutes: {
        type: 'number',
        description: '时间桶大小（分钟，默认 5）',
        default: 5
      },
    },
  },
}
```

### 使用示例

#### 分析整体趋势
```
分析最近 1 小时的日志趋势
```

#### 按不同时间粒度分析
```
分析 user-service 最近 6 小时的日志趋势，每 15 分钟一个数据点
```

### 返回结果
```json
{
  "success": true,
  "buckets": [
    {
      "timestamp": 1699999200000,
      "count": 150,
      "errors": 20,
      "warns": 30
    },
    {
      "timestamp": 1699999500000,
      "count": 200,
      "errors": 30,
      "warns": 40
    }
  ],
  "trend": "increasing",
  "summary": {
    "totalBuckets": 12,
    "maxCount": 200,
    "minCount": 150
  }
}
```

---

## 3. 报告导出

### 功能描述
导出完整的日志分析报告，包含：
- 统计信息
- 异常检测结果
- 趋势分析结果

### MCP 工具
```javascript
{
  name: 'export_log_report',
  description: '导出日志分析报告',
  inputSchema: {
    type: 'object',
    properties: {
      service: { type: 'string', description: '服务名称（可选）' },
      start_time: { type: 'number', description: '开始时间戳（毫秒）' },
      end_time: { type: 'number', description: '结束时间戳（毫秒）' },
    },
  },
}
```

### 使用示例

#### 导出完整报告
```
导出最近 1 小时的日志分析报告
```

#### 导出特定服务报告
```
导出 user-service 最近 30 分钟的日志分析报告
```

### 返回结果
```json
{
  "success": true,
  "report": {
    "path": "/path/to/report_1699999999999.json",
    "size": 5432
  },
  "summary": {
    "total_logs": 1000,
    "anomalies_count": 5,
    "trend": "increasing"
  }
}
```

---

## 4. 可视化功能

### 错误分布饼图
展示各级别日志的占比。

**数据结构**：
```json
{
  "type": "pie",
  "data": [
    {
      "name": "ERROR",
      "value": 150,
      "percentage": "15.0"
    },
    {
      "name": "WARN",
      "value": 200,
      "percentage": "20.0"
    },
    {
      "name": "INFO",
      "value": 650,
      "percentage": "65.0"
    }
  ],
  "total": 1000,
  "colors": {
    "ERROR": "#ff4d4f",
    "WARN": "#faad14",
    "INFO": "#52c41a"
  }
}
```

### 时间趋势折线图
展示日志量随时间的变化。

**数据结构**：
```json
{
  "type": "line",
  "data": [
    {
      "time": "00:00:00",
      "count": 150,
      "errors": 20,
      "warns": 30
    },
    {
      "time": "00:05:00",
      "count": 200,
      "errors": 30,
      "warns": 40
    }
  ],
  "xKey": "time",
  "yKeys": ["count", "errors", "warns"],
  "colors": {
    "count": "#1890ff",
    "errors": "#ff4d4f",
    "warns": "#faad14"
  },
  "trend": "increasing"
}
```

### 服务健康度仪表盘
展示各服务的健康状态。

**数据结构**：
```json
{
  "type": "gauge",
  "data": [
    {
      "name": "user-service",
      "score": 85,
      "status": "healthy",
      "logCount": 250,
      "errorCount": 1
    },
    {
      "name": "order-service",
      "score": 65,
      "status": "warning",
      "logCount": 300,
      "errorCount": 3
    }
  ],
  "thresholds": {
    "critical": 60,
    "warning": 80
  }
}
```

---

## 5. 性能优化

### 索引优化
- **trace_id 索引**：链路追踪查询速度提升 10-50 倍
- **时间索引**：时间范围查询自动使用索引

### 缓存优化
- **统计信息缓存**：重复查询速度提升 100-1000 倍
- **索引缓存**：避免重复构建索引

### 批量查询
- **批量 trace_id 查询**：比单次查询快 5-10 倍
- **减少网络开销**：减少网络往返次数

详见 `OPTIMIZATION.md`。

---

## 6. 高级使用场景

### 场景 1：综合健康检查
```
请帮我做一下 user-service 的综合健康检查
  - 检查异常
  - 分析趋势
  - 统计错误分布
  - 生成健康度报告
```

### 场景 2：故障定位
```
order-service 最近出问题了，帮我全面分析一下
  - 检测异常
  - 查看趋势
  - 分析错误类型
  - 导出报告
```

### 场景 3：性能监控
```
监控所有服务最近 6 小时的性能
  - 查看趋势
  - 检测异常
  - 生成可视化图表
  - 导出报告
```

---

## 7. 最佳实践

### 1. 合理使用时间范围
- **小范围查询**（<15 分钟）：使用默认时间桶（5 分钟）
- **中等范围查询**（1-6 小时）：使用较大时间桶（15-30 分钟）
- **大范围查询**（>6 小时）：使用大时间桶（60 分钟）

### 2. 优先使用异常检测
- 先运行异常检测，快速发现问题
- 再根据检测结果进行深入分析

### 3. 定期导出报告
- 建议每天导出一次报告
- 保存历史报告，便于对比分析

### 4. 关注趋势变化
- 趋势从 stable 变为 increasing 时需要关注
- 异常数量增加时需要及时处理

---

**文档版本**：v2.0
**最后更新**：2026-03-03
**新增功能**：异常检测、趋势分析、报告导出、可视化
