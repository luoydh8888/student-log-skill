# 新手入门指南

## 🎯 本指南适合谁？

如果你是以下情况，本指南非常适合你：
- 第一次接触日志查询系统
- 想学习 MCP 协议开发
- 想了解如何创建 AI Skill
- 想掌握企业级系统设计思想
- 准备面试或项目演示

## 📚 前置知识要求

### 必备知识（基础即可）
- **Python**：能运行 Python 脚本
- **JavaScript/Node.js**：了解基本的 JS 语法
- **命令行**：能使用终端执行命令

### 可选知识（加分项）
- **微服务概念**：了解服务、日志、链路追踪等术语
- **JSON 格式**：了解 JSON 数据结构
- **异步编程**：了解 async/await

---

## 🌟 项目核心概念

### 1. 什么是日志？

日志是应用程序运行时产生的记录信息，例如：
```
2026-03-04 10:00:00 [ERROR] user-service: Database connection failed
2026-03-04 10:00:01 [INFO] order-service: Order created successfully
2026-03-04 10:00:02 [WARN] payment-service: Request timeout after 3000ms
```

**日志级别**：
- **ERROR**：错误，系统无法正常运行
- **WARN**：警告，有问题但不影响核心功能
- **INFO**：信息，正常运行记录

### 2. 什么是 MCP？

MCP（Model Context Protocol）是一个标准协议，让 AI 能够调用外部工具。

**类比理解**：
- AI 就像一个聪明的助手，但它只能"说"（生成文本）
- MCP 就像给 AI 配备了"工具"（查询数据库、执行命令等）
- 有了工具，AI 不只能"说"，还能"做"

**本项目的 MCP Server 提供 3 个工具**：
1. `search_log` - 查询日志
2. `get_services` - 获取服务列表
3. `get_log_stats` - 获取统计信息

### 3. 什么是两阶段交互？

传统方式：用户请求 → AI 直接执行（可能出错）

两阶段交互：用户请求 → AI 分析 + 参数摘要 → 用户确认 → AI 执行

**为什么需要两阶段？**
- **防止误操作**：用户可以看到 AI 要做什么
- **参数清晰**：用户可以调整查询条件
- **用户可控**：用户决定是否执行

**示例**：
```
你：查一下 user-service 的错误日志

AI（第一阶段）：我将查询以下日志：
  服务: user-service
  查询: level:ERROR
  时间范围: 最近 1 小时
  确认执行？(yes/no)

你：yes

AI（第二阶段）：[执行查询并返回结果]
```

### 4. 什么是三级输出模式？

根据用户的需求深度，提供不同详细程度的输出。

| 级别 | 适用场景 | 输出内容 |
|-----|---------|---------|
| **精简** | 快速确认、巡检 | 一行统计 + 关键发现 |
| **标准** | 日常排查、定位问题 | 统计 + Top 错误 + 建议 |
| **详细** | 根因分析、技术调查 | 完整分析 + 典型样本 + 三级建议 |

**AI 如何自动选择？**
- 你说"快速看一下" → 精简
- 你说"排查一下问题" → 标准（默认）
- 你说"写一份分析报告" → 详细

### 5. 什么是 Trace ID？

Trace ID 是一个唯一标识符，用于追踪一个完整请求链路。

**场景示例**：
```
用户下单 → user-service → order-service → payment-service

所有这些服务在处理这个订单时，都会使用相同的 trace_id
trace_id: "trace-1234567"

这样你就可以根据 trace_id 找到这个订单的所有相关日志
```

---

## 🚀 手把手快速入门

### 第一步：理解项目结构（5 分钟）

```
student-log-skill/          ← 项目根目录
├── generate_logs.py        ← 生成模拟日志数据的脚本
├── SKILL.md                ← AI 首先读取的文档（核心规则）
├── README.md               ← 完整的项目文档
├── QUICK_START.md          ← 5 分钟快速上手
├── OPTIMIZATION.md         ← 性能优化说明
├── mcp-server/             ← MCP Server 代码
│   ├── index.js            ← MCP Server 主程序
│   └── package.json        ← Node.js 依赖配置
├── references/             ← 详细的技术文档
│   ├── output-format.md    ← 输出格式规范
│   ├── workflow.md         ← 工作流程
│   └── ...
└── data/                   ← 数据目录（生成后创建）
    └── logs/               ← 日志文件
        ├── user-service.log
        ├── order-service.log
        └── all-services.log
```

**关键文件说明**：
- `generate_logs.py`：不需要看代码，知道它是生成日志数据的就行
- `SKILL.md`：AI 会首先读取这个文件，理解如何使用这个 Skill
- `mcp-server/index.js`：提供 3 个工具给 AI 调用
- `references/`：详细的技术文档，AI 需要时会读取

### 第二步：生成日志数据（2 分钟）

```bash
cd student-log-skill
python generate_logs.py 1000
```

**发生了什么？**
1. 脚本创建了 `data/logs/` 目录
2. 生成了 4 个服务的日志文件（每个服务 250 条）
3. 生成了一份合并的完整日志文件（1000 条）
4. 生成了统计信息文件 `stats.json`

**查看生成的日志**：
```bash
# 查看统计信息
cat data/logs/stats.json

# 查看前 10 条日志
head -n 10 data/logs/all-services.log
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

**字段说明**：
- `timestamp`：时间戳（毫秒）
- `level`：日志级别（ERROR/WARN/INFO）
- `service`：服务名称
- `message`：日志消息
- `trace_id`：链路追踪 ID
- `pod`：容器名称

### 第三步：安装依赖（1 分钟）

```bash
cd mcp-server
npm install
```

**发生了什么？**
- 安装了 MCP SDK（`@modelcontextprotocol/sdk`）
- 安装了其他依赖包

### 第四步：理解 MCP 工具（3 分钟）

打开 `mcp-server/index.js`，找到工具定义部分：

```javascript
{
  name: 'search_log',
  description: '查询日志数据（支持过滤和聚合）',
  inputSchema: {
    type: 'object',
    properties: {
      service: {
        type: 'string',
        description: '服务名称（如：user-service, order-service）'
      },
      level: {
        type: 'string',
        description: '日志级别（ERROR/WARN/INFO）'
      },
      trace_id: {
        type: 'string',
        description: '链路追踪 ID'
      },
      query: {
        type: 'string',
        description: '关键词搜索'
      },
      start_time: {
        type: 'number',
        description: '开始时间戳（毫秒）'
      },
      end_time: {
        type: 'number',
        description: '结束时间戳（毫秒）'
      },
      limit: {
        type: 'number',
        description: '返回条数限制'
      }
    }
  }
}
```

**三个工具总结**：
1. **search_log**：查询日志，支持多种过滤条件
2. **get_services**：获取可用的服务列表
3. **get_log_stats**：获取日志统计信息

### 第五步：安装 Skill（1 分钟）

```bash
# Windows PowerShell
Copy-Item -Recurse student-log-skill "$env:USERPROFILE\.codebuddy\skills\"

# macOS / Linux
cp -r student-log-skill ~/.codebuddy/skills/
```

**发生了什么？**
- 将整个 `student-log-skill` 目录复制到 Skill 目录
- IDE 会自动识别这个 Skill
- AI 会在合适的场景下调用相关工具

### 第六步：重启 IDE 并测试（2 分钟）

1. 关闭并重新打开你的 IDE（VS Code / Cursor 等）
2. 打开新对话，输入：
   ```
   查一下 user-service 最近的错误日志
   ```

3. 观察 AI 的响应（两阶段交互）

**如果一切正常，你会看到**：

**第一阶段（参数摘要）**：
```
我将查询以下日志：

服务: user-service (已验证)
查询: level:ERROR
时间范围: 最近 1 小时
输出级别: 标准

确认执行？(yes/no)
```

**第二阶段（执行报告）**：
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

## 🎓 深入学习建议

### 第 1-2 天：理解核心概念

1. 阅读 `SKILL.md`，理解两阶段交互和三级输出模式
2. 阅读 `references/output-format.md`，理解输出格式规范
3. 阅读 `references/workflow.md`，理解工作流程

**学习目标**：理解 AI 如何使用这个 Skill

### 第 3-4 天：运行项目

1. 尝试不同的查询场景（参考 `references/example.md`）
2. 观察输出格式，理解三级输出模式
3. 尝试指定不同的输出级别（精简/标准/详细）

**学习目标**：能够熟练使用 Skill 进行日志查询

### 第 5-7 天：理解实现

1. 研究 `generate_logs.py`，理解数据生成逻辑
2. 研究 `mcp-server/index.js`，理解 MCP Server 实现
3. 阅读 `references/time-handling.md`，理解时间处理逻辑

**学习目标**：理解项目的技术实现

### 第 8-14 天：定制开发

1. 修改 `generate_logs.py`，增加新的日志场景
2. 扩展 `mcp-server/index.js`，增加新的工具
3. 定制输出格式，适应个人需求

**学习目标**：能够根据需求定制和扩展项目

---

## 💡 常见困惑解答

### Q1: 为什么需要 MCP？不能直接让 AI 调用命令？

**A**：AI 不能直接执行命令，只能生成文本。MCP 提供了一个标准协议，让 AI 能够调用外部工具，就像给 AI 配备了"手脚"。

### Q2: 为什么需要两阶段交互？不是更慢吗？

**A**：虽然多了一个确认步骤，但可以防止 AI 误操作（如查询错误的服务、错误的时间范围）。在生产环境中，误操作可能导致严重后果。

### Q3: 三级输出模式有必要吗？不能都给详细结果吗？

**A**：不同场景需要不同详细程度的输出。快速巡检时，精简输出更高效；根因分析时，详细输出更有帮助。

### Q4: 模拟数据有什么用？不是应该用真实数据吗？

**A**：模拟数据的好处：
- 无需真实生产环境
- 数据可控、稳定
- 可以生成特定场景的数据
- 适合学习和练习

### Q5: 这个项目和真实生产环境的日志系统有什么区别？

**A**：主要区别：
- 数据来源：模拟数据 vs 真实数据
- 数据量：1000 条 vs 百万/千万条
- 查询引擎：内存查询 vs 索引查询
- 实时性：静态文件 vs 实时流

**但核心设计思想是相同的**：两阶段交互、三级输出、模块化文档。

---

## 🎯 学习成果

完成本指南的学习后，你将能够：

### 技能层面
- ✅ 理解日志查询系统的核心概念
- ✅ 掌握 MCP 协议的基本使用
- ✅ 理解 AI Skill 的设计思路
- ✅ 能够进行日志查询和分析

### 思维层面
- ✅ 理解企业级系统的设计思想
- ✅ 掌握用户体验设计（两阶段交互）
- ✅ 理解信息分层的价值（三级输出）
- ✅ 学会模块化文档写作

### 实践层面
- ✅ 能够运行完整的日志查询系统
- ✅ 能够定制和扩展功能
- ✅ 能够分析日志数据
- ✅ 能够生成分析报告

---

## 📚 推荐学习路径

**新手路径**（建议时间：2 周）
1. 本新手指南（1 天）
2. 快速开始指南（1 天）
3. 运行项目并尝试不同查询（3 天）
4. 阅读 SKILL.md 和核心 references 文档（3 天）
5. 定制和扩展项目（6 天）

**进阶路径**（建议时间：4 周）
1. 完成新手路径
2. 深入研究 MCP 协议（1 周）
3. 学习性能优化技术（1 周）
4. 开发新的功能（1 周）
5. 项目总结和文档完善（1 周）

---

## 🆘 遇到问题？

### 查看文档
- `README.md` - 完整项目文档
- `QUICK_START.md` - 快速开始指南
- `SKILL.md` - AI 使用规则
- `references/` - 详细技术文档

### 常见问题
- 参考 `README.md` 的"常见问题"部分

### 调试技巧
- 查看 MCP Server 日志（运行 `node index.js`）
- 检查日志数据格式（`cat data/logs/all-services.log`）
- 确认工具参数是否正确

---

**祝你学习愉快！🚀**

有任何问题随时查看文档或提问。记住：学习是一个循序渐进的过程，慢慢来，不要着急。
