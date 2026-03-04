#!/usr/bin/env node
/**
 * 可视化 MCP 服务器
 * 专门处理图表生成请求
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import * as fs from 'fs';
import * as path from 'path';
import { spawn } from 'child_process';

// 创建 MCP Server
const server = new Server(
  {
    name: 'student-log-visualization-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// 工具定义
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'generate_charts',
        description: '生成可视化图表（饼图、折线图、仪表盘等）',
        inputSchema: {
          type: 'object',
          properties: {
            service: {
              type: 'string',
              description: '服务名称（如：order-service, user-service）',
            },
            chart_types: {
              type: 'array',
              description: '要生成的图表类型',
              items: {
                type: 'string',
                enum: ['error_distribution', 'trend_chart', 'health_dashboard', 'top_errors']
              },
              default: ['error_distribution', 'trend_chart', 'health_dashboard']
            },
            output_format: {
              type: 'string',
              description: '输出格式',
              enum: ['images', 'descriptions', 'both'],
              default: 'both'
            }
          },
          required: ['service']
        },
      },
      {
        name: 'install_dependencies',
        description: '安装 Python 可视化依赖',
        inputSchema: {
          type: 'object',
          properties: {}
        },
      }
    ],
  };
});

// 工具执行处理器
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'generate_charts':
        return await handleGenerateCharts(args);
      case 'install_dependencies':
        return await handleInstallDependencies();
      default:
        throw new Error(`未知工具: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `工具执行失败: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * 处理图表生成请求
 */
async function handleGenerateCharts(args) {
  const { service, chart_types = ['error_distribution', 'trend_chart', 'health_dashboard'], output_format = 'both' } = args;
  
  // 检查数据文件是否存在
  const statsFile = path.join(process.cwd(), 'data', 'logs', 'stats.json');
  const logsDir = path.join(process.cwd(), 'data', 'logs');
  
  if (!fs.existsSync(statsFile)) {
    throw new Error('统计文件不存在，请先运行 generate_logs.py 生成日志数据');
  }
  
  if (!fs.existsSync(logsDir)) {
    throw new Error('日志目录不存在');
  }
  
  // 调用 Python 图表生成脚本
  const pythonScript = path.join(process.cwd(), 'generate_charts.py');
  const result = await executePythonScript(pythonScript, [statsFile, logsDir, service]);
  
  let content = [];
  
  if (output_format === 'images' || output_format === 'both') {
    // 添加图表文件信息
    content.push({
      type: 'text',
      text: `📊 **${service} 可视化图表生成完成**\n\n`
    });
    
    for (const [chartType, chartInfo] of Object.entries(result.charts || {})) {
      if (chartInfo.exists) {
        content.push({
          type: 'text',
          text: `✅ ${getChartTypeName(chartType)}: ${chartInfo.path} (${(chartInfo.size / 1024).toFixed(1)} KB)`
        });
      }
    }
  }
  
  if (output_format === 'descriptions' || output_format === 'both') {
    // 添加图表描述
    content.push({
      type: 'text',
      text: `\n📈 **图表分析报告**\n\n` +
            generateChartDescriptions(service, result.charts || {})
    });
  }
  
  return { content };
}

/**
 * 安装依赖
 */
async function handleInstallDependencies() {
  const requirementsFile = path.join(process.cwd(), 'requirements.txt');
  
  if (!fs.existsSync(requirementsFile)) {
    throw new Error('依赖文件不存在');
  }
  
  const result = await executeCommand('pip', ['install', '-r', requirementsFile]);
  
  return {
    content: [
      {
        type: 'text',
        text: `✅ Python 依赖安装完成\n${result}`
      }
    ]
  };
}

/**
 * 执行 Python 脚本
 */
async function executePythonScript(scriptPath, args = []) {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python', [scriptPath, ...args]);
    
    let stdout = '';
    let stderr = '';
    
    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        try {
          // 尝试从 stdout 中提取 JSON 结果
          const jsonMatch = stdout.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            resolve(JSON.parse(jsonMatch[0]));
          } else {
            resolve({ success: true, raw_output: stdout });
          }
        } catch (e) {
          resolve({ success: true, raw_output: stdout });
        }
      } else {
        reject(new Error(`Python 脚本执行失败 (code: ${code}): ${stderr}`));
      }
    });
    
    pythonProcess.on('error', (error) => {
      reject(new Error(`无法启动 Python 进程: ${error.message}`));
    });
  });
}

/**
 * 执行系统命令
 */
async function executeCommand(command, args = []) {
  return new Promise((resolve, reject) => {
    const process = spawn(command, args);
    
    let stdout = '';
    let stderr = '';
    
    process.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    process.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    process.on('close', (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(new Error(`命令执行失败 (code: ${code}): ${stderr}`));
      }
    });
    
    process.on('error', (error) => {
      reject(new Error(`无法启动进程: ${error.message}`));
    });
  });
}

/**
 * 获取图表类型名称
 */
function getChartTypeName(chartType) {
  const names = {
    'error_distribution': '错误分布饼图',
    'trend_chart': '时间趋势折线图',
    'health_dashboard': '健康度仪表盘',
    'top_errors': 'Top 错误柱状图'
  };
  return names[chartType] || chartType;
}

/**
 * 生成图表描述
 */
function generateChartDescriptions(service, charts) {
  let description = '';
  
  if (charts.error_distribution && charts.error_distribution.exists) {
    description += `📊 **错误分布饼图**\n` +
                   `- 展示 ${service} 不同日志级别的分布情况\n` +
                   `- 颜色区分：绿色(INFO)、黄色(WARN)、红色(ERROR)\n` +
                   `- 帮助快速识别系统健康状态\n\n`;
  }
  
  if (charts.trend_chart && charts.trend_chart.exists) {
    description += `📈 **时间趋势折线图**\n` +
                   `- 显示 ${service} 日志数量随时间的变化趋势\n` +
                   `- 包含总日志数、错误数、警告数三条曲线\n` +
                   `- 便于发现异常波动和周期性模式\n\n`;
  }
  
  if (charts.health_dashboard && charts.health_dashboard.exists) {
    description += `🏥 **健康度仪表盘**\n` +
                   `- 综合评估 ${service} 的运行状态\n` +
                   `- 包含健康评分、错误率、性能指标等\n` +
                   `- 提供直观的系统健康度可视化\n\n`;
  }
  
  if (charts.top_errors && charts.top_errors.exists) {
    description += `⚠️ **Top 错误柱状图**\n` +
                   `- 列出 ${service} 最常见的错误类型\n` +
                   `- 按出现频率排序，便于问题定位\n` +
                   `- 帮助优先处理高频错误\n`;
  }
  
  return description || '未生成任何图表';
}

// 启动服务器
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Student Log Visualization MCP Server 已启动');
}

main().catch((error) => {
  console.error('服务器启动失败:', error);
  process.exit(1);
});