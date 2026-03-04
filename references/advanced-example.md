# 高级功能场景示例

本文档提供高级功能的使用示例，包括异常检测、趋势分析、可视化等。

---

## 场景 1：综合健康检查

### 用户请求
```
请帮我做一下 user-service 的综合健康检查
```

### AI 执行流程

#### 第一步：获取服务列表
调用 `get_services` 验证服务存在。

#### 第二步：参数摘要
```
我将对 user-service 进行综合健康检查：

📋 检查项目
  - 异常检测
  - 趋势分析
  - 错误分布统计
  - 健康度评分

⏰ 时间范围
  默认: 近1小时

📍 输出级别
  标准（推荐）

确认执行？(yes)
```

#### 第三步：执行检查（用户回复 yes 后）

**1. 异常检测**
```javascript
调用 log_anomaly_detection({ service: "user-service" })
```

**2. 趋势分析**
```javascript
调用 log_trend_analysis({ service: "user-service", bucket_size_minutes: 5 })
```

**3. 统计信息**
```javascript
调用 get_log_stats({ service: "user-service" })
```

#### 第四步：生成报告

```
📊 user-service 综合健康检查报告
---
🔍 检查时间: 2026-03-03 00:00:00 ~ 2026-03-03 01:00:00

---
📈 统计概览
   总日志数: 250 条
   级别分布: ERROR 15(6.0%) | WARN 30(12.0%) | INFO 205(82.0%)
   健康评分: 85/100 (健康)

---
⚠️ 异常检测结果
   发现 1 个异常：

   1. [高严重度] 重复错误
      消息: "Database connection failed" 出现 10 次
      建议: 检查数据库连接状态

---
📈 趋势分析
   趋势: 稳定 (stable)
   平均日志量: 4 条/分钟
   峰值: 8 条/分钟

---
💡 建议
   【立即处理】检查数据库连接状态
   【进一步调查】观察是否持续出现
   【长期优化】增加数据库连接池大小
```

---

## 场景 2：故障定位分析

### 用户请求
```
order-service 最近出问题了，帮我全面分析一下
```

### AI 执行流程

#### 第一步：参数摘要
```
我将全面分析 order-service 的问题：

📋 分析项目
  - 异常检测
  - 趋势分析
  - 错误分布
  - 链路追踪
  - 导出完整报告

⏰ 时间范围
  默认: 近30分钟

📍 输出级别
  详细（需要深入分析）

确认执行？(yes)
```

#### 第二步：执行分析

**1. 查询错误日志**
```javascript
调用 search_log({ service: "order-service", level: "ERROR", limit: 50 })
```

**2. 异常检测**
```javascript
调用 log_anomaly_detection({ service: "order-service" })
```

**3. 趋势分析**
```javascript
调用 log_trend_analysis({ service: "order-service", bucket_size_minutes: 5 })
```

**4. 导出报告**
```javascript
调用 export_log_report({ service: "order-service" })
```

#### 第三步：生成详细报告

```
📊 order-service 故障定位分析
---
🔍 分析时间: 2026-03-03 00:30:00 ~ 2026-03-03 01:00:00

---
📈 统计分析

错误级别分布:
   ERROR: 45 条 (15.0%)
   WARN: 60 条 (20.0%)
   INFO: 195 条 (65.0%)

频率: 10 条/分钟 | 峰值: 20 条/分钟 (00:45:00)

---
⚠️ 异常检测

发现 3 个异常：

1. [严重] 服务宕机
   服务: order-service
   错误数量: 55 条
   阈值: 50 条

2. [高] 错误率过高
   错误率: 15.0%
   阈值: 30.0%

3. [高] 重复错误
   消息: "Database connection failed" 出现 25 次

---
🏷️ 错误分类 (Top 5)

1. [25次] Database connection failed
   首次: 00:32:15 | 最近: 00:58:32
   Trace: trace-1234567

2. [15次] Request timeout
   首次: 00:35:20 | 最近: 00:57:10
   Trace: trace-7890123

3. [5次] Invalid parameter
   首次: 00:40:00 | 最近: 00:55:00
   Trace: trace-3456789

---
📝 典型样本

【样本 1】
时间: 2026-03-03 00:58:32
级别: ERROR
消息: Database connection failed
服务: order-service | Pod: order-service-2
Trace: trace-1234567

【样本 2】
时间: 2026-03-03 00:57:10
级别: WARN
消息: Request timeout
服务: order-service | Pod: order-service-1
Trace: trace-7890123

---
📈 趋势分析

趋势: 增长 (increasing)
时间桶大小: 5 分钟

最近 6 个时间桶:
  00:30:00 - 8 条 (0 错误)
  00:35:00 - 12 条 (3 错误)
  00:40:00 - 15 条 (5 错误)
  00:45:00 - 20 条 (10 错误)
  00:50:00 - 25 条 (15 错误)
  00:55:00 - 30 条 (20 错误)

---
💡 建议

【立即处理】
  - 检查数据库服务状态
  - 重启 order-service
  - 扩容数据库连接池

【进一步调查】
  - 查看数据库错误日志
  - 检查数据库连接数
  - 分析数据库慢查询

【长期优化】
  - 增加数据库连接池大小
  - 优化 SQL 查询
  - 实现数据库读写分离

---
📁 报告文件
  路径: /path/to/report_1699999999999.json
  大小: 5.2 KB
```

---

## 场景 3：性能监控

### 用户请求
```
监控所有服务最近 6 小时的性能，生成可视化图表
```

### AI 执行流程

#### 第一步：参数摘要
```
我将监控所有服务的性能：

📋 监控项目
  - 所有服务统计
  - 异常检测
  - 趋势分析
  - 健康度评分
  - 可视化图表

⏰ 时间范围
  6 小时

📍 输出级别
  详细

确认执行？(yes)
```

#### 第二步：执行监控

**1. 获取全局统计**
```javascript
调用 get_log_stats({ start_time, end_time })
```

**2. 异常检测**
```javascript
调用 log_anomaly_detection({ start_time, end_time })
```

**3. 趋势分析**
```javascript
调用 log_trend_analysis({ bucket_size_minutes: 15 })
```

**4. 导出报告**
```javascript
调用 export_log_report({ start_time, end_time })
```

#### 第三步：生成可视化报告

```
📊 全局性能监控报告
---
🔍 监控时间: 2026-03-02 19:00:00 ~ 2026-03-03 01:00:00

---
📈 全局统计

总日志数: 6,000 条
按级别: ERROR 900(15.0%) | WARN 1,200(20.0%) | INFO 3,900(65.0%)

按服务分布:
   user-service: 1,500 条
   order-service: 1,500 条
   payment-service: 1,500 条
   inventory-service: 1,500 条

---
🎯 服务健康度仪表盘

user-service: 85/100 (健康) ✓
order-service: 70/100 (警告) ⚠️
payment-service: 90/100 (健康) ✓
inventory-service: 95/100 (健康) ✓

---
⚠️ 异常检测结果

发现 2 个异常：

1. [高] order-service 重复错误
   消息: "Database connection failed" 出现 30 次

2. [中] payment-service 响应时间过高
   平均响应时间: 3,500ms
   阈值: 3,000ms

---
📈 趋势分析

整体趋势: 稳定 (stable)
平均频率: 16.7 条/分钟

按服务趋势:
   user-service: 稳定
   order-service: 增长 (+20%)
   payment-service: 稳定
   inventory-service: 下降 (-10%)

---
📊 可视化数据

【错误分布饼图】
{
  "type": "pie",
  "data": [
    { "name": "ERROR", "value": 900, "percentage": "15.0%" },
    { "name": "WARN", "value": 1200, "percentage": "20.0%" },
    { "name": "INFO", "value": 3900, "percentage": "65.0%" }
  ]
}

【时间趋势折线图】
{
  "type": "line",
  "data": [
    { "time": "19:00:00", "count": 100, "errors": 15, "warns": 20 },
    { "time": "19:15:00", "count": 110, "errors": 16, "warns": 22 },
    ...
  ],
  "trend": "stable"
}

【服务健康度仪表盘】
{
  "type": "gauge",
  "data": [
    { "name": "user-service", "score": 85, "status": "healthy" },
    { "name": "order-service", "score": 70, "status": "warning" },
    { "name": "payment-service", "score": 90, "status": "healthy" },
    { "name": "inventory-service", "score": 95, "status": "healthy" }
  ]
}

---
💡 建议

【立即处理】
  - 检查 order-service 数据库连接问题
  - 优化 payment-service 响应时间

【进一步调查】
  - 分析 order-service 数据库慢查询
  - 检查 payment-service 网络延迟

【长期优化】
  - 实施 order-service 数据库读写分离
  - 对 payment-service 进行性能测试
  - 建立自动化的性能监控告警

---
📁 报告文件
  路径: /path/to/report_1699999999999.json
  大小: 12.5 KB
```

---

## 场景 4：对比分析

### 用户请求
```
对比今天和昨天的日志，看看有什么变化
```

### AI 执行流程

**1. 获取今天数据**
```javascript
const todayStart = getTodayStartTimestamp();
const todayEnd = getCurrentTimestamp();
调用 get_log_stats({ start_time: todayStart, end_time: todayEnd })
```

**2. 获取昨天数据**
```javascript
const yesterdayStart = getYesterdayStartTimestamp();
const yesterdayEnd = getYesterdayEndTimestamp();
调用 get_log_stats({ start_time: yesterdayStart, end_time: yesterdayEnd })
```

**3. 对比分析**

```
📊 日志对比分析报告
---
📅 对比时间范围
  今天: 2026-03-03 00:00:00 ~ 2026-03-03 12:00:00
  昨天: 2026-03-02 00:00:00 ~ 2026-03-02 12:00:00

---
📈 总量对比
  今天: 3,000 条
  昨天: 2,500 条
  变化: +500 条 (+20.0%) ↗️

---
🎯 级别分布对比

ERROR:
  今天: 450 条 (15.0%)
  昨天: 250 条 (10.0%)
  变化: +200 条 (+80.0%) ⚠️

WARN:
  今天: 600 条 (20.0%)
  昨天: 500 条 (20.0%)
  变化: +100 条 (+20.0%)

INFO:
  今天: 1,950 条 (65.0%)
  昨天: 1,750 条 (70.0%)
  变化: +200 条 (+11.4%)

---
⚠️ 关键发现

1. 错误率上升
   今天错误率: 15.0%
   昨天错误率: 10.0%
   上升: +5.0%
   建议: 立即检查错误日志

2. 日志总量增长
   今天: 3,000 条
   昨天: 2,500 条
   增长: +20.0%
   可能原因: 流量增长或新功能上线

---
💡 建议
  【立即处理】检查 ERROR 级别日志增长原因
  【进一步调查】分析错误类型分布
  【长期优化】建立日志增长告警机制
```

---

## 使用建议

1. **综合健康检查**：适合日常巡检
2. **故障定位分析**：适合问题排查
3. **性能监控**：适合定期监控
4. **对比分析**：适合趋势追踪

---

**文档版本**：v2.0
**最后更新**：2026-03-03
