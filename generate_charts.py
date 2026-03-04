#!/usr/bin/env python3
"""
图表生成器 - 独立命令行工具
可以直接从命令行调用生成图表
"""

import sys
import json
import os
from pathlib import Path
from visualization import visualize_logs

def main():
    if len(sys.argv) < 2:
        print("用法: python generate_charts.py <stats_file> [logs_dir] [service_name]")
        print("示例: python generate_charts.py data/logs/stats.json data/logs order-service")
        sys.exit(1)
    
    stats_file = sys.argv[1]
    logs_dir = sys.argv[2] if len(sys.argv) > 2 else "data/logs"
    service_name = sys.argv[3] if len(sys.argv) > 3 else "all"
    
    if not Path(stats_file).exists():
        print(f"错误: 统计文件不存在 - {stats_file}")
        sys.exit(1)
    
    if not Path(logs_dir).exists():
        print(f"错误: 日志目录不存在 - {logs_dir}")
        sys.exit(1)
    
    try:
        charts = visualize_logs(stats_file, logs_dir, service_name)
        
        # 输出结果
        result = {
            "success": True,
            "service": service_name,
            "charts": {}
        }
        
        for chart_type, chart_path in charts.items():
            if chart_path:
                result["charts"][chart_type] = {
                    "path": chart_path,
                    "exists": Path(chart_path).exists(),
                    "size": Path(chart_path).stat().st_size if Path(chart_path).exists() else 0
                }
                print(f"✓ 生成图表: {chart_type} -> {chart_path}")
            else:
                print(f"✗ 图表生成失败: {chart_type}")
        
        # 输出 JSON 结果（供 MCP 服务器使用）
        print("\n=== 图表生成结果 ===")
        print(json.dumps(result, indent=2, ensure_ascii=False))
        
    except Exception as e:
        error_result = {
            "success": False,
            "error": str(e),
            "service": service_name
        }
        print(json.dumps(error_result, indent=2, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()