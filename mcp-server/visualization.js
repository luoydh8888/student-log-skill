/**
 * 日志可视化工具
 * 生成错误分布、趋势图、健康度等可视化数据
 */

// 生成错误分布饼图数据
function generateErrorDistributionPieChart(stats) {
  const { by_level } = stats;

  const total = Object.values(by_level).reduce((sum, count) => sum + count, 0);

  const data = Object.entries(by_level).map(([level, count]) => ({
    name: level,
    value: count,
    percentage: ((count / total) * 100).toFixed(1),
  }));

  return {
    type: 'pie',
    data,
    total,
    colors: {
      ERROR: '#ff4d4f',
      WARN: '#faad14',
      INFO: '#52c41a',
    },
  };
}

// 生成时间趋势折线图数据
function generateTrendLineChart(trendResult) {
  const { buckets } = trendResult;

  const data = buckets.map(bucket => ({
    time: new Date(bucket.timestamp).toISOString().substring(11, 19), // HH:MM:SS
    count: bucket.count,
    errors: bucket.errors,
    warns: bucket.warns,
  }));

  return {
    type: 'line',
    data,
    xKey: 'time',
    yKeys: ['count', 'errors', 'warns'],
    colors: {
      count: '#1890ff',
      errors: '#ff4d4f',
      warns: '#faad14',
    },
    trend: trendResult.trend,
  };
}

// 生成服务健康度仪表盘数据
function generateHealthDashboard(stats, anomalies, services) {
  const healthScores = {};

  // 计算每个服务的健康分数
  services.forEach(service => {
    const serviceStats = stats.by_service[service] || 0;
    const serviceErrors = Object.entries(anomalies.anomalies || [])
      .filter(([_, a]) => a.service === service || a.type === 'high_error_rate')
      .length;

    // 简单的健康分数算法
    let score = 100;
    score -= serviceErrors * 10; // 每个异常扣 10 分
    score = Math.max(0, score); // 最低 0 分

    healthScores[service] = {
      score,
      status: score >= 80 ? 'healthy' : score >= 60 ? 'warning' : 'critical',
      logCount: serviceStats,
      errorCount: serviceErrors,
    };
  });

  return {
    type: 'gauge',
    data: Object.entries(healthScores).map(([service, info]) => ({
      name: service,
      ...info,
    })),
    thresholds: {
      critical: 60,
      warning: 80,
    },
  };
}

// 生成 Top 错误类型柱状图
function generateTopErrorsBarChart(stats) {
  const { top_messages } = stats;

  const data = top_messages.map(([message, count]) => ({
    name: message.substring(0, 30) + (message.length > 30 ? '...' : ''),
    value: count,
    fullMessage: message,
  }));

  return {
    type: 'bar',
    data,
    xKey: 'name',
    yKey: 'value',
    color: '#ff4d4f',
  };
}

// 生成时间轴热力图数据
function generateTimeHeatmap(logs, bucketSizeMinutes = 15) {
  if (logs.length === 0) {
    return { type: 'heatmap', data: [] };
  }

  const timestamps = logs.map(l => l.timestamp);
  const minTimestamp = Math.min(...timestamps);
  const maxTimestamp = Math.max(...timestamps);

  // 按小时和分钟分桶
  const heatmapData = new Map();

  for (const log of logs) {
    const date = new Date(log.timestamp);
    const hour = date.getHours();
    const minute = Math.floor(date.getMinutes() / bucketSizeMinutes) * bucketSizeMinutes;
    const key = `${hour}:${minute.toString().padStart(2, '0')}`;

    if (!heatmapData.has(key)) {
      heatmapData.set(key, { hour, minute, count: 0, errors: 0 });
    }

    const bucket = heatmapData.get(key);
    bucket.count++;
    if (log.level === 'ERROR') bucket.errors++;
  }

  const data = Array.from(heatmapData.values()).sort((a, b) => {
    if (a.hour !== b.hour) return a.hour - b.hour;
    return a.minute - b.minute;
  });

  return {
    type: 'heatmap',
    data,
    xKey: 'hour',
    yKey: 'minute',
    valueKey: 'count',
    colorKey: 'errors',
  };
}

export {
  generateErrorDistributionPieChart,
  generateTrendLineChart,
  generateHealthDashboard,
  generateTopErrorsBarChart,
  generateTimeHeatmap,
};
