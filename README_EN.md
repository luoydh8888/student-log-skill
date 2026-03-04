# Student Log Skill

A complete log query Skill practice project, suitable for students learning log processing skills and MCP protocol development.

## 🎯 Project Goals

Through this project, you will learn:
- How to create a complete AI Skill
- How to develop MCP Server (Model Context Protocol)
- How to generate simulated log data
- How to design structured output formats
- How to handle time ranges, timezones, and complex logic
- How to perform log analysis, anomaly detection, and trend analysis
- How to build enterprise-level log query systems

## 📋 Project Features

| Feature | Description |
|---------|-------------|
| **Two-phase Interaction** | Pre-check + Confirmation → Execution + Report, prevents misoperations |
| **Three-level Output Mode** | Simplified/Standard/Detailed, adapts to user intent |
| **Local Operation** | No cloud services required, fully local, suitable for practice |
| **Simulated Data** | Automatically generates realistic scenario log data |
| **Visualization Support** | Supports text and image visualization |
| **Complete Documentation** | Detailed usage instructions and development guides |

## 🚀 Quick Start

### Step 1: Environment Setup

Ensure you have installed:
- **Node.js** >= 18.0.0
- **Python** >= 3.8

Check versions:
```bash
node --version
python --version
```

### Step 2: Install MCP Server Dependencies

```bash
cd mcp-server
npm install
```

### Step 3: Generate Simulated Log Data

```bash
# Generate 1000 logs (default)
python generate_logs.py

# Generate 5000 logs
python generate_logs.py 5000
```

### Step 4: Configure MCP Server

Add the contents of `mcp-server-config.json` to your IDE's MCP configuration file.

### Step 5: Install Skill

Copy the entire `student-log-skill` directory to your Skill directory.

### Step 6: Restart IDE

Restart your IDE, the Skill will load automatically.

### Step 7: Start Using

Chat with AI in your IDE to trigger log query functionality:

```
You: Check error logs for user-service in the last hour

AI: I will query the following logs:

Service: user-service (verified)
Query: level:ERROR
Time Range: Last 1 hour
Output Level: Standard

Confirm execution? (yes/no)

You: yes

AI: [Generates analysis report]
```

## 📚 Documentation Structure

| Document | Description | Importance |
|----------|-------------|:----------:|
| **BEGINNERS_GUIDE.md** | Beginner's guide, strongly recommended to read first | ⭐⭐⭐⭐⭐ |
| **QUICK_START.md** | 5-minute quick start guide | ⭐⭐⭐⭐⭐ |
| **README.md** | Complete usage guide (Chinese) | ⭐⭐⭐⭐⭐ |
| **SKILL.md** | Core guidelines document (AI reads first) | ⭐⭐⭐⭐⭐ |
| **references/output-format.md** | Output format specification, must follow | ⭐⭐⭐⭐⭐ |

## 📄 License

MIT License

---

**Start your log processing learning journey! 🚀**