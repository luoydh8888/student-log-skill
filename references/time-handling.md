# 时间处理规范

## 核心原则
**永远通过 Python 获取实际时间戳和可读时间，禁止 AI 心算，禁止使用 0**

## 时间戳格式
- **单位**：毫秒（13 位整数）
- **示例**：`1699999999999`（2023-11-15 00:53:19.999）
- **禁止**：秒（10 位）、微秒（16 位）、纳秒（19 位）

## Python 时间获取代码

```python
import time
from datetime import datetime, timedelta, timezone

# 获取当前时间戳（毫秒）
current_timestamp = int(time.time() * 1000)

# 获取可读时间
current_time = datetime.fromtimestamp(current_timestamp / 1000).strftime('%Y-%m-%d %H:%M:%S')

# 计算时间范围
# 近 N 分钟
start_time = current_timestamp - 15 * 60 * 1000  # 近15分钟
end_time = current_timestamp

# 近 N 小时
start_time = current_timestamp - 1 * 60 * 60 * 1000  # 近1小时

# 时间戳转可读时间
readable_start = datetime.fromtimestamp(start_time / 1000).strftime('%Y-%m-%d %H:%M:%S')
readable_end = datetime.fromtimestamp(end_time / 1000).strftime('%Y-%m-%d %H:%M:%S')

print(f"时间范围: {readable_start} ~ {readable_end}")
print(f"时间戳: {start_time} ~ {end_time}")
```

## 时间范围计算规则

### 用户指定时间范围
| 用户输入 | 计算方式 | 示例 |
|---------|---------|------|
| "近15分钟" | `start_time = current - 15 * 60 * 1000` | `start_time = 1699996399999` |
| "近30分钟" | `start_time = current - 30 * 60 * 1000` | `start_time = 1699992799999` |
| "近1小时" | `start_time = current - 60 * 60 * 1000` | `start_time = 1699996399999` |
| "近3小时" | `start_time = current - 3 * 60 * 60 * 1000` | `start_time = 1699985599999` |
| "近6小时" | `start_time = current - 6 * 60 * 60 * 1000` | `start_time = 1699971199999` |

### 用户未指定时间范围
- 默认使用 **近15分钟**
- 在参数摘要中标注："近15分钟（默认）"

### 具体时间范围
| 用户输入 | 计算方式 |
|---------|---------|
| "今天" | `start_time = today 00:00:00` |
| "昨天" | `start_time = yesterday 00:00:00, end_time = yesterday 23:59:59` |
| "最近1天" | `start_time = current - 24 * 60 * 60 * 1000` |

## 时区处理

### 默认时区
- **时区**：`Asia/Shanghai (UTC+8)`
- **首次查询**：在参数摘要中标注默认时区供用户确认
- **后续查询**：沿用已确认的时区

### 时区转换代码

```python
from datetime import datetime, timezone, timedelta

# UTC+8
tz_shanghai = timezone(timedelta(hours=8))
current_time_shanghai = datetime.now(tz_shanghai).strftime('%Y-%m-%d %H:%M:%S')

# UTC (UTC+0)
tz_utc = timezone.utc
current_time_utc = datetime.now(tz_utc).strftime('%Y-%m-%d %H:%M:%S')

print(f"北京时间: {current_time_shanghai}")
print(f"UTC 时间: {current_time_utc}")
```

## 时间戳与可读时间显示

### 在参数摘要中必须同时显示
```
时间范围: 近15分钟
时间戳: 1699996399999 ~ 1699999999999
可读时间: 2023-11-14 23:59:59 ~ 2023-11-15 00:53:19
```

### 在报告中显示时间
```
📊 user-service | level:ERROR | 2023-11-14 23:59:59 ~ 2023-11-15 00:53:19 | 共 150 条
```

## 时间处理常见错误

### ❌ 错误示例
```python
# 错误 1：使用秒级时间戳
start_time = int(time.time())  # 10 位，错误

# 错误 2：使用 0
start_time = 0  # 错误

# 错误 3：AI 心算
start_time = 1699996399999  # AI 自己编的，错误

# 错误 4：使用 Bash date
# Bash date 在 Windows Git Bash 的 TZ 不可靠
```

### ✅ 正确示例
```python
# 正确 1：使用 Python 获取当前时间
current_timestamp = int(time.time() * 1000)

# 正确 2：计算实际时间范围
start_time = current_timestamp - 15 * 60 * 1000
end_time = current_timestamp

# 正确 3：使用 Bash 调用 Python
execute_command({
    "command": "python -c \"import time; print(int(time.time() * 1000))\"",
    "requires_approval": false
})
```

## 日志时间过滤

### 在 search_log 工具中使用
```json
{
  "service": "user-service",
  "level": "ERROR",
  "start_time": 1699996399999,
  "end_time": 1699999999999,
  "limit": 100
}
```

### 时间范围对日志查询的影响
- **start_time**：只返回时间戳 >= start_time 的日志
- **end_time**：只返回时间戳 <= end_time 的日志
- **时间精度**：毫秒级
