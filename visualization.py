#!/usr/bin/env python3
"""
日志可视化模块
使用 matplotlib 和 seaborn 生成真实的图表文件
"""

import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
import numpy as np
from datetime import datetime
import json
import os
from pathlib import Path

# 设置中文字体和样式
plt.rcParams['font.sans-serif'] = ['SimHei', 'Arial Unicode MS', 'DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False
sns.set_style("whitegrid")

class LogVisualizer:
    def __init__(self, output_dir="data/charts"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
    def generate_error_distribution_pie(self, stats, service_name="all"):
        """生成错误分布饼图"""
        fig, ax = plt.subplots(figsize=(10, 8))
        
        by_level = stats.get('by_level', {})
        labels = list(by_level.keys())
        sizes = list(by_level.values())
        colors = ['#52c41a', '#faad14', '#ff4d4f']  # INFO, WARN, ERROR
        
        # 过滤空值
        labels = [label for i, label in enumerate(labels) if sizes[i] > 0]
        sizes = [size for size in sizes if size > 0]
        
        if not sizes:
            return None
            
        wedges, texts, autotexts = ax.pie(sizes, labels=labels, colors=colors[:len(sizes)], 
                                          autopct='%1.1f%%', startangle=90)
        
        # 美化文本
        for autotext in autotexts:
            autotext.set_color('white')
            autotext.set_fontweight('bold')
        
        ax.set_title(f'{service_name} - 错误级别分布', fontsize=16, fontweight='bold', pad=20)
        
        # 保存图片
        filename = self.output_dir / f'error_distribution_{service_name}.png'
        plt.tight_layout()
        plt.savefig(filename, dpi=150, bbox_inches='tight')
        plt.close()
        
        return str(filename)
    
    def generate_trend_line_chart(self, logs, service_name="all"):
        """生成时间趋势折线图"""
        if not logs:
            return None
            
        # 转换时间戳
        df = pd.DataFrame(logs)
        df['datetime'] = pd.to_datetime(df['timestamp'], unit='ms')
        df['hour_minute'] = df['datetime'].dt.strftime('%H:%M')
        
        # 按时间分组统计
        time_stats = df.groupby('hour_minute').agg({
            'level': 'count',
            'timestamp': 'first'
        }).rename(columns={'level': 'count'}).reset_index()
        
        # 错误和警告数量
        error_counts = df[df['level'] == 'ERROR'].groupby('hour_minute').size()
        warn_counts = df[df['level'] == 'WARN'].groupby('hour_minute').size()
        
        time_stats = time_stats.merge(error_counts.rename('errors'), on='hour_minute', how='left')
        time_stats = time_stats.merge(warn_counts.rename('warns'), on='hour_minute', how='left')
        time_stats = time_stats.fillna(0)
        
        fig, ax = plt.subplots(figsize=(12, 6))
        
        # 绘制折线图
        ax.plot(time_stats['hour_minute'], time_stats['count'], 
                label='总日志数', color='#1890ff', linewidth=2, marker='o')
        ax.plot(time_stats['hour_minute'], time_stats['errors'], 
                label='错误数', color='#ff4d4f', linewidth=2, marker='s')
        ax.plot(time_stats['hour_minute'], time_stats['warns'], 
                label='警告数', color='#faad14', linewidth=2, marker='^')
        
        ax.set_title(f'{service_name} - 时间趋势分析', fontsize=16, fontweight='bold')
        ax.set_xlabel('时间')
        ax.set_ylabel('数量')
        ax.legend()
        ax.grid(True, alpha=0.3)
        
        # 旋转 x 轴标签
        plt.xticks(rotation=45)
        
        filename = self.output_dir / f'trend_chart_{service_name}.png'
        plt.tight_layout()
        plt.savefig(filename, dpi=150, bbox_inches='tight')
        plt.close()
        
        return str(filename)
    
    def generate_health_dashboard(self, stats, service_name="all"):
        """生成服务健康度仪表盘"""
        fig, axes = plt.subplots(2, 2, figsize=(12, 10))
        fig.suptitle(f'{service_name} - 服务健康度仪表盘', fontsize=18, fontweight='bold')
        
        # 1. 健康度评分
        by_level = stats.get('by_level', {})
        total_logs = sum(by_level.values())
        error_rate = by_level.get('ERROR', 0) / total_logs if total_logs > 0 else 0
        
        health_score = max(0, 100 - error_rate * 1000)  # 错误率越高，分数越低
        
        # 仪表盘图
        ax1 = axes[0, 0]
        self._draw_gauge(ax1, health_score, '健康度评分')
        
        # 2. 错误率饼图
        ax2 = axes[0, 1]
        if total_logs > 0:
            labels = ['正常', '警告', '错误']
            sizes = [by_level.get('INFO', 0), by_level.get('WARN', 0), by_level.get('ERROR', 0)]
            ax2.pie(sizes, labels=labels, autopct='%1.1f%%', 
                   colors=['#52c41a', '#faad14', '#ff4d4f'])
            ax2.set_title('错误级别分布')
        
        # 3. 服务对比柱状图（如果有多个服务）
        ax3 = axes[1, 0]
        by_service = stats.get('by_service', {})
        if len(by_service) > 1:
            services = list(by_service.keys())
            counts = list(by_service.values())
            ax3.bar(services, counts, color='#1890ff')
            ax3.set_title('各服务日志数量')
            ax3.tick_params(axis='x', rotation=45)
        
        # 4. 性能指标
        ax4 = axes[1, 1]
        metrics = ['错误率', '警告率', '成功率']
        values = [
            error_rate * 100,
            (by_level.get('WARN', 0) / total_logs * 100) if total_logs > 0 else 0,
            100 - error_rate * 100
        ]
        bars = ax4.bar(metrics, values, color=['#ff4d4f', '#faad14', '#52c41a'])
        ax4.set_title('关键性能指标 (%)')
        ax4.set_ylim(0, 100)
        
        # 在柱状图上显示数值
        for bar, value in zip(bars, values):
            ax4.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1, 
                    f'{value:.1f}%', ha='center', va='bottom')
        
        filename = self.output_dir / f'health_dashboard_{service_name}.png'
        plt.tight_layout()
        plt.savefig(filename, dpi=150, bbox_inches='tight')
        plt.close()
        
        return str(filename)
    
    def _draw_gauge(self, ax, value, title):
        """绘制仪表盘"""
        # 创建半圆
        theta = np.linspace(0, np.pi, 100)
        r = 1
        
        # 绘制背景圆弧
        ax.plot(theta, np.ones_like(theta) * r, 'k-', linewidth=2)
        
        # 颜色区域
        colors = ['#ff4d4f', '#faad14', '#52c41a']  # 红黄绿
        ranges = [(0, 60), (60, 80), (80, 100)]
        
        for i, (start, end) in enumerate(ranges):
            theta_range = np.linspace(start/100 * np.pi, end/100 * np.pi, 10)
            ax.fill_between(theta_range, 0, r, color=colors[i], alpha=0.3)
        
        # 指针
        pointer_angle = value / 100 * np.pi
        ax.plot([pointer_angle, pointer_angle], [0, 0.9], 'k-', linewidth=3)
        
        # 中心点
        ax.plot(pointer_angle, 0.9, 'ko', markersize=8)
        
        # 刻度
        for tick in range(0, 101, 20):
            angle = tick / 100 * np.pi
            ax.plot([angle, angle], [0.95, 1.05], 'k-', linewidth=1)
            ax.text(angle, 1.1, str(tick), ha='center', va='bottom')
        
        ax.set_xlim(0, np.pi)
        ax.set_ylim(0, 1.2)
        ax.axis('off')
        ax.set_title(f'{title}\n{value:.1f}', fontsize=14, fontweight='bold')
    
    def generate_top_errors_chart(self, logs, service_name="all", top_n=10):
        """生成 Top 错误柱状图"""
        if not logs:
            return None
            
        df = pd.DataFrame(logs)
        error_logs = df[df['level'].isin(['ERROR', 'WARN'])]
        
        if error_logs.empty:
            return None
            
        # 统计错误消息
        top_errors = error_logs['message'].value_counts().head(top_n)
        
        fig, ax = plt.subplots(figsize=(12, 8))
        
        # 水平柱状图
        y_pos = np.arange(len(top_errors))
        bars = ax.barh(y_pos, top_errors.values, color='#ff4d4f', alpha=0.7)
        
        ax.set_yticks(y_pos)
        ax.set_yticklabels([msg[:40] + '...' if len(msg) > 40 else msg 
                           for msg in top_errors.index])
        ax.set_xlabel('出现次数')
        ax.set_title(f'{service_name} - Top {top_n} 错误类型', fontsize=16, fontweight='bold')
        
        # 在柱状图上显示数值
        for bar, count in zip(bars, top_errors.values):
            ax.text(bar.get_width() + 0.1, bar.get_y() + bar.get_height()/2, 
                   str(count), ha='left', va='center')
        
        plt.tight_layout()
        filename = self.output_dir / f'top_errors_{service_name}.png'
        plt.savefig(filename, dpi=150, bbox_inches='tight')
        plt.close()
        
        return str(filename)

def visualize_logs(stats_file, logs_dir, service_name="all"):
    """主可视化函数"""
    visualizer = LogVisualizer()
    
    # 读取统计信息
    with open(stats_file, 'r', encoding='utf-8') as f:
        stats = json.load(f)
    
    # 读取日志文件
    log_files = list(Path(logs_dir).glob('*.log'))
    all_logs = []
    
    for log_file in log_files:
        with open(log_file, 'r', encoding='utf-8') as f:
            for line in f:
                if line.strip():
                    try:
                        log = json.loads(line.strip())
                        all_logs.append(log)
                    except json.JSONDecodeError:
                        continue
    
    # 生成所有图表
    charts = {}
    
    # 错误分布饼图
    charts['error_distribution'] = visualizer.generate_error_distribution_pie(stats, service_name)
    
    # 时间趋势图
    charts['trend_chart'] = visualizer.generate_trend_line_chart(all_logs, service_name)
    
    # 健康度仪表盘
    charts['health_dashboard'] = visualizer.generate_health_dashboard(stats, service_name)
    
    # Top 错误图
    charts['top_errors'] = visualizer.generate_top_errors_chart(all_logs, service_name)
    
    return charts

if __name__ == "__main__":
    # 测试代码
    stats_file = "data/logs/stats.json"
    logs_dir = "data/logs"
    
    if Path(stats_file).exists():
        charts = visualize_logs(stats_file, logs_dir, "测试服务")
        print("生成的图表:")
        for chart_name, chart_path in charts.items():
            if chart_path:
                print(f"{chart_name}: {chart_path}")
    else:
        print("统计文件不存在，请先运行 generate_logs.py")