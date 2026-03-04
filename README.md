# Student Log Skill

一个完整的日志查询 Skill 练手项目，适合学生学习日志处理技能和 MCP 协议开发。

## 🎯 项目目标

通过本项目，你将学习到：
- 如何创建一个完整的 AI Skill
- 如何开发 MCP Server（Model Context Protocol）
- 如何生成模拟日志数据
- 如何设计结构化的输出格式
- 如何处理时间范围、时区等复杂逻辑
- 如何进行日志分析、异常检测和趋势分析
- 如何构建企业级的日志查询系统

## 📖 什么是日志查询系统？

日志查询系统是现代软件运维的核心工具。当你的应用程序运行时，会产生大量的日志（如用户登录、API 请求、错误信息等）。日志查询系统帮助你：
- 快速定位问题（如错误日志、超时请求）
- 分析系统状态（如服务健康度、错误率）
- 追踪用户行为（如通过 trace_id 追踪完整请求链路）
- 发现潜在问题（如异常检测、趋势分析）

**本项目特点**：
- 使用模拟数据，无需真实生产环境
- 完全本地运行，无需云服务
- 代码简洁，适合学习和理解
- 文档详细，新手友好

## 📋 项目特点

| 特性 | 说明 |
|-----|------|
| **两阶段交互** | 预检+确认 → 执行+报告，防止误操作 |
| **三级输出模式** | 精简/标准/详细，根据用户意图自适应 |
| **本地运行** | 无需云服务，完全本地化，适合练手 |
| **模拟数据** | 自动生成真实场景的模拟日志数据 |
| **可视化支持** | 支持文本可视化和图片可视化 |
| **完整文档** | 详细的使用说明和开发指南 |

## 📁 项目结构

```
student-log-skill/
├── generate_logs.py              # 日志生成脚本（模拟数据源）
├── SKILL.md                       # Skill 核心指引文档（AI 首先读取）
├── README.md                      # 本文件 - 完整使用指南
├── BEGINNERS_GUIDE.md             # 新手入门指南 - 强烈推荐先读这个
├── QUICK_START.md                 # 5 分钟快速上手指南
├── OPTIMIZATION.md                # 性能优化与高级特性
├── mcp-server-config.json         # MCP Server 配置文件
├── mcp-server/                    # MCP Server 代码
│   ├── package.json
│   └── index.js                   # MCP Server 主文件
├── references/                    # 参考文档（详细的技术规范）
│   ├── output-format.md           # 输出格式规范（最重要）
│   ├── workflow.md                # 工作流程详细说明
│   ├── parameter-summary.md       # 参数摘要规则
│   ├── time-handling.md           # 时间处理规则
│   ├── api-reference.md           # MCP 工具 API 参考
│   ├── example.md                 # 10 个实战场景
│   ├── advanced-features.md       # 高级功能说明
│   └── advanced-example.md        # 高级使用示例
└── data/                          # 数据目录（生成后自动创建）
    └── logs/                      # 日志文件目录
        ├── user-service.log
        ├── order-service.log
        ├── payment-service.log
        ├── inventory-service.log
        ├── all-services.log       # 合并的完整日志
        └── stats.json            # 统计信息
```

## 🚀 快速开始

### 步骤 1：环境准备

确保你已经安装：
- **Node.js** >= 18.0.0
- **Python** >= 3.8

检查版本：
```bash
node --version
python --version
```

### 步骤 2：安装 MCP Server 依赖

```bash
cd mcp-server
npm install
```

### 步骤 3：生成模拟日志数据

```bash
# 生成 1000 条日志（默认）
python generate_logs.py

# 生成 5000 条日志
python generate_logs.py 5000
```

生成成功后会看到：
```
✅ 生成 250 条日志到 data/logs/user-service.log
✅ 生成 250 条日志到 data/logs/order-service.log
✅ 生成 250 条日志到 data/logs/payment-service.log
✅ 生成 250 条日志到 data/logs/inventory-service.log
✅ 生成 1000 条日志到 data/logs/all-services.log
✅ 生成统计信息到 data/logs/stats.json
```

### 步骤 4：配置 MCP Server

将 `mcp-server-config.json` 的内容添加到你的 IDE 的 MCP 配置文件中。

**VS Code 配置路径**：
- Windows: `%APPDATA%\Code\User\globalStorage\saoudrajane.vsc-mcp-server\settings.json`
- macOS: `~/Library/Application Support/Code/User/globalStorage/saoudrajane.vsc-mcp-server/settings.json`
- Linux: `~/.config/Code/User/globalStorage/saoudrajane.vsc-mcp-server/settings.json`

**注意**：需要修改 `command` 和 `args` 中的路径为你本地的实际路径。

### 步骤 5：安装 Skill

将整个 `student-log-skill` 目录复制到你的 Skill 目录：

```bash
# VS Code / Cursor 等编辑器
mkdir -p ~/.codebuddy/skills
cp -r student-log-skill ~/.codebuddy/skills/

# Windows PowerShell
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.codebuddy\skills"
Copy-Item -Recurse student-log-skill "$env:USERPROFILE\.codebuddy\skills\"
```

### 步骤 6：重启 IDE

重启你的 IDE，Skill 会自动加载。

### 步骤 7：开始使用

在 IDE 中与 AI 对话，触发日志查询功能：

```
你：查一下 user-service 最近 1 小时的错误日志

AI：我将查询以下日志：

服务: user-service (已验证)
查询: level:ERROR
时间范围: 近1小时
输出级别: 标准

确认执行？(yes)

你：yes

AI：[生成分析报告]
```

## 📖 使用示例

### 示例 1：查询错误日志

```
查一下 order-service 最近的错误日志
```

**AI 响应（第一阶段 - 参数摘要）：**
```
我将查询以下日志：

服务: order-service (已验证)
查询: level:ERROR
时间范围: 最近 1 小时
输出级别: 标准

确认执行？(yes/no)
```

**你回复：**
```
yes
```

**AI 响应（第二阶段 - 执行报告）：**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  日志查询报告
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

服务: order-service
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

### 示例 2：查询超时问题

```
查一下 payment-service 包含 timeout 的日志
```

### 示例 3：链路追踪

```
查一下 trace-1234567 的完整链路
```

### 示例 4：服务健康度检查

```
检查一下 user-service 最近 1 小时的运行状态
```

### 示例 5：趋势分析

```
分析一下所有服务最近 2 小时的日志趋势
```

更多示例请参考 `references/example.md`。

## 🛠️ MCP Server 工具

本项目提供 3 个 MCP 工具：

### 1. search_log
查询日志数据，支持多维度过滤。

**参数**：
- `service`: 服务名称
- `level`: 日志级别（ERROR/WARN/INFO）
- `trace_id`: 链路追踪 ID
- `query`: 关键词搜索（支持通配符 `*`）
- `start_time`: 开始时间戳（毫秒）
- `end_time`: 结束时间戳（毫秒）
- `limit`: 返回条数限制

### 2. get_services
获取可用的服务列表。

**参数**：无

### 3. get_log_stats
获取日志统计信息。

**参数**：
- `service`: 服务名称（可选）
- `start_time`: 开始时间戳（可选）
- `end_time`: 结束时间戳（可选）

详见 `references/api-reference.md`。

## 📚 文档结构

| 文档 | 说明 | 重要性 |
|-----|------|:------:|
| **BEGINNERS_GUIDE.md** | 新手入门指南，强烈推荐先读 | ⭐⭐⭐⭐⭐ |
| **QUICK_START.md** | 5 分钟快速上手指南 | ⭐⭐⭐⭐⭐ |
| **SKILL.md** | 核心指引文档，AI 首先读取 | ⭐⭐⭐⭐⭐ |
| **references/output-format.md** | 输出格式规范，必须遵守 | ⭐⭐⭐⭐⭐ |
| **references/workflow.md** | 工作流程详细说明 | ⭐⭐⭐⭐ |
| **references/parameter-summary.md** | 参数摘要规则 | ⭐⭐⭐⭐ |
| **references/time-handling.md** | 时间处理规则 | ⭐⭐⭐⭐ |
| **references/api-reference.md** | MCP 工具 API 参考 | ⭐⭐⭐ |
| **references/example.md** | 10 个实战场景示例 | ⭐⭐⭐ |
| **OPTIMIZATION.md** | 性能优化与高级特性 | ⭐⭐⭐ |

## 🎓 学习路径

**新手路径**（适合第一次使用）
1. 阅读 `BEGINNERS_GUIDE.md` - 手把手入门指南
2. 阅读 `QUICK_START.md` - 5 分钟快速上手
3. 运行项目，尝试不同的查询场景
4. 理解两阶段交互和三级输出模式

**进阶路径**（适合深入学习）

### 阶段一：理解设计（1-2 天）
1. 阅读 `SKILL.md`，理解两阶段交互设计
2. 阅读 `references/output-format.md`，理解三级输出模式
3. 阅读 `references/workflow.md`，理解工作流程

### 阶段二：运行项目（2-3 天）
1. 按照快速开始步骤，运行完整流程
2. 尝试不同的查询场景（参考 `references/example.md`）
3. 观察输出格式，理解三级输出模式
4. 尝试指定不同的输出级别

### 阶段三：深入学习（3-5 天）
1. 研究 `generate_logs.py`，理解模拟数据生成
2. 研究 `mcp-server/index.js`，理解 MCP Server 实现
3. 研究 `references/time-handling.md`，理解时间处理逻辑
4. 学习性能优化（`OPTIMIZATION.md`）

### 阶段四：定制开发（1-2 周）
1. 修改日志生成脚本，增加新的日志场景
2. 扩展 MCP Server，增加新的工具
3. 定制输出格式，适应自己的需求
4. 开发高级功能（参考 `references/advanced-features.md`）

## 🔧 定制与扩展

### 增加新的日志场景

编辑 `generate_logs.py`，在 `log_scenarios` 中添加新场景：

```python
log_scenarios = {
    # ... 现有场景
    "new_scenario": {
        "weight": 20,
        "level": "ERROR",
        "message": "New error scenario",
        "fields": ["field1", "field2", ...]
    }
}
```

### 增加新的 MCP 工具

编辑 `mcp-server/index.js`，在 `ListToolsRequestSchema` 中添加新工具：

```javascript
{
  name: 'new_tool',
  description: '工具描述',
  inputSchema: {
    type: 'object',
    properties: {
      param1: { type: 'string' }
    }
  }
}
```

然后在 `CallToolRequestSchema` 中添加处理逻辑。

### 修改输出格式

编辑 `references/output-format.md`，调整各级别输出模板。

## 🤝 项目设计理念

本项目采用企业级日志查询系统的设计思想，包括：

### 核心设计理念
1. **两阶段交互**：先确认参数，再执行查询，防止误操作
2. **三级输出模式**：根据场景选择精简/标准/详细输出
3. **模块化文档**：文档分层设计，便于查找和维护
4. **智能推断**：AI 根据用户意图自动推断输出级别和查询策略

### 技术架构
- **数据源**：本地 JSON Lines 文件（模拟真实日志）
- **MCP 协议**：使用 Model Context Protocol 实现 AI 与工具的交互
- **查询引擎**：支持多维度过滤（服务、级别、时间、关键词、trace_id）
- **分析功能**：异常检测、趋势分析、健康度评估

### 适用场景
- ✅ 学习日志处理技能
- ✅ 练手 MCP 协议开发
- ✅ 理解企业级日志系统设计
- ✅ 项目演示和面试准备
- ❌ 不适合生产环境（仅为练手项目）

## 🐛 常见问题

### Q1: MCP Server 无法启动？
**A**: 检查 Node.js 版本是否 >= 18.0.0，确保已执行 `npm install`。

### Q2: 查询返回空结果？
**A**: 确保已经运行 `generate_logs.py` 生成了日志数据。

### Q3: Skill 无法被识别？
**A**: 确保目录结构正确，`SKILL.md` 在根目录，并且重启了 IDE。

### Q4: 时间戳计算错误？
**A**: 必须使用 Python 获取时间戳，禁止使用 Bash 或 AI 心算。

### Q5: 如何增加更多日志？
**A**: 运行 `python generate_logs.py 5000` 生成更多日志。

### Q6: 如何查看可视化图表？
**A**: 运行 `python generate_real_charts.py data/logs/all-services.log` 生成图表，然后打开 `data/charts/preview.html`。

### Q7: 如何定制日志场景？
**A**: 编辑 `generate_logs.py`，在 `log_scenarios` 字典中添加新场景。

### Q8: 如何添加新的 MCP 工具？
**A**: 编辑 `mcp-server/index.js`，在工具列表中添加新工具定义和处理逻辑。

## 📄 许可证

MIT License

## 🙏 致谢

本项目作为学习练手项目，帮助学生掌握日志处理和 MCP 协议开发技能。

---

**开始你的日志处理学习之旅吧！🚀**
