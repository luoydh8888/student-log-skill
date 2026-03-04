#!/usr/bin/env node
/**
 * Student Log MCP Server
 * 为 student-log-skill 提供 MCP 接口
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 日志数据目录
const LOGS_DIR = path.join(__dirname, '..', 'data', 'logs');

// 创建 MCP Server
const server = new Server(
  {
    name: 'student-log-mcp-server',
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
        name: 'search_log',
        description: '查询日志数据（支持过滤和聚合）',
        inputSchema: {
          type: 'object',
          properties: {
            service: {
              type: 'string',
              description: '服务名称（如：user-service, order-service）',
            },
            level: {
              type: 'string',
              description: '日志级别（ERROR, WARN, INFO）',
              enum: ['ERROR', 'WARN', 'INFO'],
            },
            trace_id: {
              type: 'string',
              description: '链路追踪 ID',
            },
            query: {
              type: 'string',
              description: '关键词搜索（支持通配符 *）',
            },
            start_time: {
              type: 'number',
              description: '开始时间戳（毫秒）',
            },
            end_time: {
              type: 'number',
              description: '结束时间戳（毫秒）',
            },
            limit: {
              type: 'number',
              description: '返回条数限制（默认 100）',
              default: 100,
            },
          },
        },
      },
      {
        name: 'get_services',
        description: '获取可用的服务列表',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'get_log_stats',
        description: '获取日志统计信息',
        inputSchema: {
          type: 'object',
          properties: {
            service: {
              type: 'string',
              description: '服务名称（可选，不指定则统计所有服务）',
            },
            start_time: {
              type: 'number',
              description: '开始时间戳（毫秒）',
            },
            end_time: {
              type: 'number',
              description: '结束时间戳（毫秒）',
            },
          },
        },
      },
      {
        name: 'log_anomaly_detection',
        description: '检测日志中的异常模式（高错误率、重复错误、服务宕机等）',
        inputSchema: {
          type: 'object',
          properties: {
            service: {
              type: 'string',
              description: '服务名称（可选）',
            },
            start_time: {
              type: 'number',
              description: '开始时间戳（毫秒）',
            },
            end_time: {
              type: 'number',
              description: '结束时间戳（毫秒）',
            },
          },
        },
      },
      {
        name: 'log_trend_analysis',
        description: '分析日志的时间趋势（增长、下降、稳定）',
        inputSchema: {
          type: 'object',
          properties: {
            service: {
              type: 'string',
              description: '服务名称（可选）',
            },
            start_time: {
              type: 'number',
              description: '开始时间戳（毫秒）',
            },
            end_time: {
              type: 'number',
              description: '结束时间戳（毫秒）',
            },
            bucket_size_minutes: {
              type: 'number',
              description: '时间桶大小（分钟，默认 5）',
              default: 5,
            },
          },
        },
      },
      {
        name: 'export_log_report',
        description: '导出日志分析报告（包含统计、异常、趋势）',
        inputSchema: {
          type: 'object',
          properties: {
            service: {
              type: 'string',
              description: '服务名称（可选）',
            },
            start_time: {
              type: 'number',
              description: '开始时间戳（毫秒）',
            },
            end_time: {
              type: 'number',
              description: '结束时间戳（毫秒）',
            },
          },
        },
      },
    ],
  };
});

// 索引缓存（性能优化）
const indexCache = new Map();
const statsCache = new Map();

// 为 trace_id 建立索引
function buildTraceIdIndex(serviceName) {
  const cacheKey = `trace_index_${serviceName}`;

  // 检查缓存
  if (indexCache.has(cacheKey)) {
    return indexCache.get(cacheKey);
  }

  const logs = readLogFile(serviceName);
  const index = new Map();

  for (const log of logs) {
    const traceId = log.trace_id;
    if (!index.has(traceId)) {
      index.set(traceId, []);
    }
    index.get(traceId).push(log);
  }

  // 缓存索引
  indexCache.set(cacheKey, index);

  return index;
}

// 异常检测：检测日志中的异常模式
function detectAnomalies(logs) {
  const anomalies = [];

  // 1. 统计错误率
  const errorCount = logs.filter(l => l.level === 'ERROR').length;
  const errorRate = errorCount / logs.length;

  // 错误率超过 30% 视为异常
  if (errorRate > 0.3) {
    anomalies.push({
      type: 'high_error_rate',
      severity: 'high',
      description: `错误率过高: ${(errorRate * 100).toFixed(1)}%`,
      value: errorRate,
      threshold: 0.3,
    });
  }

  // 2. 统计平均响应时间
  const durationLogs = logs.filter(l => l.duration);
  if (durationLogs.length > 0) {
    const avgDuration = durationLogs.reduce((sum, l) => sum + l.duration, 0) / durationLogs.length;

    // 平均响应时间超过 3000ms 视为异常
    if (avgDuration > 3000) {
      anomalies.push({
        type: 'high_avg_duration',
        severity: 'medium',
        description: `平均响应时间过长: ${avgDuration.toFixed(0)}ms`,
        value: avgDuration,
        threshold: 3000,
      });
    }
  }

  // 3. 检测重复错误
  const errorMessages = {};
  logs.filter(l => l.level === 'ERROR').forEach(l => {
    errorMessages[l.message] = (errorMessages[l.message] || 0) + 1;
  });

  const repeatedErrors = Object.entries(errorMessages)
    .filter(([_, count]) => count > 10)
    .map(([message, count]) => ({
      type: 'repeated_error',
      severity: 'high',
      description: `重复错误: "${message}" 出现 ${count} 次`,
      message,
      count,
      threshold: 10,
    }));

  anomalies.push(...repeatedErrors);

  // 4. 检测服务宕机（同一服务短时间内大量错误）
  const serviceErrors = {};
  logs.filter(l => l.level === 'ERROR').forEach(l => {
    if (!serviceErrors[l.service]) {
      serviceErrors[l.service] = [];
    }
    serviceErrors[l.service].push(l.timestamp);
  });

  Object.entries(serviceErrors).forEach(([service, timestamps]) => {
    if (timestamps.length > 50) {
      anomalies.push({
        type: 'service_downtime',
        severity: 'critical',
        description: `服务 ${service} 可能宕机: ${timestamps.length} 条错误日志`,
        service,
        count: timestamps.length,
        threshold: 50,
      });
    }
  });

  return anomalies.sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}

// 趋势分析：分析日志的时间趋势
function analyzeTrend(logs, bucketSizeMinutes = 5) {
  if (logs.length === 0) {
    return { buckets: [], trend: 'stable' };
  }

  // 按时间分桶
  const buckets = new Map();
  const timestamps = logs.map(l => l.timestamp);
  const minTimestamp = Math.min(...timestamps);
  const maxTimestamp = Math.max(...timestamps);
  const bucketDuration = bucketSizeMinutes * 60 * 1000;

  for (let t = minTimestamp; t <= maxTimestamp; t += bucketDuration) {
    const bucketKey = t;
    buckets.set(bucketKey, { timestamp: t, count: 0, errors: 0, warns: 0 });
  }

  // 分配日志到桶
  for (const log of logs) {
    const bucketKey = Math.floor((log.timestamp - minTimestamp) / bucketDuration) * bucketDuration + minTimestamp;
    if (buckets.has(bucketKey)) {
      const bucket = buckets.get(bucketKey);
      bucket.count++;
      if (log.level === 'ERROR') bucket.errors++;
      if (log.level === 'WARN') bucket.warns++;
    }
  }

  const bucketArray = Array.from(buckets.values()).filter(b => b.count > 0);

  // 判断趋势
  let trend = 'stable';
  if (bucketArray.length >= 2) {
    const firstHalf = bucketArray.slice(0, Math.floor(bucketArray.length / 2));
    const secondHalf = bucketArray.slice(Math.floor(bucketArray.length / 2));

    const firstAvg = firstHalf.reduce((sum, b) => sum + b.count, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, b) => sum + b.count, 0) / secondHalf.length;

    const changeRatio = (secondAvg - firstAvg) / firstAvg;

    if (changeRatio > 0.5) trend = 'increasing'; // 增长超过 50%
    else if (changeRatio < -0.5) trend = 'decreasing'; // 下降超过 50%
    else trend = 'stable';
  }

  return {
    buckets: bucketArray,
    trend,
    summary: {
      totalBuckets: bucketArray.length,
      maxCount: Math.max(...bucketArray.map(b => b.count)),
      minCount: Math.min(...bucketArray.map(b => b.count)),
    },
  };
}

// 导出日志报告
function exportReport(stats, anomalyResult, trendResult, outputPath) {
  const report = {
    generatedAt: new Date().toISOString(),
    stats,
    anomalies: anomalyResult.anomalies,
    trend: trendResult,
  };

  const reportPath = path.join(LOGS_DIR, `report_${Date.now()}.json`);
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  return {
    path: reportPath,
    size: fs.statSync(reportPath).size,
  };
}

// 读取日志文件
function readLogFile(serviceName) {
  const logFile = path.join(LOGS_DIR, `${serviceName}.log`);

  if (!fs.existsSync(logFile)) {
    return [];
  }

  const content = fs.readFileSync(logFile, 'utf-8');
  const lines = content.trim().split('\n');

  const logs = [];
  for (const line of lines) {
    try {
      const log = JSON.parse(line);
      logs.push(log);
    } catch (e) {
      // 忽略解析失败的行
    }
  }

  return logs;
}

// 搜索日志（支持通配符）
function matchQuery(query, text) {
  if (!query) return true;

  // 将通配符 * 转换为正则表达式
  const pattern = query.replace(/\*/g, '.*');
  const regex = new RegExp(pattern, 'i');

  return regex.test(text);
}

// 工具处理
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === 'search_log') {
      const {
        service,
        level,
        trace_id,
        query,
        start_time,
        end_time,
        limit = 100,
      } = args || {};

      let logs = [];

      if (service) {
        // 查询指定服务的日志
        logs = readLogFile(service);
      } else {
        // 查询所有服务的日志
        const files = fs.readdirSync(LOGS_DIR).filter(f => f.endsWith('.log') && f !== 'all-services.log');
        for (const file of files) {
          const serviceName = file.replace('.log', '');
          const serviceLogs = readLogFile(serviceName);
          logs = logs.concat(serviceLogs);
        }
      }

      // 过滤
      const filteredLogs = logs.filter((log) => {
        // 级别过滤
        if (level && log.level !== level) return false;

        // trace_id 过滤
        if (trace_id && log.trace_id !== trace_id) return false;

        // 服务过滤
        if (service && log.service !== service) return false;

        // 时间范围过滤
        if (start_time && log.timestamp < start_time) return false;
        if (end_time && log.timestamp > end_time) return false;

        // 关键词搜索（支持通配符）
        if (query) {
          const searchText = `${log.message} ${JSON.stringify(log)}`.toLowerCase();
          if (!matchQuery(query, searchText)) return false;
        }

        return true;
      });

      // 按时间排序（最新的在前）
      filteredLogs.sort((a, b) => b.timestamp - a.timestamp);

      // 限制返回数量
      const result = filteredLogs.slice(0, limit);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              count: result.length,
              total: filteredLogs.length,
              logs: result,
            }, null, 2),
          },
        ],
      };
    } else if (name === 'get_services') {
      const files = fs.readdirSync(LOGS_DIR).filter(f => f.endsWith('.log') && f !== 'all-services.log');
      const services = files.map(f => f.replace('.log', ''));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              services,
            }, null, 2),
          },
        ],
      };
    } else if (name === 'get_log_stats') {
      const { service, start_time, end_time } = args || {};

      let logs = [];
      if (service) {
        logs = readLogFile(service);
      } else {
        const files = fs.readdirSync(LOGS_DIR).filter(f => f.endsWith('.log') && f !== 'all-services.log');
        for (const file of files) {
          const serviceName = file.replace('.log', '');
          const serviceLogs = readLogFile(serviceName);
          logs = logs.concat(serviceLogs);
        }
      }

      // 时间范围过滤
      if (start_time || end_time) {
        logs = logs.filter((log) => {
          if (start_time && log.timestamp < start_time) return false;
          if (end_time && log.timestamp > end_time) return false;
          return true;
        });
      }

      // 统计
      const stats = {
        total: logs.length,
        by_level: {},
        by_service: {},
        by_message: {},
      };

      for (const log of logs) {
        // 按级别统计
        stats.by_level[log.level] = (stats.by_level[log.level] || 0) + 1;

        // 按服务统计
        stats.by_service[log.service] = (stats.by_service[log.service] || 0) + 1;

        // 按消息统计（Top 10）
        stats.by_message[log.message] = (stats.by_message[log.message] || 0) + 1;
      }

      // 按消息排序
      const sortedMessages = Object.entries(stats.by_message)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              stats: {
                ...stats,
                top_messages: sortedMessages,
              },
            }, null, 2),
          },
        ],
      };
    } else if (name === 'log_anomaly_detection') {
      const { service, start_time, end_time } = args || {};

      let logs = [];
      if (service) {
        logs = readLogFile(service);
      } else {
        const files = fs.readdirSync(LOGS_DIR).filter(f => f.endsWith('.log') && f !== 'all-services.log');
        for (const file of files) {
          const serviceName = file.replace('.log', '');
          const serviceLogs = readLogFile(serviceName);
          logs = logs.concat(serviceLogs);
        }
      }

      // 时间范围过滤
      if (start_time || end_time) {
        logs = logs.filter((log) => {
          if (start_time && log.timestamp < start_time) return false;
          if (end_time && log.timestamp > end_time) return false;
          return true;
        });
      }

      // 异常检测
      const anomalies = detectAnomalies(logs);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              anomalies,
              summary: {
                total_anomalies: anomalies.length,
                by_severity: {
                  critical: anomalies.filter(a => a.severity === 'critical').length,
                  high: anomalies.filter(a => a.severity === 'high').length,
                  medium: anomalies.filter(a => a.severity === 'medium').length,
                  low: anomalies.filter(a => a.severity === 'low').length,
                },
              },
            }, null, 2),
          },
        ],
      };
    } else if (name === 'log_trend_analysis') {
      const { service, start_time, end_time, bucket_size_minutes = 5 } = args || {};

      let logs = [];
      if (service) {
        logs = readLogFile(service);
      } else {
        const files = fs.readdirSync(LOGS_DIR).filter(f => f.endsWith('.log') && f !== 'all-services.log');
        for (const file of files) {
          const serviceName = file.replace('.log', '');
          const serviceLogs = readLogFile(serviceName);
          logs = logs.concat(serviceLogs);
        }
      }

      // 时间范围过滤
      if (start_time || end_time) {
        logs = logs.filter((log) => {
          if (start_time && log.timestamp < start_time) return false;
          if (end_time && log.timestamp > end_time) return false;
          return true;
        });
      }

      // 趋势分析
      const trendResult = analyzeTrend(logs, bucket_size_minutes);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              ...trendResult,
            }, null, 2),
          },
        ],
      };
    } else if (name === 'export_log_report') {
      const { service, start_time, end_time } = args || {};

      // 获取统计信息
      let logs = [];
      if (service) {
        logs = readLogFile(service);
      } else {
        const files = fs.readdirSync(LOGS_DIR).filter(f => f.endsWith('.log') && f !== 'all-services.log');
        for (const file of files) {
          const serviceName = file.replace('.log', '');
          const serviceLogs = readLogFile(serviceName);
          logs = logs.concat(serviceLogs);
        }
      }

      // 时间范围过滤
      if (start_time || end_time) {
        logs = logs.filter((log) => {
          if (start_time && log.timestamp < start_time) return false;
          if (end_time && log.timestamp > end_time) return false;
          return true;
        });
      }

      // 统计
      const stats = {
        total: logs.length,
        by_level: {},
        by_service: {},
        by_message: {},
      };

      for (const log of logs) {
        stats.by_level[log.level] = (stats.by_level[log.level] || 0) + 1;
        stats.by_service[log.service] = (stats.by_service[log.service] || 0) + 1;
        stats.by_message[log.message] = (stats.by_message[log.message] || 0) + 1;
      }

      const sortedMessages = Object.entries(stats.by_message)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      // 异常检测
      const anomalyResult = {
        anomalies: detectAnomalies(logs),
      };

      // 趋势分析
      const trendResult = analyzeTrend(logs, 5);

      // 导出报告
      const reportInfo = exportReport(
        { ...stats, top_messages: sortedMessages },
        anomalyResult,
        trendResult
      );

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              report: reportInfo,
              summary: {
                total_logs: stats.total,
                anomalies_count: anomalyResult.anomalies.length,
                trend: trendResult.trend,
              },
            }, null, 2),
          },
        ],
      };
    } else {
      throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            success: false,
            error: error.message,
          }, null, 2),
        },
      ],
      isError: true,
    };
  }
});

// 启动服务器
async function main() {
  console.error('Student Log MCP Server starting...');

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('Student Log MCP Server running');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
