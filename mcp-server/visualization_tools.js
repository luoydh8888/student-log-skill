/**
 * 可视化工具模块
 * 调用 Python 可视化脚本来生成真实的图表
 */

import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

// Python 可视化脚本路径
const VISUALIZATION_SCRIPT = path.join(process.cwd(), 'visualization.py');

/**
 * 生成可视化图表
 */
export async function generateVisualizationCharts(stats, logs, serviceName = "all") {
    return new Promise((resolve, reject) => {
        // 创建临时数据文件
        const tempData = {
            stats: stats,
            logs: logs,
            service_name: serviceName,
            timestamp: Date.now()
        };
        
        const tempFile = path.join(process.cwd(), 'temp_visualization_data.json');
        
        fs.writeFileSync(tempFile, JSON.stringify(tempData, null, 2));
        
        // 调用 Python 脚本
        const pythonProcess = spawn('python', [VISUALIZATION_SCRIPT, tempFile]);
        
        let stdout = '';
        let stderr = '';
        
        pythonProcess.stdout.on('data', (data) => {
            stdout += data.toString();
        });
        
        pythonProcess.stderr.on('data', (data) => {
            stderr += data.toString();
        });
        
        pythonProcess.on('close', (code) => {
            // 清理临时文件
            try {
                fs.unlinkSync(tempFile);
            } catch (e) {
                // 忽略删除错误
            }
            
            if (code === 0) {
                try {
                    const result = JSON.parse(stdout);
                    resolve(result);
                } catch (e) {
                    resolve({
                        charts: {},
                        message: "图表生成成功，但解析输出时出错",
                        raw_output: stdout
                    });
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
 * 检查图表文件是否存在
 */
export function checkChartFiles(chartPaths) {
    const results = {};
    
    for (const [chartName, chartPath] of Object.entries(chartPaths)) {
        if (chartPath && fs.existsSync(chartPath)) {
            results[chartName] = {
                exists: true,
                path: chartPath,
                size: fs.statSync(chartPath).size
            };
        } else {
            results[chartName] = {
                exists: false,
                path: chartPath
            };
        }
    }
    
    return results;
}

/**
 * 生成图表描述文本
 */
export function generateChartDescriptions(stats, chartPaths) {
    const descriptions = [];
    
    const byLevel = stats.by_level || {};
    const total = Object.values(byLevel).reduce((sum, count) => sum + count, 0);
    
    if (chartPaths.error_distribution && chartPaths.error_distribution.exists) {
        descriptions.push({
            type: 'error_distribution',
            title: '错误级别分布饼图',
            description: `这是一个错误分布饼图，展示了不同日志级别的数量分布：\n` +
                        `- INFO 级别: ${byLevel.INFO || 0} 条 (${((byLevel.INFO || 0) / total * 100).toFixed(1)}%)\n` +
                        `- WARN 级别: ${byLevel.WARN || 0} 条 (${((byLevel.WARN || 0) / total * 100).toFixed(1)}%)\n` +
                        `- ERROR 级别: ${byLevel.ERROR || 0} 条 (${((byLevel.ERROR || 0) / total * 100).toFixed(1)}%)`,
            path: chartPaths.error_distribution.path
        });
    }
    
    if (chartPaths.trend_chart && chartPaths.trend_chart.exists) {
        descriptions.push({
            type: 'trend_chart',
            title: '时间趋势折线图',
            description: '这是一个时间趋势折线图，展示了日志数量随时间的变化趋势。',
            path: chartPaths.trend_chart.path
        });
    }
    
    if (chartPaths.health_dashboard && chartPaths.health_dashboard.exists) {
        const errorRate = total > 0 ? ((byLevel.ERROR || 0) / total * 100).toFixed(1) : 0;
        descriptions.push({
            type: 'health_dashboard',
            title: '服务健康度仪表盘',
            description: `这是一个服务健康度仪表盘，展示了服务的运行状态：\n` +
                        `- 总日志数: ${total}\n` +
                        `- 错误率: ${errorRate}%\n` +
                        `- 健康评分: ${Math.max(0, 100 - errorRate * 10).toFixed(1)}`,
            path: chartPaths.health_dashboard.path
        });
    }
    
    if (chartPaths.top_errors && chartPaths.top_errors.exists) {
        descriptions.push({
            type: 'top_errors',
            title: 'Top 错误类型柱状图',
            description: '这是一个 Top 错误柱状图，展示了最常见的错误类型和它们的出现频率。',
            path: chartPaths.top_errors.path
        });
    }
    
    return descriptions;
}