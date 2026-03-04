# 快速开始指南

## 5 分钟快速上手

欢迎使用 Student Log Skill！本指南将帮助你在 5 分钟内快速上手这个日志查询练手项目。

### 步骤 1：环境准备（1 分钟）

确保你已经安装：
- **Node.js** >= 18.0.0
- **Python** >= 3.8

检查版本：
```bash
node --version
python --version
```

### 步骤 2：生成日志数据（1 分钟）

```bash
cd student-log-skill
python generate_logs.py 1000
```

你会看到：
```
✅ 生成 250 条日志到 data/logs/user-service.log
✅ 生成 250 条日志到 data/logs/order-service.log
✅ 生成 250 条日志到 data/logs/payment-service.log
✅ 生成 250 条日志到 data/logs/inventory-service.log
✅ 生成 1000 条日志到 data/logs/all-services.log
✅ 生成统计信息到 data/logs/stats.json
```

**说明**：这个脚本会生成模拟的微服务日志数据，包含 4 个服务（user-service、order-service、payment-service、inventory-service）和 6 种日志场景。

### 步骤 3：安装 MCP Server 依赖（1 分钟）

```bash
cd mcp-server
npm install
```

**说明**：MCP Server 是本项目的技术核心，提供三个工具供 AI 调用：`search_log`、`get_services`、`get_log_stats`。

### 步骤 4：测试 MCP Server（可选，30 秒）

```bash
node index.js
```

应该看到：
```
Student Log MCP Server starting...
Student Log MCP Server running
```

按 `Ctrl+C` 退出。

### 步骤 5：查看生成的日志（1 分钟）

```bash
# 查看日志统计
cat data/logs/stats.json

# 查看前 10 条日志
head -n 10 data/logs/user-service.log
```

**日志格式示例**：
```json
{
  "timestamp": 1772532629335,
  "level": "ERROR",
  "service": "payment-service",
  "message": "Database connection failed",
  "trace_id": "trace-1252697",
  "pod": "payment-service-2",
  "error": "Out of memory",
  "db": "redis-cache"
}
```

### 步骤 6：安装 Skill（1 分钟）

将整个 `student-log-skill` 目录复制到你的 Skill 目录：

**Windows PowerShell:**
```powershell
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.codebuddy\skills"
Copy-Item -Recurse student-log-skill "$env:USERPROFILE\.codebuddy\skills\"
```

**macOS / Linux:**
```bash
mkdir -p ~/.codebuddy/skills
cp -r student-log-skill ~/.codebuddy/skills/
```

**说明**：安装 Skill 后，AI 会自动识别这个技能，在合适的场景下调用相关工具。

### 步骤 7：重启 IDE 并测试（1 分钟）

1. 重启你的 IDE（VS Code / Cursor 等）
2. 打开新对话，输入：
   ```
   查一下 user-service 最近的错误日志
   ```

3. AI 会展示参数摘要，你回复 `yes` 确认：

**AI 响应（第一阶段）：**
```
我将查询以下日志：

服务: user-service (已验证)
查询: level:ERROR
时间范围: 最近 1 小时
输出级别: 标准

确认执行？(yes/no)
```

**你回复：**
```
yes
```

**AI 响应（第二阶段）：**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  日志查询报告
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

服务: user-service
时间范围: 2026-03-04 10:00:00 ~ 11:00:00
查询条件: level:ERROR

统计: 找到 39 条错误日志

错误分布:
  [!] Database connection failed: 37 条
  [!] Payment processing failed: 2 条

建议:
  检查 redis-cache 服务状态
  检查数据库连接池配置
```

---

## 🎯 核心概念理解

### 什么是两阶段交互？

```
用户请求 → AI 分析 → 参数摘要 → 用户确认 → 执行查询 → 生成报告
                 ↓                    ↑
            [第一阶段]            [第二阶段]
```

**优势**：防止误操作，参数清晰可见，用户可控。

### 什么是三级输出模式？

| 级别 | 适用场景 | 内容 |
|-----|---------|------|
| **精简** | 快速确认、巡检 | 一行统计 + 级别分布 + 关键发现 |
| **标准** | 日常排查、定位问题 | 统计 + 摘要 + Top 错误 + 建议 |
| **详细** | 根因分析、技术调查 | 完整分析 + 典型样本 + 三级建议 |

### 什么是 MCP？

MCP（Model Context Protocol）是一个标准协议，允许 AI 与外部工具进行交互。本项目使用 MCP Server 提供三个工具：
- `search_log` - 查询日志
- `get_services` - 获取服务列表
- `get_log_stats` - 获取统计信息

---

## 📚 常用查询示例

### 1. 查询错误日志
```
查一下 order-service 最近的错误日志
```

### 2. 查询超时问题
```
查一下 payment-service 包含 timeout 的日志
```

### 3. 链路追踪
```
查一下 trace-1234567 的完整链路
```

### 4. 服务健康检查
```
检查一下 user-service 最近 1 小时的运行状态
```

### 5. 趋势分析
```
分析一下所有服务最近 2 小时的日志趋势
```

---

## 🚀 下一步

📖 **阅读完整文档**：`README.md`

🎓 **学习路径**：
- **阶段一**：理解设计（1-2 天）
  - 阅读 `SKILL.md` 理解核心设计
  - 阅读 `references/output-format.md` 理解输出格式
  - 阅读 `references/workflow.md` 理解工作流程

- **阶段二**：运行项目（2-3 天）
  - 按照本指南运行完整流程
  - 尝试不同的查询场景
  - 观察输出格式，理解三级输出模式

- **阶段三**：深入学习（3-5 天）
  - 研究 `generate_logs.py` 理解数据生成
  - 研究 `mcp-server/index.js` 理解 MCP 实现
  - 学习性能优化（`OPTIMIZATION.md`）

- **阶段四**：定制开发（1-2 周）
  - 修改日志生成脚本，增加新场景
  - 扩展 MCP Server，增加新工具
  - 定制输出格式，适应个人需求

---

## 💡 提示

- 确保在执行查询前先运行 `generate_logs.py` 生成数据
- 可以通过 `python generate_logs.py 5000` 生成更多日志
- 查看可视化图表：`python generate_real_charts.py data/logs/all-services.log`
- 遇到问题参考 `README.md` 的常见问题部分

---

**祝学习愉快！🚀**
