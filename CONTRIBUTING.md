# 贡献指南

感谢你对 Student Log Skill 项目的关注！我们欢迎各种形式的贡献。

## 🚀 如何贡献

### 报告 Bug
如果你发现了一个 bug，请：
1. 在 GitHub Issues 中搜索是否已有相关报告
2. 如果没有，创建一个新的 Issue
3. 详细描述 bug 的表现、复现步骤、期望结果

### 提出新功能建议
如果你有好的想法，请：
1. 先在 Issues 中搜索是否已有类似建议
2. 创建新的 Feature Request 类型的 Issue
3. 详细描述功能需求和使用场景

### 提交代码
1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📋 开发规范

### 代码风格
- Python: 遵循 PEP 8 规范
- JavaScript: 使用 ES6+ 语法，遵循 ESLint 规则
- 注释：重要函数和方法需要添加注释

### 提交信息
使用约定式提交格式：
- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关

### 测试要求
提交的代码应该包含相应的测试用例

## 🔧 开发环境搭建

1. 克隆项目
```bash
git clone https://github.com/your-username/student-log-skill.git
cd student-log-skill
```

2. 安装依赖
```bash
cd mcp-server
npm install
```

3. 生成测试数据
```bash
python generate_logs.py 1000
```

## 📚 项目结构

了解项目结构有助于更好的贡献：

```
student-log-skill/
├── generate_logs.py      # 日志生成器
├── mcp-server/          # MCP 服务器代码
├── references/          # 技术文档
├── docs/               # 用户文档
└── tests/              # 测试文件
```

## 🤝 行为准则

我们致力于营造一个开放、友好的社区环境。请遵守：
- 尊重他人观点
- 建设性讨论
- 包容多样性

## 📝 许可证

本项目采用 MIT 许可证。贡献即表示你同意你的代码使用该许可证。

---

感谢你的贡献！🎉