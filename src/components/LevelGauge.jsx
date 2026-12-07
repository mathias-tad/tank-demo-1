import ReactECharts from 'echarts-for-react'
import { ACCENT } from '../theme'

export default function LevelGauge({ tank }) {
  const pct = Math.round((tank.level / tank.height) * 100)
  const color = pct < 30 ? '#ef4444' : pct < 55 ? '#f59e0b' : ACCENT

  const option = {
    backgroundColor: 'transparent',
    series: [{
      type: 'gauge',
      radius: '92%',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: tank.height,
      splitNumber: 5,
      progress: {
        show: true,
        width: 20,
        itemStyle: { color }
      },
      pointer: {
        show: true,
        length: '58%',
        width: 5,
        itemStyle: { color }
      },
      axisLine: {
        lineStyle: {
          width: 20,
          color: [[1, '#e2e8f0']]
        }
      },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      anchor: { show: true, size: 12, itemStyle: { color } },
      title: {
        show: true,
        offsetCenter: [0, '65%'],
        fontSize: 11,
        color: '#64748b',
        fontFamily: 'inherit'
      },
      detail: {
        offsetCenter: [0, '30%'],
        fontSize: 26,
        fontWeight: 'bold',
        color: '#1e293b',
        fontFamily: 'inherit',
        formatter: '{value} ft'
      },
      data: [{ value: tank.level, name: `${pct}% Full` }]
    }]
  }

  return (
    <div className="gauge-wrap">
      <ReactECharts option={option} style={{ height: '220px', width: '100%' }} />
    </div>
  )
}
